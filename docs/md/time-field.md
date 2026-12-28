# 时间输入 TimeField

> 以 24 小时制分段编辑小时和分钟，可以先空着。用于免打扰时段、上下班时间和日期筛选。

状态：experimental，组件：TimeField

## 引入

```tsx
import { TimeField } from 'nacre-ui'
```

## 用法

```tsx
import { View, signal } from 'nsh'
import { Field, TimeField } from 'nacre-ui'

export function TimeFieldUsage() {
  const start = signal('09:30')
  const end = signal('18:00')
  // 都是 HH:mm，直接比字就是比早晚
  const wrong = () => end() <= start()
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field label="开始时间">
        <TimeField testID="demo-time" class="w-24" value={start()} onChange={start.set} />
      </Field>
      <Field class="w-55 max-w-full" label="结束时间" error={wrong() ? '要晚于开始时间' : null}>
        <TimeField testID="demo-time-end" class="w-24" invalid={wrong()} value={end()} onChange={end.set} />
      </Field>
    </View>
  )
}
```

## 示例

### 没填、出错、只读、禁用

value 给空串是没填，显示「--:--」，敲数字或按 ↑ ↓ 就填上；填上以后要能清空，由调用方另放按钮。出错给 invalid，怎么改写在 Field 的 error 里；只读没有框，能选中、复制；禁用跳过键盘焦点，原因写在旁边。

```tsx
import { View, signal } from 'nsh'
import { Field, TimeField } from 'nacre-ui'

export function TimeFieldStates() {
  const remind = signal('')
  const close = signal('08:30')
  const open = '09:00'
  const wrong = () => close() <= open
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field class="w-40" label="提醒时间" description="不填就不提醒">
        <TimeField testID="demo-time-empty" size="md" class="w-24" value={remind()} onChange={remind.set} />
      </Field>
      <Field class="w-40" label="下班时间" error={wrong() ? '要晚于 09:00' : null}>
        <TimeField testID="demo-time-invalid" size="md" class="w-24" invalid={wrong()} value={close()} onChange={close.set} />
      </Field>
      <Field class="w-40" label="上班时间" description="由主管设定，不能改">
        <TimeField testID="demo-time-readonly" size="md" class="w-24" readOnly value={open} onChange={() => {}} />
      </Field>
      <Field class="w-40" label="午休开始" description="先打开午休排班">
        <TimeField testID="demo-time-disabled" size="md" class="w-24" disabled value="12:00" onChange={() => {}} />
      </Field>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| ← / → | 选择小时或分钟 |
| ↑ / ↓ | 调整当前段的值 |

## 无障碍

- 放在 Field 里会自己读标签和错误；没有可见标签时用 accessibilityLabel 区分开始和结束时间。没填时读屏名后面跟「未填写」。整个字段显示焦点环，正在编辑的段显示淡底和内描边。

## 该用 / 不该用

**该用**

- 在 onChange 中写回 HH:mm 值
- 用 Field 给标签，框宽给 w-24 左右

**不该用**

- 用分钟输入代替只允许整点的选择菜单

## API

### TimeField

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `string` | — | 时间，24 小时制 HH:mm，由调用方保管。空串是还没填，显示「--:--」 |
| `onChange` * | `(value: string) => void` | — | 改了小时或分钟时调用，拿到 HH:mm；只填了一段时另一段是 00 |
| `accessibilityLabel` | `string` | — | 读屏名（「开始时间」）。放在 `Field` 里时读它的标签，可以不给；两样都没有时开发环境会在控制台提醒 |
| `disabled` | `boolean` | — | 现在还不能填：整个框降到 40%，不进 Tab 顺序。原因写在旁边 |
| `readOnly` | `boolean` | — | 只读，和 TextField 一样：没有描边和底，字不变淡，能选中、能复制；没填的写「未填写」 |
| `invalid` | `boolean` | — | 填错了（结束早于开始）：描边换红色。怎么改写在外面 `Field` 的 error 里；不写时跟着那条 error |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | 高 24 / 28 / 32 / 36，字 12 / 13 / 14 / 14，和 TextField 同一套；同一行里用同一档 |
| `class` | `string` | — | 框的宽度、外边距等；不给宽时撑满所在的列，常用 `w-24` |
| `testID` | `string` | — | 测试用的标识，挂在外框上 |

\* 必填

## 相关

- 选择 Select（select）
- 筛选栏与条件 FilterBar / FilterChip（filter）
