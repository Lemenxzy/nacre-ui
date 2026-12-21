# 时间输入 TimeField

> 以 24 小时制分段编辑小时和分钟。用于免打扰时段和日期筛选。

状态：experimental，组件：TimeField

## 引入

```tsx
import { TimeField } from 'nacre-ui'
```

## 用法

```tsx
import { signal } from 'nsh'
import { TimeField } from 'nacre-ui'

export function TimeFieldUsage() {
  const time = signal('09:30')
  return <TimeField testID="demo-time" accessibilityLabel="开始时间" value={time()} onChange={time.set} />
}
```

## 示例

### 禁用

保留当前时间，跳过键盘焦点。

手机：保留当前时间，置灰不可编辑。

```tsx
import { TimeField } from 'nacre-ui'

export function TimeFieldDisabled() {
  return <TimeField testID="demo-time-disabled" accessibilityLabel="结束时间" value="18:00" onChange={() => {}} disabled />
}
```

## 键盘

| 键 | 行为 |
|---|---|
| ← / → | 选择小时或分钟 |
| ↑ / ↓ | 调整当前段的值 |

## 无障碍

- 用 accessibilityLabel 区分开始和结束时间。整个字段显示焦点环，正在编辑的段显示淡底和内描边。

## 该用 / 不该用

**该用**

- 在 onChange 中写回 HH:mm 值

**不该用**

- 用分钟输入代替只允许整点的选择菜单

## API

### TimeField

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `string` | — | 24 小时制 HH:mm |
| `onChange` * | `(value: string) => void` | — |  |
| `accessibilityLabel` * | `string` | — |  |
| `disabled` | `boolean` | — |  |
| `testID` | `string` | — |  |

\* 必填

## 相关

- 选择 Select（select）
- 筛选栏与条件 FilterBar / FilterChip（filter）
