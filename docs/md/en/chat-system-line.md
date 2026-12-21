# Centered system line

> ChatSystemLine centers a line that belongs to neither side of the conversation, such as a text message sent by the system or a recall notice. It draws no bubble but stays an item in the thread: it can be located and flashed, gets the same tint as a message when search matches it, and opens the app’s menu on right-click or long press.

Status: experimental, Components: ChatSystemLine

## Import

```tsx
import { ChatSystemLine } from 'nacre-ui/chat'
```

## System messages and recall notices

Pass continued on subsequent events of the same kind to bring them closer while preserving each action. The app lays out the time, text and inline actions such as Edit again. The component centers the line, limits it to about 70% of the thread and applies the page inset. Pass highlighted="flash" when locating the message to draw a brand outline around the text, and "current" or "hit" for a search match, which tints the whole row as message rows do. Right-click the system message to copy it.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, Button, LongPressMenu, TEXT_SIZE, TOUCH, openContextMenu } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatMessage, ChatSystemLine, chatTextClass } from 'nacre-ui/chat'

export function ChatSystemLineUsage() {
  const customer = () => 'Chen Zhiyuan'
  const located = signal(false)
  const copied = signal(false)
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
    <View class="w-full gap-3">
      <View testID="demo-system-thread" class="w-full pb-4">
        <ChatDatePill label="Today" />
        {TOUCH ? <LongPressMenu scrim={false} inverse items={() => [{ label: copyLabel(), icon: 'copy', onSelect: () => copied.set(true) }]}>{line}</LongPressMenu> : line()}
        <ChatMessage side="incoming" first last avatar={<Avatar size={32} name={customer()} />}>
          <ChatBubble side="incoming" first last author={customer()} time="09:41">
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>OK, I’ll ask again tomorrow</Text>
          </ChatBubble>
        </ChatMessage>
        <ChatSystemLine testID="demo-system-revoked">
          <View class="flex-row items-center gap-1.5">
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>09:42 You recalled a message</Text>
            <Button variant="plain" size="inline">Edit again</Button>
          </View>
        </ChatSystemLine>
      </View>
      <View class="flex-row items-center gap-3">
        <Button testID="demo-system-locate" variant="outline" size="sm" onPress={() => located.set(!located())}>Locate the notice</Button>
        <Text testID="demo-system-copied" class={`${TEXT_SIZE.small} text-muted-foreground`}>{copied() ? 'Copied' : ''}</Text>
      </View>
    </View>
  )
}
```

## Accessibility

- Reads the text in the line by default. Pass accessibilityLabel when the line needs a different reading.
- Inline actions such as Edit again use Button and take focus on their own.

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
| `continued` | `boolean` | — | 紧跟同类系统记录，收紧两行之间的留白。各行仍能独立搜索与定位。 |
| `children` * | `JSX.Element` | — | 行里的内容（时间、文字、译文、「重新编辑」这类行内操作），由应用排 |
| `highlighted` | `'flash' \| 'current' \| 'hit' \| null` | — | 定位（flash）：文字外画一圈品牌描边；搜索命中（current、hit）：整行底色，同 ChatMessage |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — | 右键菜单：整行都是锚点（复制、翻译这类菜单项由应用给） |
| `onLongPress` | `() => void` | — | 触控端长按（菜单的操作表）；桌面不给 |
| `accessibilityLabel` | `string` | — | 读屏名；不给时读里面的文字 |
| `testID` | `string` | — |  |

\* required

## Related

- Chat messages (chat-message)
- Message timeline (chat-timeline)
