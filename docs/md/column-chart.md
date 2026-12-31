# 柱图 ColumnChart

> 一个量按时间或类别比大小，例如每小时的会话量、近 30 天的接待数。每格一条淡色底轨，柱子按量升起，current 标出当前这一格。

状态：experimental，组件：ColumnChart

## 引入

```tsx
import { ColumnChart } from 'nacre-ui'
```

## 柱图

调 r-control-sm 改变柱子和底轨的圆角，调 control-gap-sm 改变柱间距。每格一条淡色底轨表示「满格」，柱子按量升起；整张图只用品牌色的深浅：到 current 那一格为止是实色，之后还没到的淡一档；current 那一格外加一圈环、标签加粗。桌面上在图上方放一行读数（固定高度）：不指向时说最值得看的那一格（最忙的时段），onActiveChange 告诉你指向了哪一格，读数换成那一格。换数据时柱子从原高度过渡（原生变换，不触发布局）。

```tsx
import { Button, ColumnChart, TEXT_SIZE, TOUCH, SeparatedText } from 'nacre-ui'
import type { ColumnDatum } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOURS = [6, 14, 22, 9, 18, 27, 20, 12, 0, 0]

const hourly = (counts: readonly number[], now: number): ColumnDatum[] =>
  counts.map((value, i) => ({ key: String(9 + i), label: `${String(9 + i).padStart(2, '0')}:00`, value, current: i === now }))

export function ColumnChartUsage() {
  const data = signal(hourly(HOURS, 7))
  const active = signal<number | null>(null)
  const unit = () => ' 个会话'
  const peak = () => data().reduce((best, d) => (d.value > best.value ? d : best), data()[0])
  // 读数行占固定高度：指向某一格时换成那一格，不指向时说最忙的一格
  const readout = () => {
    const i = active()
    const d = i === null ? peak() : data()[i]
    return i === null ? [['最忙', d.label].join(' '), `${d.value}${unit()}`] : [d.label, `${d.value}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <View class="gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
        <SeparatedText testID="column-readout" class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
        <ColumnChart
          testID="column-usage"
          class="h-40"
          data={data()}
          accessibilityLabel="会话趋势"
          describe={(d) => `${d.label} ${d.value}${unit()}`}
          onActiveChange={(i) => active.set(i)}
        />
      </View>
      <View class="flex-row gap-2">
        <Button testID="column-shuffle" size="xs" onPress={() => data.set(hourly(HOURS.map((v) => (v === 0 ? 0 : Math.round(v * (0.4 + Math.random() * 1.2)))), 7))}>
          换一组数据
        </Button>
      </View>
    </View>
  )
}
```

## 示例

### 实和淡

emphasis 定哪些柱子是实色。elapsed（默认）：到 current 为止是实色，后面约好、还没到的淡一档；current：只有现在这一格是实色。淡的柱子有一圈同色细边，矮柱也认得出多高。

```tsx
import { ColumnChart, TEXT_SIZE, TOUCH, SeparatedText, joinText } from 'nacre-ui'
import type { ColumnDatum } from 'nacre-ui'
import { Text, View, signal } from 'nsh'

const hourly = (counts: readonly number[], now: number): ColumnDatum[] =>
  counts.map((value, i) => ({ key: String(9 + i), label: `${String(9 + i).padStart(2, '0')}:00`, value, current: i === now }))

const CALLS = [5, 9, 12, 8, 14, 11, 7, 10, 6, 4]

