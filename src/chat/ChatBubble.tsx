import { Text, View, platform, reduceMotion, token } from 'nsh'
import type { JSX } from 'nsh'
import { textTooltip } from '../HelpTip'
import type { ColorToken } from '../Icon'
import { mixHex } from '../surface'
import { FOCUS_RING, POINTER } from '../motion'
import type { ChatSide } from './ChatMessage'
import { TEXT_SIZE, TOUCH } from '../textSize'
import { SeparatedText } from '../SeparatorDot'
import { BUBBLE_LINE_BOX, BUBBLE_PX, bubbleCorners, bubbleJoin } from './bubbleMetrics'
import { BubbleLocateContext } from './bubbleLocate'
import { LocateRing } from './LocateRing'
import type { CornerRadii } from '../touch/Menu'

/** compact 气泡四角同一档圆角 */
const COMPACT_RADIUS = TOUCH ? 14 : 10

export type ChatBubbleProps = {
  side: ChatSide
  /**
   * 在一组里的位置：first 是组首，气泡外上方写组头（名字，时间按 timePlacement）；组内其余气泡不写。
   * 相邻消息靠发送人的角收小。first、last 都不给时视为独立消息，四角完整，也写组头
   */
  first?: boolean
  last?: boolean
  /**
   * filled（默认）是左右气泡：对方用中性底 bubble-other，我方用皮肤的浅色或深色 bubble-self；消息流不铺底色；
   * attachment 放文件行、音视频、卡片消息：同 filled 的底与内边距，内容直接就是气泡内容（不再嵌一层卡片）；
   * compact 缩小纵向内边距并保留 1pt 描边；media 的单张图片铺到气泡边缘，和正文共用成组圆角
   */
  variant?: 'filled' | 'attachment' | 'compact' | 'media'
  /** 组头里的名字（正文色、中等字重），在气泡外上方；只在组首给。自己发的由应用写「我」 */
  author?: string
  authorTestID?: string
  /**
   * 名字后的发送方角色，名字与角色之间画分隔圆点（名字、圆点、AI）：只给靠位置分不出来的角色（AI、系统这类和坐席同在我方一侧、不是真人坐席的），
   * 客户、坐席由位置区分。只跟着 author 显示；角色由应用按发送方枚举给，不按名字推断
   */
  authorTag?: string
  authorTagTestID?: string
  /**
   * 引用块（ChatReplyReference）：在正文之上，单独占一行、撑满气泡的内容宽。没有引用时不给（给了就留出与正文的间距）
   */
  quote?: JSX.Element
  /** 当前句。传入后切换时保留相同的描边宽度 */
  current?: boolean
  /** 提供时可用鼠标、Return 或 Space 激活 */
  onPress?: () => void
  accessibilityLabel?: string
  tooltip?: string
  /**
   * 自定义描边颜色类（如 `border-brand`）：给了就沿气泡边描这一圈。描边画在气泡边上、不占位，
   * 不改气泡尺寸，结果晚到也不重排；compact 本来就有描边，只换颜色
   */
  borderClass?: string
  /** 时间（应用格式化，如「18:06」），写在哪由 timePlacement 定 */
  time?: string
  /**
   * header（默认）写在组头里，只有组首显示，组内其余气泡悬停看 timeTooltip；
   * beside 每条都写在气泡外、朝消息区中间的一侧，对着气泡最后一行，我方排在送达状态外侧（「18:06 ✓✓ 气泡」），组头只留名字
   */
  timePlacement?: 'header' | 'beside'
  /** 完整时间（含秒）：时间的悬停提示；气泡没有写出时间时，悬停气泡本身就提示它 */
  timeTooltip?: string
  timeTestID?: string
  /** 送达状态（ChatDeliveryIndicator size="sm"），在气泡外朝消息区中间的一侧、对着气泡最后一行，只给我方消息 */
  status?: JSX.Element
  testID?: string
  /**
   * 包住气泡面（不含组头、气泡旁的时间和送达状态）的一层，给长按菜单这类要以气泡本身为对象的包装用：iOS 系统上下文菜单只浮起气泡、按气泡的圆角裁剪，名字和时间不跟着浮起。
   * 包装要把收到的 class（气泡面在行里的伸缩约束）放到自己最外层
   */
  wrapSurface?: (surface: JSX.Element, layoutClass: string) => JSX.Element
  children: JSX.Element
}

/** 气泡里文字的颜色：我方跟随 bubble-self 底，当前句用普通前景。variant 保留给调用方传，各变体的字都直接排在气泡底上 */
export function chatTextClass(side: ChatSide, current = false, _variant?: ChatBubbleProps['variant']): string {
  if (side !== 'outgoing' || current) return 'text-foreground'
  return 'text-bubble-self-foreground'
}

/** 引用竖线未指定原作者色时，按气泡所在侧选择默认色 */
export function chatAccent(side: ChatSide): ColorToken {
  return side === 'outgoing' ? 'bubble-self-accent' : 'bubble-other-accent'
}

