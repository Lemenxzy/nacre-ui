# 消息时间线

> 在消息之间插入日期、未读分界和系统记录，加载历史时保留阅读位置，并提供回到最新消息的入口。应用负责排序、分页、未读快照和滚动。

状态：experimental，组件：ChatDatePill、ChatSystemPill、ChatUnreadDivider、ChatJumpToLatestButton、ChatTimelineSkeleton

## 引入

```tsx
import { ChatDatePill, ChatSystemPill, ChatUnreadDivider, ChatJumpToLatestButton, ChatTimelineSkeleton } from 'nacre-ui/chat'
```

## 日期与未读分界

桌面换天时插入 ChatDatePill，两侧细线夹日期。ChatUnreadDivider 在打开会话时的首条未读客户消息前显示一行居中的次要文字，两侧留白。分隔后的消息传 first 和 afterSeparator，在组首气泡外写组头并沿用分隔后的间距。

```tsx
import { Text, View } from 'nsh'
import { Avatar, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatUnreadDivider, chatTextClass } from 'nacre-ui/chat'

export function ChatTimelineUsage() {
  const customer = () => '陈智源'
  const agent = () => '林嘉怡'
  const line = (side: 'incoming' | 'outgoing', time: string, body: string, first = true, last = true, afterSeparator = false) => (
    <ChatMessage side={side} first={first} last={last} afterSeparator={afterSeparator}
      avatar={<Avatar size={32} name={side === 'incoming' ? customer() : agent()} />}>
      {/* 左右气泡：组头（名字、时间）在组首气泡外上方，头像在组首 */}
      <ChatBubble side={side} first={first} last={last} author={first ? (side === 'incoming' ? customer() : agent()) : undefined} time={time}
        status={side === 'outgoing' ? <ChatDeliveryIndicator size="sm" status="read" label="已读" /> : undefined}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{body}</Text>
      </ChatBubble>
    </ChatMessage>
  )
  return (
    <View testID="demo-timeline" class="w-full pb-4">
      <ChatDatePill testID="demo-date" label="昨天" />
      {line('incoming', '15:20', '资金什么时候退回？', true, true, true)}
      {line('outgoing', '15:21', '一般 1–3 个工作日')}
      <ChatDatePill label="今天" />
      {line('incoming', '09:32', '还没到账', true, true, true)}
      {line('outgoing', '09:33', '麻烦发一下这笔转账的流水号，我帮您核对进度。')}
      <ChatUnreadDivider testID="demo-unread" label="以下为新消息" />
      {line('incoming', '10:04', '能帮我查一下吗？', true, false, true)}
      {line('incoming', '10:04', '流水号 T0123', false, true)}
    </View>
  )
}
```

## 示例

### 首屏与历史分页

空列表等待首次加载时显示 ChatTimelineSkeleton 的三条交错气泡。已有消息时，向上加载让 variant="earlier" 只在列表顶部占一行。首次加载结束且列表仍空时，应用显示空状态。

```tsx
import { Text, View } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'
import { ChatTimelineSkeleton } from 'nacre-ui/chat'

export function ChatTimelineLoading() {
  return (
    <View class="w-full max-w-120 gap-3">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>初次加载</Text>
      <View class="h-64 rounded-lg border border-border">
        <ChatTimelineSkeleton testID="demo-timeline-loading" />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>加载更早消息</Text>
      <ChatTimelineSkeleton testID="demo-timeline-earlier" variant="earlier" />
    </View>
  )
}
```

### 系统记录

ChatSystemPill 随文字换行，适合通话转写中的工单记录。需要折叠、显示时刻或打开工单的会话事件由应用另行渲染。

```tsx
import { View } from 'nsh'
import { ChatSystemPill } from 'nacre-ui/chat'

export function ChatTimelineNotice() {
  return (
    <View class="w-45 gap-2">
      <ChatSystemPill testID="demo-notice-short" label="已创建工单" />
      <ChatSystemPill testID="demo-notice-long" label="客服已创建跟进工单，将在下一个工作日与客户联系。" />
    </View>
  )
}
```

### 回到最新

在历史位置收到对方消息时，ChatJumpToLatestButton 累加计数。回到底部会清零，再次离开时只有箭头。如果当前仅加载了某条消息附近的记录，应用先重新加载最新一页再滚到底部。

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
          ? '正在看历史消息'
          : '已到最新消息'}</Text>
        <ChatJumpToLatestButton
          testID="demo-jump"
          labelTestID="demo-jump-label"
          visible={away()}
          label="回到底部"
          text={fresh() > 0 ? `${fresh()} $条新消息` : undefined}
          onPress={() => {
            away.set(false)
            fresh.set(0)
          }}
        />
      </View>
      <View class="flex-row gap-2">
        <Button size="xs" testID="demo-jump-away" onPress={() => away.set(true)}>
          往上翻
        </Button>
        <Button size="xs" variant="ghost" testID="demo-jump-arrival" onPress={() => { if (away()) fresh.update((n) => n + 1) }}>
          来一条新消息
        </Button>
      </View>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Space / Return | 激活已聚焦的回到最新按钮 |

## 无障碍

- 日期、未读分界和系统记录均保留可读取的文字。
- label 提供按钮的读屏名与悬停提示；text 仅控制可见的计数文案。

## 该用 / 不该用

**该用**

- 按会话所在时区和语言格式化日期
- 打开会话时记录未读分界，读完后保留位置
- 读者停在历史记录时，通过计数提示对方的新消息

**不该用**

- 为每条消息重复日期
- 把先前记录的加载占位盖在已显示的消息上
- 把查看历史的读者强制拉回最新的对方消息

## API

### ChatDatePill

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — |  |
| `testID` | `string` | — |  |
| `inset` | `number` | `16` |  |

\* 必填

### ChatSystemPill

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — |  |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* 必填

### ChatUnreadDivider

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — |  |
| `testID` | `string` | — |  |
| `inset` | `number` | `16` |  |

\* 必填

### ChatJumpToLatestButton

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `visible` * | `boolean` | — |  |
| `label` * | `string` | — | 读屏名与悬停提示，如「回到底部」 |
| `text` | `string` | — | 胶囊文字，如「3 条新消息」；不给时只有箭头 |
| `onPress` * | `() => void` | — |  |
| `testID` | `string` | — |  |
| `labelTestID` | `string` | — | 胶囊文字的 testID |
| `bottomOffset` | `number` | `12` | 离消息流底边的距离（默认 12）；输入区浮在消息流上时让出它的高度 |

\* 必填

### ChatTimelineSkeleton

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `'initial' \| 'earlier'` | — | 初次加载显示三条交错消息，加载更早记录时只占一行。 |
| `style` | `StyleProp<ViewStyle>` | — | 给浮动的标题栏或输入框留出间距。 |
| `testID` | `string` | — | 占位区的测试标识。 |

\* 必填

## 相关

- 聊天消息（chat-message）
- 回复引用（chat-reply）
- 骨架 Skeleton（skeleton）
- 空态 EmptyState（empty-state）
