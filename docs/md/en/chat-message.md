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
  const read = () => <ChatDeliveryIndicator size="sm" status="read" label="Read" />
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
        ? <LongPressMenu scrim={false} inverse items={() => [{ label: reply(), icon: 'reply', onSelect: () => quoting.set(true) }]}>{questionRow}</LongPressMenu>
        : questionRow()}
      <ChatMessage testID="demo-chat-out-1" side="outgoing" first avatar={<Avatar testID="demo-chat-out-avatar" size={32} name={agent()} />}>
        <ChatBubble testID="demo-chat-out-1-bubble" side="outgoing" first author={me()} time="10:43" timeTestID="demo-chat-out-1-time" status={<ChatDeliveryIndicator testID="demo-chat-out-1-status" size="sm" status="read" label="Read" />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>Results usually come out the evening before listing</Text>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-chat-out-2" side="outgoing" last pending>
        <ChatBubble testID="demo-chat-out-2-bubble" side="outgoing" last time="10:43" status={<ChatDeliveryIndicator size="sm" status="sending" label="Sending" />}>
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
    <View class="w-full">
      <ChatMessage side="outgoing" first last={!sent()} avatar={<Avatar size={32} name="Jiayi Lin" />}>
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
  const read = (id: string) => <ChatDeliveryIndicator testID={id} size="sm" status="read" label="Read" />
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

In a call transcript, use compact and current to identify the playing line. Activate a bubble with a pointer, Return or Space. Switching lines preserves the border width.

Phone: Tap to select the current line. The compact bubble keeps a 1pt border.

```tsx
import { Text, signal } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, chatTextClass } from 'nacre-ui/chat'

export function ChatCurrentBubble() {
  const current = signal(false)
  const label = () => 'I will check the record'
  return (
    <ChatBubble testID="demo-current-bubble" side="outgoing" variant="compact" current={current()}
      accessibilityLabel={label()} onPress={() => current.update((value) => !value)}>
      <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing', current())}`}>{label()}</Text>
    </ChatBubble>
  )
}
```

### Bubble surfaces

The filled variant uses a neutral surface for incoming messages and a subtle theme tint for replies. Desktop bubbles use 14pt horizontal padding and 16pt corners, tightening to 6pt where consecutive bubbles meet on the sender side. Use attachment for files, audio, video and other rich content. The media variant clips a single image to the edges of the bubble. Place a quote above the message or image. Use borderClass to flag a bubble without moving its content.

Phone: On touch devices a single line has a 44pt bubble with an 18pt radius. Adjacent corners use 8pt. Use chatTextClass(side) for the text.

```tsx
import { Text, View } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatDeliveryIndicator, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageBubbles() {
  const text = (side: 'incoming' | 'outgoing', s: string, variant?: 'attachment') => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side, false, variant)}`}>{s}</Text>
  return (
    <View class="flex-row flex-wrap items-start gap-4 p-3">
      <ChatBubble testID="demo-bubble-in" side="incoming" first last author="Chen Zhiyuan">{text('incoming', 'Incoming, neutral, on the left')}</ChatBubble>
      <ChatBubble testID="demo-bubble-out" side="outgoing" first last time="10:43" status={<ChatDeliveryIndicator size="sm" status="read" label="Read" />}>{text('outgoing', 'Outgoing, theme tint on the right')}</ChatBubble>
      <ChatBubble testID="demo-bubble-border" side="outgoing" borderClass="border-brand">{text('outgoing', 'Custom outline')}</ChatBubble>
      <ChatBubble testID="demo-bubble-attachment" variant="attachment" side="incoming" time="10:44">{text('incoming', 'attachment, card inside the bubble', 'attachment')}</ChatBubble>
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
    <View class="w-full max-w-105">
      <ChatBubble side="incoming" first>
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

### Delivery and retry

Sending shows a loader, sent a single check, delivered two gray checks and read two checks in bubble-self-accent. A red warning marks a failed send. It can be activated when onRetry is provided and retry is enabled.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre-ui'
import { ChatDeliveryIndicator } from 'nacre-ui/chat'
import type { ChatDeliveryStatus } from 'nacre-ui/chat'

export function ChatMessageDelivery() {
  const retried = signal(0)
  const label = (status: ChatDeliveryStatus) =>
    status === 'sending' ? 'Sending' : status === 'sent' ? 'Sent' : status === 'delivered' ? 'Delivered' : 'Read'
  const states: ChatDeliveryStatus[] = ['sending', 'sent', 'delivered', 'read']
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      {states.map((status) => (
        <View class="flex-row items-center gap-1.5">
          <ChatDeliveryIndicator testID={`demo-delivery-${status}`} status={status} label={label(status)} />
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{label(status)}</Text>
        </View>
      ))}
      <View class="flex-row items-center gap-1.5">
        <ChatDeliveryIndicator
          testID="demo-delivery-failed"
          status="failed"
          label="Not sent"
          retryLabel="Retry"
          onRetry={() => retried.update((n) => n + 1)}
        />
        <Text testID="demo-delivery-retried" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$Retry ${retried()}`}</Text>
      </View>
      <Button size="xs" variant="ghost" onPress={() => retried.set(0)}>
        Reset
      </Button>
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
- Delivery states announce label. When retry is available, the button uses retryLabel if provided.
- Pass animate only when mounting newly arrived messages. Reduce Motion suppresses their entrance.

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
| `side` * | `ChatSide` | — |  |
| `first` | `boolean` | — | 一组的第一条：上方留组间距 16，头像画在这条旁、与组头顶对齐；组内后续消息只隔 4 |
| `last` | `boolean` | — | 一组的最后一条。把同样的 first 和 last 传给 ChatBubble，控制相邻处的圆角 |
| `afterSeparator` | `boolean` | — | 紧跟在分隔（日期、未读提示、居中的系统行）之后：分隔自带上方留白，这里只补 6，不再叠组间距 |
| `avatar` | `JSX.Element` | — | 头像（只在 first 时画）：对方在左、我方在右，顶边与组头（名字、时间那一行）对齐（GoMyDesk）。 组内每条都按头像列宽留出同样的边距，气泡外缘对齐。桌面和手机两侧都画，自己的就是自己的头像 |
| `avatarSize` | `number` | `32` | 头像列宽，默认 32；0 不留头像列（只读的窄消息流），气泡贴内边距 |
| `actions` | `JSX.Element` | — | 悬停工具条里的操作（xs IconButton，只放图标钮：时间在组头或气泡旁、送达状态在气泡旁，不进工具条）：贴在气泡外侧（对方在右、我方在左），贴气泡底、对着气泡最后一行，排在气泡旁的时间和送达状态外侧（「工具条 18:06 ✓✓ 气泡」一条）； 浮在气泡外侧的空白里，不占位、不挪动任何东西。只在 actionsVisible 时挂载，挂上后量一次：消息区太窄、外侧放不下就不出（操作走右键菜单） |
| `actionsVisible` | `boolean` | — | 工具条是否显示（悬停、键盘聚焦、翻译进行中），由应用决定 |
| `actionsTestID` | `string` | — |  |
| `compact` | `boolean` | — | 窄消息流（右栏服务记录）：不出工具条（操作走右键菜单），气泡旁的时间和送达状态放进对侧留白，不挤窄气泡 |
| `leading` | `JSX.Element` | — | 气泡左侧的附加内容，与最后一行居中对齐。送达、失败与重试统一用 ChatBubble 的 status |
| `children` * | `JSX.Element` | — | 气泡（ChatBubble）或撤回占位这类替代内容 |
| `below` | `JSX.Element` | — | 气泡下方、页脚上方（译文、发送失败说明） |
| `footer` | `JSX.Element` | — | 最下一行（质检标签这类挂在消息上的标记） |
| `pending` | `boolean` | — | 发送中，在辅助功能树标为忙碌，送达状态由气泡里的 ChatDeliveryIndicator 呈现 |
| `highlighted` | `'flash' \| 'current' \| 'hit' \| null` | — | 定位（flash）：贴着气泡外沿画一圈淡入淡出的品牌描边；搜索当前命中（current）、其余命中（hit）：整行底色 |
| `animate` | `boolean` | — | 新到的消息播一次入场（MOTION.bubble），历史、补页、格子复用都传 false。只在挂载时读一次 |
| `inset` | `number` | `16` | 左右内边距，默认 16（与输入区对齐时由应用给） |
| `testID` | `string` | — |  |
| `accessibilityLabel` | `string` | — | 整行可聚焦时的读屏名（如「林嘉怡 的消息」） |
| `focusable` | `boolean` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |
| `bubbleRef` | `(node: ViewRef) => void` | — | 触控端：气泡那一块的视图（不含整行留白与头像），长按菜单按它留亮、贴着它弹出；桌面不给 |
| `onHoverChange` | `(hovered: boolean) => void` | — |  |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — |  |
| `onLongPress` | `() => void` | — | 触控端长按（消息菜单的操作表）；桌面不给 |
| `onFocus` | `() => void` | — |  |
| `onBlur` | `() => void` | — |  |