/** 将指定颜色以 10% 混入气泡底色，供自定义内容使用。内置引文直接排在气泡底色上 */
export function chatTint(side: ChatSide, color: ColorToken): string {
  return mixHex(token(side === 'outgoing' ? 'bubble-self' : 'bubble-other') as string, token(color) as string, 0.1)
}

/** 决定气泡外形的几个属性（与 ChatBubble 的同名 props 一致）：bubbleRadii 按它算 */
export type BubbleShape = Pick<ChatBubbleProps, 'side' | 'first' | 'last' | 'variant'>

/**
 * 气泡外层四个角的圆角，与 ChatBubble 画出来的一致（compact 四角同一档，其余按 bubbleCorners 只收紧发送人一侧相邻的角）。
 * 给要贴着气泡外形画东西的地方用（长按菜单只留亮气泡时，压暗层沿这四个角绕开）
 */
export function bubbleRadii(props: BubbleShape): CornerRadii {
  if ((props.variant ?? 'filled') === 'compact') {
    const r = COMPACT_RADIUS
    return { borderTopLeftRadius: r, borderTopRightRadius: r, borderBottomLeftRadius: r, borderBottomRightRadius: r }
  }
  return bubbleCorners(props.side === 'outgoing', props.first, props.last)
}

/**
 * iOS 系统上下文菜单浮起包装里的气泡时，按气泡图层的遮罩裁轮廓：成组收角的过渡裁剪（clip-path 只圆靠发送人一侧的下角）会被当成整个轮廓，另外三个角露出方角白底（FINDINGS 183）。
 * 有包装时 iOS 不挂这段过渡，直接用圆角
 */
const IOS = platform.os === 'ios'

/** 气泡面在行里的伸缩约束：wrapSurface 包了一层时由包装的最外层接着 */
const SURFACE_LAYOUT = 'shrink min-w-0 max-w-full'

/**
 * 消息气泡：桌面圆角 16、触控圆角 18，连续消息仅在发送人一侧收紧相邻的角。
 * 组首（first，或不成组的单独一条）在气泡外上方写一行组头：对方「名字 时间」靠左，我方「时间 名字」靠右；气泡里只有引用和正文。
 * 组头与气泡的发送人一侧外沿对齐。组内其余气泡悬停时显示完整时间（timeTooltip）。timePlacement="beside" 时组头只写名字，每条的时间在气泡旁。
 * 送达状态和气泡旁的时间在气泡朝消息区中间的一侧，对齐最后一行。
 */
