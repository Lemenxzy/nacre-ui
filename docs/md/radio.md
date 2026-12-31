# 单选 Radio

> 在几个互斥项里选一个，全部选项一眼可见。RadioRow 放在库的 RadioGroup 里；「是 / 否」用 variant="inline" 横排，项需要说明时用整行。

状态：stable，组件：RadioGroup、RadioRow、RadioMark、ThemePicker、SkinPicker、LanguagePicker、SwatchPicker

## 引入

```tsx
import { RadioGroup, RadioRow, RadioMark, ThemePicker, SkinPicker, LanguagePicker, SwatchPicker } from 'nacre-ui'
```

## 用法

```tsx
import { signal } from 'nsh'
import { RadioGroup, RadioRow } from 'nacre-ui'

export function RadioUsage() {
  const notify = signal<'yes' | 'no'>('yes')
  return (
    <RadioGroup direction="row" accessibilityLabel="是否通知客户">
      <RadioRow variant="inline" label="是" checked={notify() === 'yes'} onChange={() => notify.set('yes')} />
      <RadioRow variant="inline" label="否" checked={notify() === 'no'} onChange={() => notify.set('no')} />
    </RadioGroup>
  )
}
```

## 示例

### 整行

默认 variant（default）整行可点、悬停有底，适合竖排的一组设置；禁用项降到 40%，方向键跳过它，原因写在名字里。

手机：默认 variant（default）整行可点，适合竖排的一组设置；禁用项降到 40%。

```tsx
import { View, signal } from 'nsh'
import { RadioGroup, RadioRow, TOUCH } from 'nacre-ui'

export function RadioRows() {
  const mode = signal<'auto' | 'agent' | 'leader'>('agent')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-65 max-w-full rounded-xl border border-border p-1.25'}`}>
      <RadioGroup accessibilityLabel="分配方式">
        <RadioRow label="自动分配" checked={mode() === 'auto'} onChange={() => mode.set('auto')} />
        <RadioRow label="指定坐席" checked={mode() === 'agent'} onChange={() => mode.set('agent')} />
        <RadioRow label="转给主管（无权限）" checked={mode() === 'leader'} onChange={() => mode.set('leader')} disabled />
      </RadioGroup>
    </View>
  )
}
```

### 带说明

children 换掉默认文字，放标题 + 一行说明；label 仍是读屏名。候选列表这类一屏多行时用 variant="tinted"，选中的整行一直铺着浅底。

```tsx
import { Text, View, signal } from 'nsh'
import { RadioGroup, RadioRow, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function RadioWithDescription() {
  const reply = signal<'now' | 'queue'>('now')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-75 max-w-full'}`}>
      <RadioGroup accessibilityLabel="新会话接入">
        <RadioRow label="立即接入" checked={reply() === 'now'} onChange={() => reply.set('now')} variant="tinted">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>立即接入</Text>
          <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>有空闲坐席时直接分配</Text>
        </RadioRow>
        <RadioRow label="进入排队" checked={reply() === 'queue'} onChange={() => reply.set('queue')} variant="tinted">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>进入排队</Text>
          <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>按优先级排队，超时转留言</Text>
        </RadioRow>
      </RadioGroup>
    </View>
  )
}
```

### 只要圆点

选中时圆点从中间长出来，换走时缩回去。自排选择卡片、表格行时用 RadioMark 画圆点，交互和读屏由外层负责。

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

浅色 / 深色 / 跟随系统三张并排的卡：上半是缩小的窗口预览，颜色跟着当前皮肤走，下面图标加名字，选中的在预览右上角打勾。没在用的那一套也要画出来：自带的皮肤会自己对上，接入方自己做的皮肤用 colors 传进来。是一组单选，方向键在卡间走。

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

### 主题卡 SkinPicker

一行三张的皮肤单选卡，和 ThemePicker 同宽同列：上半是用那套皮肤的颜色画的缩小会话页，跟着当前的深浅走，下面一个色点加名字，选中的在预览右上角打勾。每套的颜色由 colors 传进来，直接给主题 JSON 的 cssVars（示例里的 skins 就是各套主题的 JSON）；有 ground-solid、ground-wash 时按它们画窗口底和顶上的淡渐变。方向键按顺序在卡间走，跨行也接着走。只有几个颜色、不需要看整页效果时用 SwatchPicker。

```tsx
import { View, colorScheme, signal } from 'nsh'
import { SkinPicker } from 'nacre-ui'
import { amber, neutral, ocean, olo, rose, whale } from '../skins'

