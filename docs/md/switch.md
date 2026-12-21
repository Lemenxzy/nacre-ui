# 开关 Switch

> 立即生效的二选一设置；要点保存才生效的用勾选。默认轨道在桌面为 32 × 18，手机为 64 × 28。轨道与滑块跟随 sm 档的高度和圆角，手机按住时滑块放大。开态使用品牌色，滑块用弹簧连续平移。

状态：stable，组件：Switch

## 引入

```tsx
import { Switch } from 'nacre-ui'
```

## 用法

```tsx
import { Text, View, signal } from 'nsh'
import { Switch, TEXT_SIZE } from 'nacre-ui'

export function SwitchUsage() {
  const sound = signal(true)
  return (
    <View class="flex-row items-center gap-3">
      <Switch checked={sound()} onChange={(checked) => sound.set(checked)} accessibilityLabel="新消息提示音" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>新消息提示音</Text>
    </View>
  )
}
```

## 示例

### 状态

开、关、禁用开、禁用关。禁用的开关不可点、不进 Tab 序列。

```tsx
import { View, signal } from 'nsh'
import { Switch } from 'nacre-ui'

export function SwitchStates() {
  const on = signal(true)
  const off = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <Switch checked={on()} onChange={(checked) => on.set(checked)} accessibilityLabel="开" />
      <Switch checked={off()} onChange={(checked) => off.set(checked)} accessibilityLabel="关" />
      <Switch checked onChange={() => {}} accessibilityLabel="禁用开" disabled />
      <Switch checked={false} onChange={() => {}} accessibilityLabel="禁用关" disabled />
    </View>
  )
}
```

### 设置项

手机设置项使用 TouchRow，说明紧跟标题，开关在行尾对齐。桌面设置项使用横排 Field。

```tsx
import { View, signal } from 'nsh'
import { Field, Switch, TOUCH, TouchRow } from 'nacre-ui'

export function SwitchSettings() {
  const quiet = signal(false)
  const badge = signal(true)
  const quietLabel = () => '免打扰'
  const badgeLabel = () => 'Dock 角标'
  const hint = () => '开启后新消息不弹通知，仍计入未读'
  const quietSwitch = <Switch checked={quiet()} onChange={(checked) => quiet.set(checked)} accessibilityLabel={quietLabel()} />
  const badgeSwitch = <Switch checked={badge()} onChange={(checked) => badge.set(checked)} accessibilityLabel={badgeLabel()} />
  if (TOUCH) return <View class="self-stretch">
    <TouchRow label={quietLabel()} description={hint()} trailing={quietSwitch} />
    <TouchRow label={badgeLabel()} trailing={badgeSwitch} />
  </View>
  return (
    <View class="w-90 max-w-full gap-3">
      <Field orientation="horizontal" label={quietLabel()} description={hint()}>{quietSwitch}</Field>
      <Field orientation="horizontal" label={badgeLabel()}>{badgeSwitch}</Field>
    </View>
  )
}
```

### 反色表面

放在主色实底上用 surface="inverse"：关态前景色淡底、开态前景色实底，滑块取主色，焦点环取前景色。

```tsx
import { Text, View, signal } from 'nsh'
import { Switch, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function SwitchInverse() {
  const online = signal(true)
  return (
    <View class={`${TOUCH ? 'min-h-12' : 'h-9'} px-3 rounded-lg bg-primary flex-row items-center gap-3 self-start`}>
      <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>香港热线</Text>
      <Switch surface="inverse" checked={online()} onChange={(checked) => online.set(checked)} accessibilityLabel="香港热线上线" />
      <Switch surface="inverse" checked={false} onChange={() => {}} disabled accessibilityLabel="禁用" />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦到开关 |
| Space | 切换 |

## 无障碍

- role 是 switch，开关态读作 checked；accessibilityLabel 必填，写设置项名称（「免打扰」），不写「开 / 关」。
- 禁用的开关不进 Tab 序列。

## 该用 / 不该用

**该用**

- 切换后立刻生效
- 标签写设置项名称，不写动作

**不该用**

- 需要点保存才生效的表单项（用勾选）
- 用开关表示两个不同的选项（用分段或单选）

## API

### Switch

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `checked` * | `boolean` | — |  |
| `onChange` * | `(checked: boolean) => void` | — |  |
| `accessibilityLabel` * | `string` | — |  |
| `disabled` | `boolean` | — |  |
| `surface` | `'default' \| 'inverse'` | — | default 白卡与浮层上；inverse 主色实底上：轨道前景色淡底、开态前景色实底，滑块取主色，焦点环取前景色 |
| `testID` | `string` | — |  |
| `class` | `string` | — |  |

\* 必填

## 相关

- 勾选 Checkbox（checkbox）
- 表单字段 Field（field）
- 滑条 Slider（slider）
