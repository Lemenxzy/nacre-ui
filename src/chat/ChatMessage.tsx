import { View, computed, createMotion, signal, untracked } from 'nsh'
import type { ContextMenuEvent, JSX, ViewRef } from 'nsh'
import { FOCUS_OUTLINE_INSET, MOTION } from '../motion'
import { BubbleLocateContext } from './bubbleLocate'
import { LocateRing } from './LocateRing'
import { TouchChatMessage } from '../touch/ChatMessage'
import { TOUCH } from '../textSize'
import { AVATAR_GAP, BUBBLE_CAP, BUBBLE_LINE_BOX, LEADING_GAP, LEADING_SLOT, MESSAGE_INSET } from './bubbleMetrics'
import { present, slot } from '../slot'

/** 气泡列最宽占消息区的 2/3（另由 BUBBLE_CAP 封顶 520），窗口窄时按比例缩；对侧留出三分之一空白分左右（2026-12-09 用户定）；按百分比交给排版，不量行宽 */
const BUBBLE_MAX = '66.667%'
/** 工具条与气泡的间距 */
const BAR_GAP = 8

/** 消息在哪一侧：对方（客户）在左、我方（坐席、AI）在右 */
export type ChatSide = 'incoming' | 'outgoing'

export type ChatMessageProps = {
  /** 哪一方的消息：incoming 对方在左，outgoing 我方在右 */
  side: ChatSide
  /** 一组的第一条：上方留组间距 16，头像画在这条旁、与组头顶对齐；组内后续消息只隔 4 */
  first?: boolean
  /** 一组的最后一条。把同样的 first 和 last 传给 ChatBubble，控制相邻处的圆角 */
  last?: boolean
  /** 紧跟在分隔（日期、未读提示、居中的系统行）之后：分隔自带上方留白，这里只补 6，不再叠组间距 */
  afterSeparator?: boolean
  /**
   * 头像（只在 first 时画）：对方在左、我方在右，顶边与组头（名字、时间那一行）对齐（GoMyDesk）。
   * 组内每条都按头像列宽留出同样的边距，气泡外缘对齐。桌面和手机两侧都画，自己的就是自己的头像
   */
  avatar?: JSX.Element
  /** 头像列宽，默认 32；0 不留头像列（只读的窄消息流），气泡贴内边距 */
  avatarSize?: number
  /**
   * 悬停工具条里的操作（xs IconButton，只放图标钮：时间在组头或气泡旁、送达状态在气泡旁，不进工具条）：贴在气泡外侧（对方在右、我方在左），贴气泡底、对着气泡最后一行，排在气泡旁的时间和送达状态外侧（「工具条 18:06 ✓✓ 气泡」一条）；
   * 浮在气泡外侧的空白里，不占位、不挪动任何东西。只在 actionsVisible 时挂载，挂上后量一次：消息区太窄、外侧放不下就不出（操作走右键菜单）
   */
  actions?: JSX.Element
  /** 工具条是否显示（悬停、键盘聚焦、翻译进行中），由应用决定 */
  actionsVisible?: boolean
  /** 悬停工具条的 testID */
  actionsTestID?: string
  /** 窄消息流（右栏服务记录）：不出工具条（操作走右键菜单），气泡旁的时间和送达状态放进对侧留白，不挤窄气泡 */
  compact?: boolean
  /** 气泡左侧的附加内容（一颗 xs 图标钮、一个勾选框），与最后一行居中对齐；对方的气泡往右让一格，下面的译文和页脚跟着让。送达、失败与重试统一用 ChatBubble 的 status */
  leading?: JSX.Element
  /** 气泡（ChatBubble）或撤回占位这类替代内容 */
  children: JSX.Element
  /** 气泡下方、页脚上方（译文、发送失败说明） */
  below?: JSX.Element
  /** 最下一行（质检标签这类挂在消息上的标记） */
  footer?: JSX.Element
  /** 发送中：读屏报忙碌，长相由气泡旁的 ChatDeliveryIndicator 给 */
  loading?: boolean
  /** @deprecated 用 `loading` */
  pending?: boolean
  /** 定位（flash）：贴着气泡外沿画一圈淡入淡出的品牌描边；搜索当前命中（current）、其余命中（hit）：整行底色 */
  highlighted?: 'flash' | 'current' | 'hit' | null
  /** 新到的消息播一次入场（MOTION.bubble），历史、补页、格子复用都传 false。只在挂载时读一次 */
  animate?: boolean
  /** 左右内边距，默认 16（与输入区对齐时由应用给） */
  inset?: number
  /** 根节点的布局类（外边距），不改颜色 */
  class?: string
  /** 整行的 testID；定位时那圈描边是 `${testID}-locate` */
  testID?: string
  /** 整行可聚焦时的读屏名（如「林嘉怡 的消息」） */
  accessibilityLabel?: string
  /** 整行能不能用键盘停上去（停上去才出工具条、才能用快捷键）；同时给 `accessibilityLabel` */
  focusable?: boolean
  /** 整行的视图：定位消息、交还焦点时用 */
  viewRef?: (node: ViewRef) => void
  /** 触控端：气泡那一块的视图（不含整行留白与头像），长按菜单按它留亮、贴着它弹出；桌面不给 */
  bubbleRef?: (node: ViewRef) => void
  /** 指针进出气泡和工具条这一块：应用据此决定 `actionsVisible` */
  onHoverChange?: (hovered: boolean) => void
  /** 右键：应用在 `e.pagePosition` 弹这条消息的菜单 */
  onContextMenu?: (e: ContextMenuEvent) => void
  /** 触控端长按（消息菜单的操作表）；桌面不给 */
  onLongPress?: () => void
  /** 整行拿到键盘焦点 */
  onFocus?: () => void
  /** 整行失去键盘焦点 */
  onBlur?: () => void
}

