# 回复引用

> ChatReplyReference 在气泡中展示已发送回复的原文摘要，也可在输入区显示当前引用。应用通过 onPress 决定查看上下文还是定位原消息，通过 onDismiss 取消待发送的引用。

状态：experimental，组件：ChatReplyReference

## 引入

```tsx
import { ChatReplyReference } from 'nacre-ui/chat'
```

## 气泡内的引用

把 ChatReplyReference 传给 ChatBubble 的 quote。引文与回复共用气泡底色，2pt 竖线用 color 标识原作者。省略 color 时由 side 选色。桌面端把作者和摘要排在同一行，作者最宽 160，窄的时候先截断摘要。两者使用次级文字色，正文在下方相隔 8pt。按下引文或用键盘激活可定位并短暂高亮原消息。openHint 说明操作，默认读屏名包含作者、摘要和操作。

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Avatar, LOCATE_MS, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatDatePill, ChatDeliveryIndicator, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'

function createReplyHighlight() {
  const highlighted = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  const locate = () => {
    if (timer !== undefined) clearTimeout(timer)
    highlighted.set(true)
    timer = setTimeout(() => highlighted.set(false), LOCATE_MS.total)
  }
  cleanup(() => { if (timer !== undefined) clearTimeout(timer) })
  return { highlighted, locate }
}

export function ChatReplyUsage() {
  const { highlighted, locate } = createReplyHighlight()
  const original = () => '结算币种在「资产 › 现金 › 结算币种」里改'
  const reply = () => '改完之后新成交按港币结算'
  const customer = () => '陈智源'
  const agent = () => '林嘉怡'
  // 自己发的组头写「我」，引用里仍写原作者的名字
  const me = () => '我'
  const read = () => <ChatDeliveryIndicator size="sm" status="read" accessibilityLabel="已读" />
  const row = (side: 'incoming' | 'outgoing', time: string, body: string, afterSeparator = false, testID?: string) => (
    <ChatMessage testID={testID} side={side} first last afterSeparator={afterSeparator} highlighted={testID && highlighted() ? 'flash' : null}
      avatar={<Avatar size={32} name={side === 'incoming' ? customer() : agent()} />}>
      <ChatBubble side={side} first last author={side === 'incoming' ? customer() : me()} time={time} status={side === 'outgoing' ? read() : undefined}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass(side)}`}>{body}</Text>
      </ChatBubble>
    </ChatMessage>
  )
  return (
    <View testID="demo-reply-thread" class="w-full pb-4">
      <ChatDatePill testID="demo-reply-date" label="今天" />
      {row('incoming', '09:45', '我想把结算币种换成港币，请问在哪里设置？', true)}
      {row('outgoing', '09:46', original(), false, 'demo-reply-original-row')}
      {row('incoming', '09:56', '找到了，已经改好了。今天新下的单用哪种币结算？')}
      <ChatMessage testID="demo-reply-outgoing" side="outgoing" first last avatar={<Avatar size={32} name={agent()} />}>
        {/* 原作者与摘要直接排在回复上方。点击或按回车定位原消息。 */}
        <ChatBubble side="outgoing" first last author={me()} time="09:57" status={read()}
          quote={<ChatReplyReference testID="demo-reply" author={agent()} side="outgoing" preview={original()}
            openHint="跳转到原消息"
            onPress={locate} />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{reply()}</Text>
        </ChatBubble>
      </ChatMessage>
    </View>
  )
}
```

## 示例

### 媒体、文件与已撤回引用

通过 leading 放图片、视频缩略图或类型图标，preview 放文件名或摘要。只读引用省略 onPress。原消息撤回后移除缩略图，用撤回说明替换 preview 并设置 disabled，点不了的原因写在 disabledHint。很长的作者和摘要各自截断，悬停看全文。

```tsx
import { Text, View } from 'nsh'
import { Icon, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'

export function ChatReplyKinds() {
  const customer = () => '陈智源'
  const recalled = () => '原消息已撤回'
  // 未指定 color 时，竖线按气泡所在侧取色。跨侧引用可以显式传原作者色。
  return (
    <View class="w-full flex-row flex-wrap items-start gap-4 p-3">
      <ChatBubble side="incoming"
        quote={<ChatReplyReference side="incoming" author={customer()} preview="图片"
          leading={<View class="w-10 h-10 rounded border border-border bg-muted items-center justify-center"><Icon name="image" size={16} color="muted-foreground" /></View>} />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>就是这张</Text>
      </ChatBubble>
      <ChatBubble side="incoming"
        quote={<ChatReplyReference side="incoming" author="林嘉怡" leading={<Icon name="file" size={16} color="muted-foreground" />} preview="statement.pdf" />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>文件收到了吗？</Text>
      </ChatBubble>
      <ChatBubble side="outgoing"
        quote={<ChatReplyReference side="outgoing" color="bubble-other-accent" testID="demo-reply-audio" author={customer()} preview="语音"
          leading={<Icon name="volume" size={16} color="muted-foreground" />} />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>语音收到了</Text>
      </ChatBubble>
      <ChatBubble side="outgoing"
        quote={<ChatReplyReference side="outgoing" color="bubble-other-accent" testID="demo-reply-disabled" author={customer()} preview={recalled()} disabled
          disabledHint="撤回的消息不能再查看" onPress={() => {}} />}>
        <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>方便再发一次吗？</Text>
      </ChatBubble>
      <View class="max-w-full">
        <ChatBubble side="incoming"
          quote={<ChatReplyReference side="incoming" testID="demo-reply-long" author="香港二线支持组的林嘉怡（今晚值班）"
            preview="出金申请已经提交到银行，工作日 14:00 前提交的当天到账，之后提交的顺延到下一个工作日。"
            openHint="跳转到原消息" onPress={() => {}} />}>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>好的，那我明天再看</Text>
        </ChatBubble>
      </View>
    </View>
  )
}
```

### 输入区的引用条

variant="composer" 展示作者和单行摘要。点击摘要会定位并短暂高亮原消息，同时保留引用。只有取消按钮才清除引用。

手机：手机引用条分行显示作者与摘要，可点区域至少 44pt。点摘要定位原消息，点取消清除引用。

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, LOCATE_MS, TEXT_SIZE } from 'nacre-ui'
import { ChatBubble, ChatMessage, ChatReplyReference, chatTextClass } from 'nacre-ui/chat'

