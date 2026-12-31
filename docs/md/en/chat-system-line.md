# Centered system line

> ChatSystemLine centers a line that belongs to neither side of the conversation, such as a text message sent by the system or a recall notice. It draws no bubble but stays an item in the thread: it can be located and flashed, gets the same tint as a message when search matches it, and opens the app’s menu on right-click or long press.

Status: experimental, Components: ChatSystemLine

## Import

```tsx
import { ChatSystemLine } from 'nacre-ui/chat'
```

## System messages and recall notices

Pass continued on subsequent events of the same kind to bring them closer while preserving each action. The app lays out the time, text and inline actions such as Edit again. The component centers the line, limits it to about 70% of the thread and applies the page inset. Pass highlighted="flash" when locating the message to draw a 1.5pt brand outline around the text, and "current" or "hit" for a search match, which tints the whole row as message rows do. Right-click the system message to copy it.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, Button, LongPressMenu, TEXT_SIZE, TOUCH, TextField, openContextMenu } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatMessage, ChatSystemLine, chatTextClass } from 'nacre-ui/chat'

export function ChatSystemLineUsage() {
  const customer = () => 'Chen Zhiyuan'
  const located = signal(false)
  const copied = signal(false)
  const draft = signal('')
  const notice = () => '09:40 Support hours are 9:00–18:00 on business days. Messages sent after hours are answered the next day.'
  const copyLabel = () => 'Copy'
  const line = () => (
    <ChatSystemLine
      testID="demo-system-line"
      highlighted={located() ? 'flash' : null}
      onContextMenu={TOUCH ? undefined : (e) => void openContextMenu([{ label: copyLabel(), icon: 'copy', onSelect: () => copied.set(true) }], e.pagePosition)}
    >
      <Text class={`${TEXT_SIZE.caption} text-muted-foreground text-center`}>{notice()}</Text>
    </ChatSystemLine>
  )
  return (
    <View class="w-full gap-3 pb-(--space-section)">
      <View testID="demo-system-thread" class="w-full pb-4">
        <ChatDatePill label="Today" />
        {TOUCH ? <LongPressMenu variant="inverse" items={() => [{ label: copyLabel(), icon: 'copy', onSelect: () => copied.set(true) }]}>{line}</LongPressMenu> : line()}
        <ChatMessage side="incoming" first last avatar={<Avatar size={32} name={customer()} />}>
          <ChatBubble side="incoming" first last author={customer()} time="09:41">
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>OK, I’ll ask again tomorrow</Text>
          </ChatBubble>
        </ChatMessage>
        <ChatSystemLine testID="demo-system-revoked">
          <View class="flex-row items-center gap-1.5">
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>09:42 You recalled a message</Text>
            <Button testID="demo-system-edit" variant="link" size="inline" onPress={() => draft.set('We have your documents and will reply tomorrow')}>Edit again</Button>
          </View>
        </ChatSystemLine>
      </View>
      <View class="px-(--space-section) flex-row flex-wrap items-center gap-3">
        <Button testID="demo-system-locate" variant="outline" size="sm" onPress={() => located.set(!located())}>Locate the notice</Button>
        <Text testID="demo-system-copied" class={`${TEXT_SIZE.small} text-muted-foreground`}>{copied() ? 'Copied' : ''}</Text>
      </View>
      <If when={draft()}>
        {(text) => <View class="px-(--space-section)"><TextField testID="demo-system-draft" accessibilityLabel="Message" value={text()} onChange={(next) => draft.set(next)} /></View>}
      </If>
    </View>
  )
}
```

## Examples

### Consecutive, matched and long records

Pass continued from the second record in a burst to bring them closer. While searching, pass highlighted="current" to the active match and "hit" to the others. The text takes up to about 70% of the thread and wraps when it is long.

```tsx
import { Text, View } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'
import { ChatSystemLine } from 'nacre-ui/chat'

export function ChatSystemLineRecords() {
  const line = (id: string, text: string, props: { continued?: boolean; highlighted?: 'current' | 'hit' } = {}) => (
    <ChatSystemLine testID={`demo-record-${id}`} {...props}>
      <Text class={`${TEXT_SIZE.caption} text-muted-foreground text-center`}>{text}</Text>
    </ChatSystemLine>
  )
  return (
    <View testID="demo-system-records" class="w-full pb-4">
      {line('first', '09:12 Assigned to Lin Jiayi')}
      {line('second', '09:13 Lin Jiayi joined', { continued: true })}
      {line('current', '09:26 Transferred to tier 2 support', { highlighted: 'current' })}
      {line('hit', '09:31 Transfer canceled', { highlighted: 'hit' })}
      {line('long', '09:40 The customer left a message before leaving, asking about the margin rate, how long withdrawals take and whether the new proof of address was accepted. The conversation returns to the HK account opening queue at 9:00 on the next business day, for whoever is online')}
    </View>
  )
}
```

## Accessibility

- Reads the text in the line by default. Pass accessibilityLabel when the line needs a different reading.
- Inline actions such as Edit again use Button with variant="link" and size="inline", and take focus on their own. Pressing it puts the recalled text back in the composer.

## Do / Don’t

**Do**

- Use it for text messages sent by the system and for recall notices, apart from system events such as transfers or session starts
- Pass highlighted when locating or matching a search, as for message rows

**Don’t**

- Use it for messages from either side of the conversation
- Add your own selected or hover tint inside the line

## API

### ChatSystemLine

| Prop | Type | Default | Description |
|---|---|---|---|
| `continued` | `boolean` | — | Directly follows a system record of the same kind, tightening the space between the two rows. Each row can still be searched and jumped to on its own. |
| `children` * | `JSX.Element` | — | Row content (time, text, translation, inline actions such as “Edit again”), laid out by the app. |
| `highlighted` | `'flash' \| 'current' \| 'hit' \| null` | — | Jumped to (flash): a brand-colored ring around the text; search hits (current, hit): background on the whole row, as in ChatMessage. |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — | Context menu: the whole row is the anchor (the app supplies menu items such as Copy and Translate). |
| `onLongPress` | `() => void` | — | Long press on touch (action sheet of the menu). Not passed on desktop. |
| `accessibilityLabel` | `string` | — | Accessible name. Without it, the text inside is read. |
| `class` | `string` | — | Layout classes for the root (margin, self). They do not change colors. |
| `testID` | `string` | — | testID of the whole row. The ring shown when jumping to it is `${testID}-locate`. |

\* required

## Related

- Chat messages (chat-message)
- Message timeline (chat-timeline)
