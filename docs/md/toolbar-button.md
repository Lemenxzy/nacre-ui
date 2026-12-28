# 工具栏按钮 ToolbarButton

> 工具栏里的图标 + 文字按钮（输入区工具栏、通话控制）：可只留图标、有切换态、文字后带快捷键提示。只有图标且不在工具栏里时用 IconButton；独立的提交动作用 Button。

> 手机：工具栏里的图标 + 文字按钮（输入区工具栏、通话控制）：可只留图标、有切换态；手机上不显示快捷键。

状态：experimental，组件：ToolbarButton

## 引入

```tsx
import { ToolbarButton } from 'nacre-ui'
```

## 用法

```tsx
import { View, signal } from 'nsh'
import { ToolbarButton } from 'nacre-ui'

export function ToolbarButtonUsage() {
  const translating = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-0.5">
      <ToolbarButton icon="zap" label="快捷语" shortcut="⌘/" />
      <ToolbarButton icon="translate" label="自动翻译" pressed={translating()} onPress={() => translating.update((v) => !v)} />
      <ToolbarButton icon="sparkles" label="写作助手" />
    </View>
  )
}
```

## 示例

### 只留图标

工具栏变窄时整排切到 display="icon"。悬停图标可看操作名和快捷键。

手机：display="icon" 只显示图标，label 退为读屏名；工具栏变窄时整排一起切到 icon。

```tsx
import { View, signal } from 'nsh'
import { ToolbarButton } from 'nacre-ui'

export function ToolbarButtonCompact() {
  const quoted = signal(true)
  return (
    <View class="flex-row flex-wrap items-center gap-0.5">
      <ToolbarButton display="icon" icon="quote" label="引用" pressed={quoted()} onPress={() => quoted.update((v) => !v)} />
      <ToolbarButton display="icon" icon="pencil" label="编辑" />
      <ToolbarButton display="icon" icon="zap" label="快捷语" shortcut="⌘/" />
      <ToolbarButton display="icon" icon="eraser" label="清除格式" />
    </View>
  )
}
```

### 状态

切换类（自动翻译、加粗）用 pressed，读屏报「已按下」；弹浮层的触发器同时传 expanded（报展开态，按下不缩放）。tooltip 可以和 label 不同（说明当前为什么不可用），传 null 不出提示。

```tsx
import { Text, View, signal } from 'nsh'
import { ToolbarButton, TEXT_SIZE } from 'nacre-ui'

export function ToolbarButtonStates() {
  const open = signal(false)
  return (
    <View class="gap-2">
      <View class="flex-row flex-wrap items-center gap-0.5">
        <ToolbarButton display="icon" icon="more" label="更多格式" pressed={open()} expanded={open()} onPress={() => open.update((v) => !v)} />
        <ToolbarButton icon="sparkles" label="写作助手" tooltip="先输入一段文字" disabled />
        <ToolbarButton
          icon="star"
          label="邀请评价"
          tooltip="客户已完成评价"
          disabled
        />
      </View>
      <If when={open()}>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>弹出的面板开着</Text>
      </If>
    </View>
  )
}
```

### 自带图标

icon 除了库图标名，还可以是渲染函数：按钮把该用的 size 与 color 交给它，用来放应用自己的图标或图标上的叠层（右上角的提醒点）。state 是 getter，在 JSX 属性里读才会跟着切换态变。

```tsx
import { View } from 'nsh'
import { Icon, ToolbarButton } from 'nacre-ui'

export function ToolbarButtonCustomIcon() {
  return (
    <View class="flex-row flex-wrap items-center gap-0.5">
      <ToolbarButton
        label="邀请评价"
        icon={(state) => (
          <View class="items-center justify-center">
            <Icon name="star" size={state.size} color={state.color} />
            <View class="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-primary" />
          </View>
        )}
      />
    </View>
  )
}
```

### 文字图形

children 放表情这类文字图形，代替图标居中；配 display="icon"，label 写读屏名。

