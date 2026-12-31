import { Text, View, token } from 'nsh'
import type { JSX } from 'nsh'
import { Icon } from '../Icon'
import type { ColorToken } from '../Icon'
import { IconButton } from '../IconButton'
import { textTooltip } from '../HelpTip'
import { passFocus } from '../focusMemory'
import { fullText } from '../fullText'
import { colonOf } from '../colon'
import { FOCUS_OUTLINE, FOCUS_OUTLINE_INSET, POINTER } from '../motion'
import { TRANSITION } from '../motionTokens'
import { TOUCH, TEXT_SIZE } from '../textSize'
import { joinText, uiText } from '../../text'
import { chatAccent } from './ChatBubble'
import type { ChatSide } from './ChatMessage'
import { usePressBlock } from '../pressArea'

/** 桌面同一行里作者名最宽 160：按气泡宽的百分比算会先把气泡撑窄、再把短名字也截掉 */
const AUTHOR_MAX = 160
/** 气泡里的引用只有一行字高，上下各补 4 到 24（component-standard.md §2 点得到的最小范围） */
const QUOTE_SLOP = { top: 4, bottom: 4, left: 0, right: 0 }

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
  /** 不可查看的原因：「原消息已过期」；disabled 时当悬停提示，也进读屏名 */
  disabledHint?: string
  /** message 变体的跳转操作说明，用于悬停提示和默认读屏名 */
  openHint?: string
  /** 点了引用：定位到原消息。message 不给时是一段不能点的文字，composer 不给时只显示不能点 */
  onPress?: () => void
  /** composer 变体的取消；不给就没有取消钮 */
  onDismiss?: () => void
  /** 取消钮的读屏名，默认「取消回复」 */
  dismissLabel?: string
  /** composer 变体用键盘取消以后，焦点交给谁：一般是输入框。不给的话焦点没了着落，下一次 Tab 从窗口开头走起 */
  returnFocus?: () => { focus(): void } | undefined
  /** 整块的读屏名；不给时读作者、摘要和 `openHint`（composer 读「回复 某人」） */
  accessibilityLabel?: string
  /** message 的操作在根节点，竖线为 `${testID}-mark`。composer 的可点区为 `${testID}-open`、取消钮为 `${testID}-dismiss`。摘要为 `${testID}-text` */
  testID?: string
  /** 根节点的布局类（外边距），不改颜色 */
  class?: string
}

/** 气泡引用与输入区引用条；查看上下文、定位原消息和取消引用由应用处理。 */
export function ChatReplyReference(props: ChatReplyReferenceProps) {
  const sub = (name: string) => (props.testID ? `${props.testID}-${name}` : undefined)
  const color = () => props.color ?? chatAccent(props.side ?? 'incoming')
  const interactive = () => !!props.onPress && !props.disabled
  const block = usePressBlock(() => !!props.onPress && props.disabled === true)
  const hint = () => props.disabled ? props.disabledHint : props.onPress ? props.openHint : undefined
  const author = fullText(() => props.author)
  const preview = fullText(() => props.preview)
  const lead = fullText(() => composerLead())
  const pass = passFocus(() => props.returnFocus?.())
  const composerLead = () => {
    const words = [props.prefix, props.author].filter(Boolean).join(' ')
    return words ? `${words}${colonOf(words)}`.trimEnd() : ''
  }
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
          hitSlop={interactive() && !TOUCH ? QUOTE_SLOP : undefined}
          // 负外边距抵消左右各 4 的点击区。self-stretch 已按气泡内容定宽，再加 max-w-full 会让文字少 8。
          class={`self-stretch min-w-0 flex-row items-center gap-2 ${TOUCH ? 'min-h-11' : ''} ${interactive() ? `group -mx-1 px-1 rounded-sm hover:bg-hover-tint active:bg-selected-tint ${FOCUS_OUTLINE_INSET} ${POINTER} ${TRANSITION.color}` : ''} ${props.class ?? ''}`}
        >
          <View testID={sub('mark')} class="w-0.5 my-0.5 rounded-full shrink-0 self-stretch" style={{ backgroundColor: token(color()) as string }} />
          {props.leading}
          <View class={`flex-1 min-w-0 ${TOUCH ? 'gap-0.5' : 'flex-row items-center gap-1.5'}`}>
            <If when={props.author}>
              {(name) => (
                // 先把作者栏限制在整行内，字本身再按 160 封顶。作者不和摘要分摊收缩，少零点几也会让三字中文名出省略号。
                <View class="shrink-0 max-w-full">
                  <Text testID={sub('author')} class={`${TEXT_SIZE.small} font-medium text-text-secondary truncate`}
                    tooltip={author.tip()} onTextLayout={author.onTextLayout}
                    style={{ maxWidth: !TOUCH && props.preview ? AUTHOR_MAX : '100%' }}>
                    {name()}
                  </Text>
                </View>
              )}
            </If>
            <If when={props.preview}>
              {(text) => (
                <Text testID={sub('text')} class={`${TEXT_SIZE.small} shrink min-w-0 text-muted-foreground truncate ${interactive() ? 'group-hover:text-foreground group-active:text-foreground' : ''}`}
                  tooltip={preview.tip()} onTextLayout={preview.onTextLayout}>
                  {text()}
                </Text>
              )}
            </If>
          </View>
        </View>
      }
    >
      <View {...pass} testID={props.testID} class={`flex-row items-center ${TOUCH ? 'min-h-11 pr-1' : 'h-7 pr-0.5'} rounded-lg bg-secondary ${props.class ?? ''}`}>
        {/* 取消钮以外整条都是可点区，悬停、按下铺满到条的边。底用 secondary 自己的两档：叠半透明的话，深色里按下时灰字到不了 4.5:1 */}
        <View
          role={props.onPress ? 'button' : undefined}
          testID={sub('open')}
          accessibilityLabel={props.accessibilityLabel ?? [props.prefix, props.author].filter(Boolean).join(' ')}
          onPress={props.onPress ? () => props.onPress?.() : undefined}
          class={`flex-1 min-w-0 self-stretch flex-row items-center gap-2 pl-2.5 pr-2 rounded-lg ${TRANSITION.color} ${props.onPress ? `hover:bg-secondary-hover active:bg-secondary-pressed ${FOCUS_OUTLINE} ${POINTER}` : ''}`}
        >
          <Icon name="reply" size={14} color="muted-foreground" />
          <View class={`flex-1 min-w-0 ${TOUCH ? 'justify-center' : 'flex-row items-center gap-1'}`}>
            <Text class={`${TEXT_SIZE.small} shrink min-w-0 text-muted-foreground truncate`} tooltip={lead.tip()} onTextLayout={lead.onTextLayout}>{composerLead()}</Text>
            <Text testID={sub('text')} class={`${TEXT_SIZE.small} text-text-secondary ${TOUCH ? '' : 'flex-1'} truncate`} tooltip={preview.tip()} onTextLayout={preview.onTextLayout}>
              {props.preview ?? ''}
            </Text>
          </View>
        </View>
        <If when={props.onDismiss}>
          <IconButton icon="close" size={TOUCH ? 'sm' : 'xs'} label={props.dismissLabel ?? uiText('ui.chat.cancel_reply')} testID={sub('dismiss')} onPress={() => props.onDismiss?.()} />
        </If>
      </View>
    </If>
  )
}
