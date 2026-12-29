# 横条 BarList

> 一类一行的横条，用来看分布、比排名，名称长也放得下。给 target 会画一条贯穿全部行的目标线，没达标的行换警示色。

状态：experimental，组件：BarList

## 引入

```tsx
import { BarList } from 'nacre-ui'
```

## 横条列表

每行名称、底轨上的条、条末端的数值、行尾一列。数值总写在条外（前景色）：条里写字在各皮肤的品牌色上对比度保证不了，条右侧留了放数值的位置，到 100% 也放得下。tone：要强调的那一档 brand，同方向次一级再加 soft，其余 neutral，不好的档 warning / destructive。

```tsx
import { BarList, SeparatedText, TEXT_SIZE } from 'nacre-ui'
import type { BarListItem } from 'nacre-ui'
import { View, signal } from 'nsh'

const LEVELS = (): BarListItem[] => [
  { key: '5', label: '非常满意', ratio: 0.538, value: '53.8%', trailing: '14', tone: 'brand', testID: 'bar-5' },
  { key: '4', label: '满意', ratio: 0.269, value: '26.9%', trailing: '7', tone: 'brand', soft: true, testID: 'bar-4' },
  { key: '3', label: '一般', ratio: 0.077, value: '7.7%', trailing: '2', testID: 'bar-3' },
  { key: '2', label: '不满意', ratio: 0.077, value: '7.7%', trailing: '2', tone: 'warning', testID: 'bar-2' },
  { key: '1', label: '非常不满意', ratio: 0.038, value: '3.8%', trailing: '1', tone: 'destructive', testID: 'bar-1' },
]

export function BarListUsage() {
  const active = signal<number | null>(null)
  const unit = () => ' 条评价'
  const readout = () => {
    const i = active()
    return i === null ? ['全部', `26${unit()}`] : [LEVELS()[i].label, `${LEVELS()[i].trailing}${unit()}`]
  }
  return (
    <View class="w-100 max-w-full gap-3">
      <SeparatedText testID="bar-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <BarList testID="bar-usage" items={LEVELS()} onActiveChange={(i) => active.set(i)} />
    </View>
  )
}
```

## 示例

### 横条与目标线

target 画一条贯穿全部行的目标线。没达标的行条换警示色，数值前加 ▼（应当更高）或 ▲（应当更低），不只靠颜色。换了名次时整行滑到新位置。给 onOpen 后每行可以点。

```tsx
import { BarList } from 'nacre-ui'
import { View } from 'nsh'

export function BarTargetUsage() {
  const teams = [
    { key: 'a', label: '一组', score: 94 },
    { key: 'b', label: '二组', score: 88 },
    { key: 'c', label: '三组', score: 81 },
    { key: 'd', label: '四组', score: 72 },
  ]
  return (
    <View class="w-110 max-w-full">
      <BarList testID="bar-target" items={teams.map((t) => ({ key: t.key, label: t.label, ratio: t.score / 100, value: `${t.score}%` }))} target={{ label: '目标', ratio: 0.85, value: '85%' }} />
    </View>
  )
}
```

### 只标没达标的数值

看板上几张图放在一起时，整条换警示色太抢眼：missed: 'value' 只让数值和记号变红，条保持自己的颜色。旁边已经说清楚时用 legend={false} 收起图例。

```tsx
import { BarList } from 'nacre-ui'
import { View } from 'nsh'

export function BarTargetValueUsage() {
  const people = [
    { key: 'a', label: 'Maya', score: 96 },
    { key: 'b', label: 'Leo', score: 93 },
    { key: 'c', label: 'Yuki', score: 84 },
    { key: 'd', label: 'Alex', score: 78 },
  ]
  return (
    <View class="w-110 max-w-full">
      <BarList testID="bar-target-value" legend={false} items={people.map((p) => ({ key: p.key, label: p.label, ratio: p.score / 100, value: `${p.score}%`, tone: 'neutral' }))} target={{ label: '目标', ratio: 0.85, value: '85%', missed: 'value' }} />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 给了 onOpen 时：整份横条只停一次，再按就离开；往回走停在上次那一行 |
| ↑ ↓ | 移到上一行、下一行，到头不绕回去 |
| Home / End | 移到第一行、最后一行 |
| Return | 给了 onOpen 时：打开选中的那一行 |
| Esc | 焦点在图上、正指着时取消指向；图在对话框、抽屉、气泡里时，图最多用掉一下，再按就关外面那层；亮着的是固定住的（只给 active、不给 onActiveChange），图一下也不占。图上面还开着别的层，先关那一层 |

## 无障碍

- 每行一个读屏元素（「满意 30.8% 4」），有目标线时读出达标还是没达标；给了 onOpen 才进键盘焦点。
- 指向时其余的条降到 40%，150ms 淡出淡入，名称和数值不变淡；读数行占固定高度，换字不跳。
- 条的长短用原生变换过渡 300ms（软落定）；减少动态效果时直接落位。
- 换数据后指针下面没有行了就取消指向，读数回到默认。

## 该用 / 不该用

**该用**

- 比例和数值由调用方算好、格式化好
- 判断达标时会去掉乘除算出来的尾差，例如 (1 - 95 / 100) * 100 对 5 算正好达标。保证对的范围是金额到万亿、精确到分，比例精确到 0.01%；更细的差不保证精度。数特别小时先换单位，1.9 纳秒传 1.9，不传 0.0000000019

**不该用**

- 用品牌色画所有类别（品牌色只给要强调的那一档）
- 自己用 View 拼底轨或进度条当图

## API

### BarList

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly BarListItem[]` | — | 各行，从上到下 |
| `labelWidth` | `number` | `96` | 名称列的宽（pt）；名称放不下截断，悬停看全名 |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的行变了（移出为 null）：图上方有读数行时据此换字 |
| `onOpen` | `(key: string) => void` | — | 点一行，或聚焦后按回车；给了它每行就是一个按钮 |
| `target` | `BarTarget` | — | 目标线：一条竖虚线贯穿全部行，牌子在上方。没达标的行条换警示色、数值前加记号（只想标数值给 missed: 'value'），默认色是品牌色； 数值单独一列、右对齐，items 换了顺序时整行滑到新位置 |
| `legend` | `boolean` | `true` | 有目标线时上方的图例；页面别处已经说清楚就关掉 |
| `class` | `string` | — | 布局类（宽度、外边距），默认撑满父容器 |
| `testID` | `string` | — | 根节点的测试标识 |

\* 必填

## 相关

- 图表总览（charts）
- 环形图 DonutChart（donut-chart）
- 组合图 ComboChart（combo-chart）
- 进度条 Progress（progress）