```tsx
import { Text, View, signal } from 'nsh'
import { ToolbarButton, TEXT_SIZE } from 'nacre-ui'

export function ToolbarButtonEmoji() {
  const picked = signal('')
  return (
    <View class="gap-2">
      <View class="flex-row">
        {['😊', '🙏', '👍', '❤️', '🎉', '👋'].map((emoji) => (
          <ToolbarButton display="icon" label={emoji} onPress={() => picked.set(emoji)}>
            {emoji}
          </ToolbarButton>
        ))}
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{picked() ? `已插入 ${picked()}` : '点一个表情'}</Text>
    </View>
  )
}
```

### 反色表面

surface="inverse" 放在主色实底上：静止描一道细边，开着翻成白底主色字，悬停和按下与主按钮同色；焦点环改用 primary-foreground。静音这类开关给 pressedIcon，开着时图标也换。class 只放布局（flex-1）。

```tsx
import { View, signal } from 'nsh'
import { ToolbarButton } from 'nacre-ui'

export function ToolbarButtonInverse() {
  const muted = signal(false)
  const held = signal(true)
  return (
    <View class="w-70 max-w-full p-1 rounded-xl bg-primary flex-row gap-1">
      <ToolbarButton surface="inverse" class="flex-1 min-w-0" icon="volume" pressedIcon="volume-off" label="静音" pressed={muted()} onPress={() => muted.update((v) => !v)} />
      <ToolbarButton surface="inverse" class="flex-1 min-w-0" icon="pause" label="保持" pressed={held()} onPress={() => held.update((v) => !v)} />
      <ToolbarButton surface="inverse" class="flex-1 min-w-0" icon="phone" label="转接" />
    </View>
  )
}
```

### 关键状态切换

variant="control" 给必须一眼看清开关的状态（通话中的静音、保持）：静止就有背景色底 + 描边，开着翻成主色实底、白字，图标用 pressedIcon 一起换；工具栏那种静止无底、按下极淡底的外观在深色下分不清开关。主色实底上（surface="inverse"）两种外观相同。

```tsx
import { View, signal } from 'nsh'
import { ToolbarButton } from 'nacre-ui'

export function ToolbarButtonControl() {
  const muted = signal(true)
  const held = signal(false)
  return (
    <View class="w-70 max-w-full p-[3px] rounded-xl border border-border bg-secondary flex-row gap-1">
      <ToolbarButton variant="control" class="flex-1 min-w-0" icon="volume" pressedIcon="volume-off" label="静音" pressed={muted()} onPress={() => muted.update((v) => !v)} />
      <ToolbarButton variant="control" class="flex-1 min-w-0" icon="pause" label="保持" pressed={held()} onPress={() => held.update((v) => !v)} />
    </View>
  )
}
```

### 拨号键

size="keypad" 是 40 高的拨号键：ghost，静止无底、按下才有底色（macOS 电话键盘），children 放数字（title 字号、等宽数字），配 display="icon"，label 写读屏名；宽度由 class 给（flex-1 均分一行），键距 8。数字本身就是文字，tooltip 传 null。

手机：size="keypad" 是拨号键：静止无底、按下才有底色，children 放数字（等宽），label 写读屏名；宽度由 class 给（flex-1 均分一行）。

