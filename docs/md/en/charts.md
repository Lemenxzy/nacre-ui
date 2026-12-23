# Charts

> Read-only dashboard charts: ColumnChart and LineChart for amounts over time, BarList and DonutChart (with a ChartLegend) for shares across categories, Sparkline for a trend beside a number, and ProgressRing for one ratio. Theme tokens control color, corners and spacing. Density adjusts default strokes and ring sizes. Explicit sizes take precedence. Reduced motion skips the drawing animation.

Status: experimental, Components: ColumnChart, BarList, LineChart, Sparkline, DonutChart, ChartLegend, ProgressRing

## Import

```tsx
import { ColumnChart, BarList, LineChart, Sparkline, DonutChart, ChartLegend, ProgressRing } from 'nacre-ui'
```

## Column chart

Set r-control-sm for the bar and track corners and control-gap-sm for the gap between columns. Each column has a faint track that stands for “full”, and the bar rises to its amount; columns up to the current one are solid brand and the ones after it (not reached yet) a lighter tint; the current column is in the brand color with a ring and a bold label. Put a line of readout above it, at a fixed height: when nothing is pointed at it names the column worth reading (the busiest hour); onActiveChange tells you which column is pointed at so the readout can switch to it. New data moves the bars from where they were (a native transform, no layout).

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
  const unit = () => ' chats'
  const peak = () => data().reduce((best, d) => (d.value > best.value ? d : best), data()[0])
  // 读数行占固定高度：指向某一格时换成那一格，不指向时说最忙的一格
  const readout = () => {
    const i = active()
    const d = i === null ? peak() : data()[i]
    return i === null ? [`$Busiest ${d.label}`, `${d.value}${unit()}`] : [d.label, `${d.value}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <SeparatedText testID="column-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <ColumnChart
        testID="column-usage"
        class="h-40"
        data={data()}
        accessibilityLabel="Chat trend"
        describe={(d) => `${d.label} ${d.value}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
      <View class="flex-row gap-2">
        <Button testID="column-shuffle" size="xs" onPress={() => data.set(hourly(HOURS.map((v) => (v === 0 ? 0 : Math.round(v * (0.4 + Math.random() * 1.2)))), 7))}>
          New data
        </Button>
      </View>
    </View>
  )
}
```

## Examples

### Many columns, all emphasized

With more columns the gaps narrow and labels thin out to every 1, 2, 3, 4, 6, 8 or 12; emphasis="all" puts every bar in the brand color (one series with no “current”).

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
        accessibilityLabel="Last 30 days"
        describe={(d) => `${d.label} ${d.value}`}
      />
    </View>
  )
}
```

### Line / area chart

For a continuous trend (each hour of a day, each day of a month). The y axis starts at 0 and the grid has only three hairlines; current marks the current slot. Put a fixed-height readout above it; onActiveChange tells you which slot is pointed at. On first show the line draws from left to right (600ms); after that new data morphs it from its current shape (300ms), even when the number of slots changes.