function createReplyHighlight() {
  const highlighted = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  const locate = () => {
    if (timer !== undefined) clearTimeout(timer)
    highlighted.set(true)
    timer = setTimeout(() => highlighted.set(false), LOCATE_MS.total)
  }
  cleanup(() => { if (timer !== undefined) clearTimeout(timer) })
  return { highlighted, locate }
}

export function ChatReplyComposer() {
  const quoting = signal(true)
  let again: ViewRef | undefined
  const { highlighted, locate } = createReplyHighlight()
  const original = () => '那中签率大概多少？'
  return (
    <View class="w-105 max-w-full gap-2">
      <ChatMessage testID="demo-reply-original" side="incoming" first last avatarSize={0} inset={0} highlighted={highlighted() ? 'flash' : null}>
        <ChatBubble side="incoming" first last>
          <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{original()}</Text>
        </ChatBubble>
      </ChatMessage>
      <If when={quoting()} else={<Button testID="demo-reply-again" size="xs" viewRef={(node) => (again = node)} onPress={() => quoting.set(true)}>再引用一次</Button>}>
        <ChatReplyReference
          variant="composer"
          testID="demo-reply-bar"
          prefix="回复"
          author="陈智源"
          preview={original()}
          onPress={locate}
          onDismiss={() => quoting.set(false)}
          dismissLabel="取消引用"
          returnFocus={() => again}
        />
      </If>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 移到可交互的引用、输入区摘要或取消按钮 |
| Space / Return | 查看引用，或执行当前聚焦的取消操作 |

## 无障碍

- 有 onPress 的引用才报告为按钮，可用 accessibilityLabel 说明动作。
- 输入区摘要默认朗读 prefix 和 author。取消按钮使用 dismissLabel。
- 用键盘取消引用以后，焦点交给 returnFocus，一般是输入框，可以接着打字。

## 该用 / 不该用

**该用**

- 文本引用提供可读的纯文本摘要
- 保留引用直到发送或明确取消
- 在原消息不可查看时禁用引用

**不该用**

- 在引用块里嵌套可点控件
- 只读内容传空的 onPress

## API

### ChatReplyReference

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `variant` | `'message' \| 'composer'` | — | message：气泡里的原消息摘要，激活时调用 onPress； composer：输入区上方「回复 某人：…」条，带取消 |
| `author` | `string` | — | 原消息作者 |
| `side` | `ChatSide` | `'incoming'` | 引用所在气泡的一侧，未传 color 时决定竖线颜色 |
| `color` | `ColorToken` | — | message 变体左侧竖线的颜色，通常取原作者的头像色号。作者和摘要使用中性文字色 |
| `preview` | `string` | — | 原消息摘要（文字、文件名）；图片等用 leading 放缩略图，可不给 |
| `leading` | `JSX.Element` | — | 摘要前的缩略图或类型图标（message 变体） |
| `prefix` | `string` | — | composer 变体作者前的动词，如「回复」 |
| `disabled` | `boolean` | — | message 变体的原消息不可查看时禁用点击，桌面用 disabledHint 提示原因 |
| `disabledHint` | `string` | — | 不可查看的原因：「原消息已过期」；disabled 时当悬停提示，也进读屏名 |
| `openHint` | `string` | — | message 变体的跳转操作说明，用于悬停提示和默认读屏名 |
| `onPress` | `() => void` | — | 点了引用：定位到原消息。message 不给时是一段不能点的文字，composer 不给时只显示不能点 |
| `onDismiss` | `() => void` | — | composer 变体的取消；不给就没有取消钮 |
| `dismissLabel` | `string` | — | 取消钮的读屏名，默认「取消回复」 |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | composer 变体用键盘取消以后，焦点交给谁：一般是输入框。不给的话焦点没了着落，下一次 Tab 从窗口开头走起 |
| `accessibilityLabel` | `string` | — | 整块的读屏名；不给时读作者、摘要和 `openHint`（composer 读「回复 某人」） |
| `testID` | `string` | — | message 的操作在根节点，竖线为 `${testID}-mark`。composer 的可点区为 `${testID}-open`、取消钮为 `${testID}-dismiss`。摘要为 `${testID}-text` |
| `class` | `string` | — | 根节点的布局类（外边距），不改颜色 |

\* 必填

## 相关

- 聊天消息（chat-message）
- 消息输入区（composer）
- 消息时间线（chat-timeline）
