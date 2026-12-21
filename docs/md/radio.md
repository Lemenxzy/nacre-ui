# 单选 Radio

> 在几个互斥项里选一个，全部选项一眼可见。RadioRow 放在库的 RadioGroup 里；「是 / 否」用 variant="inline" 横排，项需要说明时用整行。

状态：stable，组件：RadioGroup、RadioRow、RadioMark、ThemePicker、LanguagePicker、SwatchPicker

## 引入

```tsx
import { RadioGroup, RadioRow, RadioMark, ThemePicker, LanguagePicker, SwatchPicker } from 'nacre-ui'
```

## 用法

```tsx
import { signal } from 'nsh'
import { RadioGroup, RadioRow } from 'nacre-ui'

export function RadioUsage() {
  const notify = signal<'yes' | 'no'>('yes')
  return (
    <RadioGroup direction="row" accessibilityLabel="是否通知客户">
      <RadioRow variant="inline" label="是" checked={notify() === 'yes'} onSelect={() => notify.set('yes')} />
      <RadioRow variant="inline" label="否" checked={notify() === 'no'} onSelect={() => notify.set('no')} />
    </RadioGroup>
  )
}
```

## 示例

### 整行

默认 variant（default）整行可点、悬停有底，适合竖排的一组设置；禁用项降到 40% 且键盘跳过。

手机：默认 variant（default）整行可点，适合竖排的一组设置；禁用项降到 40%。

```tsx
import { View, signal } from 'nsh'
import { RadioGroup, RadioRow, TOUCH } from 'nacre-ui'

export function RadioRows() {
  const mode = signal<'auto' | 'agent' | 'leader'>('agent')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-65 max-w-full rounded-lg border border-border p-1'}`}>
      <RadioGroup accessibilityLabel="分配方式">
        <RadioRow label="自动分配" checked={mode() === 'auto'} onSelect={() => mode.set('auto')} />
        <RadioRow label="指定坐席" checked={mode() === 'agent'} onSelect={() => mode.set('agent')} />
        <RadioRow label="转给主管（无权限）" checked={mode() === 'leader'} onSelect={() => mode.set('leader')} disabled />
      </RadioGroup>
    </View>
  )
}
```

### 带说明

children 换掉默认文字，放标题 + 一行说明；label 仍是读屏名。候选列表这类一屏多行时加 selectedTint，选中的整行染选中底。

```tsx
import { Text, View, signal } from 'nsh'
import { RadioGroup, RadioRow, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function RadioWithDescription() {
  const reply = signal<'now' | 'queue'>('now')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-75 max-w-full'}`}>
      <RadioGroup accessibilityLabel="新会话接入">
        <RadioRow label="立即接入" checked={reply() === 'now'} onSelect={() => reply.set('now')} selectedTint>
          <Text class={`${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.small} text-foreground`}>立即接入</Text>
          <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>有空闲坐席时直接分配</Text>
        </RadioRow>
        <RadioRow label="进入排队" checked={reply() === 'queue'} onSelect={() => reply.set('queue')} selectedTint>
          <Text class={`${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.small} text-foreground`}>进入排队</Text>
          <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>按优先级排队，超时转留言</Text>
        </RadioRow>
      </RadioGroup>
    </View>
  )
}
```

### 只要圆点

RadioMark 只画圆点，给自绘的选择卡片、表格行里用；交互和读屏由外层负责。

```tsx
import { View } from 'nsh'
import { RadioMark } from 'nacre-ui'

export function RadioMarkOnly() {
  return (
    <View class="flex-row items-center gap-3">
      <RadioMark checked />
      <RadioMark checked={false} />
    </View>
  )
}
```

### 外观预览卡 ThemePicker

浅色 / 深色 / 跟随系统三张并排的卡：上半是缩小的窗口预览（预览要画出没在用的那套，取默认主题两套的原始色值；accent 换成当前皮肤的主色），下面图标 + 名字 + 单选标记。是一组单选，方向键在卡间走（Panelo settings-1、gr8r 设置页）。

```tsx
import { View, signal } from 'nsh'
import { ThemePicker } from 'nacre-ui'
import type { ThemeChoice } from 'nacre-ui'

export function ThemePickerExample() {
  const value = signal<ThemeChoice>('system')
  return (
    <View class="w-140 max-w-full">
      <ThemePicker
        testID="demo-theme"
        accessibilityLabel="外观"
        labels={{ light: '浅色', dark: '深色', system: '跟随系统' }}
        value={value()}
        onChange={(next) => value.set(next)}
      />
    </View>
  )
}
```

### 语言预览卡 LanguagePicker

界面语言的单选卡，交互同 ThemePicker：上半是缩小的会话窗口，一来一回两条气泡写这门语言的真实句子；下面第一行是语言自己的写法，行尾一个淡色字形，第二行灰字是当前界面语言下的译名（可不给，这一行留空、卡片仍等高）。句子、译名、字形都由调用方传入。宽度放得下就四张横排，放不下排成两列；方向键在卡间走。

```tsx
import { signal } from 'nsh'
import { LanguagePicker } from 'nacre-ui'

