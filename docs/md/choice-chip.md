# 选择芯片 ChoiceChip

> 一组可多选的短选项，做成圆角芯片：反馈原因、兴趣标签。读作 checkbox，空格切换；选中显示淡底和勾，按下只变底色不缩放。

状态：experimental，组件：ChoiceChip

## 引入

```tsx
import { ChoiceChip } from 'nacre-ui'
```

## 用法

每个选项一枚，checked 与 onChange(checked) 受控，和 CheckBox / CheckRow 的回调一致；一组用 flex-row flex-wrap gap-1.5 排开。label 是芯片上的字，也是读屏名。

```tsx
import { Text, View, signal } from 'nsh'
import { ChoiceChip, TEXT_SIZE } from 'nacre-ui'

const reasons = () => [
  { value: 'inaccurate', label: '答案不准确' },
  { value: 'incomplete', label: '不够完整' },
  { value: 'tone', label: '语气不合适' },
  { value: 'outdated', label: '信息过时' },
]

export function ChoiceChipUsage() {
  const picked = signal<string[]>(['incomplete'])
  const toggle = (value: string, checked: boolean) => picked.update((list) => (checked ? [...list, value] : list.filter((v) => v !== value)))
  return (
    <View class="gap-2">
      <View class="flex-row flex-wrap gap-1.5">
        <Each of={reasons()} key={(r) => r.value}>
          {(reason) => (
            <ChoiceChip
              testID={`choice-usage-${reason().value}`}
              size="xs"
              label={reason().label}
              checked={picked().includes(reason().value)}
              onChange={(checked) => toggle(reason().value, checked)}
            />
          )}
        </Each>
      </View>
      <Text testID="choice-usage-count" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`已选 ${picked().length}`}</Text>
    </View>
  )
}
```

## 示例

### 尺寸与状态

xs 24 放在表单里的一组原因，sm 28（默认）独立成行；未选是描边 + 次级字，选中是淡底和勾，按下再深一档；disabled 压到 40%、不响应，原因写在这组旁边。

手机：手机上默认高度为 xs 28、sm 32，圆角跟随主题，点击区补到 44；未选是描边 + 加号，选中是淡底、点缀色描边和勾；disabled 压到 40%。

```tsx
import { View, signal } from 'nsh'
import { ChoiceChip } from 'nacre-ui'

export function ChoiceChipStates() {
  const on = signal(true)
  const off = signal(false)
  const small = signal(true)
  const idle = signal(false)
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-1.5">
        <ChoiceChip testID="choice-sm-on" label="开户" checked={on()} onChange={(next) => on.set(next)} />
        <ChoiceChip testID="choice-sm-off" label="入金" checked={off()} onChange={(next) => off.set(next)} />
        <ChoiceChip testID="choice-sm-disabled" label="出金" checked={false} disabled onChange={() => {}} />
        <ChoiceChip testID="choice-sm-disabled-on" label="交易" checked disabled onChange={() => {}} />
      </View>
      <View class="flex-row flex-wrap items-center gap-1.5">
        <ChoiceChip testID="choice-xs-on" size="xs" label="开户" checked={small()} onChange={(next) => small.set(next)} />
        <ChoiceChip testID="choice-xs-off" size="xs" label="入金" checked={idle()} onChange={(next) => idle.set(next)} />
        <ChoiceChip size="xs" label="出金" checked={false} disabled onChange={() => {}} />
        <ChoiceChip size="xs" label="交易" checked disabled onChange={() => {}} />
      </View>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 每枚芯片是一个停点 |
| Space | 切换勾选 |

## 无障碍

- 读作 checkbox，读屏名是 label，勾选态读 checked / not checked；禁用读 disabled。
- 选中时加号缩小淡出，勾在原位放大淡入。取消时换回加号，相邻选项不动。

## 该用 / 不该用

**该用**

- 一组可以多选的短选项（2–8 个字）
- 选项多时折行排开
- 和提交按钮一起用在表单里

**不该用**

- 当筛选条件用（用 FilterChip）
- 一组只能选一个（用 Segmented 或 RadioRow）
- 立即生效的开关（用 Switch）
- 放长句子

## API

### ChoiceChip

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — | 芯片上的字，也是读屏名 |
| `checked` * | `boolean` | — | 选中没有，由调用方保管 |
| `onChange` * | `(checked: boolean) => void` | — | 拿到点击后应有的新值（!checked），与 CheckBox / CheckRow 一致 |
| `disabled` | `boolean` | — | 不能点：整枚降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在这组旁边 |
| `size` | `'xs' \| 'sm'` | `'sm'` | 高：xs 24，放在表单里的一组原因、标签；sm 28，独立成行。手机 28、32 |
| `class` | `string` | — | 布局类（外边距、限宽、自身对齐）；放不下时文字省略 |
| `testID` | `string` | — | 测试用的标识，挂在整枚芯片上 |

\* 必填

## 相关

- 勾选 Checkbox（checkbox）
- 标签 Tag（tag）
- 筛选栏与条件 FilterBar / FilterChip（filter）
