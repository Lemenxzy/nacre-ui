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
  const read = () => <ChatDeliveryIndicator size="sm" status="read" accessibilityLabel="已读" />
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
        ? <LongPressMenu variant="inverse" items={() => [{ label: reply(), icon: 'reply', onSelect: () => quoting.set(true) }]}>{questionRow}</LongPressMenu>
        : questionRow()}
      <ChatMessage testID="demo-chat-out-1" side="outgoing" first avatar={<Avatar testID="demo-chat-out-avatar" size={32} name={agent()} />}>
        <ChatBubble testID="demo-chat-out-1-bubble" side="outgoing" first author={me()} time="10:43" timeTestID="demo-chat-out-1-time" status={<ChatDeliveryIndicator testID="demo-chat-out-1-status" size="sm" status="read" accessibilityLabel="已读" />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>中签结果一般在上市前一个交易日晚上公布</Text>
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-chat-out-2" side="outgoing" last loading>
        <ChatBubble testID="demo-chat-out-2-bubble" side="outgoing" last time="10:43" status={<ChatDeliveryIndicator size="sm" status="sending" accessibilityLabel="发送中" />}>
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
    <View class="w-120 max-w-full">
      <ChatMessage side="outgoing" first last={!sent()} avatar={<Avatar size={32} name="林嘉怡" />}>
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
  const read = (id: string) => <ChatDeliveryIndicator testID={id} size="sm" status="read" accessibilityLabel="已读" />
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

在通话转写中，用 compact 和 selected 标示正在播放的一句，其余句子一直给 selected={false}，切换时不挪字。给了 onPress 的气泡可用指针、Return 或 Space 激活，悬停和按下变深。

手机：点按可选择当前句，compact 保留 1pt 描边。

```tsx
import { Text, View, signal } from 'nsh'
import { TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, chatTextClass } from 'nacre-ui/chat'

export function ChatCurrentBubble() {
  const playing = signal(1)
  const lines = (): { side: 'incoming' | 'outgoing'; text: string }[] => [
    { side: 'incoming', text: '我的入金还没到账' },
    { side: 'outgoing', text: '我帮您查看记录' },
    { side: 'incoming', text: '好的，麻烦了' },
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

### 气泡表面

filled 用中性底显示对方消息，用皮肤的回复色显示我方消息。桌面圆角 16pt，组内靠发送人的相邻角为 6pt。正文左右各留 14pt。attachment 直接容纳文件、音视频或业务内容。media 将单张图片裁到气泡边缘。quote 在正文或图片上方。tone 沿气泡边描一圈，不占位；颜色之外再用标签写明是什么。

手机：触控端单行高 44pt，圆角 18pt，组内相邻角 8pt。正文颜色用 chatTextClass(side)。

```tsx
import { Text, View } from 'nsh'
import { Icon, MediaButton, TEXT_SIZE, Tag } from 'nacre-ui'
import { ChatBubble, ChatDeliveryIndicator, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageBubbles() {
  const customer = () => '陈智源'
  const me = () => '我'
  const text = (side: 'incoming' | 'outgoing', s: string) => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{s}</Text>
  return (
    <View class="flex-row flex-wrap items-start gap-x-6 gap-y-5 p-3">
      <ChatBubble testID="demo-bubble-in" side="incoming" author={customer()} time="10:42">
        {text('incoming', '开户要准备什么？')}
      </ChatBubble>
      <ChatBubble testID="demo-bubble-out" side="outgoing" author={me()} time="10:43" status={<ChatDeliveryIndicator size="sm" status="read" accessibilityLabel="已读" />}>
        {text('outgoing', '身份证和住址证明')}
      </ChatBubble>
      <View class="items-end gap-1">
        <ChatBubble testID="demo-bubble-border" side="outgoing" tone="warning" author={me()} time="10:44">
          {text('outgoing', '这只基金保本')}
        </ChatBubble>
        <Tag variant="level" label="承诺收益" tone="warning" size="sm" />
      </View>
      <ChatBubble testID="demo-bubble-attachment" variant="attachment" side="incoming" author={customer()} time="10:45">
        <View class="flex-row items-center gap-2">
          <Icon name="file" size={20} color="muted-foreground" />
          <View>
            <Text class={`${TEXT_SIZE.body} text-foreground`}>住址证明.pdf</Text>
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>1.2 MB</Text>
          </View>
        </View>
      </ChatBubble>
      <ChatBubble testID="demo-bubble-media" variant="media" side="incoming" author={customer()} time="10:46">
        <MediaButton testID="demo-bubble-image" radius="none" width={160} height={96} accessibilityLabel="银行月结单.png" onPress={() => {}}>
          <View class="w-full h-full bg-chart-1" />
        </MediaButton>
      </ChatBubble>
    </View>
  )
}
```

### 失败、译文与标签

发送失败时状态换成可以按的重试，原因写在 below。不能重试的只画图标，不能按，原因放在 accessibilityLabel 和 below。译文也放 below，质检标签放 footer，leading 放气泡旁的操作。

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Avatar, Icon, IconButton, TEXT_SIZE, Tag } from 'nacre-ui'
import { ChatBubble, ChatDeliveryIndicator, ChatMessage, chatTextClass } from 'nacre-ui/chat'

export function ChatMessageParts() {
  const customer = () => '陈智源'
  const agent = () => '林嘉怡'
  const assistant = () => '小桥'
  const translated = signal(true)
  const status = signal<'failed' | 'sending' | 'sent'>('failed')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const retry = () => {
    status.set('sending')
    timer = setTimeout(() => status.set('sent'), 900)
  }
  const label = () => (status() === 'failed'
    ? '发送失败，网络断开了'
    : status() === 'sending' ? '发送中' : '已发送')
  const expired = () => '文件已过期，不能重新发送'
  const body = (side: 'incoming' | 'outgoing', s: string) => <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{s}</Text>
  const note = (s: string, tone = 'text-muted-foreground', gap = 'mt-1') => <Text class={`${TEXT_SIZE.caption} ${tone} ${gap}`}>{s}</Text>
  return (
    <View testID="demo-parts" class="w-full pb-4">
      <ChatMessage side="outgoing" first last avatar={<Avatar size={32} name={assistant()} />}
        footer={<View class="mt-1"><Tag variant="level" testID="demo-parts-tag" label="待复核" tone="warning" size="sm" /></View>}>
        <ChatBubble testID="demo-parts-ai" side="outgoing" first last tone="warning" author={assistant()} authorTag="AI" time="10:40">
          {body('outgoing', '入金一般当天到账')}
        </ChatBubble>
      </ChatMessage>
      <ChatMessage side="incoming" first last avatar={<Avatar size={32} name={customer()} />}
        leading={<IconButton testID="demo-parts-translate" size="xs" icon="translate" expanded={translated()} label="译文" onPress={() => translated.set(!translated())} />}
        below={<If when={translated()}>{note('译文：我昨天转的，还没到')}</If>}>
        <ChatBubble testID="demo-parts-translated" side="incoming" first last author={customer()} time="10:42">
          {body('incoming', 'Ich habe es gestern überwiesen, es ist noch nicht da')}
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-parts-failed" side="outgoing" first loading={status() === 'sending'} avatar={<Avatar size={32} name={agent()} />}
        below={<If when={status() === 'failed'}>{note(label(), 'text-destructive-text', 'mt-1 mb-1')}</If>}>
        <ChatBubble side="outgoing" first author="我" time="10:43"
          status={<ChatDeliveryIndicator testID="demo-parts-status" size="sm" status={status()} accessibilityLabel={label()} retryLabel="重试" onRetry={retry} />}>
          {body('outgoing', '我查一下这笔转账')}
        </ChatBubble>
      </ChatMessage>
      <ChatMessage testID="demo-parts-expired" side="outgoing" last below={note(expired(), 'text-destructive-text')}>
        <ChatBubble side="outgoing" last variant="attachment"
          status={<ChatDeliveryIndicator testID="demo-parts-expired-status" size="sm" status="failed" retryDisabled accessibilityLabel={expired()} />}>
          <View class="flex-row items-center gap-2">
            <Icon name="file" size={16} color="bubble-self-foreground" />
            {body('outgoing', '转账指引.pdf')}
          </View>
        </ChatBubble>
      </ChatMessage>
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
    <View class="w-105 max-w-full">
      <ChatBubble side="incoming" first last>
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

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦消息行，再移到工具条中的操作；焦点位于行内时保持工具条可见 |
| Return / Shift+F10 | 桌面端应用在行聚焦时绑定这两个快捷键，打开该消息的操作菜单 |
| Space / Return | 激活已聚焦的折叠、重试或可选择的气泡 |

## 无障碍

- 给可聚焦的消息行提供能辨认该条消息的 accessibilityLabel。
- 可重试时优先读 retryLabel，其余状态读 accessibilityLabel，包含无法重试的失败原因。
- 只有新消息挂载时传 animate；系统打开减少动态效果时不上移，只淡入 80ms。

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
| `side` * | `ChatSide` | — | 哪一方的消息：incoming 对方在左，outgoing 我方在右 |
| `first` | `boolean` | — | 一组的第一条：上方留组间距 16，头像画在这条旁、与组头顶对齐；组内后续消息只隔 4 |
| `last` | `boolean` | — | 一组的最后一条。把同样的 first 和 last 传给 ChatBubble，控制相邻处的圆角 |
| `afterSeparator` | `boolean` | — | 紧跟在分隔（日期、未读提示、居中的系统行）之后：分隔自带上方留白，这里只补 6，不再叠组间距 |
| `avatar` | `JSX.Element` | — | 头像（只在 first 时画）：对方在左、我方在右，顶边与组头（名字、时间那一行）对齐（GoMyDesk）。 组内每条都按头像列宽留出同样的边距，气泡外缘对齐。桌面和手机两侧都画，自己的就是自己的头像 |
| `avatarSize` | `number` | `32` | 头像列宽，默认 32；0 不留头像列（只读的窄消息流），气泡贴内边距 |
| `actions` | `JSX.Element` | — | 悬停工具条里的操作（xs IconButton，只放图标钮：时间在组头或气泡旁、送达状态在气泡旁，不进工具条）：贴在气泡外侧（对方在右、我方在左），贴气泡底、对着气泡最后一行，排在气泡旁的时间和送达状态外侧（「工具条 18:06 ✓✓ 气泡」一条）； 浮在气泡外侧的空白里，不占位、不挪动任何东西。只在 actionsVisible 时挂载，挂上后量一次：消息区太窄、外侧放不下就不出（操作走右键菜单） |
| `actionsVisible` | `boolean` | — | 工具条是否显示（悬停、键盘聚焦、翻译进行中），由应用决定 |
| `actionsTestID` | `string` | — | 悬停工具条的 testID |
| `compact` | `boolean` | — | 窄消息流（右栏服务记录）：不出工具条（操作走右键菜单），气泡旁的时间和送达状态放进对侧留白，不挤窄气泡 |
| `leading` | `JSX.Element` | — | 气泡左侧的附加内容（一颗 xs 图标钮、一个勾选框），与最后一行居中对齐；对方的气泡往右让一格，下面的译文和页脚跟着让。送达、失败与重试统一用 ChatBubble 的 status |
| `children` * | `JSX.Element` | — | 气泡（ChatBubble）或撤回占位这类替代内容 |
| `below` | `JSX.Element` | — | 气泡下方、页脚上方（译文、发送失败说明） |
| `footer` | `JSX.Element` | — | 最下一行（质检标签这类挂在消息上的标记） |
| `loading` | `boolean` | — | 发送中：读屏报忙碌，长相由气泡旁的 ChatDeliveryIndicator 给 |
| `pending` | `boolean` | — | 已弃用，用 `loading` |
| `highlighted` | `'flash' \| 'current' \| 'hit' \| null` | — | 定位（flash）：贴着气泡外沿画一圈淡入淡出的品牌描边；搜索当前命中（current）、其余命中（hit）：整行底色 |
| `animate` | `boolean` | — | 新到的消息播一次入场（MOTION.bubble），历史、补页、格子复用都传 false。只在挂载时读一次 |
| `inset` | `number` | — | 左右内边距，默认 16（与输入区对齐时由应用给） |
| `class` | `string` | — | 根节点的布局类（外边距），不改颜色 |
| `testID` | `string` | — | 整行的 testID；定位时那圈描边是 `${testID}-locate` |
| `accessibilityLabel` | `string` | — | 整行可聚焦时的读屏名（如「林嘉怡 的消息」） |
| `focusable` | `boolean` | — | 整行能不能用键盘停上去（停上去才出工具条、才能用快捷键）；同时给 `accessibilityLabel` |
| `viewRef` | `(node: ViewRef) => void` | — | 整行的视图：定位消息、交还焦点时用 |
| `bubbleRef` | `(node: ViewRef) => void` | — | 触控端：气泡那一块的视图（不含整行留白与头像），长按菜单按它留亮、贴着它弹出；桌面不给 |
| `onHoverChange` | `(hovered: boolean) => void` | — | 指针进出气泡和工具条这一块：应用据此决定 `actionsVisible` |
| `onContextMenu` | `(e: ContextMenuEvent) => void` | — | 右键：应用在 `e.pagePosition` 弹这条消息的菜单 |
| `onLongPress` | `() => void` | — | 触控端长按（消息菜单的操作表）；桌面不给 |
| `onFocus` | `() => void` | — | 整行拿到键盘焦点 |
| `onBlur` | `() => void` | — | 整行失去键盘焦点 |

\* 必填

### ChatBubble

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `side` * | `ChatSide` | — | 哪一方的消息：incoming 对方，outgoing 我方；决定底色、字色和收角的一侧 |
| `first` | `boolean` | — | 一组的第一条：气泡外上方写组头（名字，时间按 timePlacement），组内其余气泡不写。 相邻消息靠发送人的角收小。first、last 都不给时是独立的一条，四角完整，也写组头 |
| `last` | `boolean` | — | 一组的最后一条：下面靠发送人的角恢复完整 |
| `variant` | `'filled' \| 'attachment' \| 'compact' \| 'media'` | `'filled'` | filled（默认）是左右气泡：对方用中性底 bubble-other，我方用皮肤的浅色或深色 bubble-self；消息流不铺底色； attachment 放文件行、音视频、卡片消息：同 filled 的底与内边距，内容直接就是气泡内容（不再嵌一层卡片）； compact 缩小纵向内边距并保留 1pt 描边；media 的单张图片铺到气泡边缘，和正文共用成组圆角 |
| `tone` | `ChatBubbleTone` | `'neutral'` | 描边的语气：沿气泡边描一圈，不占位，不改气泡尺寸，结果晚到也不重排（compact 本来就有描边，只换颜色）。 颜色之外还要有文字说明是什么（质检标签放 ChatMessage 的 footer） |
| `author` | `string` | — | 组头里的名字（正文色、中等字重），在气泡外上方；只在组首给。自己发的由应用写「我」 |
| `authorTestID` | `string` | — | 组头里名字的 testID |
| `authorTag` | `string` | — | 名字后的发送方角色，名字与角色之间画分隔圆点（名字、圆点、AI）：只给靠位置分不出来的角色（AI、系统这类和坐席同在我方一侧、不是真人坐席的）， 客户、坐席由位置区分。只跟着 author 显示；角色由应用按发送方枚举给，不按名字推断 |
| `authorTagTestID` | `string` | — | 角色的 testID |
| `quote` | `JSX.Element` | — | 引用块（ChatReplyReference）：在正文之上，单独占一行、撑满气泡的内容宽。没有引用时不给（给了就留出与正文的间距） |
| `selected` | `boolean` | — | 选中（通话转写里正播到的一句、定位到的一句）：底色加深一档，描一圈控件边。会切换的气泡一直给布尔值，描边的位置先留好，切换时不挪字 |
| `current` | `boolean` | — | 已弃用，用 `selected` |
| `onPress` | `() => void` | — | 给了气泡就是按钮：悬停、按下变深，鼠标、Return、Space 都能激活 |
| `accessibilityLabel` | `string` | — | 读屏名；给了 onPress 时写清是哪一句，不给时读里面的文字 |
| `tooltip` | `string` | — | 气泡的悬停提示；不给时，没写出时间的气泡提示 `timeTooltip` |
| `borderClass` | `string` | — | 已弃用，用 `tone`：不再收颜色类 |
| `time` | `string` | — | 时间（应用格式化，如「18:06」），写在哪由 timePlacement 定 |
| `timePlacement` | `'header' \| 'beside'` | — | header（默认）写在组头里，只有组首显示，组内其余气泡悬停看 timeTooltip； beside 每条都写在气泡外、朝消息区中间的一侧，对着气泡最后一行，我方排在送达状态外侧（「18:06 ✓✓ 气泡」），组头只留名字 |
| `timeTooltip` | `string` | — | 完整时间（含秒）：时间的悬停提示；气泡没有写出时间时，悬停气泡本身就提示它 |
| `timeTestID` | `string` | — | 时间的 testID |
| `status` | `JSX.Element` | — | 送达状态（ChatDeliveryIndicator size="sm"），在气泡外朝消息区中间的一侧、对着气泡最后一行，只给我方消息 |
| `class` | `string` | — | 最外层的布局类（外边距、self），不改颜色 |
| `testID` | `string` | — | 气泡面的 testID；组头是 `${testID}-header`，描边是 `${testID}-ring` |
| `wrapSurface` | `(surface: JSX.Element, layoutClass: string) => JSX.Element` | — | 包住气泡面（不含组头、气泡旁的时间和送达状态）的一层，给长按菜单这类要以气泡本身为对象的包装用：iOS 系统上下文菜单只浮起气泡、按气泡的圆角裁剪，名字和时间不跟着浮起。 包装要把收到的 class（气泡面在行里的伸缩约束）放到自己最外层 |
| `children` * | `JSX.Element` | — | 正文、图片或附件；文字颜色用 `chatTextClass(side, selected)` |

\* 必填

### ChatDeliveryIndicator

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `status` * | `ChatDeliveryStatus` | — | 送达状态，一种一个图形：sending 转圈，sent 单勾，delivered 双勾，read 实心圆里一个勾，failed 红色感叹号 |
| `accessibilityLabel` | `string` | — | 状态说明，当读屏名和悬停提示：「发送中」「已发送」「已读」；失败时写原因 |
| `label` | `string` | — | 已弃用，用 `accessibilityLabel`：这段字看不见，只给读屏和悬停提示 |
| `onRetry` | `() => void` | — | 失败时点了重发：给了才是按钮，不给就是一枚图标 |
| `retryDisabled` | `boolean` | — | 失败但这次不能重发（消息已过期、没有权限）：画成图标，不能点，原因写在 `accessibilityLabel` |
| `retryLabel` | `string` | — | 能重发时的读屏名，如「重试」；不给时读 `accessibilityLabel` |
| `size` | `'sm' \| 'md'` | `'md'` | sm 用在气泡旁（ChatBubble 的 status，图标 14，占 16 见方，手机 20）；md 单独用（图标 16，占 20 见方）。换状态时尺寸不变 |
| `class` | `string` | — | 根节点的布局类（外边距、self），不改颜色 |
| `testID` | `string` | — | 根节点的 testID |

\* 必填

### ChatCollapsibleMessage

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — | 是否展开（受控：应用按消息 key 记住，列表复用格子时不丢） |
| `onOpenChange` * | `(open: boolean) => void` | — | 点了展开、收起：把新值写回 `open` |
| `maxHeight` | `number` | `240` | 收起时最多露出的高度（pt），默认 240（约 12 行正文）；内容不超过它就不出「展开」 |
| `showMoreLabel` * | `string` | — | 「展开全文」 |
| `showLessLabel` * | `string` | — | 「收起」 |
| `side` | `ChatSide` | — | 所在气泡的一侧：outgoing（我方实色气泡）时切换钮跟气泡前景色，说明色在实色底上读不清；不在气泡里不传 |
| `class` | `string` | — | 根节点的布局类（外边距、self），不改颜色 |
| `testID` | `string` | — | 根节点；切换钮是 `${testID}-toggle` |
| `children` * | `JSX.Element` | — | 正文（纯文本或 Markdown 视图）；不放图片与附件 |

\* 必填

## 相关

- 回复引用（chat-reply）
- 消息时间线（chat-timeline）
- 头像 Avatar（avatar）
