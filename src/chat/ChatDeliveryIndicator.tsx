import { TOUCH } from '../textSize'
import { View } from 'nsh'
import { Icon } from '../Icon'
import { textTooltip } from '../HelpTip'
import { FOCUS_RING, PRESS, POINTER } from '../motion'
import { TRANSITION } from '../motionTokens'
import { usePressBlock } from '../pressArea'

export type ChatDeliveryStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed'

export type ChatDeliveryIndicatorProps = {
  status: ChatDeliveryStatus
  /** 状态说明（读屏名与悬停提示）：「发送中」「已发送」「已读」；失败时是失败原因 */
  label: string
  /** 失败时点了重发；不给或 retryDisabled 时不可点，但红色标识仍是实色（不跟着淡到 40%） */
  onRetry?: () => void
  retryDisabled?: boolean
  /** 可重试时的读屏名，如「重试」。未设置或不可重试时读 label */
  retryLabel?: string
  /** sm 用在气泡旁（ChatBubble status，气泡内侧对着最后一行，图标 14）；默认 md（图标 16） */
  size?: 'sm' | 'md'
  testID?: string
}

/**
 * 我方消息的送达状态（coss ChatDeliveryIndicator）：发送中转圈、已发送单勾、已送达双勾（灰）、已读双勾（我方气泡强调色）、失败红色感叹号。
 * 状态怎么来（含按客户新消息推定已读）由应用决定
 */
export function ChatDeliveryIndicator(props: ChatDeliveryIndicatorProps) {
  const glyph = () => (props.size === 'sm' ? 14 : 16)
  // sm 贴我方气泡的左侧。状态切换时固定槽宽，触控热区朝外扩到 44，右边只用气泡前的 6pt 间隔。
  const box = () => (props.size === 'sm' ? (TOUCH ? 'w-5 h-5' : 'w-4 h-4') : TOUCH ? 'w-11 h-11' : 'w-5 h-5')
  const canRetry = () => !!props.onRetry && !props.retryDisabled
  const block = usePressBlock(() => props.status === 'failed' && !canRetry())
  const icon = () => (props.status === 'sending' ? 'loader' : props.status === 'sent' ? 'check' : 'check-check')
  return (
    <If
      when={props.status === 'failed'}
      else={
        <View testID={props.testID} accessible accessibilityLabel={props.label} tooltip={textTooltip(props.status === 'sending' ? undefined : props.label)} class={`self-center items-center justify-center ${props.size === 'sm' ? box() : ''}`}>
          <Icon name={icon()} size={glyph()} color={props.status === 'read' ? 'bubble-self-accent' : 'muted-foreground'} />
        </View>
      }
    >
      <View
        ref={block}
        role="button"
        testID={props.testID}
        accessibilityLabel={canRetry() ? props.retryLabel ?? props.label : props.label}
        tooltip={textTooltip(props.label)}
        disabled={!canRetry()}
        onPress={() => props.onRetry?.()}
        hitSlop={props.size === 'sm' && TOUCH ? { top: 12, bottom: 12, left: 18, right: 6 } : 2}
        class={`self-center shrink-0 ${box()} items-center justify-center rounded-full hover:bg-hover-tint active:bg-selected-tint ${TRANSITION.state} ${PRESS} ${FOCUS_RING} ${POINTER}`}
      >
        <Icon name="warning" size={glyph()} color="destructive" />
      </View>
    </If>
  )
}