export function ColumnChartEmphasis() {
  const data = hourly(CALLS, 5)
  const unit = () => ' 通'
  const read = (i: number) => {
    const state = i > 5 ? '已约' : '已打'
    return [data[i].label, `${state} ${data[i].value}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-6">
      <Each of={['elapsed', 'current'] as const}>
        {(emphasis) => {
          const active = signal<number | null>(null)
          return (
            <View class="gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
              <View class="shrink-0 flex-row items-center justify-between gap-4">
                <Text class={`${TEXT_SIZE.small} font-semibold text-foreground`}>{emphasis()}</Text>
                <SeparatedText testID={`column-${emphasis()}-readout`} class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={read(active() ?? 5)} />
              </View>
              <ColumnChart
                testID={`column-${emphasis()}`}
                class="h-28"
                data={data}
                emphasis={emphasis()}
                accessibilityLabel="今天的电话回访"
                describe={(d) => joinText(read(data.indexOf(d)))}
                onActiveChange={(i) => active.set(i)}
              />
            </View>
          )
        }}
      </Each>
    </View>
  )
}
```

### 多格与全部强调

格多了间距收窄、标签按 1 / 2 / 3 / 4 / 6 / 8 / 12 隔格标，首尾两个也不挤；emphasis="all" 时全部用品牌色（一个序列、没有「当前」时）。

```tsx
import { ColumnChart, TEXT_SIZE, TOUCH, SeparatedText } from 'nacre-ui'
import { View, signal } from 'nsh'

export function ColumnChartDaily() {
  const active = signal<number | null>(null)
  const days = Array.from({ length: 30 }, (_, i) => ({
    key: `d${i}`,
    label: `11-${String(i + 1).padStart(2, '0')}`,
    value: Math.round(20 + 14 * Math.sin(i / 3) + (i % 5) * 3),
  }))
  const unit = () => ' 个会话'
  const total = days.reduce((sum, d) => sum + d.value, 0)
  const readout = () => {
    const i = active()
    return i === null ? ['近 30 天', `${total}${unit()}`] : [days[i].label, `${days[i].value}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
      <SeparatedText testID="column-daily-readout" class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <ColumnChart
        testID="column-daily"
        class="h-32"
        data={days}
        emphasis="all"
        accessibilityLabel="近 30 天"
        describe={(d) => `${d.label} ${d.value}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}
```

## 无障碍

- 整张图是一个读屏元素，读「名称：第一格；第二格…」（每格用 describe 说），不进键盘焦点。
- 指向时其余的柱子降到 40%，150ms 淡出淡入，标签不变淡；读数行占固定高度，换字不跳。
- 柱子、条的长短用原生变换过渡 300ms（软落定）；减少动态效果时直接落位。
- 换数据后格数变了，改指指针下面的那一格。

## 该用 / 不该用

**该用**

- 读数行保持固定高度，桌面放在图上方，手机放在图下方
- 只有一格要强调时用 current（这个小时、今天）
- 一张图只有一根纵轴，只放一个指标或同单位的几个指标。两种单位要逐格对照时用组合图
- 比例和数值由调用方算好、格式化好
- describe 和读数行从画图的同一份数据取，没有数的格说「还没有数据」

**不该用**

- 自己用 View 拼底轨或进度条当图

## API

### ColumnChart

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `data` * | `readonly ColumnDatum[]` | — | 各格的数据，按时间从左到右 |
| `max` | `number` | — | 满格的值；默认取数据里的最大值 |
| `describe` * | `(datum: ColumnDatum) => string` | — | 读屏里每一格的说法（「14:00，27 个会话」）；整张图读成「名称：第一格；第二格…」 |
| `accessibilityLabel` * | `string` | — | 图的名称，只给读屏 |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向或触摸的格变了，移出或收起时为 null。可据此自绘固定高度的读数行，手机上不给时用横轴那一行显示 describe |
| `emphasis` | `'elapsed' \| 'current' \| 'all'` | `'elapsed'` | 柱子的颜色，整张图只用主题色的深浅：elapsed（默认）到当前格为止是实色、当前格之后（还没到的）淡一档加同色细边，没有当前格时全部实色 （已发生的实、未到的淡）；current 只有当前格实色、其余淡；all 全部实色 |
| `class` | `string` | `'flex-1'` | 布局类（高度、flex），默认撑满父容器 |
| `testID` | `string` | — | 根节点的测试标识；第几格是 `${testID}-column-0`（柱子再加 `-bar`），横轴标签是 `${testID}-label-0` |

\* 必填

## 相关

- 图表总览（charts）
- 折线图 LineChart（line-chart）
- 组合图 ComboChart（combo-chart）
- 图表状态 ChartFrame（chart-frame）
