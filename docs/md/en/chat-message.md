# Chat messages

> Lay out incoming and outgoing rows with ChatMessage (incoming bubbles on the left, outgoing on the right, on every platform) and wrap their contents in ChatBubble. ChatDeliveryIndicator shows delivery and retry states. ChatCollapsibleMessage folds long text based on its rendered height.

Status: experimental, Components: ChatMessage, ChatBubble, ChatDeliveryIndicator, ChatCollapsibleMessage

## Import

```tsx
import { ChatMessage, ChatBubble, ChatDeliveryIndicator, ChatCollapsibleMessage } from 'nacre-ui/chat'
```

## Grouped messages and actions

Incoming messages appear on the left and outgoing messages on the right. Pass matching first and last flags to ChatMessage and ChatBubble to mark the edges of a group. Align the top of the avatar with the header. The header lines up with the left edge of incoming bubbles and the right edge of outgoing bubbles. By default the time sits next to the name, toward the center. Use authorTag for roles such as AI. Leave 4pt between messages and 16pt between groups. Set afterSeparator below a divider. Desktop avatars sit 8pt from the bubble. The bubble column uses up to two thirds of the available width, capped at 520pt. Hover over later bubbles for timeTooltip. Delivery marks and actions align with the last line. Hover or focus the second question to reply.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, IconButton, LongPressMenu, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageUsage() {
  const customer = () => 'Chen Zhiyuan'
  const agent = () => 'Lin Jiayi'
  // 自己发的组头写「我」（GoMyDesk 的 Me），头像仍是自己的
  const me = () => 'Me'
  const question = () => 'When are the results out?'
  const reply = () => 'Reply'
  const hovered = signal(false)
  const focused = signal(false)
  const quoting = signal(false)
  const read = () => <ChatDeliveryIndicator size="sm" status="read" accessibilityLabel="Read" />
  const avatarOf = (side: 'incoming' | 'outgoing') => <Avatar size={32} name={side === 'incoming' ? customer() : agent()} />
  const earlier = (side: 'incoming' | 'outgoing', time: string, body: string, afterSeparator = false) => (
    <ChatMessage side={side} first last afterSeparator={afterSeparator} avatar={avatarOf(side)}>
      <ChatBubble side={side} first last author={side === 'incoming' ? customer() : me()} time={time} status={side === 'outgoing' ? read() : undefined}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{body}</Text>
      </ChatBubble>
    </ChatMessage>
  )
  const questionRow = (openMenu?: () => void) => (
    <View onFocusIn={() => focused.set(true)} onFocusOut={() => focused.set(false)}>
      <ChatMessage testID="demo-chat-in-2" side="incoming" last
        onLongPress={openMenu} focusable={!TOUCH} accessibilityLabel={question()} onHoverChange={(next) => hovered.set(next)}
        actionsVisible={hovered() || focused()} actionsTestID="demo-chat-actions"
        actions={<IconButton round size="xs" icon="reply" testID="demo-chat-reply" label={reply()} onPress={() => quoting.set(true)} />}>
        <ChatBubble testID="demo-chat-in-2-bubble" side="incoming" last time="10:42" timeTooltip="Today 10:42:18">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{question()}</Text>
        </ChatBubble>
      </ChatMessage>
    </View>
  )
  return (
    <View testID="demo-chat" class="w-full pb-4">
      <ChatDatePill testID="demo-chat-date" label="Today" />
      {earlier('incoming', '10:32', 'Hi, I applied for an IPO yesterday. Where can I check its status?', true)}
      {earlier('outgoing', '10:33', 'Open your subscription history and select the application to see its status.')}
      {/* 一组两条：组头（名字、时间）和头像只在组首；组内第二条不写时间，悬停气泡看完整时间 */}
      <ChatMessage testID="demo-chat-in-1" side="incoming" first avatar={<Avatar testID="demo-chat-in-avatar" size={32} name={customer()} />}>
        <ChatBubble testID="demo-chat-in-1-bubble" side="incoming" first author={customer()} authorTestID="demo-chat-in-1-author" time="10:42" timeTestID="demo-chat-group-time">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>What’s the allotment rate, roughly?</Text>
        </ChatBubble>
      </ChatMessage>
      {TOUCH
        ? <LongPressMenu variant="inverse" items={() => [{ label: reply(), icon: 'reply', onSelect: () => quoting.set(true) }]}>{questionRow}</LongPressMenu>
        : questionRow()}
      <ChatMessage testID="demo-chat-out-1" side="outgoing" first avatar={<Avatar testID="demo-chat-out-avatar" size={32} name={agent()} />}>
        <ChatBubble testID="demo-chat-out-1-bubble" side="outgoing" first author={me()} time="10:43" timeTestID="demo-chat-out-1-time" status={<ChatDeliveryIndicator testID="demo-chat-out-1-status" size="sm" status="read" accessibilityLabel="Read" />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>Results usually come out the evening before listing</Text>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-chat-out-2" side="outgoing" last loading>
        <ChatBubble testID="demo-chat-out-2-bubble" side="outgoing" last time="10:43" status={<ChatDeliveryIndicator size="sm" status="sending" accessibilityLabel="Sending" />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>I’ll send you the link shortly</Text>
        </ChatBubble>
      </ChatMessage>
      <If when={quoting()}>
        <ChatReplyReference testID="demo-chat-quoting" variant="composer" class="mx-3 mt-2" prefix={reply()}
          author={customer()} preview={question()} onDismiss={() => quoting.set(false)} />
      </If>
    </View>
  )
}
```

## Examples

### Consecutive messages

Set animate only on the newly mounted ChatMessage. Set last to false on the previous bubble to tighten its lower corner on the sender side. The new row rises 8pt and fades in over 240ms. Keep history, duplicate deliveries and receipt updates still.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, Button, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { ChatBubble, ChatMessage, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageArrival() {
  const sent = signal(false)
  const me = () => 'Me'
  return (
    <View class="w-120 max-w-full">
      <ChatMessage side="outgoing" first last={!sent()} avatar={<Avatar size={32} name="Lin Jiayi" />}>
        <ChatBubble side="outgoing" first last={!sent()} author={me()} time="10:43" testID="arrival-first">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>
            Your address is up to date.
          </Text>
        </ChatBubble>
      </ChatMessage>
      <View class={TOUCH ? 'min-h-12' : 'min-h-10'}>
        <If when={sent()}>
          <ChatMessage side="outgoing" last animate testID="arrival-row">
            <ChatBubble side="outgoing" last testID="arrival-next">
              <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>
                Check your inbox for confirmation.
              </Text>
            </ChatBubble>
          </ChatMessage>
        </If>
      </View>
      <View class="self-center mt-3">
        <Button testID="arrival-toggle" onPress={() => sent.update((value) => !value)}>
          {sent() ? 'Reset' : 'Send next message'}
        </Button>
      </View>
    </View>
  )
}
```

### Time on every message

Set timePlacement="beside" on ChatBubble to show each time outside the bubble, toward the center and level with the last line. Outgoing times sit outside the delivery mark. The header keeps only the name and rows stay the same height. Hover over a time for timeTooltip. Long messages narrow the bubble and keep the time on one line.

Phone: The time and delivery mark use the space beside the column, so bubbles keep their width. Touch devices have no hover, so use this when people need the time of each message.

```tsx
import { Text, View } from 'nsh'
import { Avatar, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatDeliveryIndicator, ChatMessage, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageTimes() {
  const read = (id: string) => <ChatDeliveryIndicator testID={id} size="sm" status="read" accessibilityLabel="Read" />
  const text = (side: 'incoming' | 'outgoing', s: string) => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{s}</Text>
  return (
    <View testID="demo-times" class="w-full pb-4">
      <ChatMessage side="incoming" first avatar={<Avatar size={32} name="Chen Zhiyuan" />}>
        <ChatBubble testID="demo-times-in-1" side="incoming" first author="Chen Zhiyuan"
          timePlacement="beside" time="10:42" timeTooltip="Today 10:42:18" timeTestID="demo-times-in-1-time">
          {text('incoming', 'I’ve sent the documents')}
        </ChatBubble>
      </ChatMessage>
      <ChatMessage side="incoming" last>
        <ChatBubble testID="demo-times-in-2" side="incoming" last timePlacement="beside" time="10:43" timeTestID="demo-times-in-2-time">
          {text('incoming', 'It has my ID, proof of address and bank statement. Could you check whether anything is missing? I can add it before I leave work today, as I’m traveling tomorrow.')}
        </ChatBubble>
      </ChatMessage>
      <ChatMessage side="outgoing" first last avatar={<Avatar size={32} name="Lin Jiayi" />}>
        <ChatBubble testID="demo-times-out" side="outgoing" first last author="Me" timePlacement="beside" time="10:45" timeTestID="demo-times-out-time" status={read('demo-times-out-status')}>
          {text('outgoing', 'All set, thank you')}
        </ChatBubble>
      </ChatMessage>
    </View>
  )
}
```

### Seekable current line

In a call transcript, use compact and selected to identify the playing line. Keep passing selected={false} to the others so the text stays put when the line changes. A bubble with onPress works with a pointer, Return or Space, and darkens on hover and press.

Phone: Tap to select the current line. The compact bubble keeps a 1pt border.

```tsx
import { Text, View, signal } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, chatTextClass } from 'nacre-ui/chat'

export function ChatCurrentBubble() {
  const playing = signal(1)
  const lines = (): { side: 'incoming' | 'outgoing'; text: string }[] => [
    { side: 'incoming', text: 'My deposit hasn’t arrived' },
    { side: 'outgoing', text: 'I will check the record' },
    { side: 'incoming', text: 'Thank you' },
  ]
  return (
    <View class="w-105 max-w-full gap-2">
      <Each of={lines()} key={(_, index) => index}>
        {(line, index) => (
          <ChatBubble testID={`demo-current-bubble-${index()}`} class={line().side === 'outgoing' ? 'self-end' : 'self-start'} side={line().side} variant="compact" selected={playing() === index()}
            accessibilityLabel={line().text} onPress={() => playing.set(index())}>
            <Text class={`${TEXT_SIZE.body} ${chatTextClass(line().side, playing() === index())}`}>{line().text}</Text>
          </ChatBubble>
        )}
      </Each>
    </View>
  )
}
```

### Bubble surfaces

The filled variant uses a neutral surface for incoming messages and a subtle theme tint for replies. Desktop bubbles use 14pt horizontal padding and 16pt corners, tightening to 6pt where consecutive bubbles meet on the sender side. Use attachment for files, audio, video and other rich content. The media variant clips a single image to the edges of the bubble. Place a quote above the message or image. Use tone to outline a bubble without moving its content, and add a tag that says what the color means.

Phone: On touch devices a single line has a 44pt bubble with an 18pt radius. Adjacent corners use 8pt. Use chatTextClass(side) for the text.

```tsx
import { Text, View } from 'nsh'
import { Icon, MediaButton, TEXT_SIZE, Tag } from 'nacre-ui'
import { ChatBubble, ChatDeliveryIndicator, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageBubbles() {
  const customer = () => 'Chen Zhiyuan'
  const me = () => 'Me'
  const text = (side: 'incoming' | 'outgoing', s: string) => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{s}</Text>
  return (
    <View class="flex-row flex-wrap items-start gap-x-6 gap-y-5 p-3">
      <ChatBubble testID="demo-bubble-in" side="incoming" author={customer()} time="10:42">
        {text('incoming', 'What do I need to open an account?')}
      </ChatBubble>
      <ChatBubble testID="demo-bubble-out" side="outgoing" author={me()} time="10:43" status={<ChatDeliveryIndicator size="sm" status="read" accessibilityLabel="Read" />}>
        {text('outgoing', 'Your ID and proof of address')}
      </ChatBubble>
      <View class="items-end gap-1">
        <ChatBubble testID="demo-bubble-border" side="outgoing" tone="warning" author={me()} time="10:44">
          {text('outgoing', 'This fund is guaranteed')}
        </ChatBubble>
        <Tag variant="level" label="Promised returns" tone="warning" size="sm" />
      </View>
      <ChatBubble testID="demo-bubble-attachment" variant="attachment" side="incoming" author={customer()} time="10:45">
        <View class="flex-row items-center gap-2">
          <Icon name="file" size={20} color="muted-foreground" />
          <View>
            <Text class={`${TEXT_SIZE.body} text-foreground`}>Proof of address.pdf</Text>
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>1.2 MB</Text>
          </View>
        </View>
      </ChatBubble>
      <ChatBubble testID="demo-bubble-media" variant="media" side="incoming" author={customer()} time="10:46">
        <MediaButton testID="demo-bubble-image" radius="none" width={160} height={96} accessibilityLabel="Bank statement.png" onPress={() => {}}>
          <View class="w-full h-full bg-chart-1" />
        </MediaButton>
      </ChatBubble>
    </View>
  )
}
```

### Failures, translations and tags

A failed message turns its status into a retry button and explains the reason in below. When it can’t be sent again the status is just an icon that can’t be pressed, with the reason in accessibilityLabel and below. Translations also go in below, quality tags in footer, and actions beside the bubble in leading.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Avatar, Icon, IconButton, TEXT_SIZE, Tag } from 'nacre-ui'
import { ChatBubble, ChatDeliveryIndicator, ChatMessage, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageParts() {
  const customer = () => 'Chen Zhiyuan'
  const agent = () => 'Lin Jiayi'
  const assistant = () => 'Bridge'
  const translated = signal(true)
  const status = signal<'failed' | 'sending' | 'sent'>('failed')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const retry = () => {
    status.set('sending')
    timer = setTimeout(() => status.set('sent'), 900)
  }
  const label = () => (status() === 'failed'
    ? 'Not sent. The network was lost'
    : status() === 'sending' ? 'Sending' : 'Sent')
  const expired = () => 'The file has expired and can’t be sent again'
  const body = (side: 'incoming' | 'outgoing', s: string) => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{s}</Text>
  const note = (s: string, tone = 'text-muted-foreground', gap = 'mt-1') => <Text class={`${TEXT_SIZE.caption} ${tone} ${gap}`}>{s}</Text>
  return (
    <View testID="demo-parts" class="w-full pb-4">
      <ChatMessage side="outgoing" first last avatar={<Avatar size={32} name={assistant()} />}
        footer={<View class="mt-1"><Tag variant="level" testID="demo-parts-tag" label="Needs review" tone="warning" size="sm" /></View>}>
        <ChatBubble testID="demo-parts-ai" side="outgoing" first last tone="warning" author={assistant()} authorTag="AI" time="10:40">
          {body('outgoing', 'Deposits usually arrive the same day')}
        </ChatBubble>
      </ChatMessage>
      <ChatMessage side="incoming" first last avatar={<Avatar size={32} name={customer()} />}
        leading={<IconButton testID="demo-parts-translate" size="xs" icon="translate" expanded={translated()} label="Translation" onPress={() => translated.set(!translated())} />}
        below={<If when={translated()}>{note('Translation: I sent it yesterday and it hasn’t arrived')}</If>}>
        <ChatBubble testID="demo-parts-translated" side="incoming" first last author={customer()} time="10:42">
          {body('incoming', 'Ich habe es gestern überwiesen, es ist noch nicht da')}
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-parts-failed" side="outgoing" first loading={status() === 'sending'} avatar={<Avatar size={32} name={agent()} />}
        below={<If when={status() === 'failed'}>{note(label(), 'text-destructive-text', 'mt-1 mb-1')}</If>}>
        <ChatBubble side="outgoing" first author="Me" time="10:43"
          status={<ChatDeliveryIndicator testID="demo-parts-status" size="sm" status={status()} accessibilityLabel={label()} retryLabel="Retry" onRetry={retry} />}>
          {body('outgoing', 'Let me check this transfer')}
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-parts-expired" side="outgoing" last below={note(expired(), 'text-destructive-text')}>
        <ChatBubble side="outgoing" last variant="attachment"
          status={<ChatDeliveryIndicator testID="demo-parts-expired-status" size="sm" status="failed" retryDisabled accessibilityLabel={expired()} />}>
          <View class="flex-row items-center gap-2">
            <Icon name="file" size={16} color="bubble-self-foreground" />
            {body('outgoing', 'Transfer guide.pdf')}
          </View>
        </ChatBubble>
      </ChatMessage>
    </View>
  )
}
```

### Folding long text

The expand button appears when the laid-out content exceeds maxHeight. The default is 240pt. This example uses 60pt on desktop and 72pt on touch devices. Store open by message ID so recycled list rows can restore their state.

```tsx
import { Text, View, signal } from 'nsh'
import { TEXT_SIZE, TOUCH } from 'nacre-ui'
import { ChatBubble, ChatCollapsibleMessage, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageCollapsible() {
  const open = signal(false)
  return (
    <View class="w-105 max-w-full">
      <ChatBubble side="incoming" first last>
        <ChatCollapsibleMessage
          testID="demo-collapsible"
          open={open()}
          onOpenChange={(next) => open.set(next)}
          maxHeight={TOUCH ? 72 : 60}
          showMoreLabel="Show more"
          showLessLabel="Show less"
        >
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>
            Last Wednesday I deposited HKD 50,000 by FPS. My bank shows it was debited, but it has not arrived in the app. Support said it usually takes 1–3 business days, and this is day 5. I also filed ticket T0123 in the meantime, and the reply said it was being checked. I’d like to confirm three things: first, which step the funds are at; second, if the deposit fails, whether it is refunded the same way or I need to do something; third, whether my HK margin orders placed these days will be cancelled because the funds have not arrived. I’m also traveling next week, so could you email me the progress first.
          </Text>
        </ChatCollapsibleMessage>
      </ChatBubble>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus a message row, then move to its actions. Keep the toolbar visible while focus is inside the row |
| Return / Shift+F10 | The desktop workbench binds these keys on a focused row to open its message menu |
| Space / Return | Activate the focused expand, retry or selectable bubble control |

## Accessibility

- Give a focusable row an accessibilityLabel that identifies the message.
- Delivery states announce accessibilityLabel, including why a message can’t be sent again. When retry is available, the button uses retryLabel if provided.
- Pass animate only when mounting newly arrived messages. With Reduce Motion on, they fade in over 80ms without moving.

## Do / Don’t

**Do**

- Let the app determine the sender, grouping and delivery state
- Pass first and afterSeparator immediately after a divider
- Use below for translations or failure details and footer for quality review labels

**Don’t**

- Repeat the timestamp in every footer
- Animate paged-in history as new messages
- Make message actions reachable only on hover

## API

### ChatMessage

| Prop | Type | Default | Description |
|---|---|---|---|
| `side` * | `ChatSide` | — | Whose message: incoming is the other party on the left, outgoing is ours on the right. |
| `first` | `boolean` | — | First of a group: leaves a group gap of 16 above, and the avatar is drawn beside it, top-aligned with the group header. Later messages in the group are only 4 apart. |
| `last` | `boolean` | — | Last of a group. Pass the same first and last to ChatBubble to control the corners where messages meet. |
| `afterSeparator` | `boolean` | — | Directly after a separator (date, unread marker, centered system row): the separator has its own space above, so only 6 is added here, without the group gap on top. |
| `avatar` | `JSX.Element` | — | Avatar (drawn only when first): the other party’s on the left and ours on the right, its top aligned with the group header (the name and time row) (GoMyDesk). Every message in the group reserves the same margin for the avatar column, so the bubbles’ outer edges line up. Drawn on both sides on desktop and phones; your own is your own avatar. |
| `avatarSize` | `number` | `32` | Width of the avatar column. Defaults to 32. 0 reserves no avatar column (read-only narrow message lists), and bubbles sit against the padding. |
| `actions` | `JSX.Element` | — | Actions in the hover toolbar (xs IconButton, icon buttons only: the time is in the group header or beside the bubble and the delivery status is beside the bubble, so neither goes in the toolbar): placed outside the bubble (on the right for the other party, on the left for ours), at the bubble’s bottom and level with its last line, outside the time and delivery status beside the bubble (one line of “toolbar 18:06 ✓✓ bubble”). It floats in the blank space outside the bubble, taking no space and moving nothing. Mounted only while actionsVisible and measured once after mounting: if the message area is too narrow to fit it outside, it is not shown (use the context menu). |
| `actionsVisible` | `boolean` | — | Whether the toolbar is shown (hover, keyboard focus, translation in progress), decided by the app. |
| `actionsTestID` | `string` | — | testID of the hover toolbar. |
| `compact` | `boolean` | — | Narrow message list (service records in the right pane): no toolbar (use the context menu), and the time and delivery status beside the bubble go into the margin on the opposite side so the bubble is not squeezed. |
| `leading` | `JSX.Element` | — | Extra content to the left of the bubble (an xs icon button or a checkbox), centered on the last line. The other party’s bubble moves over to the right, and the translation and footer below move with it. For delivery, failure and retry, always use the status of ChatBubble. |
| `children` * | `JSX.Element` | — | The bubble (ChatBubble), or replacement content such as a recalled-message placeholder. |
| `below` | `JSX.Element` | — | Below the bubble and above the footer (translation, send failure explanation). |
| `footer` | `JSX.Element` | — | Bottom row (marks attached to the message, such as quality-check tags). |
| `loading` | `boolean` | — | Sending: the screen reader announces busy. The visual comes from the ChatDeliveryIndicator beside the bubble. |
| `pending` | `boolean` | — | Deprecated. Use `loading`. |
| `highlighted` | `'flash' \| 'current' \| 'hit' \| null` | — | Jumped to (flash): a brand-colored ring fades in and out around the bubble; current search hit (current) and other hits (hit): background on the whole row. |
| `animate` | `boolean` | — | Play the entrance once for a newly arrived message (MOTION.bubble). Pass false for history, backfilled pages and reused cells. Read only once, on mount. |
| `inset` | `number` | — | Left and right padding. Defaults to 16 (the app supplies it to align with the composer). |
| `class` | `string` | — | Layout classes for the root (margin). They don’t change colors. |
| `testID` | `string` | — | testID of the whole row. The ring shown when jumping to it is `${testID}-locate`. |
| `accessibilityLabel` | `string` | — | Accessible name when the whole row is focusable (such as “Message from Jamie Lin”). |
| `focusable` | `boolean` | — | Whether the keyboard can stop on the whole row (only then do the toolbar appear and shortcuts work). Also give `accessibilityLabel`. |
| `viewRef` | `(node: ViewRef) => void` | — | View of the whole row, for jumping to a message and returning focus. |
| `bubbleRef` | `(node: ViewRef) => void` | — | Touch: view of the bubble part (without the row’s spacing and avatar), which the long-press menu keeps lit and opens against. Not passed on desktop. |
| `onHoverChange` | `(hovered: boolean) => void` | — | The pointer enters or leaves the area of the bubble and toolbar: the app uses it to decide `actionsVisible`. |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — | Right click: the app opens this message’s menu at `e.pagePosition`. |
| `onLongPress` | `() => void` | — | Long press on touch (action sheet of the message menu). Not passed on desktop. |
| `onFocus` | `() => void` | — | The whole row received keyboard focus. |
| `onBlur` | `() => void` | — | The whole row lost keyboard focus. |

\* required

### ChatBubble

| Prop | Type | Default | Description |
|---|---|---|---|
| `side` * | `ChatSide` | — | Whose message: incoming is the other party, outgoing is ours. Decides the background, text color and which side has the tighter corners. |
| `first` | `boolean` | — | First of a group: writes the group header above the bubble (name; time according to timePlacement), which the other bubbles in the group omit. Adjacent messages tighten the corner on the sender’s side. With neither first nor last, it is a standalone message with all corners full, and it also writes the header. |
| `last` | `boolean` | — | Last of a group: the bottom corner on the sender’s side is restored to full. |
| `variant` | `'filled' \| 'attachment' \| 'compact' \| 'media'` | `'filled'` | filled (default) is the left and right bubbles: the other party uses the neutral bubble-other background, ours uses the skin’s light or dark bubble-self; the message list has no background color. attachment holds file rows, audio, video and card messages: same background and padding as filled, with the content as the bubble content itself (no nested card). compact reduces vertical padding and keeps a 1 pt border. media stretches a single image to the bubble edges and shares the grouped corners with body text. |
| `tone` | `ChatBubbleTone` | `'neutral'` | Tone of the ring: drawn around the bubble edge, taking no space and not changing the bubble size, so a late result causes no reflow (compact already has a border, so only its color changes). Besides color, text must say what it is (put quality-check tags in the footer of ChatMessage). |
| `author` | `string` | — | Name in the group header (body text color, medium weight), above the bubble. Give it only at the start of a group. For your own messages the app writes “Me”. |
| `authorTestID` | `string` | — | testID of the name in the group header. |
| `authorTag` | `string` | — | Sender role after the name, with a separator dot between them (name, dot, AI): give it only for roles that position cannot tell apart (AI, system and the like, which sit on our side with agents but are not human agents); customers and agents are told apart by position. Shown only along with author. The app supplies the role from the sender enum, not inferred from the name. |
| `authorTagTestID` | `string` | — | testID of the role. |
| `quote` | `JSX.Element` | — | Quote block (ChatReplyReference): above the body, on its own row, filling the bubble’s content width. Omit it when there is no quote (passing it leaves a gap to the body). |
| `selected` | `boolean` | — | Selected (the line now playing in a call transcript, or the one jumped to): the background goes one step darker, with a control-colored ring. Always pass a boolean to bubbles that can toggle, so room for the ring is reserved and the text does not shift. |
| `current` | `boolean` | — | Deprecated. Use `selected`. |
| `onPress` | `() => void` | — | When given, the bubble is a button: it darkens on hover and press, and the mouse, Return and Space activate it. |
| `accessibilityLabel` | `string` | — | Accessible name. With onPress, say which line it is; without it, the text inside is read. |
| `tooltip` | `string` | — | Tooltip of the bubble. Without it, a bubble with no written time shows `timeTooltip`. |
| `borderClass` | `string` | — | Deprecated. Use `tone`. |
| `time` | `string` | — | Time, formatted by the app (such as “18:06”). timePlacement decides where it is written. |
| `timePlacement` | `'header' \| 'beside'` | — | header (default) writes it in the group header, shown only on the first of a group, and the other bubbles show timeTooltip on hover. beside writes it outside every bubble, on the side facing the middle of the message area, level with the bubble’s last line; on our side it sits outside the delivery status (“18:06 ✓✓ bubble”), and the group header keeps only the name. |
| `timeTooltip` | `string` | — | Full time (with seconds): the tooltip of the time. When the bubble has no written time, hovering the bubble itself shows it. |
| `timeTestID` | `string` | — | testID of the time. |
| `status` | `JSX.Element` | — | Delivery status (`ChatDeliveryIndicator size="sm"`), outside the bubble on the side facing the middle of the message area, level with the bubble’s last line. Only for our messages. |
| `class` | `string` | — | Layout classes for the outermost element (margin, self). They don’t change colors. |
| `testID` | `string` | — | testID of the bubble surface. The group header is `${testID}-header` and the ring is `${testID}-ring`. |
| `wrapSurface` | `(surface: JSX.Element, layoutClass: string) => JSX.Element` | — | A layer wrapping the bubble surface (without the group header, or the time and delivery status beside the bubble), for wrappers that must act on the bubble itself, such as a long-press menu: the iOS system context menu lifts only the bubble and clips to its corner radius, leaving the name and time in place. The wrapper must put the class it receives (the flex constraints of the bubble surface in the row) on its own outermost element. |
| `children` * | `JSX.Element` | — | Body text, image or attachment. For the text color use `chatTextClass(side, selected)`. |

\* required

### ChatDeliveryIndicator

| Prop | Type | Default | Description |
|---|---|---|---|
| `status` * | `ChatDeliveryStatus` | — | Delivery status, one glyph each: sending is a spinner, sent a single check, delivered a double check, read a check in a filled circle, failed a red exclamation mark. |
| `accessibilityLabel` | `string` | — | Description of the status, used as the accessible name and tooltip: “Sending”, “Sent”, “Read”. On failure, give the reason. |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `onRetry` | `() => void` | — | Resend was pressed after a failure: it is a button only when this is given, otherwise just an icon. |
| `retryDisabled` | `boolean` | — | Failed and cannot be resent this time (the message expired, or no permission): drawn as an icon that cannot be pressed, with the reason in `accessibilityLabel`. |
| `retryLabel` | `string` | — | Accessible name when resending is possible, such as “Try again”. Without it, `accessibilityLabel` is read. |
| `size` | `'sm' \| 'md'` | `'md'` | sm is for beside a bubble (the status of ChatBubble: icon 14, occupying a 16 square, 20 on phones); md is for standalone use (icon 16, occupying a 20 square). The size does not change with the status. |
| `class` | `string` | — | Layout classes for the root (margin, self). They do not change colors. |
| `testID` | `string` | — | Test identifier for the root. |

\* required

### ChatCollapsibleMessage

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — | Whether it is expanded (controlled: the app remembers it by message key, so it is not lost when the list reuses cells). |
| `onOpenChange` * | `(open: boolean) => void` | — | Expand or collapse was pressed: write the new value back to `open`. |
| `maxHeight` | `number` | `240` | Maximum height shown when collapsed (pt). Defaults to 240 (about 12 lines of body text). Content no taller than this gets no Show more. |
| `showMoreLabel` * | `string` | — | “Show more”. |
| `showLessLabel` * | `string` | — | “Show less”. |
| `side` | `ChatSide` | — | Side of the containing bubble: for outgoing (our solid bubble) the toggle follows the bubble foreground color, since the secondary color is hard to read on a solid fill. Omit it outside a bubble. |
| `class` | `string` | — | Layout classes for the root (margin, self). They do not change colors. |
| `testID` | `string` | — | Root. The toggle is `${testID}-toggle`. |
| `children` * | `JSX.Element` | — | Body (plain text or a Markdown view). Don’t put images or attachments here. |

\* required

## Related

- Reply references (chat-reply)
- Message timeline (chat-timeline)
- Avatar (avatar)
