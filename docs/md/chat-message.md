# 聊天消息

> 用 ChatMessage 排列双方的消息行（对方在左、我方在右的气泡，两端一致），用 ChatBubble 包裹正文。ChatDeliveryIndicator 显示我方消息的送达或重试状态，ChatCollapsibleMessage 按排版后的高度折叠长正文。

状态：experimental，组件：ChatMessage、ChatBubble、ChatDeliveryIndicator、ChatCollapsibleMessage

## 引入

```tsx
import { ChatMessage, ChatBubble, ChatDeliveryIndicator, ChatCollapsibleMessage } from 'nacre-ui/chat'
```

## 成组的消息与操作

客户在左，坐席在右。给 ChatMessage 和 ChatBubble 同步传 first、last 标记组首和组尾，头像与组头顶边对齐。组头贴齐气泡外沿，客户靠左，坐席靠右。时间默认放在名字靠会话中间的一侧。AI 等角色通过 authorTag 标注。组内间隔 4pt，组间隔 16pt，紧跟分隔行传 afterSeparator。桌面头像距气泡 8pt，气泡列占可用宽度的 2/3 以内，最大 520pt。组内其余气泡悬停时通过 timeTooltip 显示完整时间。送达状态和操作工具条对齐末行。悬停或键盘聚焦第二条问题可尝试回复。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, IconButton, LongPressMenu, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageUsage() {
  const customer = () => '陈智源'
  const agent = () => '林嘉怡'
  // 自己发的组头写「我」（GoMyDesk 的 Me），头像仍是自己的
  const me = () => '我'
  const question = () => '结果什么时候公布？'
  const reply = () => '回复'
  const hovered = signal(false)
  const focused = signal(false)
  const quoting = signal(false)
  const read = () => <ChatDeliveryIndicator size="sm" status="read" label="已读" />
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
        <ChatBubble testID="demo-chat-in-2-bubble" side="incoming" last time="10:42" timeTooltip="今天 10:42:18">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{question()}</Text>
        </ChatBubble>
      </ChatMessage>
    </View>
  )
  return (
    <View testID="demo-chat" class="w-full pb-4">
      <ChatDatePill testID="demo-chat-date" label="今天" />
      {earlier('incoming', '10:32', '您好，我昨天提交了新股申购。在哪里看进度？', true)}
      {earlier('outgoing', '10:33', '打开申购记录，点进这笔申请就能看到进度。')}
      {/* 一组两条：组头（名字、时间）和头像只在组首；组内第二条不写时间，悬停气泡看完整时间 */}
      <ChatMessage testID="demo-chat-in-1" side="incoming" first avatar={<Avatar testID="demo-chat-in-avatar" size={32} name={customer()} />}>
        <ChatBubble testID="demo-chat-in-1-bubble" side="incoming" first author={customer()} authorTestID="demo-chat-in-1-author" time="10:42" timeTestID="demo-chat-group-time">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>那中签率大概多少？</Text>
        </ChatBubble>
      </ChatMessage>
      {TOUCH
        ? <LongPressMenu scrim={false} inverse items={() => [{ label: reply(), icon: 'reply', onSelect: () => quoting.set(true) }]}>{questionRow}</LongPressMenu>
        : questionRow()}
      <ChatMessage testID="demo-chat-out-1" side="outgoing" first avatar={<Avatar testID="demo-chat-out-avatar" size={32} name={agent()} />}>
        <ChatBubble testID="demo-chat-out-1-bubble" side="outgoing" first author={me()} time="10:43" timeTestID="demo-chat-out-1-time" status={<ChatDeliveryIndicator testID="demo-chat-out-1-status" size="sm" status="read" label="已读" />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>中签结果一般在上市前一个交易日晚上公布</Text>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-chat-out-2" side="outgoing" last pending>
        <ChatBubble testID="demo-chat-out-2-bubble" side="outgoing" last time="10:43" status={<ChatDeliveryIndicator size="sm" status="sending" label="发送中" />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>稍后我把链接发给您</Text>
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

## 示例

### 连续发送

发送下一条时只给新挂载的 ChatMessage 传 animate。前一条的 last 改为 false，靠发送人的下角随新消息收紧。新气泡从下方 8pt 淡入，240ms 落定。历史加载、重复推送和回执更新都保持静止。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, Button, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { ChatBubble, ChatMessage, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageArrival() {
  const sent = signal(false)
  const me = () => '我'
  return (
    <View class="w-full">
      <ChatMessage side="outgoing" first last={!sent()} avatar={<Avatar size={32} name="Jiayi Lin" />}>
        <ChatBubble side="outgoing" first last={!sent()} author={me()} time="10:43" testID="arrival-first">
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>
            地址已经更新。
          </Text>
        </ChatBubble>
      </ChatMessage>
      <View class={TOUCH ? 'min-h-12' : 'min-h-10'}>
        <If when={sent()}>
          <ChatMessage side="outgoing" last animate testID="arrival-row">
            <ChatBubble side="outgoing" last testID="arrival-next">
              <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>
                请查收确认邮件。
              </Text>
            </ChatBubble>
          </ChatMessage>
        </If>
      </View>
      <View class="self-center mt-3">
        <Button testID="arrival-toggle" onPress={() => sent.update((value) => !value)}>
          {sent() ? '重置' : '发送下一条'}
        </Button>
      </View>
    </View>
  )
}
```

### 每条都写时间

给 ChatBubble 传 timePlacement="beside"，每条的时间写在气泡外、朝会话中间的一侧，对着气泡最后一行，我方排在送达状态外侧。组头只留名字，不增加行高。悬停时间看 timeTooltip。长消息收窄气泡，时间不换行。

手机：时间和送达状态放在气泡列外的留白里，不占气泡宽度。窄消息流（ChatMessage 的 compact）同样处理。触控端没有悬停，需要逐条看时间时用这种写法。

```tsx
import { Text, View } from 'nsh'
import { Avatar, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatDeliveryIndicator, ChatMessage, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageTimes() {
  const read = (id: string) => <ChatDeliveryIndicator testID={id} size="sm" status="read" label="已读" />
  const text = (side: 'incoming' | 'outgoing', s: string) => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{s}</Text>
  return (
    <View testID="demo-times" class="w-full pb-4">
      <ChatMessage side="incoming" first avatar={<Avatar size={32} name="陈智源" />}>
        <ChatBubble testID="demo-times-in-1" side="incoming" first author="陈智源"
          timePlacement="beside" time="10:42" timeTooltip="今天 10:42:18" timeTestID="demo-times-in-1-time">
          {text('incoming', '资料已经交了')}
        </ChatBubble>
      </ChatMessage>
      <ChatMessage side="incoming" last>
        <ChatBubble testID="demo-times-in-2" side="incoming" last timePlacement="beside" time="10:43" timeTestID="demo-times-in-2-time">
          {text('incoming', '身份证、住址证明和银行月结单都在里面，麻烦看看还缺什么，缺的话我今天下班前补上，明天要出差。')}
        </ChatBubble>
      </ChatMessage>
      <ChatMessage side="outgoing" first last avatar={<Avatar size={32} name="林嘉怡" />}>
        <ChatBubble testID="demo-times-out" side="outgoing" first last author="我" timePlacement="beside" time="10:45" timeTestID="demo-times-out-time" status={read('demo-times-out-status')}>
          {text('outgoing', '都齐了，谢谢')}
        </ChatBubble>
      </ChatMessage>
    </View>
  )
}
```

### 可跳转的当前句

在通话转写中，用 compact 和 current 标示正在播放的一句。气泡可用指针、Return 或 Space 激活，切换句子会保留描边宽度。

手机：点按可选择当前句，compact 保留 1pt 描边。

```tsx
import { Text, signal } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, chatTextClass } from 'nacre-ui/chat'

export function ChatCurrentBubble() {
  const current = signal(false)
  const label = () => '我帮您查看记录'
  return (
    <ChatBubble testID="demo-current-bubble" side="outgoing" variant="compact" current={current()}
      accessibilityLabel={label()} onPress={() => current.update((value) => !value)}>
      <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing', current())}`}>{label()}</Text>
    </ChatBubble>
  )
}
```

### 气泡表面

filled 用中性底显示对方消息，用皮肤的回复色显示我方消息。桌面圆角 16pt，组内靠发送人的相邻角为 6pt。正文左右各留 14pt。attachment 直接容纳文件、音视频或业务内容。media 将单张图片裁到气泡边缘。quote 在正文或图片上方。borderClass 可添加不占位的自定义描边。

手机：触控端单行高 44pt，圆角 18pt，组内相邻角 8pt。正文颜色用 chatTextClass(side)。

```tsx
import { Text, View } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatDeliveryIndicator, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageBubbles() {
  const text = (side: 'incoming' | 'outgoing', s: string, variant?: 'attachment') => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side, false, variant)}`}>{s}</Text>
  return (
    <View class="flex-row flex-wrap items-start gap-4 p-3">
      <ChatBubble testID="demo-bubble-in" side="incoming" first last author="陈智源">{text('incoming', '对方，中性灰、靠左')}</ChatBubble>
      <ChatBubble testID="demo-bubble-out" side="outgoing" first last time="10:43" status={<ChatDeliveryIndicator size="sm" status="read" label="已读" />}>{text('outgoing', '我方，主题色、靠右')}</ChatBubble>
      <ChatBubble testID="demo-bubble-border" side="outgoing" borderClass="border-brand">{text('outgoing', '自定义描边')}</ChatBubble>
      <ChatBubble testID="demo-bubble-attachment" variant="attachment" side="incoming" time="10:44">{text('incoming', 'attachment，嵌在气泡里的附件卡', 'attachment')}</ChatBubble>
    </View>
  )
}
```

### 折叠长正文

排版超过 maxHeight 才出现展开按钮。默认上限为 240pt，本例桌面用 60pt、手机用 72pt。应用按消息标识保存 open，复用列表行后仍能恢复展开状态。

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
          showMoreLabel="展开全文"
          showLessLabel="收起"
        >
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>
            我上周三通过 FPS 入金 5 万港币，银行那边显示已经扣款，但 App 里一直没到账。客服说一般 1–3 个工作日，现在已经第 5 天了。期间我还提交过一次工单，编号 T0123，回复说在核实。想确认三件事：第一，资金现在在哪一步；第二，如果入金失败，会原路退回还是需要我再操作；第三，这几天里我挂的港股孖展订单会不会因为资金没到账被取消。另外我下周要出差，能不能先把进度发到我的邮箱。
          </Text>
        </ChatCollapsibleMessage>
      </ChatBubble>
    </View>
  )
}
```

### 送达与重试

发送中显示加载图标，已发送为单勾，已送达为灰色双勾，已读双勾使用 bubble-self-accent。失败显示红色警告图标；提供 onRetry 且允许重试时可以激活。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre-ui'
import { ChatDeliveryIndicator } from 'nacre-ui/chat'
import type { ChatDeliveryStatus } from 'nacre-ui/chat'

export function ChatMessageDelivery() {
  const retried = signal(0)
  const label = (status: ChatDeliveryStatus) =>
    status === 'sending' ? '发送中' : status === 'sent' ? '已发送' : status === 'delivered' ? '已送达' : '已读'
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
          label="发送失败"
          retryLabel="重试"
          onRetry={() => retried.update((n) => n + 1)}
        />
        <Text testID="demo-delivery-retried" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$重试 ${retried()}`}</Text>
      </View>
      <Button size="xs" variant="ghost" onPress={() => retried.set(0)}>
        清零
      </Button>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦消息行，再移到工具条中的操作；焦点位于行内时保持工具条可见 |
