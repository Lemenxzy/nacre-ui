# Message timeline

> Separate days, unread messages and system notices, keep history readable during pagination, and let the reader jump to the latest message. The app owns ordering, paging, unread boundaries and scrolling.

Status: experimental, Components: ChatDatePill, ChatSystemPill, ChatUnreadDivider, ChatJumpToLatestButton, ChatTimelineSkeleton

## Import

```tsx
import { ChatDatePill, ChatSystemPill, ChatUnreadDivider, ChatJumpToLatestButton, ChatTimelineSkeleton } from 'nacre-ui/chat'
```

## Dates and unread boundaries

On desktop, ChatDatePill places the date between two rules when the day changes. ChatUnreadDivider shows a centered, muted label without lines above the first customer message that was unread when the conversation opened. Pass first and afterSeparator on the following message to show the group header above the first bubble with separator spacing.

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
      <ChatBubble side={side} first={first} last={last} author={first ? (side === 'incoming' ? customer() : agent()) : undefined} time={time}
        status={side === 'outgoing' ? <ChatDeliveryIndicator size="sm" status="read" label="Read" /> : undefined}>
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

Show the three alternating placeholders from ChatTimelineSkeleton while the empty conversation first loads. Use variant="earlier" for a single row above the loaded messages when paging back. If the initial load finishes with no messages, show an empty state.

```tsx
import { Text, View } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'
import { ChatTimelineSkeleton } from 'nacre-ui/chat'

export function ChatTimelineLoading() {
  return (
    <View class="w-full max-w-120 gap-3">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Initial load</Text>
      <View class="h-64 rounded-lg border border-border">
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

ChatJumpToLatestButton counts incoming messages while the reader is in history. Returning to the bottom clears the count. Scrolling up again shows just the arrow. If only the messages around an anchor are loaded, the workbench reloads the latest page before scrolling.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre-ui'
import { ChatJumpToLatestButton } from 'nacre-ui/chat'

export function ChatTimelineJump() {
  const away = signal(true)
  const fresh = signal(3)
  return (
    <View class="gap-2">
      <View class="relative w-full max-w-120 h-30 rounded-lg border border-border bg-background items-center justify-center">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{away()
          ? 'Reading history'
          : 'At the latest message'}</Text>
        <ChatJumpToLatestButton
          testID="demo-jump"
          labelTestID="demo-jump-label"
          visible={away()}
          label="Back to latest"
          text={fresh() > 0 ? `${fresh()} $new messages` : undefined}
          onPress={() => {
            away.set(false)
            fresh.set(0)
          }}
        />
      </View>
      <View class="flex-row gap-2">
        <Button size="xs" testID="demo-jump-away" onPress={() => away.set(true)}>
          Scroll up
        </Button>
        <Button size="xs" variant="ghost" testID="demo-jump-arrival" onPress={() => { if (away()) fresh.update((n) => n + 1) }}>
          A new message
        </Button>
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
- label supplies the button’s accessible name and tooltip. text supplies the visible count.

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
| `label` * | `string` | — |  |
| `testID` | `string` | — |  |
| `inset` | `number` | `16` |  |

\* required

### ChatSystemPill

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — |  |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* required

### ChatUnreadDivider

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — |  |
| `testID` | `string` | — |  |
| `inset` | `number` | `16` |  |

\* required

### ChatJumpToLatestButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `visible` * | `boolean` | — |  |
| `label` * | `string` | — | 读屏名与悬停提示，如「回到底部」 |
| `text` | `string` | — | 胶囊文字，如「3 条新消息」；不给时只有箭头 |
| `onPress` * | `() => void` | — |  |
| `testID` | `string` | — |  |
| `labelTestID` | `string` | — | 胶囊文字的 testID |
| `bottomOffset` | `number` | `12` | 离消息流底边的距离（默认 12）；输入区浮在消息流上时让出它的高度 |

\* required

### ChatTimelineSkeleton

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'initial' \| 'earlier'` | — | Use initial (the default) for three alternating messages, or earlier for a single incoming message at the top of the timeline. |
| `style` | `StyleProp<ViewStyle>` | — | Layout styles such as margins for floating headers and composers. |
| `testID` | `string` | — | Test identifier for the placeholder. |

\* required

## Related

- Chat messages (chat-message)
- Reply references (chat-reply)
- Skeleton (skeleton)
- EmptyState (empty-state)
