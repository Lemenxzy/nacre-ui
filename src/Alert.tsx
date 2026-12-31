import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { IconSwap } from './motion'
import type { IconName } from './Icon'
import { STATUS_ICONS, statusIconColor } from './StatusIcon'
import { IconButton } from './IconButton'
import { uiText } from '../text'
import { controlGap, controlHeight, themedRadius } from './controlMetrics'
import { passFocus } from './focusMemory'
import { TEXT_SIZE, TOUCH } from './textSize'
import { present, slot } from './slot'

/** 语气：neutral 一般说明，info 提醒，success 已完成，warning 结果不完整或要留意，destructive 失败 */
export type AlertTone = 'neutral' | 'info' | 'success' | 'warning' | 'destructive'

/** 读屏宣读：polite 等读屏空闲时读，assertive 立即打断（role="alert"），off 不宣读 */
export type AlertAnnounce = 'polite' | 'assertive' | 'off'

export type AlertProps = {
  /**
   * 语气，按严重程度选，不同程度别都用 warning
   * @default 'neutral'
   */
  tone?: AlertTone
  /** 一行粗体标题；有标题时正文降为次要色，操作放在正文下面 */
  title?: string
  /** 正文：一句话文案，或自己排的文字节点；长了换行 */
  children?: JSX.Element
  /** 行首图标，默认按语气取（同 StatusIcon）：说明是 i，成功是勾，警告是三角，出错是圆圈感叹号 */
  icon?: IconName
  /** 操作按钮（库的 Button，sm 用 xs、md 用 sm）：没有标题时在右侧，有标题时在正文下面；手机上默认在正文下面 */
  actions?: JSX.Element
  /**
   * 操作的排法：default 桌面放在正文右侧、手机放在正文下面；inline 手机上也放在正文右侧、整条一行：一句短文案配一个短按钮（吸顶区的状态横幅），
   * 文案长了照常换行，按钮垂直居中。桌面两者相同；有 title 时操作总在正文下面
   * @default 'default'
   */
  variant?: 'default' | 'inline'
  /**
   * 已弃用，改用 `variant="inline"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 variant 为准。
   * @deprecated 用 `variant="inline"`
   */
  inline?: boolean
  /**
   * 行尾给一个关闭钮，点了调 onDismiss；提示条显不显示由调用方决定
   * @default false
   */
  dismissible?: boolean
  /** 点了关闭钮 */
  onDismiss?: () => void
  /** 关闭钮的读屏名，默认「关闭」 */
  dismissLabel?: string
  /** 用键盘按了关闭钮或操作按钮、提示条跟着收掉时，焦点交给谁：接着要用的那个控件。不给的话焦点没了着落，下一次 Tab 从窗口开头走起 */
  returnFocus?: () => { focus(): void } | undefined
  /** 出现与内容变化时读屏怎么宣读；默认 destructive 是 assertive，其余 polite */
  announce?: AlertAnnounce
  /**
   * xs 嵌入卡内，无底色和内边距；sm 用在窄栏，md 为页面级
   * @default 'md'
   */
  size?: 'xs' | 'sm' | 'md'
  /**
   * inverse 放在主色实底上，图标、文字与关闭钮统一使用对应的前景色
   * @default 'default'
   */
  surface?: 'default' | 'inverse'
  /** 根节点的测试标识；标题是 `${testID}-title`，正文 `${testID}-text`，关闭钮 `${testID}-dismiss` */
  testID?: string
  /** 根节点的布局类（外边距、宽度） */
  class?: string
}

const FILL: Record<AlertTone, string> = {
  neutral: 'bg-secondary',
  info: 'bg-info/10',
  success: 'bg-success/10',
  warning: 'bg-warning/10',
  destructive: 'bg-destructive/10',
}

const SIZE = {
  xs: { gap: 4, frame: '', end: '', dismiss: '2xs' },
  sm: { gap: 8, frame: 'pl-(--control-px-sm) py-1.5 rounded-(--r-control-sm)', end: 'pr-1.5', dismiss: '2xs' },
  md: { gap: 8, frame: 'pl-(--control-px-md) py-2 rounded-(--r-control-md)', end: 'pr-2', dismiss: 'xs' },
} as const
/** 行尾是带框的按钮时离右边 12：靠得更近，按钮的圆角和条子的圆角会一大一小挤在一起 */
const ACTION_END = 'pr-3'

/**
 * 状态提示条：放在内容流里、一直在的说明（加载失败、结果被截断、未匹配、冲突、邀评提示）。
 * 淡语气底 + 图标 + 文字 + 可选操作。语气只染底和图标，字一律中性色（ADR 0121）；不浮起、不自动消失。几秒就该消失的结果用 toast，要用户做决定用对话框。
 */
