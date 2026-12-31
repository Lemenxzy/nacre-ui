# Reply references

> ChatReplyReference shows the quoted excerpt inside a sent reply or the active quote above the composer. The app handles viewing context or locating the original through onPress and clears the pending quote through onDismiss.

Status: experimental, Components: ChatReplyReference

## Import

```tsx
import { ChatReplyReference } from 'nacre-ui/chat'
```

## A reference inside a bubble

Pass ChatReplyReference to the quote slot of ChatBubble. A 2pt line marks the original author. Set color explicitly or let side choose the default. On desktop the author and excerpt share one line, 8pt above the reply. The author is at most 160 wide, and the excerpt truncates first when space is short. On touch devices each has a separate line. Click or use the keyboard to locate the original. The default accessible name includes the author, excerpt and openHint.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Avatar, LOCATE_MS, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'

function createReplyHighlight() {
  const highlighted = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  const locate = () => {
    if (timer !== undefined) clearTimeout(timer)
    highlighted.set(true)
    timer = setTimeout(() => highlighted.set(false), LOCATE_MS.total)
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
  // 自己发的组头写「我」，引用里仍写原作者的名字
  const me = () => 'Me'
  const read = () => <ChatDeliveryIndicator size="sm" status="read" accessibilityLabel="Read" />
  const row = (side: 'incoming' | 'outgoing', time: string, body: string, afterSeparator = false, testID?: string) => (
    <ChatMessage testID={testID} side={side} first last afterSeparator={afterSeparator} highlighted={testID && highlighted() ? 'flash' : null}
      avatar={<Avatar size={32} name={side === 'incoming' ? customer() : agent()} />}>
      <ChatBubble side={side} first last author={side === 'incoming' ? customer() : me()} time={time} status={side === 'outgoing' ? read() : undefined}>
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
        <ChatBubble side="outgoing" first last author={me()} time="09:57" status={read()}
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

Use leading for a thumbnail or type icon and preview for the filename or excerpt. Omit onPress for read-only content. When the original is recalled, remove the thumbnail, replace preview with a recall notice and set disabled, with the reason in disabledHint. A long author and excerpt truncate separately and show in full on hover.

```tsx
import { Text, View } from 'nsh'
import { Icon, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'

export function ChatReplyKinds() {
  const customer = () => 'Chen Zhiyuan'
  const recalled = () => 'The original was recalled'
  // 未指定 color 时，竖线按气泡所在侧取色。跨侧引用可以显式传原作者色。
  return (
    <View class="w-full flex-row flex-wrap items-start gap-4 p-3">
      <ChatBubble side="incoming"
        quote={<ChatReplyReference side="incoming" author={customer()} preview="Photo"
          leading={<View class="w-10 h-10 rounded border border-border bg-muted items-center justify-center"><Icon name="image" size={16} color="muted-foreground" /></View>} />}>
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
        quote={<ChatReplyReference side="outgoing" color="bubble-other-accent" testID="demo-reply-disabled" author={customer()} preview={recalled()} disabled
          disabledHint="A recalled message can’t be viewed" onPress={() => {}} />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>Could you send it again?</Text>
      </ChatBubble>
      <View class="max-w-full">
        <ChatBubble side="incoming"
          quote={<ChatReplyReference side="incoming" testID="demo-reply-long" author="Hong Kong tier 2 support, Lin Jiayi (on duty)"
            preview="The withdrawal has gone to the bank. Requests before 14:00 on a business day arrive the same day; later ones arrive on the next business day."
            openHint="Go to original message" onPress={() => {}} />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>OK, I’ll check tomorrow</Text>
        </ChatBubble>
      </View>
    </View>
  )
}
```

### The composer reference

variant="composer" shows the author and a single-line excerpt. Pressing the preview locates and briefly highlights the original while keeping the quote. The dismiss button clears it.

Phone: On touch devices the author and excerpt have their own lines and the press target is at least 44pt tall. Tap the preview to locate the original, or dismiss to clear the quote.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, LOCATE_MS, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'

function createReplyHighlight() {
  const highlighted = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  const locate = () => {
    if (timer !== undefined) clearTimeout(timer)
    highlighted.set(true)
    timer = setTimeout(() => highlighted.set(false), LOCATE_MS.total)
  }
  cleanup(() => { if (timer !== undefined) clearTimeout(timer) })
  return { highlighted, locate }
}

export function ChatReplyComposer() {
  const quoting = signal(true)
  let again: ViewRef | undefined
  const { highlighted, locate } = createReplyHighlight()
  const original = () => 'What’s the allotment rate, roughly?'
  return (
    <View class="w-105 max-w-full gap-2">
      <ChatMessage testID="demo-reply-original" side="incoming" first last avatarSize={0} inset={0} highlighted={highlighted() ? 'flash' : null}>
        <ChatBubble side="incoming" first last>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{original()}</Text>
        </ChatBubble>
      </ChatMessage>
      <If when={quoting()} else={<Button testID="demo-reply-again" size="xs" viewRef={(node) => (again = node)} onPress={() => quoting.set(true)}>Quote again</Button>}>
        <ChatReplyReference
          variant="composer"
          testID="demo-reply-bar"
          prefix="Reply to"
          author="Chen Zhiyuan"
          preview={original()}
          onPress={locate}
          onDismiss={() => quoting.set(false)}
          dismissLabel="Cancel quote"
          returnFocus={() => again}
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
- After the quote is cancelled from the keyboard, focus moves to returnFocus, usually the input, so people can keep typing.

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
| `variant` | `'message' \| 'composer'` | — | message: the summary of the original message inside a bubble; activating it calls onPress. composer: a “Reply to someone: …” bar above the input area, with cancel. |
| `author` | `string` | — | Author of the original message. |
| `side` | `ChatSide` | `'incoming'` | Side of the bubble that holds the quote. Decides the color of the vertical bar when color is not given. |
| `color` | `ColorToken` | — | Color of the vertical bar on the left of the message variant, usually the original author’s avatar color. The author and preview use neutral text colors. |
| `preview` | `string` | — | Summary of the original message (text, file name). For images and the like, put a thumbnail in leading; this can then be omitted. |
| `leading` | `JSX.Element` | — | Thumbnail or type icon before the preview (message variant). |
| `prefix` | `string` | — | Verb before the author in the composer variant, such as “Reply to”. |
| `disabled` | `boolean` | — | Disable pressing in the message variant when the original can’t be viewed. On desktop, disabledHint explains why. |
| `disabledHint` | `string` | — | Why the original can’t be viewed, such as “Original message expired”. Shown as the hover tooltip when disabled, and included in the accessible name. |
| `openHint` | `string` | — | Describes the jump action of the message variant, used in the hover tooltip and the default accessible name. |
| `onPress` | `() => void` | — | Called when the quote is pressed: jump to the original message. Without it, message is a block of text that can’t be pressed, and composer is display only. |
| `onDismiss` | `() => void` | — | Cancel action of the composer variant. Without it there is no cancel button. |
| `dismissLabel` | `string` | — | Accessible name of the cancel button. Defaults to “Cancel reply”. |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | Who gets keyboard focus after the composer variant is dismissed from the keyboard, usually the input. Without it the next Tab starts at the top of the window. |
| `accessibilityLabel` | `string` | — | Accessible name of the whole block. Without it the screen reader reads the author, the preview and `openHint` (composer reads “Reply to someone”). |
| `testID` | `string` | — | The message action is on the root, and the bar is `${testID}-mark`. In composer the pressable area is `${testID}-open` and the cancel button is `${testID}-dismiss`. The preview is `${testID}-text`. |
| `class` | `string` | — | Layout classes for the root (margin). They don’t change colors. |

\* required

## Related

- Chat messages (chat-message)
- Message composer (composer)
- Message timeline (chat-timeline)
