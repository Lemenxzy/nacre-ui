# Message timeline

> Separate days, unread messages and system notices, keep history readable during pagination, and let the reader jump to the latest message. The app owns ordering, paging, unread boundaries and scrolling.

Status: experimental, Components: ChatDatePill, ChatSystemPill, ChatUnreadDivider, ChatJumpToLatestButton, ChatTimelineSkeleton

## Import

```tsx
import { ChatDatePill, ChatSystemPill, ChatUnreadDivider, ChatJumpToLatestButton, ChatTimelineSkeleton } from 'nacre-ui/chat'
```

## Dates and unread boundaries

On desktop, ChatDatePill places the date between two rules when the day changes. ChatUnreadDivider writes a label in the brand color between two short 2pt lines above the first customer message that was unread when the conversation opened, so it stands apart from a date. Pass first and afterSeparator on the following message to show the group header above the first bubble with separator spacing.

```tsx
import { Text, View } from 'nsh'
import { Avatar, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatUnreadDivider, chatTextClass } from 'nacre-ui/chat'

export function ChatTimelineUsage() {
  const customer = () => 'Chen Zhiyuan'
  const agent = () => 'Lin Jiayi'
  const line = (side: 'incoming' | 'outgoing', time: string, body: string, first = true, last = true, afterSeparator = false) => (
    <ChatMessage side={side} first={first} last={last} afterSeparator={afterSeparator}
      avatar={<Avatar size={32} name={side === 'incoming' ? customer() : agent()} />}>
      {/* 左右气泡：组头（名字、时间）在组首气泡外上方，头像在组首 */}
      <ChatBubble side={side} first={first} last={last} author={first ? (side === 'incoming' ? customer() : 'Me') : undefined} time={time}
        status={side === 'outgoing' ? <ChatDeliveryIndicator size="sm" status="read" accessibilityLabel="Read" /> : undefined}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{body}</Text>
      </ChatBubble>
    </ChatMessage>
  )
  return (
    <View testID="demo-timeline" class="w-full pb-4">
      <ChatDatePill testID="demo-date" label="Yesterday" />
      {line('incoming', '15:20', 'When will the funds come back?', true, true, true)}
      {line('outgoing', '15:21', 'Usually 1–3 business days')}
      <ChatDatePill label="Today" />
      {line('incoming', '09:32', 'It hasn’t arrived yet', true, true, true)}
      {line('outgoing', '09:33', 'Please send the transfer reference so I can check its status.')}
      <ChatUnreadDivider testID="demo-unread" label="New messages" />
      {line('incoming', '10:04', 'Could you check for me?', true, false, true)}
      {line('incoming', '10:04', 'Reference T0123', false, true)}
    </View>
  )
}
```

## Examples

### Initial and earlier pages

Show the three alternating placeholders from ChatTimelineSkeleton while the empty conversation first loads. Avatars, headers and bubbles sit where the real ones will, so nothing jumps when messages arrive. Use variant="earlier" for a single row above the loaded messages when paging back. If the initial load finishes with no messages, show an empty state.

```tsx
import { Text, View } from 'nsh'
import { TEXT_SIZE, TOUCH } from 'nacre-ui'
import { ChatTimelineSkeleton } from 'nacre-ui/chat'

export function ChatTimelineLoading() {
  return (
    <View class="w-120 max-w-full gap-3">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Initial load</Text>
      <View class={`${TOUCH ? 'h-80' : 'h-64'} rounded-xl border border-border`}>
        <ChatTimelineSkeleton testID="demo-timeline-loading" />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Loading earlier messages</Text>
      <ChatTimelineSkeleton testID="demo-timeline-earlier" variant="earlier" />
    </View>
  )
}
```

### System notices

ChatSystemPill wraps text such as a ticket notice in a call transcript. The workbench renders conversation events separately when they need timestamps, expansion or links to tickets.

```tsx
import { View } from 'nsh'
import { ChatSystemPill } from 'nacre-ui/chat'

export function ChatTimelineNotice() {
  return (
    <View class="w-45 gap-2">
      <ChatSystemPill testID="demo-notice-short" label="Ticket created" />
      <ChatSystemPill testID="demo-notice-long" label="A follow-up ticket was created. Support will contact the customer on the next business day." />
    </View>
  )
}
```

### Jump to latest

ChatJumpToLatestButton counts incoming messages while the reader is in history. Write the count in label and what the button does in accessibilityLabel. Returning to the bottom clears the count. Scrolling up again shows just the arrow, a 32pt round button. If only the messages around an anchor are loaded, the workbench reloads the latest page before scrolling.

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { ChatJumpToLatestButton } from 'nacre-ui/chat'

