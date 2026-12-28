import { Text, View, token } from 'nsh'
import type { JSX } from 'nsh'
import { Icon } from '../Icon'
import type { ColorToken } from '../Icon'
import { IconButton } from '../IconButton'
import { textTooltip } from '../HelpTip'
import { FOCUS_RING, POINTER } from '../motion'
import { TRANSITION } from '../motionTokens'
import { TOUCH, TEXT_SIZE } from '../textSize'
import { joinText, uiText } from '../../text'
import { chatAccent } from './ChatBubble'
import type { ChatSide } from './ChatMessage'
import { usePressBlock } from '../pressArea'

export type ChatReplyReferenceProps = {
  /**
   * message：气泡里的原消息摘要，激活时调用 onPress；
   * composer：输入区上方「回复 某人：…」条，带取消
   */
  variant?: 'message' | 'composer'
  /** 原消息作者 */
  author?: string
  /** 引用所在气泡的一侧，未传 color 时决定竖线颜色 */
  side?: ChatSide
  /** message 变体左侧竖线的颜色，通常取原作者的头像色号。作者和摘要使用中性文字色 */
  color?: ColorToken
  /** 原消息摘要（文字、文件名）；图片等用 leading 放缩略图，可不给 */
  preview?: string
  /** 摘要前的缩略图或类型图标（message 变体） */
  leading?: JSX.Element
  /** composer 变体作者前的动词，如「回复」 */
  prefix?: string
  /** message 变体的原消息不可查看时禁用点击，桌面用 disabledHint 提示原因 */
  disabled?: boolean
  disabledHint?: string
  /** message 变体的跳转操作说明，用于悬停提示和默认读屏名 */
  openHint?: string
  onPress?: () => void
  /** composer 变体的取消 */
  onDismiss?: () => void
  dismissLabel?: string
  accessibilityLabel?: string
  /** message 的操作在根节点，竖线为 `${testID}-mark`。composer 的可点区为 `${testID}-open`、取消钮为 `${testID}-dismiss`。摘要为 `${testID}-text` */
  testID?: string
  class?: string
}

/** 气泡引用与输入区引用条；查看上下文、定位原消息和取消引用由应用处理。 */
export function ChatReplyReference(props: ChatReplyReferenceProps) {
  const sub = (name: string) => (props.testID ? `${props.testID}-${name}` : undefined)
  const color = () => props.color ?? chatAccent(props.side ?? 'incoming')
  const interactive = () => !!props.onPress && !props.disabled
  const block = usePressBlock(() => !!props.onPress && props.disabled === true)
  const hint = () => props.disabled ? props.disabledHint : props.onPress ? props.openHint : undefined
  const messageLabel = () => {
    if (props.accessibilityLabel != null || !props.onPress) return props.accessibilityLabel
    const description = hint()
    return joinText([props.author, props.preview, description === props.preview ? undefined : description].filter((part): part is string => !!part))
  }
  return (
    <If
      when={props.variant === 'composer'}
      else={
        <View
          ref={block}
          // 只读引文保留原文字的可访问性，不产生空的键盘停靠点。
          role={props.onPress ? 'button' : undefined}
          testID={props.testID}
          focusable={interactive()}
          accessibilityLabel={messageLabel()}
          disabled={props.disabled}
          tooltip={textTooltip(hint())}
          onPress={interactive() ? () => props.onPress?.() : undefined}
          class={`self-stretch min-w-0 max-w-full flex-row items-center gap-2 ${TOUCH ? 'min-h-11' : ''} ${interactive() ? `group active:opacity-70 ${FOCUS_RING} ${POINTER} ${TRANSITION.fade}` : ''} ${props.class ?? ''}`}
        >
          <View testID={sub('mark')} class="w-0.5 my-0.5 rounded-full shrink-0 self-stretch" style={{ backgroundColor: token(color()) as string }} />
          {props.leading}
          <View class={`flex-1 min-w-0 ${TOUCH ? 'gap-0.5' : 'flex-row items-center gap-1.5'}`}>
            <If when={props.author}>
              {(name) => (
                <Text testID={sub('author')} class={`${TEXT_SIZE.small} font-medium text-text-secondary truncate`}
                  style={{ maxWidth: !TOUCH && props.preview ? '40%' : '100%' }}>
                  {name()}
                </Text>
              )}
            </If>
            <If when={props.preview}>
              {(text) => (
                <Text testID={sub('text')} class={`${TEXT_SIZE.small} shrink min-w-0 text-muted-foreground truncate ${interactive() ? 'group-hover:text-foreground' : ''}`}>
                  {text()}
                </Text>
              )}
            </If>
          </View>
        </View>
      }
    >
      <View testID={props.testID} class={`flex-row items-center gap-2 ${TOUCH ? 'min-h-11' : 'h-7'} pl-2.5 pr-1 rounded-lg bg-secondary ${props.class ?? ''}`}>
        <Icon name="reply" size={13} color="muted-foreground" />
        <View
          role={props.onPress ? 'button' : undefined}
          testID={sub('open')}
          accessibilityLabel={props.accessibilityLabel ?? [props.prefix, props.author].filter(Boolean).join(' ')}
          onPress={props.onPress ? () => props.onPress?.() : undefined}
          class={`flex-1 min-w-0 ${TOUCH ? 'min-h-11 justify-center' : 'flex-row items-center gap-1'} rounded-sm ${TRANSITION.fade} ${props.onPress ? `active:opacity-70 ${FOCUS_RING} ${POINTER}` : ''}`}
        >
          <Text class={`${TEXT_SIZE.small} text-muted-foreground ${TOUCH ? 'truncate' : 'shrink-0'}`}>{`${[props.prefix, props.author].filter(Boolean).join(' ')}:`}</Text>
          <Text testID={sub('text')} class={`${TEXT_SIZE.small} text-text-secondary ${TOUCH ? '' : 'flex-1'} truncate`}>
            {props.preview ?? ''}
          </Text>
        </View>
        <If when={props.onDismiss}>
          <IconButton icon="close" label={props.dismissLabel ?? uiText('ui.chat.cancel_reply')} testID={sub('dismiss')} onPress={() => props.onDismiss?.()} />
        </If>
      </View>
    </If>
  )
}