/**
 * 消息流里的一行（coss ChatMessage 的展示部分）：左右气泡，对方在左、我方在右，头像在组首、与组头顶对齐；
 * 同一发送方的连续消息成组，名字和时间写在组首气泡外上方（ChatBubble 组头）。只管排版与状态外观；谁在哪一侧、是否成组、能不能撤回 / 重发由应用决定。
 * 挂载要轻（消息流打开时一帧挂一屏）：不量行宽，最大宽度交给百分比；头像浮在留好的边距里，不挂列；工具条、入场动效只在用到时建。
 */
export function ChatMessage(props: ChatMessageProps) {
  if (TOUCH) return TouchChatMessage(props)
  const outgoing = () => props.side === 'outgoing'
  // 里面的 ChatBubble 登记后由它只圈气泡画定位描边
  const bubbleRing = signal(false)
  const locate = { compact: () => props.compact === true, flash: () => props.highlighted === 'flash', testID: () => (props.testID ? `${props.testID}-locate` : undefined), claim: () => bubbleRing.set(true) }
  const inset = () => props.inset ?? MESSAGE_INSET
  const spaced = () => props.first === true && props.afterSeparator !== true
  const avatarSize = () => props.avatarSize ?? 32
  const motion = untracked(() => props.animate) ? createMotion({ enter: MOTION.bubble }) : undefined
  // 组内每条气泡的外缘对齐，头像只在第一条浮进这段边距
  const reserve = () => (avatarSize() > 0 ? avatarSize() + AVATAR_GAP : 0)
  // 工具条外侧放不放得下：挂上后量一次（只在悬停时发生，不在挂载帧量行宽）；null 是还没量，先不显示免得闪一下越界的位置
  const fits = signal<boolean | null>(null)
  let row: ViewRef | undefined
  // 插槽只建一次（slot.ts）；工具条要用到时才建
  const wanted = computed(() => props.compact !== true && props.actionsVisible === true && fits() !== false)
  const actions = slot(() => (wanted() ? props.actions : undefined))
  const leading = slot(() => props.leading)
  // 是不是组首单独算一份：行每次更新都换新对象，直接读在插槽里，头像会跟着整个重建（重新加载图片，看着就是闪一下）
  const lead = computed(() => props.first === true && avatarSize() > 0)
  const avatar = slot(() => (lead() ? props.avatar : undefined))
  const measureBar = (bar: ViewRef) => {
    fits.set(null)
    void Promise.all([row?.measure(), bar.measure()])
      .then(([r, b]) => {
        if (!r || !b) return
        const left = r.pagePosition.x
        const right = left + r.bounds.size.width
        fits.set(b.pagePosition.x >= left && b.pagePosition.x + b.bounds.size.width <= right)
      })
      .catch(() => {})
  }
  // 上次量过放不下：重新悬停、聚焦时再给一次机会（窗口宽度可能变了）；工具条每次挂上都会重新量
  const retry = () => {
    if (untracked(fits) === false) fits.set(null)
  }
  const enter = () => {
    retry()
    props.onHoverChange?.(true)
  }
  return (
    <View
      testID={props.testID}
      ref={(node) => {
        row = node
        props.viewRef?.(node)
      }}
      style={{
        ...(motion ? motion.style : {}),
        paddingLeft: inset() + (outgoing() ? 0 : reserve()),
        paddingRight: inset() + (outgoing() ? reserve() : 0),
        transformOrigin: outgoing() ? ['100%', '100%'] : ['0%', '100%'],
      }}
      onContextMenu={props.onContextMenu}
      onLongPress={props.onLongPress}
      focusable={props.focusable}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ busy: !!(props.loading ?? props.pending) }}
      onFocus={() => {
        retry()
        props.onFocus?.()
      }}
      onBlur={props.onBlur}
      class={`flex-row ${FOCUS_OUTLINE_INSET} ${props.class ?? ''}`}
      classList={{
        'justify-end': outgoing(),
        'pt-4': spaced(),
        // 分隔（日期、未读提示、居中的系统行）自己带上方留白，紧跟其后的消息只补 6，和系统行下沿的 6 合成 12
        'pt-1.5': props.first === true && props.afterSeparator === true,
        'pt-1': props.first !== true,
        'bg-selected-tint': props.highlighted === 'current',
        'bg-hover-tint': props.highlighted === 'hit',
      }}
    >
      {/* 气泡列：最宽 2/3、封顶 520；不量行宽、不做收缩，宽度交给百分比一次排定 */}
      <View style={{ maxWidth: BUBBLE_MAX }} classList={{ 'items-end': outgoing(), 'items-start': !outgoing() }}>
        {/* 留白供阅读。气泡和工具条在同一个悬停区，指针横移到按钮时保持可见。 */}
        <View class="relative max-w-full flex-row items-end" style={{ gap: LEADING_GAP }} onMouseEnter={enter} onMouseLeave={() => props.onHoverChange?.(false)}>
          <If when={present(leading())}>
            {/* 气泡旁的附加内容与送达状态一样，对齐正文最后一行 */}
            <View class="shrink-0 items-center justify-center" style={{ height: BUBBLE_LINE_BOX, minWidth: LEADING_SLOT }}>{leading() as JSX.Element}</View>
          </If>
          <View class="relative shrink min-w-0" style={{ maxWidth: BUBBLE_CAP }}>
            {/* 描边由里面的 ChatBubble 只圈气泡画（bubbleLocate）；不是气泡的内容才由这里圈整块 */}
            <BubbleLocateContext.Provider value={locate}>{props.children}</BubbleLocateContext.Provider>
            <If when={props.highlighted === 'flash' && !bubbleRing()}>
              <LocateRing testID={props.testID ? `${props.testID}-locate` : undefined} rounded="rounded-xl" hug />
            </If>
          </View>
          <If when={present(avatar())}>
            {/* 头像顶边与组头对齐，浮在留好的边距里 */}
            <View
              class="absolute"
              style={outgoing() ? { top: 0, left: '100%', paddingLeft: AVATAR_GAP } : { top: 0, right: '100%', paddingRight: AVATAR_GAP }}
            >
              {avatar() as JSX.Element}
            </View>
          </If>
          <If when={wanted() && present(actions())}>
            <View
              testID={props.actionsTestID}
              ref={measureBar}
              class="absolute flex-row items-center gap-0.5"
              classList={{ 'opacity-0': fits() === null }}
              style={
                outgoing()
                  ? { bottom: 0, height: BUBBLE_LINE_BOX, right: '100%', paddingRight: BAR_GAP }
                  : { bottom: 0, height: BUBBLE_LINE_BOX, left: '100%', paddingLeft: BAR_GAP }
              }
            >
              {actions() as JSX.Element}
            </View>
          </If>
        </View>
        {/* 有 leading 时对方的气泡往右让了一格，下面的译文、页脚跟着让，左缘还和气泡对齐 */}
        <If when={!outgoing() && present(leading())} else={<>{props.below}{props.footer}</>}>
          <View class="max-w-full items-start" style={{ paddingLeft: LEADING_SLOT + LEADING_GAP }}>
            {props.below}
            {props.footer}
          </View>
        </If>
      </View>
    </View>
  )
}
