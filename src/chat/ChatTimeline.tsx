import { Text, View } from 'nsh'
import type { StyleProp, ViewRef, ViewStyle } from 'nsh'
import { joinText, uiText } from '../../text'
import { Button } from '../Button'
import { passFocus } from '../focusMemory'
import { IconButton } from '../IconButton'
import { Skeleton } from '../Skeleton'
import { PopLayer, Presence } from '../motion'
import { LOOP_STYLE } from '../motionTokens'
import { TEXT_SIZE, TOUCH } from '../textSize'
import { AVATAR_GAP, BUBBLE_HEADER, BUBBLE_LINE, BUBBLE_LINE_BOX, BUBBLE_RADIUS, GROUP_GAP, MESSAGE_INSET } from './bubbleMetrics'

export type ChatDatePillProps = {
  /** 日期文字，由应用按时区和语言写好：「今天」「11-23」 */
  label: string
  /** 左右内边距，和消息行的 `inset` 一致；手机居中摆，不用给 */
  inset?: number
  /** 根节点的布局类（外边距），不改颜色 */
  class?: string
  /** 整行的 testID */
  testID?: string
}

/**
 * 消息流里的日期分隔（coss ChatDatePill）。
 * 桌面是两段短发丝线夹淡字，不铺满整行；手机保持居中小胶囊（IM 惯例）
 */
export function ChatDatePill(props: ChatDatePillProps) {
  const inset = () => props.inset ?? MESSAGE_INSET
  return (
    <If
      when={!TOUCH}
      else={
        <View testID={props.testID} class={`items-center pt-4 pb-0.5 ${props.class ?? ''}`}>
          <View class="h-6 px-2.5 rounded-full bg-fill-subtle justify-center">
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{props.label}</Text>
          </View>
        </View>
      }
    >
      <View testID={props.testID} class={`flex-row items-center justify-center gap-3 pt-5 pb-0.5 ${props.class ?? ''}`} style={{ paddingLeft: inset(), paddingRight: inset() }}>
        <View class="w-10 h-px bg-border" />
        <Text class={`${TEXT_SIZE.caption} font-medium text-muted-foreground tabular-nums`}>{props.label}</Text>
        <View class="w-10 h-px bg-border" />
      </View>
    </If>
  )
}

export type ChatSystemPillProps = {
  /** 提示文字，可以多行：「已创建工单」 */
  label: string
  /** 根节点的布局类（外边距）；和上下消息的间距由时间线决定，不改颜色 */
  class?: string
  /** 整块的 testID */
  testID?: string
}

/** 转写或消息之间的系统提示，允许多行 */
export function ChatSystemPill(props: ChatSystemPillProps) {
  return (
    <View testID={props.testID} class={`self-center max-w-[85%] rounded-md bg-secondary px-2 py-1 ${props.class ?? ''}`}>
      <Text class={`text-center ${TEXT_SIZE.small} text-muted-foreground`}>{props.label}</Text>
    </View>
  )
}

export type ChatUnreadDividerProps = {
  /** 分界上的字：「以下为新消息」 */
  label: string
  /** 左右内边距，和消息行的 `inset` 一致 */
  inset?: number
  /** 根节点的布局类（外边距），不改颜色 */
  class?: string
  /** 整行的 testID */
  testID?: string
}

/**
 * 首条未读上方的分界：主题色的字，两边各一段 2pt 的主题色短线。日期分隔是灰字和 1pt 灰线，扫一眼能分开。
 * 应用在打开会话时记录位置，读完仍保留
 */
export function ChatUnreadDivider(props: ChatUnreadDividerProps) {
  const inset = () => props.inset ?? MESSAGE_INSET
  return (
    <View testID={props.testID} class={`flex-row items-center justify-center gap-2 pt-3 pb-0.5 ${props.class ?? ''}`} style={{ paddingLeft: inset(), paddingRight: inset() }}>
      <View class="w-6 h-0.5 rounded-full bg-brand-strong" />
      <Text class={`${TEXT_SIZE.caption} text-center font-medium text-brand-text shrink min-w-0`}>{props.label}</Text>
      <View class="w-6 h-0.5 rounded-full bg-brand-strong" />
    </View>
  )
}

export type ChatJumpToLatestButtonProps = {
  /** 离开底部时给 true，出没都淡入淡出 */
  visible: boolean
  /** 按钮上的字：「3 条新消息」；不给时是一颗只有箭头的圆钮 */
  label?: string
  /**
   * 按钮做什么：「回到底部」，当读屏名和悬停提示；有 `label` 时读「3 条新消息，回到底部」。
   * 不给时按旧写法认：`label` 是读屏名，`text` 是按钮上的字
   */
  accessibilityLabel?: string
  /** @deprecated 用 `label`，同时把原来的 `label` 改到 `accessibilityLabel` */
  text?: string
  /** 点了：要不要先加载最新一页，由应用在这里决定，再滚到底 */
  onPress: () => void
  /** 用键盘按了、按钮淡出以后，焦点交给谁：最后一条消息，或者输入框。不给的话焦点没了着落，下一次 Tab 从窗口开头走起 */
  returnFocus?: () => { focus(): void } | undefined
  /**
   * 离消息流底边的距离；输入区浮在消息流上时让出它的高度
   * @default 12
   */
  bottomOffset?: number
  /** 外层定位容器的布局类（外边距），不改颜色 */
  class?: string
  /** 按钮的 testID */
  testID?: string
  /** 按钮上的字的 testID */
  labelTestID?: string
}

