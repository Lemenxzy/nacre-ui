# 图表 Charts

> 看板里的只读图：ColumnChart 柱图、LineChart 折线 / 面积图看时间上的量，BarList 横条与 DonutChart 环形图（配 ChartLegend 图例）看各类占比，Sparkline 是指标旁的迷你趋势线，ProgressRing 是一个比例。颜色、圆角和间距取自主题。密度改变默认线宽和环形尺寸，显式指定的尺寸保持不变。开启减少动态效果后直接显示完整图表。

状态：experimental，组件：ColumnChart、BarList、LineChart、Sparkline、DonutChart、ChartLegend、ProgressRing

## 引入

```tsx
import { ColumnChart, BarList, LineChart, Sparkline, DonutChart, ChartLegend, ProgressRing } from 'nacre-ui'
```

## 柱图

调 r-control-sm 改变柱子和底轨的圆角，调 control-gap-sm 改变柱间距。每格一条淡色底轨表示「满格」，柱子按量升起；整张图只用品牌色的深浅：到 current 那一格为止是实色，之后还没到的淡一档；current 那一格外加一圈环、标签加粗。图上方放一行读数（固定高度）：不指向时说最值得看的那一格（最忙的时段），onActiveChange 告诉你指向了哪一格，读数换成那一格。换数据时柱子从原高度过渡（原生变换，不触发布局）。