export function SkinPickerExample() {
  const value = signal<'whale' | 'ocean' | 'olo' | 'amber' | 'rose' | 'neutral'>('whale')
  const mode = () => (colorScheme() === 'dark' ? 'dark' : 'light')
  return (
    <View class="w-140 max-w-full">
      <SkinPicker
        testID="demo-skin"
        accessibilityLabel="主题色"
        options={[
          { value: 'whale', label: '鲸紫', swatch: whale.cssVars[mode()].brand, colors: whale.cssVars },
          { value: 'ocean', label: '海蓝', swatch: ocean.cssVars[mode()].brand, colors: ocean.cssVars },
          { value: 'olo', label: '长青', swatch: olo.cssVars[mode()].brand, colors: olo.cssVars },
          { value: 'amber', label: '琥珀', swatch: amber.cssVars[mode()].brand, colors: amber.cssVars },
          { value: 'rose', label: '玫瑰', swatch: rose.cssVars[mode()].brand, colors: rose.cssVars },
          { value: 'neutral', label: '石墨', swatch: neutral.cssVars[mode()].primary, colors: neutral.cssVars },
        ]}
        value={value()}
        onChange={(next) => value.set(next)}
      />
    </View>
  )
}
```

### 语言预览卡 LanguagePicker

界面语言的单选卡，交互同 ThemePicker：上半是缩小的会话窗口，一来一回两条气泡写这门语言的真实句子；下面第一行是语言自己的写法，行尾一个淡色字形，第二行灰字是当前界面语言下的译名；和名字一样时不给，名字在那块里上下居中，卡片一样高。选中的和 ThemePicker 一样在预览右上角打勾。句子、译名、字形都由调用方传入。宽度放得下就四张横排，放不下排成两列；方向键在卡间走。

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

一排 23 的色点，外面一圈细边，和底色相近的点也看得见；选中的隔 1pt 画一圈前景色的框，点里打勾，勾按点的深浅取黑白。名字在悬停提示与读屏名里。给主题色、标签颜色这类「看颜色就能选」的项。

```tsx
import { signal } from 'nsh'
import { SwatchPicker } from 'nacre-ui'

export function SwatchPickerExample() {
  const value = signal<'teal' | 'violet' | 'ink' | 'sand'>('violet')
  return (
    <SwatchPicker
      testID="demo-swatch"
      accessibilityLabel="主题色"
      options={[
        { value: 'teal', label: '青', color: '#00a3a3' },
        { value: 'violet', label: '紫', color: '#6e56cf' },
        { value: 'ink', label: '墨', color: '#18181b' },
        { value: 'sand', label: '米', color: '#f2e8cf' },
      ]}
      value={value()}
      onChange={(next) => value.set(next)}
    />
  )
}
```

### 四种选择卡的禁用

整组降到 40%，不进 Tab 顺序，悬停、按下没有反应；为什么不能改写在旁边。

```tsx
import { Text, View, colorScheme } from 'nsh'
import { LanguagePicker, SkinPicker, SwatchPicker, TEXT_SIZE, ThemePicker, TOUCH } from 'nacre-ui'
import { amber, rose, whale } from '../skins'