\* required

### ChatBubble

| Prop | Type | Default | Description |
|---|---|---|---|
| `side` * | `ChatSide` | — |  |
| `first` | `boolean` | — | 在一组里的位置：first 是组首，气泡外上方写组头（名字，时间按 timePlacement）；组内其余气泡不写。 相邻消息靠发送人的角收小。first、last 都不给时视为独立消息，四角完整，也写组头 |
| `last` | `boolean` | — |  |
| `variant` | `'filled' \| 'attachment' \| 'compact' \| 'media'` | `'filled'` | filled（默认）是左右气泡：对方用中性底 bubble-other，我方用皮肤的浅色或深色 bubble-self；消息流不铺底色； attachment 放文件行、音视频、卡片消息：同 filled 的底与内边距，内容直接就是气泡内容（不再嵌一层卡片）； compact 缩小纵向内边距并保留 1pt 描边；media 的单张图片铺到气泡边缘，和正文共用成组圆角 |
| `author` | `string` | — | 组头里的名字（正文色、中等字重），在气泡外上方；只在组首给。自己发的由应用写「我」 |
| `authorTestID` | `string` | — |  |
| `authorTag` | `string` | — | 名字后的发送方角色，名字与角色之间画分隔圆点（名字、圆点、AI）：只给靠位置分不出来的角色（AI、系统这类和坐席同在我方一侧、不是真人坐席的）， 客户、坐席由位置区分。只跟着 author 显示；角色由应用按发送方枚举给，不按名字推断 |
| `authorTagTestID` | `string` | — |  |
| `quote` | `JSX.Element` | — | 引用块（ChatReplyReference）：在正文之上，单独占一行、撑满气泡的内容宽。没有引用时不给（给了就留出与正文的间距） |
| `current` | `boolean` | — | 当前句。传入后切换时保留相同的描边宽度 |
| `onPress` | `() => void` | — | 提供时可用鼠标、Return 或 Space 激活 |
| `accessibilityLabel` | `string` | — |  |
| `tooltip` | `string` | — |  |
| `borderClass` | `string` | `'border-border'` | 自定义描边颜色类（如 `border-brand`）：给了就沿气泡边描这一圈。描边画在气泡边上、不占位， 不改气泡尺寸，结果晚到也不重排；compact 本来就有描边，只换颜色 |
| `time` | `string` | — | 时间（应用格式化，如「18:06」），写在哪由 timePlacement 定 |
| `timePlacement` | `'header' \| 'beside'` | — | header（默认）写在组头里，只有组首显示，组内其余气泡悬停看 timeTooltip； beside 每条都写在气泡外、朝消息区中间的一侧，对着气泡最后一行，我方排在送达状态外侧（「18:06 ✓✓ 气泡」），组头只留名字 |
| `timeTooltip` | `string` | — | 完整时间（含秒）：时间的悬停提示；气泡没有写出时间时，悬停气泡本身就提示它 |
| `timeTestID` | `string` | — |  |
| `status` | `JSX.Element` | — | 送达状态（ChatDeliveryIndicator size="sm"），在气泡外朝消息区中间的一侧、对着气泡最后一行，只给我方消息 |
| `testID` | `string` | — |  |
| `wrapSurface` | `(surface: JSX.Element, layoutClass: string) => JSX.Element` | — | 包住气泡面（不含组头、气泡旁的时间和送达状态）的一层，给长按菜单这类要以气泡本身为对象的包装用：iOS 系统上下文菜单只浮起气泡、按气泡的圆角裁剪，名字和时间不跟着浮起。 包装要把收到的 class（气泡面在行里的伸缩约束）放到自己最外层 |
| `children` * | `JSX.Element` | — |  |

