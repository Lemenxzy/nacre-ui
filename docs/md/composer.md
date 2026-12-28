# 消息输入区

> ComposerFrame 是会话输入区的外框。自带编辑器时把编辑器放在 children，引用和附件放在 header，工具栏与发送放在 footer（orientation="vertical" 上下排）；不传 children 时用内置的受控多行输入、引用标签、发送和停止按钮。

状态：experimental，组件：ComposerFrame

## 引入

```tsx
import { ComposerFrame } from 'nacre-ui/chat'
```

## 自带编辑器

示例把编辑器焦点传给 focused，在工具栏上提供引用、发送两个操作。点引用条的关闭按钮取消引用，按 Return 或点发送提交。

```tsx
import { Text, View, signal } from 'nsh'
import type { InputRef } from 'nsh'
import { IconButton, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { Input } from 'nsh/base'
import { ChatReplyReference, ComposerFrame } from 'nacre-ui/chat'

export function ComposerEditorUsage() {
  const focused = signal(false)
  let input: InputRef | undefined
  const text = signal('')
  const quoting = signal(true)
  const send = () => {
    if (!text().trim()) return
    text.set('')
    quoting.set(false)
  }
  return (
    <View class="w-130 max-w-full h-40">
      <ComposerFrame
        testID="demo-composer"
        class="flex-1"
        orientation="vertical"
        focused={focused()}
        header={
          <If when={quoting()}>
            <ChatReplyReference
              variant="composer"
              class="mx-3 mt-2"
              prefix="回复"
              author="陈智源"
              preview="那中签率大概多少？"
              onDismiss={() => quoting.set(false)}
              dismissLabel="取消引用"
              returnFocus={() => input}
            />
          </If>
        }
        footer={
          <>
            <IconButton icon="reply" size={TOUCH ? 'sm' : 'md'} label="引用上一条消息" disabled={quoting()} onPress={() => quoting.set(true)} />
            <View class="flex-1" />
            <If when={!TOUCH}><Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground mr-2`}>⏎ 发送</Text></If>
            <IconButton testID="demo-composer-send" icon="send" variant="primary" size={TOUCH ? 'xs' : 'md'} round label="发送" disabled={!text().trim()} onPress={send} />
          </>
        }
      >
        <Input
          ref={(node) => (input = node)}
          testID="demo-composer-input"
          accessibilityLabel="消息内容"
          multiline
          submitBehavior="submit"
          onSubmit={send}
          value={text()}
          onChange={(e) => text.set(e.value)}
          onFocus={() => focused.set(true)}
          onBlur={() => focused.set(false)}
          placeholder="输入消息…"
          class={`flex-1 px-3 pt-2 ${TEXT_SIZE.body} text-foreground placeholder:text-text-tertiary`}
        />
      </ComposerFrame>
    </View>
  )
}
```

## 示例

### 内置输入与引用标签

传 value 和 onChange 控制输入，chips 和 onRemoveChip 控制引用。多行输入最高默认 108pt，超过后可以滚动。键盘提交走 onSubmit，发送按钮走 onSend，示例共用一个发送函数。

手机：点引用标签的关闭按钮移除引用，点发送提交。canSend 控制发送按钮。

```tsx
import { Text, View, signal } from 'nsh'
import { TEXT_SIZE, TOUCH } from 'nacre-ui'
import { ComposerFrame } from 'nacre-ui/chat'
import type { ComposerChip } from 'nacre-ui/chat'

