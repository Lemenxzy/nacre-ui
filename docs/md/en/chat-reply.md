# Reply references

> ChatReplyReference shows the quoted excerpt inside a sent reply or the active quote above the composer. The app handles viewing context or locating the original through onPress and clears the pending quote through onDismiss.

Status: experimental, Components: ChatReplyReference

## Import

```tsx
import { ChatReplyReference } from 'nacre-ui/chat'
```

## A reference inside a bubble

Pass ChatReplyReference to the quote slot of ChatBubble. A 2pt line marks the original author. Set color explicitly or let side choose the default. On desktop the author and excerpt share one line, 8pt above the reply. The author takes at most 40% of the available width. On touch devices each has a separate line. Click or use the keyboard to locate the original. The default accessible name includes the author, excerpt and openHint.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Avatar, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'

function createReplyHighlight() {
  const highlighted = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  const locate = () => {
    if (timer !== undefined) clearTimeout(timer)
    highlighted.set(true)
    timer = setTimeout(() => highlighted.set(false), 1500)
  }
  cleanup(() => { if (timer !== undefined) clearTimeout(timer) })
  return { highlighted, locate }
}

export function ChatReplyUsage() {
  const { highlighted, locate } = createReplyHighlight()
  const original = () => 'Change the settlement currency in “Assets › Cash › Settlement currency”'
  const reply = () => 'After the change, new trades settle in HKD'
  const customer = () => 'Chen Zhiyuan'
  const agent = () => 'Lin Jiayi'
  const read = () => <ChatDeliveryIndicator size="sm" status="read" label="Read" />
  const row = (side: 'incoming' | 'outgoing', time: string, body: string, afterSeparator = false, testID?: string) => (
    <ChatMessage testID={testID} side={side} first last afterSeparator={afterSeparator} highlighted={testID && highlighted() ? 'flash' : null}
      avatar={<Avatar size={32} name={side === 'incoming' ? customer() : agent()} />}>
      <ChatBubble side={side} first last author={side === 'incoming' ? customer() : agent()} time={time} status={side === 'outgoing' ? read() : undefined}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{body}</Text>
      </ChatBubble>
    </ChatMessage>
  )
  return (
    <View testID="demo-reply-thread" class="w-full pb-4">
      <ChatDatePill testID="demo-reply-date" label="Today" />
      {row('incoming', '09:45', 'Where do I change my settlement currency to HKD?', true)}
      {row('outgoing', '09:46', original(), false, 'demo-reply-original-row')}
      {row('incoming', '09:56', 'Found it and made the change. What currency will my new orders settle in?')}
      <ChatMessage testID="demo-reply-outgoing" side="outgoing" first last avatar={<Avatar size={32} name={agent()} />}>
        {/* 原作者与摘要直接排在回复上方。点击或按回车定位原消息。 */}
        <ChatBubble side="outgoing" first last author={agent()} time="09:57" status={read()}
          quote={<ChatReplyReference testID="demo-reply" author={agent()} side="outgoing" preview={original()}
            openHint="Go to original message"
            onPress={locate} />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{reply()}</Text>
        </ChatBubble>
      </ChatMessage>
    </View>
  )
}
```

## Examples

### Media, files and recalled messages

Use leading for a thumbnail or type icon and preview for the filename or excerpt. Omit onPress for read-only content. When the original is recalled, remove the thumbnail, replace preview with a recall notice and set disabled.

```tsx
import { Text, View } from 'nsh'
import { Icon, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'

export function ChatReplyKinds() {
  const customer = () => 'Chen Zhiyuan'
  const recalled = () => 'The original was recalled'
  // 未指定 color 时，竖线按气泡所在侧取色。跨侧引用可以显式传原作者色。
  return (
    <View class="flex-row flex-wrap items-start gap-4 p-3">
      <ChatBubble side="incoming"
        quote={<ChatReplyReference side="incoming" author={customer()} preview="Photo"
          leading={<View class="w-10 h-10 rounded bg-muted items-center justify-center"><Icon name="image" size={16} color="text-tertiary" /></View>} />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>This one</Text>
      </ChatBubble>
      <ChatBubble side="incoming"
        quote={<ChatReplyReference side="incoming" author="Lin Jiayi" leading={<Icon name="file" size={16} color="muted-foreground" />} preview="statement.pdf" />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>Did you get the file?</Text>
      </ChatBubble>
      <ChatBubble side="outgoing"
        quote={<ChatReplyReference side="outgoing" color="bubble-other-accent" testID="demo-reply-audio" author={customer()} preview="Voice message"
          leading={<Icon name="volume" size={16} color="muted-foreground" />} />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>I got your voice message</Text>
      </ChatBubble>
      <ChatBubble side="outgoing"
        quote={<ChatReplyReference side="outgoing" color="bubble-other-accent" testID="demo-reply-disabled" author={customer()} preview={recalled()} disabled />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>Could you send it again?</Text>
      </ChatBubble>
    </View>
  )
}
```

### The composer reference

variant="composer" shows the author and a single-line excerpt. Pressing the preview locates and briefly highlights the original while keeping the quote. The dismiss button clears it.

Phone: On touch devices the author and excerpt have their own lines and the press target is at least 44pt tall. Tap the preview to locate the original, or dismiss to clear the quote.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'

function createReplyHighlight() {
  const highlighted = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  const locate = () => {
    if (timer !== undefined) clearTimeout(timer)
    highlighted.set(true)
    timer = setTimeout(() => highlighted.set(false), 1500)
  }
  cleanup(() => { if (timer !== undefined) clearTimeout(timer) })
  return { highlighted, locate }
}

export function ChatReplyComposer() {
  const quoting = signal(true)
  const { highlighted, locate } = createReplyHighlight()
  const original = () => 'What’s the allotment rate, roughly?'
  return (
    <View class="w-105 max-w-full gap-2">
      <ChatMessage testID="demo-reply-original" side="incoming" first last highlighted={highlighted() ? 'flash' : null}>
        <ChatBubble side="incoming" first last>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{original()}</Text>
        </ChatBubble>
      </ChatMessage>
      <If when={quoting()} else={<Button testID="demo-reply-again" size="xs" onPress={() => quoting.set(true)}>Quote again</Button>}>
        <ChatReplyReference
          variant="composer"
          testID="demo-reply-bar"
          prefix="Reply to"
          author="Chen Zhiyuan"
          preview={original()}
          onPress={locate}
          onDismiss={() => quoting.set(false)}
          dismissLabel="Cancel quote"
        />
      </If>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Move to an interactive reference, composer preview or dismiss button |
| Space / Return | View the reference or activate the focused dismiss button |

## Accessibility

- A reference with onPress is announced as a button. Supply accessibilityLabel to describe its action.
- The composer preview defaults to prefix and author for its name. The dismiss button uses dismissLabel.

## Do / Don’t

**Do**

- Use a readable plain-text excerpt for a text quote
- Keep the pending quote until it is sent or dismissed
- Disable a reference when the original cannot be viewed

**Don’t**

- Nest interactive controls inside a reference
- Pass an empty onPress to read-only content

## API

### ChatReplyReference

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'message' \| 'composer'` | — | message：气泡里的原消息摘要，激活时调用 onPress； composer：输入区上方「回复 某人：…」条，带取消 |
| `author` | `string` | — | 原消息作者 |
| `side` | `ChatSide` | `'incoming'` | 引用所在气泡的一侧，未传 color 时决定竖线颜色 |
| `color` | `ColorToken` | — | message 变体左侧竖线的颜色，通常取原作者的头像色号。作者和摘要使用中性文字色 |
| `preview` | `string` | — | 原消息摘要（文字、文件名）；图片等用 leading 放缩略图，可不给 |
| `leading` | `JSX.Element` | — | 摘要前的缩略图或类型图标（message 变体） |
| `prefix` | `string` | — | composer 变体作者前的动词，如「回复」 |
| `disabled` | `boolean` | — | message 变体的原消息不可查看时禁用点击，桌面用 disabledHint 提示原因 |
| `disabledHint` | `string` | — |  |
| `openHint` | `string` | — | message 变体的跳转操作说明，用于悬停提示和默认读屏名 |
| `onPress` | `() => void` | — |  |
| `onDismiss` | `() => void` | — | composer 变体的取消 |
| `dismissLabel` | `string` | — |  |
| `accessibilityLabel` | `string` | — |  |
| `testID` | `string` | — | message 的操作在根节点，竖线为 `${testID}-mark`。composer 的可点区为 `${testID}-open`、取消钮为 `${testID}-dismiss`。摘要为 `${testID}-text` |
| `class` | `string` | — |  |

\* required

## Related

- Chat messages (chat-message)
- Message composer (composer)
- Message timeline (chat-timeline)