\* required

### ChatDeliveryIndicator

| Prop | Type | Default | Description |
|---|---|---|---|
| `status` * | `ChatDeliveryStatus` | — |  |
| `label` * | `string` | — | 状态说明（读屏名与悬停提示）：「发送中」「已发送」「已读」；失败时是失败原因 |
| `onRetry` | `() => void` | — | 失败时点了重发；不给或 retryDisabled 时不可点，但红色标识仍是实色（不跟着淡到 40%） |
| `retryDisabled` | `boolean` | — |  |
| `retryLabel` | `string` | — | 可重试时的读屏名，如「重试」。未设置或不可重试时读 label |
| `size` | `'sm' \| 'md'` | — | sm 用在气泡旁（ChatBubble status，气泡内侧对着最后一行，图标 14）；默认 md（图标 16） |
| `testID` | `string` | — |  |

\* required

### ChatCollapsibleMessage

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — | 是否展开（受控：应用按消息 key 记住，列表复用格子时不丢） |
| `onOpenChange` * | `(open: boolean) => void` | — |  |
| `maxHeight` | `number` | `240` | 收起时最多露出的高度（pt），默认 240（约 12 行正文）；内容不超过它就不出「展开」 |
| `showMoreLabel` * | `string` | — | 「展开全文」 |
| `showLessLabel` * | `string` | — | 「收起」 |
| `side` | `ChatSide` | — | 所在气泡的一侧：outgoing（我方实色气泡）时切换钮跟气泡前景色，说明色在实色底上读不清；不在气泡里不传 |
| `testID` | `string` | — | 根节点；切换钮是 `${testID}-toggle` |
| `children` * | `JSX.Element` | — | 正文（纯文本或 Markdown 视图）；不放图片与附件 |

\* required

## Related

- Reply references (chat-reply)
- Message timeline (chat-timeline)
- Avatar (avatar)