export function ComposerUsage() {
  const text = signal('')
  const sent = signal<string[]>([])
  const chips = signal<ComposerChip[]>([
    { id: 'q1', text: '那中签率大概多少？' },
  ])
  const canSend = () => text().trim() !== '' || chips().length > 0
  const send = () => {
    if (!canSend()) return
    sent.update((list) => [...list, text()])
    text.set('')
    chips.set([])
  }
  return (
    <View class="w-105 max-w-full gap-2">
      <ComposerFrame
        testID="demo-composer-frame"
        value={text()}
        onChange={(value) => text.set(value)}
        onSubmit={send}
        accessibilityLabel="问题"
        placeholder="问点什么"
        chips={chips()}
        onRemoveChip={(id) => chips.update((list) => list.filter((chip) => chip.id !== id))}
        onSend={send}
        sendIcon="sparkles"
        canSend={canSend()}
      />
      <Text testID="demo-composer-frame-sent" class={`${TOUCH ? 'px-4' : ''} ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`已发送 ${sent().length}`}</Text>
    </View>
  )
}
```

### 停止生成

streaming 为 true 且提供 onStop 时，行尾显示停止按钮。点停止后恢复发送按钮。

```tsx
import { View, signal } from 'nsh'
import { ComposerFrame } from 'nacre-ui/chat'

export function ComposerStreaming() {
  const text = signal('')
  const streaming = signal(true)
  return (
    <View class="w-105 max-w-full">
      <ComposerFrame
        testID="demo-composer-streaming"
        value={text()}
        onChange={(value) => text.set(value)}
        accessibilityLabel="追问"
        placeholder="继续追问"
        streaming={streaming()}
        onStop={() => streaming.set(false)}
        onSend={() => streaming.set(true)}
        canSend={text().trim() !== ''}
      />
    </View>
  )
}
```

### 会话结束后重新发起

disabled 禁用内置输入、引用删除与发送。应用放在 footer 里的「发起会话」仍可点，操作后恢复输入，焦点直接进输入框，外框的高不变。

```tsx
import { View, signal } from 'nsh'
import type { InputRef } from 'nsh'
import { Button, IconButton, TOUCH } from 'nacre-ui'
import { ComposerFrame } from 'nacre-ui/chat'

export function ComposerDisabled() {
  const started = signal(false)
  const text = signal('')
  let input: InputRef | undefined
  const canSend = () => started() && text().trim().length > 0
  const send = () => { if (canSend()) text.set('') }
  const start = () => {
    started.set(true)
    // 按下的按钮没了，焦点交给输入框，接着就能打字
    setTimeout(() => input?.focus(), 0)
  }
  return (
    <View class="w-105 max-w-full h-30">
      <ComposerFrame
        testID="demo-composer-disabled"
        class="flex-1"
        orientation="vertical"
        disabled={!started()}
        value={text()}
        onChange={(value) => text.set(value)}
        onSubmit={send}
        inputRef={(node) => { input = node }}
        accessibilityLabel="消息内容"
        placeholder={started()
          ? '输入消息…'
          : '会话已结束'}
        footer={
          <>
            <View class="flex-1" />
            <If when={started()} else={
              <Button testID="demo-composer-start" variant="primary" size="md" onPress={start}>
                发起会话
              </Button>
            }>
              <IconButton testID="demo-composer-disabled-send" icon="send" variant="primary" size={TOUCH ? 'xs' : 'md'} round label="发送" disabled={!canSend()} onPress={send} />
            </If>
          </>
        }
      />
    </View>
  )
}
```

### 出错

超出字数、发送失败时传 invalid，描边换红色；放进 Field，用它的 error 写一句怎么改，标签也就是读屏名。

```tsx
import { signal } from 'nsh'
import { Field } from 'nacre-ui'
import { ComposerFrame } from 'nacre-ui/chat'

export function ComposerInvalid() {
  const LIMIT = 20
  const text = signal('请把 11 月的对账单和持仓明细一起发到我的邮箱，谢谢')
  const over = () => Math.max(0, text().length - LIMIT)
  return (
    <Field
      class="w-105 max-w-full"
      label="回复内容"
      error={over() > 0 ? '超出 {n} 个字，删短后再发'.replace('{n}', String(over())) : null}
    >
      <ComposerFrame testID="demo-composer-invalid" invalid={over() > 0} value={text()} onChange={(value) => text.set(value)} onSend={() => text.set('')} canSend={text().trim() !== '' && over() === 0} />
    </Field>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Return | 在内置输入中触发 onSubmit。自带的编辑器负责处理自己的提交键。 |
| Shift+Return | 在内置多行输入中换行。 |
| Tab | 依次访问可用的引用操作、编辑器和按钮。 |

## 无障碍

- 内置输入的读屏名用 accessibilityLabel 给，放在 Field 里时读它的标签；占位字不算名字，两样都没有时开发环境会在控制台提醒。内置发送、停止和引用删除按钮各有可本地化的名称。
- 自带编辑器时，给编辑器和工具栏按钮提供名称，按会话状态控制它们是否可用。
- 用键盘发送、停止、删掉最后一枚引用以后，焦点回到输入框；还有别的引用时，落到顶上来的那枚。自带编辑器时由页面接：header 里的引用条传 returnFocus。
- 「停止」不认双击的第二下：双击「发送」只发送，不会马上停掉。

## 该用 / 不该用

**该用**

- 将草稿、发送条件和提交逻辑放在调用方。
- 在 header 中使用 ChatReplyReference 显示引用。
- 需要为窄窗口腾出空间时，用 onFooterWidth 决定是否显示发送提示。

**不该用**

- 仅凭 disabled 的外观阻止自带编辑器或按钮发送。

## API

### ComposerFrame

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `focused` | `boolean` | — | 自带编辑器时，编辑器或框里的按钮有没有焦点：有就换聚焦的描边和光晕。用内置输入框时不用给 |
| `disabled` | `boolean` | — | 输入区禁用：底换 secondary、去掉描边，内置输入框不可编辑、引用不能删、内置发送不可点。整体不变淡， leading / trailing / footer 里应用自己的按钮不受影响（会话已结束时的「发起会话」） |
| `readOnly` | `boolean` | — | 只读，内容照样看得清、能选能复制，只是现在不能改（消息正在发）：去掉底、描边和占位字，引用没有删除钮，内置发送不可点； 没有内容时写「未填写」。自带编辑器的，编辑器也要自己锁住 |
| `invalid` | `boolean` | — | 出错（超出字数、发送失败）：描边换红色，聚焦时光晕也是红的，读屏报「无效」。旁边再写一句怎么改，放进 `Field` 就用它的 error |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 排法。horizontal 一行：leading、输入、trailing、内置发送；vertical 上下排：引用、header、输入、footer， 不显示 leading、trailing 和内置发送，自带编辑器和工具栏的会话输入区用它 |
| `stacked` | `boolean` | — | 旧写法，改用 `orientation="vertical"`；两个都给时以 orientation 为准。 |
| `align` | `'end' \| 'center'` | `'end'` | 横排时一行里各件的上下对齐：end 输入长高时按钮留在末行；center 给固定一行高的收起态，上下不留内边距 |
| `overlay` | `JSX.Element` | — | 叠在框上的浮层锚点（联想、写作助手）；放在最前，不占排版 |
| `chips` | `readonly ComposerChip[]` | — | 可删的引用，排在输入上方 |
| `onRemoveChip` | `(id: string) => void` | — | 按引用上的删除钮时调用，拿到那一枚的 id |
| `removeChipLabel` | `string` | — | 引用删除钮的读屏名，不给时是「移除」 |
| `header` | `JSX.Element` | — | 引用下方、输入上方的自由内容（引用条、待发附件） |
| `leading` | `JSX.Element` | — | 横排时输入前（选图 +） |
| `trailing` | `JSX.Element` | — | 横排时输入后、内置发送钮前（快捷键提示、应用自己的发送） |
| `footer` | `JSX.Element` | — | 竖排时的底部一行（工具栏、发送提示、发送） |
| `onFooterWidth` | `(width: number) => void` | — | 底部一行的宽变了时调用（窄时应用可以藏掉发送提示） |
| `onPress` | `() => void` | — | 点框里的空白处：应用把焦点交给编辑器 |
| `value` | `string` | — | 内置输入框的值，由调用方保管；给了 children 时不用 |
| `onChange` | `(value: string) => void` | — | 内置输入框的内容变了时调用 |
| `onSubmit` | `() => void` | — | 在内置输入框里按 Return 时调用（Shift+Return 换行）；能不能发由应用判断 |
| `placeholder` | `string` | — | 内置输入框没有内容时的灰字，写该填什么；不算读屏名，另外给 accessibilityLabel |
| `accessibilityLabel` | `string` | — | 内置输入框的读屏名（「消息内容」）。放在 `Field` 里时读它的标签，可以不给 |
| `inputRef` | `(node: InputRef) => void` | — | 拿到内置输入框，用来交还焦点 |
| `maxHeight` | `number` | `108` | 内置输入框随内容长高的上限（pt），超过后在里面滚动 |
| `onSend` | `() => void` | — | 按内置发送钮时调用；给了才有这颗主色圆钮 |
| `sendLabel` | `string` | — | 发送钮读屏名，不给时是「发送」 |
| `sendIcon` | `IconName` | `'send'` | 发送钮图标 |
| `canSend` | `boolean` | `true` | 能不能发（有内容、身份就绪）；false 时发送钮禁用 |
| `streaming` | `boolean` | — | 生成中：有 onStop 时行尾换成停止钮 |
| `onStop` | `() => void` | — | 按停止钮时调用 |
| `stopLabel` | `string` | — | 停止钮读屏名，不给时是「停止」 |
| `class` | `string` | — | 根节点的布局类（外边距、flex），不改颜色 |
| `testID` | `string` | — | 根节点；输入 `${testID}-input`、发送 `${testID}-send`、停止 `${testID}-stop`、引用区 `${testID}-chips`、每枚引用 `${testID}-chip`、删除 `${testID}-chip-remove` |
| `children` | `JSX.Element` | — | 自带的编辑器（富文本）；不给时用内置的多行输入框 |

\* 必填

## 相关

- 聊天消息（chat-message）
- 回复引用（chat-reply）
- 输入框 TextField（text-field）