```tsx
import { Text, View, signal } from 'nsh'
import { ToolbarButton, TEXT_SIZE } from 'nacre-ui'

export function ToolbarButtonKeypad() {
  const typed = signal('')
  return (
    <View class="w-60 max-w-full gap-2">
      <Text class={`h-6 ${TEXT_SIZE.title} tabular-nums text-foreground`}>{typed()}</Text>
      <Each of={[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['*', '0', '#']]}>
        {(row) => (
          <View class="flex-row gap-2">
            <Each of={row()}>
              {(key) => (
                <ToolbarButton size="keypad" display="icon" class="flex-1" label={key()} tooltip={null} onPress={() => typed.update((v) => (v + key()).slice(-16))}>
                  {key()}
                </ToolbarButton>
              )}
            </Each>
          </View>
        )}
      </Each>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦，显示焦点环 |
| Space / Return | 按下 |

## 无障碍

- 读屏名称始终取 label。桌面纯图标按钮悬停时显示名称。已有文字时，只有字放不下或写了 tooltip 才出提示。传 tooltip={null} 可以关闭提示。
- 传了 pressed 读屏报按下态；传了 expanded 报「已展开 / 已收起」。
- 禁用时不可点、40% 透明。
- 用键盘按完自己变灰的（「上移」到了顶上、「保存」存完了），焦点先留着：样子变灰、再按没有反应、读屏念「不可用」，Tab 从它接着往后走，走开以后才停不回来。按完自己收走的给 returnFocus，写焦点交给谁。

## 该用 / 不该用

**该用**

- 一条工具栏的按钮用同一档尺寸，一起切 display
- 切换类用 pressed，弹浮层的触发器加 expanded
- 快捷键写进 shortcut，不拼进 label

**不该用**

- 当提交按钮用（用 Button）
- 在 class 里改颜色（用 surface）
- 把说明写进 label（写进 tooltip）

## API

### ToolbarButton

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — | 读屏名称和按钮文字。桌面端只显示图标时，悬停可查看名称。 |
| `icon` | `IconName \| ToolbarIconRender` | — | 图标：库图标名，或自带图标的渲染函数 |
| `children` | `JSX.Element` | — | 文字图形（表情），代替图标居中显示；读屏名仍是 label |
| `display` | `'labeled' \| 'icon'` | `'labeled'` | 显示方式：labeled 图形 + 文字（快捷键跟在文字后）；icon 只显示图标或 children 里的文字图形，宽 = 高。桌面端纯图标悬停显示 label，表情和拨号键保留读屏名。 不叫 variant：variant 已经表示有没有底（toolbar / control） |
| `compact` | `boolean` | — | 已弃用，改用 `display="icon"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 display 为准。 |
| `pressed` | `boolean` | — | 切换态（自动翻译开着、加粗生效）：底色常亮、前景加深，读屏报「已按下」 |
| `pressedIcon` | `IconName` | — | 开着时换的图标（静音 `volume` → `volume-off`）：开关只靠换底色不够，图标也要说明现在是哪种状态 |
| `expanded` | `boolean` | — | 弹浮层的触发器报给读屏的展开态；给了就不做按下缩放（ADR 0020） |
| `shortcut` | `string` | — | 快捷键（`⌘/`），文字后淡一档显示；只图标时在悬停提示里 |
| `tooltip` | `TooltipContent \| null` | — | 自定义悬停提示，禁用时写原因。传 null 关闭提示。不给时，只图标的显示名称和快捷键，带文字的只在放不下时显示全文。 |
| `disabled` | `boolean` | — | 不能按：淡到 40%，按下没有反应，不进 Tab 顺序；原因写进 `tooltip` |
| `size` | `'xs' \| 'sm' \| 'md' \| 'keypad'` | `'sm'` | xs 24 / sm 28（默认）/ md 32；keypad 桌面 40、触控 44 高的拨号键：悬停时显底、children 放数字（title 字号、等宽数字）， 宽度不定，由 class 给（flex-1 均分一行） |
| `surface` | `'default' \| 'inverse'` | — | default 白卡与浮层上（静止无底）；inverse 主色实底上，静止描一道细边，悬停、按下和主按钮同色 |
| `variant` | `'toolbar' \| 'control'` | — | toolbar（默认）静止无底、按下极淡底，给不常看的工具；control 是关键状态的切换（通话中的静音、保持）， 静止就有可见底（背景色底 + 描边），开着翻成主色实底，一眼分得清开关。inverse 表面上两者相同（细边 / 白底） |
| `class` | `string` | — | 根节点的布局类（flex-1、外边距），不改颜色 |
| `viewRef` | `(node: ViewRef) => void` | — | 根节点（Tab 焦点邻居、交还焦点） |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | 按完自己就收走的（删掉一行、清空、换层）：收走那一刻键盘焦点还在它上面，就交给这个，例如顶上来的那一行的删除钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点 |
| `onFocus` | `() => void` | — | 得到焦点时调用 |
| `onBlur` | `() => void` | — | 失去焦点时调用 |
| `onPress` | `(event: PressEvent) => void` | — | 按下时调用，带按下事件（读修饰键） |
| `testID` | `string` | — | 测试用的标识 |

\* 必填

## 相关

- 图标钮 IconButton（icon-button）
- 按钮 Button（button）
- 提示 Tooltip（tooltip）