```tsx
import { LineChart, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]

export function LineChartUsage() {
  const active = signal<number | null>(null)
  const unit = () => ' chats'
  const readout = () => {
    const i = active()
    return i === null ? [`$Today ${CHATS.reduce((a, b) => a + b, 0)}${unit()}`] : [HOUR_LABELS[i], `${CHATS[i]}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3">
      <SeparatedText testID="line-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <LineChart
        testID="line-usage"
        class="h-44"
        labels={HOUR_LABELS}
        series={[{ key: 'today', label: 'Today', values: CHATS }]}
        area
        current={6}
        accessibilityLabel="Chats today"
        describe={(i) => `${HOUR_LABELS[i]} ${CHATS[i]}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}
```

### Two lines compared

Against the previous period: the line to read in the brand color, the reference one with tone="neutral"; with more than one line the legend shows above. Give null for slots not reached yet: the line stops there instead of dropping to 0. A gap in the middle breaks the line, with a small dot at each end.

```tsx
import { LineChart } from 'nacre-ui'
import { View } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]

const LAST_WEEK = [6, 8, 13, 19, 21, 20, 24, 22, 17, 12, 9, 6, 4]

export function LineChartCompare() {
  const today = 'Today'
  const lastWeek = 'Same day last week'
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
        accessibilityLabel="Chats compared"
        describe={(i) => `${HOUR_LABELS[i]} ${today} ${CHATS[i]}，${lastWeek} ${LAST_WEEK[i]}`}
      />
    </View>
  )
}
```

### Sparkline

Next to a number to show its trend: no axes, scaled to the data, a dot on the latest value. Use tone="warning" when a drop needs attention and neutral when it is only context. Screen readers read only accessibilityLabel, so put the number and the trend in it. New data redraws it without a morph.

```tsx
import { Sparkline, TEXT_SIZE } from 'nacre-ui'
import { Text, View } from 'nsh'

export function SparklineUsage() {
  const rows = [
    { key: 'chats', label: 'Chats', value: '128', values: [12, 15, 14, 18, 22, 21, 26], tone: undefined },
    { key: 'wait', label: 'Avg wait', value: '42s', values: [30, 32, 35, 33, 38, 41, 42], tone: 'warning' as const },
    { key: 'csat', label: 'Satisfaction', value: '96%', values: [94, 95, 95, 96, 95, 96, 96], tone: 'neutral' as const },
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

### Donut chart

Shares across a few categories (chats by channel). Put the total in the middle and a ChartLegend beside it, one row per category with dot, name, share, and count; the segment to emphasize in the brand color, the next one in brand-soft, the rest chart-2…5 or neutral. Past 5 segments it stops reading, so fold the small ones into “Other”. New data moves each segment, matched by key, from its old angle to the new one (300ms): a removed segment shrinks to 0 where it was, a reordered one shrinks at its old place while it grows at the new one, and the ring stays whole throughout.

```tsx
import { ChartLegend, DonutChart, TEXT_SIZE } from 'nacre-ui'
import { Text, View } from 'nsh'

export function DonutUsage() {
  const channels = [
    { key: 'app', label: 'App', value: 62, tone: 'brand' as const },
    { key: 'web', label: 'Web', value: 23, tone: 'brand-soft' as const },
    { key: 'wa', label: 'WhatsApp', value: 15, tone: 'neutral' as const },
  ]
  const total = channels.reduce((a, c) => a + c.value, 0)
  return (
    <View class="flex-row items-center gap-8">
      <DonutChart testID="donut-usage" segments={channels} accessibilityLabel="By channel">
        <Text class="text-metric font-semibold text-foreground tabular-nums">{total}</Text>
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>chats</Text>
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

### Progress ring

One ratio (resolution rate, progress to a goal). A new value moves from where it was over 300ms; small rings carry no text, large ones the percentage in the middle.

```tsx
import { Button, ProgressRing, TEXT_SIZE } from 'nacre-ui'
import { Text, View, signal } from 'nsh'

export function ProgressRingUsage() {
  const value = signal(0.82)
  return (
    <View class="flex-row items-center gap-6">
      <ProgressRing testID="ring-usage" value={value()} size={64} thickness={6} accessibilityLabel={`$Resolved ${Math.round(value() * 100)}%`}>
        <Text class={`${TEXT_SIZE.small} font-semibold text-foreground tabular-nums`}>{Math.round(value() * 100)}%</Text>
      </ProgressRing>
      <ProgressRing value={0.45} tone="warning" accessibilityLabel={`$Goal 45%`} />
      <Button testID="ring-shuffle" size="xs" onPress={() => value.set(Math.round(Math.random() * 100) / 100)}>
        New value
      </Button>
    </View>
  )
}
```

### Bar list

After Panelo dashboard-pages-16’s Delivery. Each row has a name, a bar on a track, its value at the bar’s end and a trailing column. The value always sits outside the bar in the foreground color: text inside the bar cannot keep its contrast on every skin’s brand color, so the track leaves room on the right and the value fits even at 100%. tone: brand for the one to emphasize, neutral for the rest, warning / destructive for the bad ones.

```tsx
import { BarList } from 'nacre-ui'
import type { BarListItem } from 'nacre-ui'
import { View } from 'nsh'

const LEVELS = (): BarListItem[] => [
  { key: '5', label: 'Very satisfied', ratio: 0.615, value: '61.5%', trailing: '8', tone: 'brand', testID: 'bar-5' },
  { key: '4', label: 'Satisfied', ratio: 0.308, value: '30.8%', trailing: '4', testID: 'bar-4' },
  { key: '3', label: 'Neutral', ratio: 0, value: '0%', trailing: '0', testID: 'bar-3' },
  { key: '2', label: 'Dissatisfied', ratio: 0.077, value: '7.7%', trailing: '1', tone: 'warning', testID: 'bar-2' },
  { key: '1', label: 'Very dissatisfied', ratio: 0, value: '0%', trailing: '0', tone: 'destructive', testID: 'bar-1' },
]

export function BarListUsage() {
  return (
    <View class="w-100 max-w-full">
      <BarList testID="bar-usage" items={LEVELS()} />
    </View>
  )
}
```

## Accessibility

- Read-only: a ColumnChart is one screen-reader element reading “name: first column; second…” (each told by describe); each BarList row is one element (“Satisfied 30.8% 4”). Neither takes keyboard focus.
- Pointing dims the other columns or rows to about 40%, fading over 150ms; the readout line keeps its height, so changing text does not jump.
- Bars change length with a native transform over 300ms (soft settle); with reduced motion they jump into place.
- LineChart and DonutChart are likewise one screen-reader element each (describe tells each slot or segment); Sparkline and ProgressRing read only accessibilityLabel, so put the value in it.
- Lines and rings draw in and morph through a native animated value the Canvas reads, so JS does not redraw each frame; with reduced motion they appear complete.
- When new data has a different number of slots, line and column charts point at the one now under the pointer; a bar list with no row left under the pointer clears pointing and the readout returns to its default.
- The line chart’s cursor and dots glide to the next slot while the pointer moves inside the chart (a spring without overshoot) and land directly when it enters; when the data changes the dots stay on the line.

## Do / Don’t

**Do**

- Put a fixed-height readout above the chart naming the column worth reading
- Use current for the one column to emphasize (this hour, today)
- Compute and format ratios and values in the caller

**Don’t**

- Overlay a second-axis line on a column chart (readers keep matching two axes; put the number in the readout instead)
- Paint every category in the brand color (it is for the one to emphasize)
- Use brand-soft for a line that must be read on its own: a thin line has only about 1.5:1 against a light card. Give the second line chart-2…5 and keep brand-soft for thick shapes such as bars and rings
- Build tracks or bars out of Views yourself

## API

### ColumnChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` * | `readonly ColumnDatum[]` | — |  |
| `max` | `number` | — | 满格的值；默认取数据里的最大值 |
| `describe` * | `(datum: ColumnDatum) => string` | — | 读屏里每一格的说法（「14:00，27 个会话」）；整张图读成「名称：第一格；第二格…」 |
| `accessibilityLabel` * | `string` | — |  |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的格变了（移出图为 null）：调用方据此换图上方的读数行，读数行要占固定高度，换字时不跳 |
| `emphasis` | `'elapsed' \| 'current' \| 'all'` | `'elapsed'` | 柱子的颜色，整张图只用主题色的深浅：elapsed（默认）到当前格为止是实色、当前格之后（还没到的）淡一档，没有当前格时全部实色 （Panelo dashboard-pages-16 Sprint hours：已发生的实、未到的淡）；current 只有当前格实色、其余淡；all 全部实色 |
| `class` | `string` | `'flex-1'` | 布局类（高度、flex），默认撑满父容器 |
| `testID` | `string` | — |  |

\* required

### BarList

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly BarListItem[]` | — |  |
| `labelWidth` | `number` | — | 名称列的宽（pt），默认 96；名称放不下截断，悬停看全名 |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的行变了（移出为 null） |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* required

### LineChart

| Prop | Type | Default | Description |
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

\* required

### Sparkline

| Prop | Type | Default | Description |
|---|---|---|---|
| `values` * | `readonly (number \| null)[]` | — | 按时间排的一列值；null 是没有数据，线在这里断开 |
| `tone` | `ChartTone` | — | 默认品牌色；跌了要提醒时给 warning / destructive，只是陪衬时给 neutral |
| `area` | `boolean` | — | 线下的淡底，默认有 |
| `min` | `number` | — | 纵向范围，默认按数据的最小、最大值撑满（迷你线看走势，不从 0 起） |
| `max` | `number` | — |  |
| `accessibilityLabel` * | `string` | — | 读屏名：说走势本身（「近 7 天会话量，从 12 升到 30」），图没有别的读屏内容 |
| `class` | `string` | — | 尺寸类，默认宽 80、高 32，随密度调整高度 |
| `testID` | `string` | — |  |

\* required

### DonutChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `segments` * | `readonly DonutSegment[]` | — | 按显示顺序（从 12 点钟方向顺时针）排的各段；值为 0 的段不画 |
| `size` | `number` | `120` | 直径，标准密度为 120，随密度变化。传入数值可固定直径。 |
| `thickness` | `number` | `12` | 环的粗细，标准密度为 12，随密度变化。传入数值可固定线宽。 |
| `children` | `JSX.Element` | — | 圆心里的内容（总数、占比），调用方排版 |
| `describe` | `(segment: DonutSegment) => string` | — | 读屏里每一段的说法，默认「名称 值」；整张图读成「名称：第一段；第二段…」 |
| `accessibilityLabel` * | `string` | — |  |
| `testID` | `string` | — |  |

\* required

### ChartLegend

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly ChartLegendItem[]` | — |  |
| `testID` | `string` | — |  |

\* required

### ProgressRing

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `number` | — | 0 到 1；超出的截掉 |
| `tone` | `ChartTone` | — | 默认品牌色；没达标给 warning |
| `size` | `number` | `40` | 直径，标准密度为 40，随密度变化。传入数值可固定直径。 |
| `thickness` | `number` | `4` | 环的粗细，标准密度为 4，随密度变化。传入数值可固定线宽。 |
| `children` | `JSX.Element` | — | 圆心里的内容（百分比），调用方排版；小环一般不放 |
| `accessibilityLabel` * | `string` | — | 读屏名，连数值一起说（「解决率 82%」） |
| `testID` | `string` | — |  |

\* required

## Related

- StatCard (stat-card)
- Progress (progress)