export function PickersDisabled() {
  const mode = () => (colorScheme() === 'dark' ? 'dark' : 'light')
  return (
    <View class="w-140 max-w-full gap-4">
      <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.caption} text-muted-foreground`}>外观由管理员统一设置，这里不能改</Text>
      <ThemePicker
        disabled
        accessibilityLabel="外观，已锁定"
        labels={{ light: '浅色', dark: '深色', system: '跟随系统' }}
        value="dark"
        onChange={() => {}}
      />
      <SkinPicker
        disabled
        accessibilityLabel="主题色，已锁定"
        options={[
          { value: 'whale', label: '鲸紫', swatch: whale.cssVars[mode()].brand, colors: whale.cssVars },
          { value: 'amber', label: '琥珀', swatch: amber.cssVars[mode()].brand, colors: amber.cssVars },
          { value: 'rose', label: '玫瑰', swatch: rose.cssVars[mode()].brand, colors: rose.cssVars },
        ]}
        value="amber"
        onChange={() => {}}
      />
      <LanguagePicker
        disabled
        accessibilityLabel="界面语言，已锁定"
        options={[
          { value: 'zh-HK', label: '繁體中文', glyph: '繁', sample: { incoming: '你好，在嗎？', outgoing: '在的，請講' } },
          { value: 'en', label: 'English', glyph: 'Aa', sample: { incoming: 'Hi there', outgoing: 'Sure thing' } },
        ]}
        value="zh-HK"
        onChange={() => {}}
      />
      <SwatchPicker
        disabled
        accessibilityLabel="标签颜色，已锁定"
        options={[
          { value: 'teal', label: '青', color: '#00a3a3' },
          { value: 'violet', label: '紫', color: '#6e56cf' },
        ]}
        value="teal"
        onChange={() => {}}
      />
    </View>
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
- RadioRow 的 label 看得见，也是读屏名，勾选态读作 checked。

## 该用 / 不该用

**该用**

- 放在 RadioGroup 里（方向键在组内走）
- 「是 / 否」用横排
- 默认选中最常用的一项

**不该用**

- 只有一个选项（用勾选）
- 直接引 nsh/base 的 RadioGroup
- 超过 5 项（用选择框；看颜色选的卡和色点除外）

## API

### RadioGroup

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `accessibilityLabel` | `string` | — | 这一组的名字（「接待方式」），读屏进组时先念它。旁边没有看得见的标签时必须给 |
| `direction` | `'row' \| 'column'` | `'column'` | 排法。column 竖着一行一项；row 横着排，放不下就折行（「是 / 否」这类行内的） |
| `class` | `string` | — | 布局类（宽、外边距、项与项的间距） |
| `testID` | `string` | — | 测试用的标识，挂在组上 |
| `children` | `JSX.Element` | — | 组里的 `RadioRow`，中间可以夹别的内容 |

\* 必填

### RadioRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` * | `boolean` | — | 选中没有，由调用方保管 |
| `onChange` | `(checked: boolean) => void` | — | 选中这一项时调用，参数总是 true；已经选中的再点不调用 |
| `onSelect` | `() => void` | — | 旧名，改用 `onChange`；两个都给时只调用 onChange。 |
| `label` * | `string` | — | 圆点后面看得见的字，也是读屏名；给了 children 就只当读屏名 |
| `disabled` | `boolean` | — | 不能选：整行降到 40%，方向键跳过它，悬停、按下没有反应。原因写在旁边 |
| `variant` | `'default' \| 'tinted' \| 'inline'` | `'default'` | default 整行带内边距，竖着排的一列选项用；tinted 同样是整行，选中的那行一直铺着浅底，一屏很多行、要一眼看出选了哪行时用； inline 贴着字的一小块，横着排的「是 / 否」用。三种悬停都铺浅底，按下再深一档 |
| `inline` | `boolean` | — | 旧写法，改用 `variant="inline"`；两个都给时以 variant 为准。 |
| `selectedTint` | `boolean` | — | 旧写法，改用 `variant="tinted"`；两个都给时以 variant 为准。 |
| `testID` | `string` | — | 测试用的标识，挂在整行上 |
| `class` | `string` | — | 布局类（宽、外边距、flex） |
| `children` | `JSX.Element` | — | 代替 label 摆在圆点后面的内容（名称加说明）；不给就显示 label |

\* 必填

### RadioMark

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` * | `boolean` | — | 选中：圈和中间的点换成主色 |

\* 必填

### ThemePicker

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `ThemeChoice` | — | 选中的外观，由调用方保管 |
| `onChange` * | `(value: ThemeChoice) => void` | — | 选中另一张卡时调用；换外观、存下来都由调用方做 |
| `labels` * | `Record<ThemeChoice, string>` | — | 三张卡上的名字，也是读屏名（组件不带文案） |
| `accessibilityLabel` * | `string` | — | 整组的读屏名（「外观」） |
| `disabled` | `boolean` | — | 整组不能选：降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边 |
| `colors` | `{ light: SkinColors; dark: SkinColors }` | — | 当前皮肤浅、深两套颜色，直接传主题的 `cssVars`。预览要同时画出没在用的那一套；自带的皮肤不用传，会自己对上， 接入方自己做的皮肤才传 |
| `accent` | `{ light: string; dark: string }` | — | 旧写法，只能换预览里主色的那两块；改用 `colors`，自带的皮肤直接不传。 |
| `class` | `string` | — | 布局类（宽、外边距） |
| `testID` | `string` | — | 测试用的标识，挂在组上；三张卡依次是 `${testID}-light`、`-dark`、`-system` |

\* 必填

### SkinPicker

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` * | `readonly SkinOption<T>[]` | — | 可选的皮肤，按显示顺序，一行三张 |
| `value` * | `T` | — | 选中的皮肤，由调用方保管 |
| `onChange` * | `(value: T) => void` | — | 选中另一张卡时调用；换皮肤、存下来都由调用方做 |
| `accessibilityLabel` * | `string` | — | 整组的读屏名（「主题色」） |
| `disabled` | `boolean` | — | 整组不能选：降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边 |
| `class` | `string` | — | 布局类（宽、外边距） |
| `testID` | `string` | — | 测试用的标识，挂在组上；每张卡是 `${testID}-${value}`，卡里的色点再加 `-swatch` |

\* 必填

### LanguagePicker

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` * | `readonly LanguageOption<T>[]` | — | 可选的语言，按显示顺序。放得下就横排，每张至少 128 宽；放不下排成两列 |
| `value` * | `T` | — | 选中的语言，由调用方保管 |
| `onChange` * | `(value: T) => void` | — | 选中另一张卡时调用；换界面语言由调用方做 |
| `accessibilityLabel` * | `string` | — | 整组的读屏名（「界面语言」） |
| `disabled` | `boolean` | — | 整组不能选：降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边 |
| `class` | `string` | — | 布局类（宽、外边距），默认撑满 |
| `testID` | `string` | — | 测试用的标识，挂在组上；每张卡是 `${testID}-${value}` |

\* 必填

### SwatchPicker

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `options` * | `readonly SwatchOption<T>[]` | — | 可选的颜色，按显示顺序 |
| `value` * | `T` | — | 选中的颜色，由调用方保管 |
| `onChange` * | `(value: T) => void` | — | 选中另一颗时调用 |
| `accessibilityLabel` * | `string` | — | 整组的读屏名（「主题色」） |
| `disabled` | `boolean` | — | 整组不能选：降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边 |
| `class` | `string` | — | 布局类（外边距、自身对齐） |
| `testID` | `string` | — | 测试用的标识，挂在组上；每颗是 `${testID}-${value}` |

\* 必填

## 相关

- 勾选 Checkbox（checkbox）
- 分段 Segmented（segmented）
- 选择 Select（select）