export function Alert(props: AlertProps) {
  const children = slot(() => props.children)
  const tone = () => props.tone ?? 'neutral'
  const size = () => SIZE[props.size ?? 'md']
  const gap = () => controlGap(props.size ?? 'md', size().gap)
  const inverse = () => props.surface === 'inverse'
  const fill = () => props.size === 'xs' ? '' : inverse() ? 'bg-primary-foreground/15' : FILL[tone()]
  const foreground = () => inverse() ? 'text-primary-foreground' : 'text-foreground'
  const announce = (): AlertAnnounce => props.announce ?? (tone() === 'destructive' ? 'assertive' : 'polite')
  const live = () => {
    const mode = announce()
    return mode === 'off' ? 'none' : mode
  }
  const titled = () => !!props.title
  // variant 优先，没给时兼容已弃用的 inline
  const inline = () => (props.variant ?? (props.inline ? 'inline' : 'default')) === 'inline'
  // 竖排与横排各放一处：换排法时重建一份放到新位置，不把同一棵子树挪来挪去（排法由 inline、title 和端决定）
  const actions = slot(() => (inline(), titled(), props.actions))
  // 手机上只有带操作时才竖排（操作排在文字下面）；没有操作的提示条是一行图标 + 文字，不留竖排的上下大内边距
  const stacked = () => (TOUCH && !inline() && present(actions())) || titled()
  // 手机关闭钮（sm 36）对齐首行中线：首行高 24（标题 body 或正文 smallLoose 的 22 加上 py-0.5），钮往上挪半个差值，下沿同样收回，不撑高
  const dismissOffset = () => {
    const first = (props.size ?? 'md') === 'md' && !titled() ? 2 + 11 : 12
    return first - controlHeight('sm') / 2
  }
  // 桌面有标题时关闭钮对着标题那一行（行高 18）：钮比行高的挪上去，比行矮的往下让，下沿同样收回，不撑高
  const titleOffset = () => (18 - (size().dismiss === 'xs' ? 24 : 16)) / 2
  const dismissShift = () => {
    if (props.size === 'xs') return undefined
    if (TOUCH) return inline() ? undefined : dismissOffset()
    return titled() ? titleOffset() : undefined
  }
  const pass = passFocus(() => props.returnFocus?.())
  const frame = () => {
    if (props.size === 'xs') return ''
    if (TOUCH) return `pl-(--control-px-sm) pr-2 ${stacked() ? 'py-3' : 'py-2'}`
    return `${size().frame} ${!stacked() && present(actions()) && !props.dismissible ? ACTION_END : size().end}`
  }
  return (
    <View
      {...pass}
      testID={props.testID}
      role={announce() === 'assertive' ? 'alert' : undefined}
      accessibilityLiveRegion={live()}
      style={TOUCH && props.size !== 'xs' ? { gap: controlGap('sm', 8), borderRadius: themedRadius(14) } : { gap: gap() }}
      class={`flex-row ${stacked() || (TOUCH && props.size !== 'xs' && !inline()) ? 'items-start' : 'items-center'} ${frame()} ${fill()} ${props.class ?? ''}`}
    >
      <View class="flex-1 min-w-0 flex-row items-start" style={{ gap: gap() }} classList={{ 'py-0.5': (props.size ?? 'md') === 'md' && !titled() }}>
        <View class={`shrink-0 justify-center ${TOUCH ? 'h-6' : 'h-4.5'}`}>
          <IconSwap name={props.icon ?? STATUS_ICONS[tone()]} size={TOUCH ? 18 : 14} color={inverse() ? 'primary-foreground' : statusIconColor(tone())} />
        </View>
        <View class="flex-1 min-w-0 gap-0.5">
          <If when={props.title}>
            {(title) => (
              <Text testID={props.testID ? `${props.testID}-title` : undefined} class={`${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.smallLoose} font-semibold ${foreground()}`}>
                {title()}
              </Text>
            )}
          </If>
          <If when={present(children())}>
            <Text testID={props.testID ? `${props.testID}-text` : undefined} class={`${!TOUCH && props.size === 'xs' ? 'text-caption leading-4.5' : TEXT_SIZE.smallLoose} ${titled() && !inverse() ? 'text-text-secondary' : foreground()}`}>
              {children() as JSX.Element}
            </Text>
          </If>
          <If when={stacked() && present(actions())}>
            <View class="flex-row flex-wrap gap-2 mt-1.5">{actions() as JSX.Element}</View>
          </If>
        </View>
      </View>
      <If when={!stacked() && present(actions())}>
        <View class="shrink-0 flex-row items-center gap-2">{actions() as JSX.Element}</View>
      </If>
      <If when={props.dismissible}>
        <View class="shrink-0" style={dismissShift() === undefined ? undefined : { marginTop: dismissShift(), marginBottom: dismissShift() }}>
          <IconButton
            testID={props.testID ? `${props.testID}-dismiss` : undefined}
            icon="close"
            size={TOUCH ? 'sm' : size().dismiss}
            surface={inverse() ? 'inverse' : 'card'}
            iconColor={inverse() ? 'primary-foreground' : 'muted-foreground'}
            label={props.dismissLabel ?? uiText('ui.common.close')}
            onPress={() => props.onDismiss?.()}
          />
        </View>
      </If>
    </View>
  )
}