export function LanguagePickerExample() {
  const value = signal<'zh-CN' | 'zh-HK' | 'en' | 'ja-JP'>('zh-CN')
  return (
    <LanguagePicker
      testID="demo-language"
      accessibilityLabel="界面语言"
      options={[
        { value: 'zh-CN', label: '简体中文', description: '', glyph: '简', sample: { incoming: '你好，在吗？', outgoing: '在的，请讲' } },
        { value: 'zh-HK', label: '繁體中文', description: '', glyph: '繁', sample: { incoming: '你好，在嗎？', outgoing: '在的，請講' } },
        { value: 'en', label: 'English', description: '英语', glyph: 'Aa', sample: { incoming: 'Hi there', outgoing: 'Sure thing' } },
        { value: 'ja-JP', label: '日本語', description: '日语', glyph: 'あ', sample: { incoming: 'こんにちは', outgoing: '承知しました' } },
      ]}
      value={value()}
      onChange={(next) => value.set(next)}
    />
  )
}
```

### 色点单选 SwatchPicker

一排 20 的色点，选中的套一圈同色环、点里一个白勾；名字在悬停提示与读屏名里。给主题色、标签颜色这类「看颜色就能选」的项。

```tsx
import { signal } from 'nsh'
import { SwatchPicker } from 'nacre-ui'

export function SwatchPickerExample() {
  const value = signal<'teal' | 'violet' | 'ink'>('violet')
  return (
    <SwatchPicker
      testID="demo-swatch"
      accessibilityLabel="主题色"
      options={[
        { value: 'teal', label: '青', color: '#00a3a3' },
        { value: 'violet', label: '紫', color: '#6e56cf' },
        { value: 'ink', label: '墨', color: '#18181b' },
      ]}
      value={value()}
      onChange={(next) => value.set(next)}
    />
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 整组只停一次，落在已选项（没有就第一个可用项） |
| ↑ ↓ / ← → | 在组内移动并选中，跳过禁用项，首尾循环 |
| Space | 选中聚焦项 |

## 无障碍

- RadioGroup 的 accessibilityLabel 是组名（「分配方式」），读屏把组内各项读成一组 radio。
- RadioRow 的 label 是读屏名，勾选态读作 checked。

## 该用 / 不该用

**该用**

- 放在 RadioGroup 里（方向键在组内走）
- 「是 / 否」用横排
- 默认选中最常用的一项

**不该用**

- 只有一个选项（用勾选）
- 直接引 nsh/base 的 RadioGroup
- 超过 5 项（用选择框）

## API

### RadioGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `accessibilityLabel` | `string` | — |  |
| `direction` | `'row' \| 'column'` | — |  |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

### RadioRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` * | `boolean` | — |  |
| `onSelect` * | `() => void` | — |  |
| `label` * | `string` | — |  |
| `disabled` | `boolean` | — |  |
| `variant` | `'default' \| 'inline'` | `'default'` | default 整行：行有内边距、悬停有底，焦点环内描；inline 只有圆点 + 文字，不画行底与内边距，焦点环外描（一行并排的「是 / 否」） |
| `inline` | `boolean` | — | 已弃用，改用 `variant="inline"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 variant 为准。 |
| `selectedTint` | `boolean` | — | 选中的整行染选中底（候选列表这类一屏多行、选中后要一眼看出是哪行）；不给只有圆点变化 |
| `testID` | `string` | — |  |
| `class` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* 必填

### RadioMark

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` * | `boolean` | — |  |

\* 必填

### ThemePicker

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `ThemeChoice` | — |  |
| `onChange` * | `(value: ThemeChoice) => void` | — |  |
| `labels` * | `Record<ThemeChoice, string>` | — | 三张卡的名字（库不碰 i18n） |
| `accessibilityLabel` * | `string` | — | 整组的读屏名 |
| `accent` | `{ light: string; dark: string }` | — | 预览里那颗主按钮的颜色（当前皮肤的浅 / 深主色）；不给用默认主题的 primary |
| `testID` | `string` | — |  |

\* 必填

### LanguagePicker

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` * | `readonly LanguageOption<T>[]` | — |  |
| `value` * | `T` | — |  |
| `onChange` * | `(value: T) => void` | — |  |
| `accessibilityLabel` * | `string` | — | 整组的读屏名 |
| `testID` | `string` | — |  |

\* 必填

### SwatchPicker

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` * | `readonly SwatchOption<T>[]` | — |  |
| `value` * | `T` | — |  |
| `onChange` * | `(value: T) => void` | — |  |
| `accessibilityLabel` * | `string` | — |  |
| `testID` | `string` | — |  |

\* 必填

## 相关

- 勾选 Checkbox（checkbox）
- 分段 Segmented（segmented）
- 选择 Select（select）