/**
 * 回到最新（coss ChatJumpToLatestButton）：叠在消息流底部居中的浮动按钮，出没只淡入淡出（PopLayer）。
 * 放在消息流的 relative 容器里
 */
export function ChatJumpToLatestButton(props: ChatJumpToLatestButtonProps) {
  const action = () => props.accessibilityLabel ?? props.label ?? ''
  const label = () => (props.accessibilityLabel === undefined ? props.text : props.label ?? props.text) || undefined
  // 点了以后计数会先清零：退场期间留着原来的字，不缩成圆钮再消失
  const shown = () => (props.visible ? { action: action(), label: label() } : null)
  return (
    <Presence when={shown()}>
      {(face, leave) => {
        const name = () => (face().label && !face().action.includes(face().label!) ? joinText([face().label, face().action]) : face().action)
        const tip = () => (face().label === face().action ? undefined : face().action)
        // 来了新消息，圆钮换成带字的（或反过来）：焦点在上面时交给换上来的那颗；已经移走的不抢回来
        let focused = false
        const pass = passFocus(() => props.returnFocus?.())
        const adopt = (node: ViewRef) => {
          if (focused) requestAnimationFrame(() => node.focus())
        }
        return (
          <View class={`absolute left-0 right-0 items-center ${props.class ?? ''}`} style={{ bottom: props.bottomOffset ?? 12, pointerEvents: 'box-none' }}
            onFocusIn={() => { focused = true; pass.onFocusIn?.() }} onFocusOut={() => { focused = false; pass.onFocusOut?.() }}>
            <PopLayer leave={leave} class="items-center">
              <If when={face().label} else={
                <IconButton testID={props.testID} variant="float" size="md" round icon="arrow-down" label={face().action} viewRef={adopt} onPress={() => props.onPress()} />
              }>
                <Button
                  testID={props.testID}
                  labelTestID={props.labelTestID}
                  variant="float"
                  size="md"
                  round
                  icon="arrow-down"
                  iconColor="muted-foreground"
                  accessibilityLabel={name()}
                  tooltip={tip()}
                  viewRef={adopt}
                  onPress={() => props.onPress()}
                >
                  {face().label}
                </Button>
              </If>
            </PopLayer>
          </View>
        )
      }}
    </Presence>
  )
}

export type ChatTimelineSkeletonProps = {
  /** 初次加载显示三条交错消息，加载更早记录时只占一行。 */
  variant?: 'initial' | 'earlier'
  /** 根节点的布局类（外边距），不改颜色 */
  class?: string
  /** 给浮动的标题栏或输入框留出间距。 */
  style?: StyleProp<ViewStyle>
  /** 占位区的 testID；里面几块是 `${testID}-first`、`-outgoing`、`-last`，头像再加 `-avatar`，组头再加 `-header` */
  testID?: string
}

/**
 * 消息流的加载占位；开始和结束加载的时机由调用方决定。
 * 内边距、头像、组头、气泡高和圆角都和气泡消息流（ChatMessage）一样：对方在左、我方在右，数据到了不跳。
 * 整块一起脉动，读屏只报一次「加载中…」
 */
export function ChatTimelineSkeleton(props: ChatTimelineSkeletonProps) {
  const partID = (part: string) => props.testID ? `${props.testID}-${part}` : undefined
  const earlier = () => props.variant === 'earlier'
  const row = (part: string, width: string, options: { outgoing?: boolean; header?: boolean; lines?: number } = {}) => (
    <View class={options.outgoing ? 'flex-row-reverse' : 'flex-row'} style={{ gap: AVATAR_GAP }}>
      <Skeleton testID={partID(`${part}-avatar`)} pulse={false} class="w-8 h-8 rounded-full shrink-0" />
      <View class="shrink min-w-0" classList={{ 'items-end': options.outgoing === true }}>
        <If when={options.header}>
          <View class="justify-center pb-1" style={{ height: BUBBLE_HEADER }}>
            <Skeleton testID={partID(`${part}-header`)} pulse={false} class="w-18 h-3" />
          </View>
        </If>
        <Skeleton testID={partID(part)} pulse={false} class={`${width} max-w-full`} style={{ height: BUBBLE_LINE_BOX + BUBBLE_LINE * ((options.lines ?? 1) - 1), borderRadius: BUBBLE_RADIUS }} />
      </View>
    </View>
  )
  return (
    <View
      testID={props.testID}
      accessible
      accessibilityLabel={uiText('ui.panel_loading.label')}
      accessibilityState={{ busy: true }}
      class={`motion-safe:animate-pulse ${props.class ?? ''}`}
      classList={{ 'flex-1 justify-end py-(--space-panel)': !earlier(), 'py-2': earlier() }}
      style={[{ gap: GROUP_GAP, paddingLeft: MESSAGE_INSET, paddingRight: MESSAGE_INSET, ...LOOP_STYLE }, props.style]}
    >
      <If when={earlier()} else={
        <>
          {row('first', 'w-55', { header: true })}
          {row('outgoing', 'w-70', { outgoing: true, header: true, lines: 2 })}
          {row('last', 'w-40', { header: true })}
        </>
      }>
        {row('first', 'w-45')}
      </If>
    </View>
  )
}