export function ChatBubble(props: ChatBubbleProps) {
  const outgoing = () => props.side === 'outgoing'
  const variant = () => props.variant ?? 'filled'
  // 在 ChatMessage 里时，定位描边由气泡自己画、只圈气泡（bubbleLocate）
  const locate = BubbleLocateContext()
  locate?.claim()
  const beside = () => props.timePlacement === 'beside'
  // TouchChatMessage 留有至少 20% 的对侧空白，窄消息流（compact）留有三分之一，足够放下时间和状态，不挤窄气泡。
  // 单独使用的 ChatBubble 没有这段留白，仍在行内占位。
  const outsideAside = () => !!locate && (TOUCH || (beside() && locate.compact?.() === true))
  // 组头：组首，或不成组（first、last 都没给）的单独一条；组内其余气泡不写
  const headed = () => props.first === true || (props.first === undefined && props.last === undefined)
  const showHeader = () => headed() && !!(props.author || (props.time && !beside()))
  // 自定义描边：沿气泡边画一圈不占位的框（compact 自带描边，直接换颜色）
  const ring = () => (variant() === 'compact' || props.current ? '' : (props.borderClass ?? ''))
  const border = () => {
    // 选中（可选的气泡）：1pt control-border 勾出整个气泡，底色比悬停深一档（2026-11-27 组件交互复评）
    if (props.current) return 'border border-control-border'
    if (variant() === 'compact') return `border ${props.borderClass ?? 'border-border'}`
    return props.current !== undefined ? 'border border-transparent' : ''
  }
  const fill = () => (props.current ? 'bg-secondary-pressed' : outgoing() ? 'bg-bubble-self' : 'bg-bubble-other')
  const corners = (outset = 0) => variant() === 'compact'
    ? { borderRadius: COMPACT_RADIUS + outset }
    : bubbleCorners(outgoing(), props.first, props.last, outset)
  const mediaCorners = () => props.quote ? { ...corners(), borderTopLeftRadius: 0, borderTopRightRadius: 0 } : corners()
  const liftedByMenu = IOS && !!props.wrapSurface
  const shape = () => {
    // 焦点环和定位圈都在气泡外，不能被过渡轮廓裁掉。
    if (props.last === undefined || variant() === 'compact' || props.onPress || props.current !== undefined
      || locate?.flash() || ring() || reduceMotion() || liftedByMenu) return corners()
    return { ...corners(), ...bubbleJoin(outgoing(), props.last) }
  }
  const surface = () => {
    if (variant() === 'media') return fill()
    const padding = variant() === 'compact' && !TOUCH ? 'px-3' : BUBBLE_PX
    return `${padding} ${variant() === 'compact' ? 'py-1.5' : TOUCH ? 'py-2.5' : 'py-2'} ${fill()}`
  }
  const stamp = () => (
    <If when={props.time}>
      {(time) => (
        <View class="shrink-0" tooltip={textTooltip(props.timeTooltip)}>
          <Text testID={props.timeTestID} class={`${TEXT_SIZE.caption} whitespace-nowrap tabular-nums text-muted-foreground`}>
            {time()}
          </Text>
        </View>
      )}
    </If>
  )
  // 组头：名字（正文色、中等字重）与时间（说明色）一行，名字长先截名字；角色前画分隔圆点，整段保留。
  const header = () => (
    <View testID={props.testID ? `${props.testID}-header` : undefined} class="flex-row items-center gap-1.5 min-w-0 max-w-full pb-1" classList={{ 'self-end flex-row-reverse': outgoing(), 'self-start': !outgoing() }}>
      <If when={props.author}>
        {(author) => (
          <View class="flex-row items-center gap-1 min-w-0 shrink">
            <Text testID={props.authorTestID} class={`${TEXT_SIZE.small} font-medium text-foreground truncate shrink min-w-0`}>
              {author()}
            </Text>
            <If when={props.authorTag}>
              {(tag) => <SeparatedText testID={props.authorTagTestID} leading class={`${TEXT_SIZE.small} shrink-0 text-muted-foreground`} parts={[tag()]} />}
            </If>
          </View>
        )}
      </If>
      <If when={!beside()}>{stamp()}</If>
    </View>
  )
  const quote = (pad: string) => (
    <If when={props.quote}>
      <View class={`self-stretch mb-2 ${pad}`}>{props.quote}</View>
    </If>
  )
  // 没有写出时间的气泡：悬停气泡看完整时间
  const tip = () => props.tooltip ?? (showHeader() || beside() ? undefined : props.timeTooltip)
  const surfaceView = () => (
    <View testID={props.testID} ref={(node) => locate?.bubbleRef?.(node)} role={props.onPress ? 'button' : undefined}
      focusable={props.onPress ? true : undefined} accessibilityLabel={props.accessibilityLabel}
      accessibilityState={props.current === undefined ? undefined : { selected: props.current }}
      tooltip={textTooltip(tip())} onPress={props.onPress}
      style={shape()}
      class={`relative ${SURFACE_LAYOUT} ${surface()} ${border()} ${props.onPress ? `${FOCUS_RING} ${POINTER}` : ''}`}>
      <If when={variant() === 'media'}>
        {quote(`${BUBBLE_PX} ${TOUCH ? 'mt-2.5' : 'mt-2'}`)}
        <View
          class="relative min-w-0 max-w-full overflow-hidden"
          style={mediaCorners()}
        >
          {props.children}
          {/* 让浅色截图和页面底分开，描边不占图片尺寸，也不挡预览操作。 */}
          <View class="absolute inset-0 border border-border/60" style={{ ...mediaCorners(), pointerEvents: 'none' }} />
        </View>
      </If>
      <If when={variant() !== 'media'}>
        {quote('')}
        <View class="min-w-0 max-w-full">{props.children}</View>
      </If>
      <If when={locate?.flash()}>
        <LocateRing testID={locate?.testID()} hug corners={corners(2)} />
      </If>
      <If when={ring()}>
        <View testID={props.testID ? `${props.testID}-ring` : undefined} class={`absolute border ${ring()}`} style={{ ...corners(), left: 0, right: 0, top: 0, bottom: 0, pointerEvents: 'none' }} />
      </If>
    </View>
  )
  return (
    <View class="min-w-0 max-w-full" classList={{ 'items-end': outgoing(), 'items-start': !outgoing() }}>
      <If when={showHeader()}>{header()}</If>
      <View class="relative flex-row items-end gap-1.5 min-w-0 max-w-full" classList={{ 'flex-row-reverse': !outgoing() }}>
        {/* 时间、送达状态在气泡朝消息区中间的一侧，不进气泡；在单行气泡高的盒子里居中贴底，对着气泡最后一行 */}
        <If when={props.status || (beside() && props.time)}>
          <View
            class="shrink-0 flex-row items-center gap-1.5"
            classList={{ 'flex-row-reverse': !outgoing(), 'absolute bottom-0': outsideAside(), 'pr-1.5': outsideAside() && outgoing(), 'pl-1.5': outsideAside() && !outgoing() }}
            style={{ height: BUBBLE_LINE_BOX, right: outsideAside() && outgoing() ? '100%' : undefined, left: outsideAside() && !outgoing() ? '100%' : undefined }}
          >
            <If when={beside()}>{stamp()}</If>
            {props.status}
          </View>
        </If>
        {props.wrapSurface ? props.wrapSurface(surfaceView(), SURFACE_LAYOUT) : surfaceView()}
      </View>
    </View>
  )
}
