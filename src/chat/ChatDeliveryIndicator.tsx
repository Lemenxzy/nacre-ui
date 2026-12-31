import { View, signal } from 'nsh'
import { TOUCH } from '../textSize'
import { Icon } from '../Icon'
import { STATUS_ICONS } from '../StatusIcon'
import { textTooltip } from '../HelpTip'
import { FOCUS_OUTLINE, IconSwap, PRESS, POINTER } from '../motion'
import { TRANSITION } from '../motionTokens'
import { usePressBlock } from '../pressArea'

export type ChatDeliveryStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed'

export type ChatDeliveryIndicatorProps = {
  /** 送达状态，一种一个图形：sending 转圈，sent 单勾，delivered 双勾，read 实心圆里一个勾，failed 红色感叹号 */
  status: ChatDeliveryStatus
  /** 状态说明，当读屏名和悬停提示：「发送中」「已发送」「已读」；失败时写原因 */
  accessibilityLabel?: string
  /** @deprecated 用 `accessibilityLabel`：这段字看不见，只给读屏和悬停提示 */
  label?: string
  /** 失败时点了重发：给了才是按钮，不给就是一枚图标 */
  onRetry?: () => void
  /** 失败但这次不能重发（消息已过期、没有权限）：画成图标，不能点，原因写在 `accessibilityLabel` */
  retryDisabled?: boolean
  /** 能重发时的读屏名，如「重试」；不给时读 `accessibilityLabel` */
  retryLabel?: string
  /**
   * sm 用在气泡旁（ChatBubble 的 status，图标 14，占 16 见方，手机 20）；md 单独用（图标 16，占 20 见方）。换状态时尺寸不变
   * @default 'md'
   */
  size?: 'sm' | 'md'
  /** 根节点的布局类（外边距、self），不改颜色 */
  class?: string
  /** 根节点的 testID */
  testID?: string
}

/**
 * 我方消息的送达状态。每种状态的图形都不同，不靠颜色也分得开；换状态时格子大小不变，旁边的字不动。
 * 状态怎么来（含按客户新消息推定已读）由应用决定
 */
export function ChatDeliveryIndicator(props: ChatDeliveryIndicatorProps) {
  const small = () => props.size === 'sm'
  const glyph = () => (small() ? 14 : 16)
  const box = () => (small() && !TOUCH ? 'w-4 h-4' : 'w-5 h-5')
  // 点得到的范围：桌面 24，手机 44。手机上 sm 贴着我方气泡的左边，往外扩，右边只用气泡前的 6
  const slop = () => (small() ? (TOUCH ? { top: 12, bottom: 12, left: 18, right: 6 } : 4) : TOUCH ? 12 : 2)
  const name = () => props.accessibilityLabel ?? props.label ?? ''
  const canRetry = () => props.status === 'failed' && !!props.onRetry && !props.retryDisabled
  const block = usePressBlock(() => props.status === 'failed' && !canRetry())
  /** 键盘按下重试后按钮变回图标：焦点先留在原处，移走之后才不再停 */
  const focused = signal(false)
  const mark = () => (
    <If when={props.status === 'read'} else={
      <IconSwap
        name={props.status === 'sending' ? 'loader' : props.status === 'sent' ? 'check' : props.status === 'failed' ? STATUS_ICONS.destructive : 'check-check'}
        size={glyph()}
        color={props.status === 'failed' ? 'destructive' : 'muted-foreground'}
      />
    }>
      <View class={`rounded-full bg-bubble-self-accent items-center justify-center ${small() ? 'w-3.5 h-3.5' : 'w-4 h-4'}`}>
        <Icon name="check" size={small() ? 10 : 12} color="background" />
      </View>
    </If>
  )
  return (
    <View
      ref={block}
      role={canRetry() ? 'button' : undefined}
      testID={props.testID}
      accessible
      accessibilityLabel={canRetry() ? props.retryLabel ?? name() : name()}
      tooltip={textTooltip(props.status === 'sending' ? undefined : name())}
      focusable={canRetry() || focused()}
      onFocus={() => focused.set(true)}
      onBlur={() => focused.set(false)}
      onPress={canRetry() ? () => props.onRetry?.() : undefined}
      hitSlop={canRetry() ? slop() : undefined}
      class={`shrink-0 ${box()} items-center justify-center rounded-full ${FOCUS_OUTLINE} ${canRetry() ? `hover:bg-hover-tint active:bg-selected-tint ${TRANSITION.state} ${PRESS} ${POINTER}` : ''} ${props.class ?? ''}`}
    >
      {mark()}
    </View>
  )
}