```tsx
import { Button, ColumnChart, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import type { ColumnDatum } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOURS = [6, 14, 22, 9, 18, 27, 20, 12, 0, 0]

const hourly = (counts: readonly number[], now: number): ColumnDatum[] =>
  counts.map((value, i) => ({ key: String(9 + i), label: `${String(9 + i).padStart(2, '0')}:00`, value, current: i === now }))

export function ColumnChartUsage() {
  const data = signal(hourly(HOURS, 7))
  const active = signal<number | null>(null)
  const unit = () => '个会话'
  const peak = () => data().reduce((best, d) => (d.value > best.value ? d : best), data()[0])
  // 读数行占固定高度：指向某一格时换成那一格，不指向时说最忙的一格
  const readout = () => {
    const i = active()
    const d = i === null ? peak() : data()[i]
    return i === null ? [`$最忙 ${d.label}`, `${d.value}${unit()}`] : [d.label, `${d.value}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <SeparatedText testID="column-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <ColumnChart
        testID="column-usage"
        class="h-40"
        data={data()}
        accessibilityLabel="会话趋势"
        describe={(d) => `${d.label} ${d.value}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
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

### 多格与全部强调

格多了间距收窄、标签按 1 / 2 / 3 / 4 / 6 / 8 / 12 隔格标；emphasis="all" 时全部用品牌色（一个序列、没有「当前」时）。

```tsx
import { ColumnChart } from 'nacre-ui'
import { View } from 'nsh'

export function ColumnChartDaily() {
  const days = Array.from({ length: 30 }, (_, i) => ({
    key: `d${i}`,
    label: `11-${String(i + 1).padStart(2, '0')}`,
    value: Math.round(60 + 40 * Math.sin(i / 3) + (i % 7 === 5 || i % 7 === 6 ? -50 : 0)),
  }))
  return (
    <View class="w-110 max-w-full">
      <ColumnChart
        testID="column-daily"
        class="h-32"
        data={days}
        emphasis="all"
        accessibilityLabel="近 30 天"
        describe={(d) => `${d.label} ${d.value}`}
      />
    </View>
  )
}
```

### 折线 / 面积图

看连续的走势（一天里每小时、一个月里每天）。纵轴从 0 起，网格只有三条发丝线；current 标出当前这一格。图上方放一行固定高度的读数，onActiveChange 告诉你指向了哪一格。第一次出现时线从左往右描出（600ms）；之后换数据，线从此刻的形状变到新形状（300ms），格数不同也接得上。

```tsx
import { LineChart, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]

export function LineChartUsage() {
  const active = signal<number | null>(null)
  const unit = () => '个会话'
  const readout = () => {
    const i = active()
    return i === null ? [`$今日 ${CHATS.reduce((a, b) => a + b, 0)}${unit()}`] : [HOUR_LABELS[i], `${CHATS[i]}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <SeparatedText testID="line-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <LineChart
        testID="line-usage"
        class="h-44"
        labels={HOUR_LABELS}
        series={[{ key: 'today', label: '今日', values: CHATS }]}
        area
        current={6}
        accessibilityLabel="今日会话量"
        describe={(i) => `${HOUR_LABELS[i]} ${CHATS[i]}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}
```

### 两条线对比

和上一期比：要看的那条用品牌色，参照的那条 tone="neutral"；多于一条线时图例自动出在上方。还没到的格给 null，线在那里停住，不画成 0；中间缺一段时线断开，断口两端各画一个小点。

```tsx
import { LineChart } from 'nacre-ui'
import { View } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]

const LAST_WEEK = [6, 8, 13, 19, 21, 20, 24, 22, 17, 12, 9, 6, 4]

export function LineChartCompare() {
  const today = '今日'
  const lastWeek = '上周同日'
  return (
    <View class="w-110 max-w-full">
      <LineChart
        testID="line-compare"
        class="h-48"
        labels={HOUR_LABELS}
        series={[
          { key: 'today', label: today, values: [...CHATS.slice(0, 9), null, null, null, null] },
          { key: 'last', label: lastWeek, values: LAST_WEEK, tone: 'neutral' },
        ]}
        accessibilityLabel="会话量对比"
        describe={(i) => `${HOUR_LABELS[i]} ${today} ${CHATS[i]}，${lastWeek} ${LAST_WEEK[i]}`}
      />
    </View>
  )
}
```

### 迷你趋势线

放在数字旁边看走势：没有坐标轴，纵向按数据撑满，末尾一个点是最新值。跌了要提醒时 tone="warning"，只是陪衬时 neutral。读屏只读 accessibilityLabel，把数和走势写进去。换数据直接重画，不变形。

```tsx
import { Sparkline, TEXT_SIZE } from 'nacre-ui'
import { Text, View } from 'nsh'

export function SparklineUsage() {
  const rows = [
    { key: 'chats', label: '会话量', value: '128', values: [12, 15, 14, 18, 22, 21, 26], tone: undefined },
    { key: 'wait', label: '平均等待', value: '42s', values: [30, 32, 35, 33, 38, 41, 42], tone: 'warning' as const },
    { key: 'csat', label: '满意度', value: '96%', values: [94, 95, 95, 96, 95, 96, 96], tone: 'neutral' as const },
  ]
  return (
    <View class="w-90 max-w-full gap-3">
      <Each of={rows} key={(r) => r.key}>
        {(row) => (
          <View class="flex-row items-center gap-4">
            <Text class={`flex-1 ${TEXT_SIZE.body} text-muted-foreground`}>{row().label}</Text>
            <Sparkline testID={`spark-${row().key}`} values={row().values} tone={row().tone} accessibilityLabel={`${row().label} ${row().value}`} />
            <Text class={`w-12 text-right ${TEXT_SIZE.body} font-semibold text-foreground tabular-nums`}>{row().value}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### 环形图

几类的占比（渠道分布）。圆心放总数，旁边用 ChartLegend 一类一行列色点、名称、占比、个数；要强调的那段品牌色，同方向次一级 brand-soft，其余 chart-2…5 或中性。超过 5 段读不清，小的合成「其他」。换数据时每段按 key 从原来的角度走到新角度（300ms）：删掉的段在原处收到 0，换了顺序的段在旧位置收掉、同时在新位置长出来，途中始终是完整的一圈。

```tsx
import { ChartLegend, DonutChart, TEXT_SIZE } from 'nacre-ui'
import { Text, View } from 'nsh'

export function DonutUsage() {
  const channels = [
    { key: 'app', label: 'App', value: 62, tone: 'brand' as const },
    { key: 'web', label: '网页', value: 23, tone: 'brand-soft' as const },
    { key: 'wa', label: 'WhatsApp', value: 15, tone: 'neutral' as const },
  ]
  const total = channels.reduce((a, c) => a + c.value, 0)
  return (
    <View class="flex-row items-center gap-8">
      <DonutChart testID="donut-usage" segments={channels} accessibilityLabel="渠道分布">
        <Text class="text-metric font-semibold text-foreground tabular-nums">{total}</Text>
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>会话</Text>
      </DonutChart>
      <View class="w-56">
        <ChartLegend
          testID="donut-legend"
          items={channels.map((c) => ({ key: c.key, label: c.label, tone: c.tone, value: `${Math.round((c.value / total) * 100)}%`, trailing: String(c.value), testID: `donut-legend-${c.key}` }))}
        />
      </View>
    </View>
  )
}
```

### 进度环

一个比例（解决率、目标完成度）。换值时从原位置过渡 300ms；小环不放字，大环圆心写百分比。

```tsx
import { Button, ProgressRing, TEXT_SIZE } from 'nacre-ui'
import { Text, View, signal } from 'nsh'

export function ProgressRingUsage() {
  const value = signal(0.82)
  return (
    <View class="flex-row items-center gap-6">
      <ProgressRing testID="ring-usage" value={value()} size={64} thickness={6} accessibilityLabel={`$解决率 ${Math.round(value() * 100)}%`}>
        <Text class={`${TEXT_SIZE.small} font-semibold text-foreground tabular-nums`}>{Math.round(value() * 100)}%</Text>
      </ProgressRing>
      <ProgressRing value={0.45} tone="warning" accessibilityLabel={`$目标完成 45%`} />
      <Button testID="ring-shuffle" size="xs" onPress={() => value.set(Math.round(Math.random() * 100) / 100)}>
        换一个值
      </Button>
    </View>
  )
}
```

### 横条列表

参照 Panelo dashboard-pages-16 的 Delivery。每行名称、底轨上的条、条末端的数值、行尾一列。数值总写在条外（前景色）：条里写字在各皮肤的品牌色上对比度保证不了，条右侧留了放数值的位置，到 100% 也放得下。tone：要强调的那一档 brand，其余 neutral，不好的档 warning / destructive。

```tsx
import { BarList } from 'nacre-ui'
import type { BarListItem } from 'nacre-ui'
import { View } from 'nsh'

const LEVELS = (): BarListItem[] => [
  { key: '5', label: '非常满意', ratio: 0.615, value: '61.5%', trailing: '8', tone: 'brand', testID: 'bar-5' },
  { key: '4', label: '满意', ratio: 0.308, value: '30.8%', trailing: '4', testID: 'bar-4' },
  { key: '3', label: '一般', ratio: 0, value: '0%', trailing: '0', testID: 'bar-3' },
  { key: '2', label: '不满意', ratio: 0.077, value: '7.7%', trailing: '1', tone: 'warning', testID: 'bar-2' },
  { key: '1', label: '非常不满意', ratio: 0, value: '0%', trailing: '0', tone: 'destructive', testID: 'bar-1' },
]

export function BarListUsage() {
  return (
    <View class="w-100 max-w-full">
      <BarList testID="bar-usage" items={LEVELS()} />
    </View>
  )
}
```

## 无障碍

- 只读：ColumnChart 整张图是一个读屏元素，读「名称：第一格；第二格…」（每格用 describe 说）；BarList 每行一个读屏元素（「满意 30.8% 4」）。都不进键盘焦点。
- 指向时其余格 / 行降到 40% 左右，150ms 淡出淡入；读数行占固定高度，换字不跳。
- 柱子、条的长短用原生变换过渡 300ms（软落定）；减少动态效果时直接落位。
- LineChart、DonutChart 同样整张图一个读屏元素（describe 说每一格 / 每一段）；Sparkline、ProgressRing 只读 accessibilityLabel，数值要写进去。
- 折线和环形的描出、变形用原生动画值驱动 Canvas，播放时 JS 不逐帧重画；减少动态效果时直接画完。
- 换数据后格数变了，折线和柱图改指指针下面的那一格；横条在指针下面没有行了就取消指向，读数回到默认。
- 折线的光标线和圆点在图里移动时滑到下一格（弹簧，不回弹），刚移进来时直接落在那一格；换数据时圆点跟着线走。

## 该用 / 不该用

**该用**

- 图上方放一行固定高度的读数，说出最值得看的一格
- 只有一格要强调时用 current（这个小时、今天）
- 比例和数值由调用方算好、格式化好

**不该用**

- 柱图上叠第二根纵轴的折线（读的人要来回对两根轴，换成读数行里的数）
- 用品牌色画所有类别（品牌色只给要强调的那一档）
- 用 brand-soft 画要单独读的线：细线和浅色卡片只有约 1.5 : 1，看不清；第二条线用 chart-2…5，brand-soft 留给横条和环这种粗的图形
- 自己用 View 拼底轨或进度条当图

## API

### ColumnChart

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `data` * | `readonly ColumnDatum[]` | — |  |
| `max` | `number` | — | 满格的值；默认取数据里的最大值 |
| `describe` * | `(datum: ColumnDatum) => string` | — | 读屏里每一格的说法（「14:00，27 个会话」）；整张图读成「名称：第一格；第二格…」 |
| `accessibilityLabel` * | `string` | — |  |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的格变了（移出图为 null）：调用方据此换图上方的读数行，读数行要占固定高度，换字时不跳 |
| `emphasis` | `'elapsed' \| 'current' \| 'all'` | `'elapsed'` | 柱子的颜色，整张图只用主题色的深浅：elapsed（默认）到当前格为止是实色、当前格之后（还没到的）淡一档，没有当前格时全部实色 （Panelo dashboard-pages-16 Sprint hours：已发生的实、未到的淡）；current 只有当前格实色、其余淡；all 全部实色 |
| `class` | `string` | `'flex-1'` | 布局类（高度、flex），默认撑满父容器 |
| `testID` | `string` | — |  |

\* 必填

### BarList

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly BarListItem[]` | — |  |
| `labelWidth` | `number` | — | 名称列的宽（pt），默认 96；名称放不下截断，悬停看全名 |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的行变了（移出为 null） |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* 必填

### LineChart

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `labels` * | `readonly string[]` | — | 横轴每一格的标签（「14:00」「11-28」），格数即点数 |
| `series` * | `readonly LineSeries[]` | — |  |
| `area` | `boolean` | — | 线下铺一层同色淡底（面积图）；多条线时只建议给一条 |
| `smooth` | `boolean` | — | 平滑曲线（单调插值，不画出比实际更高的峰），默认 true；离散的读数传 false 画折线 |
| `max` | `number` | — | 纵轴上限；默认取数据最大值向上取整到 1 / 2 / 2.5 / 5 × 10ⁿ |
| `current` | `number` | — | 当前这一格（这个小时、今天）：线上画一个点、标签加粗，且标签总显示 |
| `formatValue` | `(value: number) => string` | — | 纵轴刻度与读屏的数值写法；默认原样 |
| `yAxis` | `boolean` | — | 左侧纵轴刻度，默认显示；放进小卡、只看走势时传 false |
| `legend` | `boolean` | — | 图例（色点 + 名称），默认多于一条线时显示 |
| `describe` * | `(index: number) => string` | — | 读屏里每一格的说法；整张图读成「名称：第一格；第二格…」 |
| `accessibilityLabel` * | `string` | — |  |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的格变了（移出图为 null）：调用方据此换图上方的读数行（占固定高度，换字不跳） |
| `class` | `string` | — | 布局类（高度、flex）；默认 flex-1 |
| `testID` | `string` | — |  |

\* 必填

### Sparkline

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `values` * | `readonly (number \| null)[]` | — | 按时间排的一列值；null 是没有数据，线在这里断开 |
| `tone` | `ChartTone` | — | 默认品牌色；跌了要提醒时给 warning / destructive，只是陪衬时给 neutral |
| `area` | `boolean` | — | 线下的淡底，默认有 |
| `min` | `number` | — | 纵向范围，默认按数据的最小、最大值撑满（迷你线看走势，不从 0 起） |
| `max` | `number` | — |  |
| `accessibilityLabel` * | `string` | — | 读屏名：说走势本身（「近 7 天会话量，从 12 升到 30」），图没有别的读屏内容 |
| `class` | `string` | — | 尺寸类，默认宽 80、高 32，随密度调整高度 |
| `testID` | `string` | — |  |

\* 必填

### DonutChart

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `segments` * | `readonly DonutSegment[]` | — | 按显示顺序（从 12 点钟方向顺时针）排的各段；值为 0 的段不画 |
| `size` | `number` | `120` | 直径，标准密度为 120，随密度变化。传入数值可固定直径。 |
| `thickness` | `number` | `12` | 环的粗细，标准密度为 12，随密度变化。传入数值可固定线宽。 |
| `children` | `JSX.Element` | — | 圆心里的内容（总数、占比），调用方排版 |
| `describe` | `(segment: DonutSegment) => string` | — | 读屏里每一段的说法，默认「名称 值」；整张图读成「名称：第一段；第二段…」 |
| `accessibilityLabel` * | `string` | — |  |
| `testID` | `string` | — |  |

\* 必填

### ChartLegend

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly ChartLegendItem[]` | — |  |
| `testID` | `string` | — |  |

\* 必填

### ProgressRing

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `number` | — | 0 到 1；超出的截掉 |
| `tone` | `ChartTone` | — | 默认品牌色；没达标给 warning |
| `size` | `number` | `40` | 直径，标准密度为 40，随密度变化。传入数值可固定直径。 |
| `thickness` | `number` | `4` | 环的粗细，标准密度为 4，随密度变化。传入数值可固定线宽。 |
| `children` | `JSX.Element` | — | 圆心里的内容（百分比），调用方排版；小环一般不放 |
| `accessibilityLabel` * | `string` | — | 读屏名，连数值一起说（「解决率 82%」） |
| `testID` | `string` | — |  |

\* 必填

## 相关

- 指标卡 StatCard（stat-card）
- 进度条 Progress（progress）