export function ChatTimelineJump() {
  const away = signal(true)
  const fresh = signal(3)
  let scrollUp: ViewRef | undefined
  return (
    <View class="gap-2">
      <View class={`relative w-120 max-w-full ${TOUCH ? 'h-40' : 'h-30'} rounded-xl border border-border bg-background items-center justify-center`}>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{away()
          ? 'Reading history'
          : 'At the latest message'}</Text>
        <ChatJumpToLatestButton
          testID="demo-jump"
          labelTestID="demo-jump-label"
          visible={away()}
          accessibilityLabel="Back to latest"
          label={fresh() > 0 ? `${fresh()} new messages` : undefined}
          onPress={() => {
            away.set(false)
            fresh.set(0)
          }}
          returnFocus={() => scrollUp}
        />
      </View>
      <View class="flex-row gap-2">
        <Button size="xs" testID="demo-jump-away" viewRef={(node) => (scrollUp = node)} onPress={() => away.set(true)}>
          Scroll up
        </Button>
        <Button size="xs" variant="ghost" testID="demo-jump-arrival" onPress={() => { if (away()) fresh.update((n) => n + 1) }}>
          A new message
        </Button>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground mt-2`}>Just the arrow when nothing is new</Text>
      <View class="relative w-120 max-w-full h-14 rounded-xl border border-border bg-background">
        <ChatJumpToLatestButton testID="demo-jump-arrow" visible accessibilityLabel="Back to latest" onPress={() => {}} />
      </View>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Space / Return | Activate the focused jump-to-latest button |

## Accessibility

- Dates, unread boundaries and system notices have readable text.
- With a count the button reads “3 new messages, Back to latest”. Without one it reads “Back to latest”.
- After a keyboard press the button fades out and focus moves to returnFocus: the last message, or the input.
- The placeholder announces “Loading…” once. Its gray bars stay out of the accessibility tree.

## Do / Don’t

**Do**

- Format dates for the conversation’s locale and time zone
- Snapshot unread messages when opening the conversation and keep the boundary after reading
- Count incoming messages while the reader is in history

**Don’t**

- Repeat the date on every message
- Cover existing messages with the earlier-page placeholder
- Pull a reader out of history when another person sends a message

## API

### ChatDatePill

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | Date text, written by the app for the time zone and language: “Today”, “11-23”. |
| `inset` | `number` | — | Left and right padding, matching the `inset` of message rows. Phones center it, so it is not needed. |
| `class` | `string` | — | Layout classes for the root (margin). They don’t change colors. |
| `testID` | `string` | — | testID of the whole row. |

\* required

### ChatSystemPill

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | Notice text, may span several lines: “Ticket created”. |
| `class` | `string` | — | Layout classes for the root (margin). The timeline decides the spacing to the messages above and below. They don’t change colors. |
| `testID` | `string` | — | testID of the whole block. |

\* required

### ChatUnreadDivider

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | Text on the divider: “New messages below”. |
| `inset` | `number` | — | Left and right padding, matching the `inset` of message rows. |
| `class` | `string` | — | Layout classes for the root (margin). They don’t change colors. |
| `testID` | `string` | — | testID of the whole row. |

\* required

### ChatJumpToLatestButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `visible` * | `boolean` | — | Pass true when away from the bottom. It fades both in and out. |
| `label` | `string` | — | Text on the button: “3 new messages”. Without it the button is round with only an arrow. |
| `accessibilityLabel` | `string` | — | What the button does: “Jump to latest”, used as the accessible name and hover tooltip. With `label` it is read as “3 new messages, Jump to latest”. Without it the old form applies: `label` is the accessible name and `text` is the text on the button. |
| `text` | `string` | — | Deprecated. Use `label`. |
| `onPress` * | `() => void` | — | Pressed: the app decides here whether to load the latest page first, then scrolls to the bottom. |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | Who gets keyboard focus once the button is pressed from the keyboard and fades out: the last message, or the input. Without it the next Tab starts at the top of the window. |
| `bottomOffset` | `number` | `12` | Distance from the bottom edge of the message stream. When the input area floats over the stream, leave room for its height. |
| `class` | `string` | — | Layout classes (margin) for the outer positioning container. They do not change colors. |
| `testID` | `string` | — | testID of the button. |
| `labelTestID` | `string` | — | testID of the text on the button. |

\* required

### ChatTimelineSkeleton

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'initial' \| 'earlier'` | — | Use initial (the default) for three alternating messages, or earlier for a single incoming message at the top of the timeline. |
| `class` | `string` | — | Layout classes for the root (margin). They don’t change colors. |
| `style` | `StyleProp<ViewStyle>` | — | Layout styles such as margins for floating headers and composers. |
| `testID` | `string` | — | Test identifier for the placeholder. Its blocks are `${testID}-first`, `-outgoing` and `-last`; an avatar adds `-avatar` and a group header adds `-header`. |

\* required

## Related

- Chat messages (chat-message)
- Reply references (chat-reply)
- Skeleton (skeleton)
- EmptyState (empty-state)
