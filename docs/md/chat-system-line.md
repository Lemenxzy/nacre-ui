# 居中系统行

> ChatSystemLine 在消息流里居中放一行不属于对话任何一方的内容，例如系统发的文字消息和撤回提示。它不画气泡，但仍是消息流里的一项：可被定位闪烁、搜索命中时整行铺底，右键或长按打开应用给的菜单。

状态：experimental，组件：ChatSystemLine

## 引入

```tsx
import { ChatSystemLine } from 'nacre-ui/chat'
```

## 系统消息与撤回提示

行里的时间、文字和「重新编辑」这类行内操作由应用排，组件负责居中、最宽约七成和左右版面内边距。连续的同类事件从第二条起传 continued，缩短间距并保留独立的定位和操作。定位到这条消息时传 highlighted="flash"，在文字外画一圈 1.5pt 的品牌描边；搜索命中传 "current" 或 "hit"，整行铺底，与气泡消息行相同。在系统消息上右键可复制。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, Button, LongPressMenu, TEXT_SIZE, TOUCH, TextField, openContextMenu } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatMessage, ChatSystemLine, chatTextClass } from 'nacre-ui/chat'

export function ChatSystemLineUsage() {
  const customer = () => '陈智源'
  const located = signal(false)
  const copied = signal(false)
  const draft = signal('')
  const notice = () => '09:40 服务时间为工作日 9:00–18:00，非服务时间的留言次日回复'
  const copyLabel = () => '复制'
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
        <ChatDatePill label="今天" />
        {TOUCH ? <LongPressMenu variant="inverse" items={() => [{ label: copyLabel(), icon: 'copy', onSelect: () => copied.set(true) }]}>{line}</LongPressMenu> : line()}
        <ChatMessage side="incoming" first last avatar={<Avatar size={32} name={customer()} />}>
          <ChatBubble side="incoming" first last author={customer()} time="09:41">
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>好的，那我明天再问</Text>
          </ChatBubble>
        </ChatMessage>
        <ChatSystemLine testID="demo-system-revoked">
          <View class="flex-row items-center gap-1.5">
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>09:42 你撤回了一条消息</Text>
            <Button testID="demo-system-edit" variant="link" size="inline" onPress={() => draft.set('资料收到了，明天回复您')}>重新编辑</Button>
          </View>
        </ChatSystemLine>
      </View>
      <View class="px-(--space-section) flex-row flex-wrap items-center gap-3">
        <Button testID="demo-system-locate" variant="outline" size="sm" onPress={() => located.set(!located())}>定位系统消息</Button>
        <Text testID="demo-system-copied" class={`${TEXT_SIZE.small} text-muted-foreground`}>{copied() ? '已复制' : ''}</Text>
      </View>
      <If when={draft()}>
        {(text) => <View class="px-(--space-section)"><TextField testID="demo-system-draft" accessibilityLabel="输入消息" value={text()} onChange={(next) => draft.set(next)} /></View>}
      </If>
    </View>
  )
}
```

## 示例

### 连续、命中与很长的记录

同一阵发生的记录从第二条起传 continued，缩短间距。搜索时当前命中的一条传 highlighted="current"，其余命中传 "hit"。文字最宽约七成，长了换行。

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
      {line('first', '09:12 会话已分配给林嘉怡')}
      {line('second', '09:13 林嘉怡 已接入', { continued: true })}
      {line('current', '09:26 已转接给二线支持', { highlighted: 'current' })}
      {line('hit', '09:31 转接已撤回', { highlighted: 'hit' })}
      {line('long', '09:40 客户在离开前留了言，想确认港股孖展的利率、出金多久到账，以及补交的住址证明有没有通过。会话会在下一个工作日 9:00 重新进入「港股开户」队列，由当时在线的坐席接待')}
    </View>
  )
}
```

## 无障碍

- 默认朗读行里的文字；行内容需要另一种读法时传 accessibilityLabel。
- 行内操作（如「重新编辑」）用 Button 的 variant="link" size="inline"，单独可聚焦，点了把撤回的字放回输入框。

## 该用 / 不该用

**该用**

- 系统身份发的文字消息和撤回提示用它，与转接、会话开始这类系统节点区分开
- 定位、搜索命中时传 highlighted，和气泡消息一致

**不该用**

- 给对话双方的消息用它
- 在行里自己叠选中或悬停底色

## API

### ChatSystemLine

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `continued` | `boolean` | — | 紧跟同类系统记录，收紧两行之间的留白。各行仍能独立搜索与定位。 |
| `children` * | `JSX.Element` | — | 行里的内容（时间、文字、译文、「重新编辑」这类行内操作），由应用排 |
| `highlighted` | `'flash' \| 'current' \| 'hit' \| null` | — | 定位（flash）：文字外画一圈品牌描边；搜索命中（current、hit）：整行底色，同 ChatMessage |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — | 右键菜单：整行都是锚点（复制、翻译这类菜单项由应用给） |
| `onLongPress` | `() => void` | — | 触控端长按（菜单的操作表）；桌面不给 |
| `accessibilityLabel` | `string` | — | 读屏名；不给时读里面的文字 |
| `class` | `string` | — | 根节点的布局类（外边距、self），不改颜色 |
| `testID` | `string` | — | 整行的 testID；定位时那圈描边是 `${testID}-locate` |

\* 必填

## 相关

- 聊天消息（chat-message）
- 消息时间线（chat-timeline）
