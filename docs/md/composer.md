# 消息输入区

> ComposerFrame 是会话输入区的外框。自带编辑器时把编辑器放在 children，引用和附件放在 header，工具栏与发送放在 footer（stacked 竖排）；不传 children 时用内置的受控多行输入、引用标签、发送和停止按钮。

状态：experimental，组件：ComposerFrame

## 引入

```tsx
import { ComposerFrame } from 'nacre-ui/chat'
```

## 自带编辑器

示例把编辑器焦点传给 focused，在工具栏上提供引用、发送两个操作。点引用条的关闭按钮取消引用，按 Return 或点发送提交。

```tsx
import { Text, View, signal } from 'nsh'
import { IconButton, TEXT_SIZE, TOUCH } from 'nacre-ui'
import { Input } from 'nsh/base'
import { ChatReplyReference, ComposerFrame } from 'nacre-ui/chat'

export function ComposerEditorUsage() {
  const focused = signal(false)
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
        stacked
        align="center"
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
            />
          </If>
        }
        footer={
          <>
            <IconButton icon="reply" label="引用上一条消息" disabled={quoting()} onPress={() => quoting.set(true)} />
            <View class="flex-1" />
            <If when={!TOUCH}><Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground mr-2`}>⏎ 发送</Text></If>
            <IconButton testID="demo-composer-send" icon="send" variant="primary" size={TOUCH ? 'xs' : 'md'} round={TOUCH} label="发送" disabled={!text().trim()} onPress={send} />
          </>
        }
      >
        <Input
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
        placeholder="问点什么"
        chips={chips()}
        onRemoveChip={(id) => chips.update((list) => list.filter((chip) => chip.id !== id))}
        onSend={send}
        sendIcon="sparkles"
        canSend={canSend()}
      />
      <Text testID="demo-composer-frame-sent" class={`${TOUCH ? 'px-4' : ''} ${TEXT_SIZE.small} text-muted-foreground`}>{`$已发送 ${sent().length}`}</Text>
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

disabled 禁用内置输入、引用删除与发送。应用放在 footer 里的「发起会话」仍可点，操作后恢复输入。

```tsx
import { View, signal } from 'nsh'
import { Button } from 'nacre-ui'
import { ComposerFrame } from 'nacre-ui/chat'

export function ComposerDisabled() {
  const started = signal(false)
  const text = signal('')
  const canSend = () => started() && text().trim().length > 0
  const send = () => { if (canSend()) text.set('') }
  return (
    <View class="w-105 max-w-full" classList={{ 'h-30': !started() }}>
      <ComposerFrame
        testID="demo-composer-disabled"
        class="flex-1"
        disabled={!started()}
        stacked={!started()}
        value={text()}
        onChange={(value) => text.set(value)}
        onSubmit={send}
        onSend={send}
        canSend={canSend()}
        accessibilityLabel="消息内容"
        placeholder={started()
          ? '输入消息…'
          : '会话已结束'}
        footer={
          <>
            <View class="flex-1" />
            <Button testID="demo-composer-start" variant="primary" size="sm" onPress={() => started.set(true)}>
              发起会话
            </Button>
          </>
        }
      />
    </View>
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

- 内置输入读取 accessibilityLabel，省略时读取 placeholder。内置发送、停止和引用删除按钮各有可本地化的名称。
- 自带编辑器时，给编辑器和工具栏按钮提供名称，按会话状态控制它们是否可用。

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
| `focused` | `boolean` | — | 编辑器或框里的按钮有焦点：描边换 ring 50% + 15% 光晕。不给时跟内置输入框的焦点走 |
| `disabled` | `boolean` | — | 输入区禁用：底换 secondary、去掉描边，内置输入框不可编辑、chip 不能删、内置发送不可点； leading / trailing / footer 里应用自己的按钮不受影响（会话已结束时的「发起会话」） |
| `align` | `'end' \| 'center'` | — | 一行里各件的纵向对齐：end（默认，输入长高时按钮留在末行）/ center（固定一行高的收起态） |
| `overlay` | `JSX.Element` | — | 叠在框上的浮层锚点（联想、写作助手）；放在最前，不占排版 |
| `chips` | `readonly ComposerChip[]` | — | 可删的引用 chip，排在输入上方 |
| `onRemoveChip` | `(id: string) => void` | — |  |
| `removeChipLabel` | `string` | — | chip 删除钮的读屏名，默认「移除」 |
| `header` | `JSX.Element` | — | chip 区下方、输入上方的自由内容（引用条、待发附件） |
| `leading` | `JSX.Element` | — | 横排时输入前（选图 +） |
| `trailing` | `JSX.Element` | — | 横排时输入后、内置发送钮前（快捷键提示、应用自己的发送） |
| `stacked` | `boolean` | — | 竖排：chip 与 header、输入、footer 上下排，leading / trailing / 内置发送不显示；默认横排一行 |
| `footer` | `JSX.Element` | — | 竖排时的底部一行（工具栏、发送提示、发送） |
| `onFooterWidth` | `(width: number) => void` | — | 底部一行的宽（窄时应用可以藏掉发送提示） |
| `onPress` | `() => void` | — | 点框里的空白处：应用把焦点交给编辑器 |
| `value` | `string` | — | 内置输入框的值（受控）；给了 children 时不用 |
| `onChange` | `(value: string) => void` | — |  |
| `onSubmit` | `() => void` | — | Return 提交（Shift+Return 换行）；能不能发由应用判断 |
| `placeholder` | `string` | — |  |
| `accessibilityLabel` | `string` | — | 内置输入框的读屏名，默认同 placeholder |
| `inputRef` | `(node: InputRef) => void` | — |  |
| `maxHeight` | `number` | `108` | 内置输入框随内容长高的上限（pt），超过后内部滚动 |
| `onSend` | `() => void` | — | 给了就在行尾放内置发送钮（主色圆钮） |
| `sendLabel` | `string` | — | 发送钮读屏名，默认「发送」 |
| `sendIcon` | `IconName` | `'send'` | 发送钮图标，默认 send |
| `canSend` | `boolean` | — | 能不能发（有内容、身份就绪）；false 时发送钮禁用 |
| `streaming` | `boolean` | — | 生成中：有 onStop 时行尾换成停止钮 |
| `onStop` | `() => void` | — |  |
| `stopLabel` | `string` | — | 停止钮读屏名，默认「停止」 |
| `class` | `string` | — | 根节点的布局类（外边距、flex），不改颜色 |
| `testID` | `string` | — | 根节点；输入 `${testID}-input`、发送 `${testID}-send`、停止 `${testID}-stop`、chip 区 `${testID}-chips`、chip `${testID}-chip`、删除 `${testID}-chip-remove` |
| `children` | `JSX.Element` | — | 自带的编辑器（富文本）；不给时用内置的多行输入框 |

\* 必填

## 相关

- 聊天消息（chat-message）
- 回复引用（chat-reply）
- 输入框 TextField（text-field）