| Return / Shift+F10 | 桌面端应用在行聚焦时绑定这两个快捷键，打开该消息的操作菜单 |
| Space / Return | 激活已聚焦的折叠、重试或可选择的气泡 |

## 无障碍

- 给可聚焦的消息行提供能辨认该条消息的 accessibilityLabel。
- 可重试时优先读 retryLabel，其余状态读 label，包含无法重试的失败原因。
- 只有新消息挂载时传 animate，减少动态效果的系统设置会关闭入场动效。

## 该用 / 不该用

**该用**

- 由应用判断发送方、分组和送达状态
- 分隔后第一条同时传 first 和 afterSeparator
- 用 below 装译文或失败说明，用 footer 装质检标签

**不该用**

- 在每条消息的 footer 重复发送时刻
- 给历史补页重新播放入场动效
- 把消息操作限制在鼠标悬停时

## API

### ChatMessage

| 属性 | 类型 | 默认 | 说明 |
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

\* 必填

### ChatBubble

| 属性 | 类型 | 默认 | 说明 |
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

\* 必填

### ChatDeliveryIndicator

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `status` * | `ChatDeliveryStatus` | — |  |
| `label` * | `string` | — | 状态说明（读屏名与悬停提示）：「发送中」「已发送」「已读」；失败时是失败原因 |
| `onRetry` | `() => void` | — | 失败时点了重发；不给或 retryDisabled 时不可点，但红色标识仍是实色（不跟着淡到 40%） |
| `retryDisabled` | `boolean` | — |  |
| `retryLabel` | `string` | — | 可重试时的读屏名，如「重试」。未设置或不可重试时读 label |
| `size` | `'sm' \| 'md'` | — | sm 用在气泡旁（ChatBubble status，气泡内侧对着最后一行，图标 14）；默认 md（图标 16） |
| `testID` | `string` | — |  |

\* 必填

### ChatCollapsibleMessage

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — | 是否展开（受控：应用按消息 key 记住，列表复用格子时不丢） |
| `onOpenChange` * | `(open: boolean) => void` | — |  |
| `maxHeight` | `number` | `240` | 收起时最多露出的高度（pt），默认 240（约 12 行正文）；内容不超过它就不出「展开」 |
| `showMoreLabel` * | `string` | — | 「展开全文」 |
| `showLessLabel` * | `string` | — | 「收起」 |
| `side` | `ChatSide` | — | 所在气泡的一侧：outgoing（我方实色气泡）时切换钮跟气泡前景色，说明色在实色底上读不清；不在气泡里不传 |
| `testID` | `string` | — | 根节点；切换钮是 `${testID}-toggle` |
| `children` * | `JSX.Element` | — | 正文（纯文本或 Markdown 视图）；不放图片与附件 |

\* 必填

## 相关

- 回复引用（chat-reply）
- 消息时间线（chat-timeline）
- 头像 Avatar（avatar）
