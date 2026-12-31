# 开关 Switch

> 立即生效的二选一设置；要点保存才生效的用勾选。默认轨道在桌面为 32 × 18，手机为 64 × 28。轨道与滑块跟随 sm 档的高度和圆角，手机按住时滑块放大。开态使用品牌色，滑块用弹簧连续平移。

状态：stable，组件：Switch

## 引入

```tsx
import { Switch } from 'nacre-ui'
```

## 用法

```tsx
import { signal } from 'nsh'
import { Field, Switch } from 'nacre-ui'

export function SwitchUsage() {
  const sound = signal(true)
  const label = () => '新消息提示音'
  return (
    <Field class="w-60 max-w-full" orientation="horizontal" label={label()}>
      <Switch checked={sound()} onChange={(checked) => sound.set(checked)} accessibilityLabel={label()} />
    </Field>
  )
}
```

## 示例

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

放在主色实底上用 surface="inverse"：关态是 70% 的前景色，和主色底至少 3:1；开态前景色实底，滑块取主色，焦点环取前景色。

```tsx
import { Text, View, signal } from 'nsh'
import { Switch, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function SwitchInverse() {
  const hk = signal(true)
  const sg = signal(false)
  return (
    <View class="items-start">
      <View class={`${TOUCH ? 'min-h-12' : 'min-h-9'} max-w-full px-3 py-1 rounded-lg bg-primary flex-row flex-wrap items-center gap-x-4 gap-y-1`}>
        <View class="flex-row items-center gap-2">
          <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>香港热线</Text>
          <Switch surface="inverse" checked={hk()} onChange={(checked) => hk.set(checked)} accessibilityLabel="香港热线上线" />
        </View>
        <View class="flex-row items-center gap-2">
          <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>新加坡热线</Text>
          <Switch surface="inverse" checked={sg()} onChange={(checked) => sg.set(checked)} accessibilityLabel="新加坡热线上线" />
        </View>
      </View>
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
| `checked` * | `boolean` | — | 开着没有，由调用方保管 |
| `onChange` * | `(checked: boolean) => void` | — | 拨动时调用，拿到应有的新值；立即生效，要按「保存」才算数的用 `CheckRow` |
| `accessibilityLabel` * | `string` | — | 读屏名，写它管的那件事（「免打扰」），和旁边看得见的标签一致 |
| `disabled` | `boolean` | — | 不能拨：整体降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边 |
| `surface` | `'default' \| 'inverse'` | `'default'` | 放在哪种底上。default 页面、卡片、浮层；inverse 主色实底：轨道换成底上的前景色，滑块取主色，焦点环也换前景色 |
| `testID` | `string` | — | 测试用的标识，挂在开关上 |
| `class` | `string` | — | 布局类（外边距、自身对齐） |

\* 必填

## 相关

- 勾选 Checkbox（checkbox）
- 表单字段 Field（field）
- 滑条 Slider（slider）
