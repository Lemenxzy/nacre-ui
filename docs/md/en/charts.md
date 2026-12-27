# Charts

> Charts for dashboards and reports. ColumnChart and LineChart show one amount over time; ComboChart is the report chart, with bars, lines, stacks, two axes, reference lines and value labels. BarList and DonutChart (with a ChartLegend) show shares across categories, Sparkline a trend beside a number, and ProgressRing one ratio. ChartFrame wraps any of them and keeps the same space while loading, empty, failed or not ready. Theme tokens control color, corners and spacing. Density adjusts default strokes and ring sizes. Explicit sizes take precedence. Reduced motion skips the drawing animation.

Status: experimental, Components: ColumnChart, LineChart, ComboChart, BarList, DonutChart, ChartLegend, Sparkline, ProgressRing, ChartFrame

## Import

```tsx
import { ColumnChart, LineChart, ComboChart, BarList, DonutChart, ChartLegend, Sparkline, ProgressRing, ChartFrame } from 'nacre-ui'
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
    return i === null ? [['Busiest', d.label].join(' '), `${d.value}${unit()}`] : [d.label, `${d.value}${unit()}`]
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
    return i === null ? [['Today', `${CHATS.reduce((a, b) => a + b, 0)}${unit()}`].join(' ')] : [HOUR_LABELS[i], `${CHATS[i]}${unit()}`]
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

### Bars and a line on two axes

Amounts as bars, a ratio as a line, compared slot by slot. Bars read on the left axis and the line on the right one; the legend names each unit and side. Point at a slot and the readout gives every series, the change from the compare period, and the distance to the target. Press a legend item to show or hide a series: the ticks fit what is left, and reference lines that belonged to it fade. New data morphs from the current shape.

```tsx
import { Button, ComboChart } from 'nacre-ui'
import { View, signal } from 'nsh'

const SLOTS = Array.from({ length: 12 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const slotRange = (i: number) => `${SLOTS[i]}–${String(9 + i).padStart(2, '0')}:00`

const ANSWERED = [32, 48, 66, 81, 74, 58, 63, 88, 96, 79, 54, 37]

const SCORE = [82, 88, 91, 86, 79, null, 84, 93, 95, 90, 87, 81]

const previous = (values: readonly (number | null)[]) => [null, ...values.slice(0, -1)]

const lastHour = () => 'the hour before'

const chatUnit = () => 'chats'

export function ComboDualUsage() {
  const turn = signal(0)
  const answered = () => ANSWERED.map((v, i) => Math.round(v * (1 + 0.35 * Math.sin(turn() * (i + 1)))))
  const score = () => SCORE.map((v, i) => (v === null ? null : Math.min(100, Math.round(v + 6 * Math.sin(turn() * (i + 2))))))
  return (
    <View class="w-140 max-w-full gap-3">
      <ComboChart
        testID="combo-dual"
        class="h-72"
        labels={SLOTS}
        slotLabel={slotRange}
        compareLabel={lastHour()}
        series={[
          { key: 'answered', label: 'Answered', mark: 'bar', values: answered(), compare: previous(answered()) },
          { key: 'score', label: 'Satisfaction', mark: 'line', axis: 'right', rise: 'good', values: score(), compare: previous(score()) },
        ]}
        left={{ unit: chatUnit() }}
        right={{ unit: '%', max: 100 }}
        references={[{ key: 'target', label: 'Target', value: 85, axis: 'right', goal: 'above' }]}
        accessibilityLabel="Answered chats and satisfaction by hour"
      />
      <View class="flex-row">
        <Button testID="combo-shuffle" size="xs" onPress={() => turn.set(turn() + 1)}>New data</Button>
      </View>
    </View>
  )
}
```

### Stacked bars

stacked piles up series that share a unit and can be added. The readout starts with the total, and reference lines are compared with the total. With negative values, positives pile up from 0 and negatives pile down from it; the total is the net amount, marked with a short line across the bar. By default only the highest, lowest and latest values are written; valueLabels="all" writes every one that fits, for exports and big screens.

```tsx
import { ComboChart } from 'nacre-ui'
import { View } from 'nsh'

const SLOTS = Array.from({ length: 12 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const slotRange = (i: number) => `${SLOTS[i]}–${String(9 + i).padStart(2, '0')}:00`

const ANSWERED = [32, 48, 66, 81, 74, 58, 63, 88, 96, 79, 54, 37]

const chatUnit = () => 'chats'

export function ComboStackedUsage() {
  const parts = [
    { key: 'web', label: 'Web', share: 0.5 },
    { key: 'phone', label: 'Phone', share: 0.3 },
    { key: 'mail', label: 'Email', share: 0.2 },
  ]
  return (
    <View class="w-140 max-w-full">
      <ComboChart
        testID="combo-stacked"
        class="h-72"
        stacked
        labels={SLOTS}
        slotLabel={slotRange}
        series={parts.map((p) => ({ key: p.key, label: p.label, mark: 'bar' as const, values: ANSWERED.map((v) => Math.round(v * p.share)) }))}
        left={{ unit: chatUnit() }}
        references={[{ key: 'floor', label: 'Minimum', value: 40, goal: 'above' }]}
        accessibilityLabel="Chats by channel"
      />
    </View>
  )
}
```

### Reference lines and targets

references draws a line at a value with a tag on the right, and keeps it in view even when all the data is below it. goal says whether data belongs above or below: bars that miss it turn to the alert color, line points get a red ring, and the legend explains both. zone tints the side that misses.

```tsx
import { ComboChart } from 'nacre-ui'
import { View } from 'nsh'

const SLOTS = Array.from({ length: 12 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const slotRange = (i: number) => `${SLOTS[i]}–${String(9 + i).padStart(2, '0')}:00`

const WAITS = [18, 24, 41, 66, 52, 29, 22, 35, 71, 48, 26, 19]

export function ComboReferenceUsage() {
  return (
    <View class="w-140 max-w-full">
      <ComboChart
        testID="combo-reference"
        class="h-64"
        labels={SLOTS}
        slotLabel={slotRange}
        series={[{ key: 'wait', label: 'First response', mark: 'line', rise: 'bad', values: WAITS }]}
        left={{ unit: 's' }}
        references={[
          { key: 'plan', label: 'Goal', value: 30, goal: 'below', tone: 'success' },
          { key: 'limit', label: 'Limit', value: 60, goal: 'below', tone: 'destructive', zone: true },
        ]}
        accessibilityLabel="First response time"
      />
    </View>
  )
}
```

### Sparkline

Next to a number to show its trend: no axes, scaled to the data, a dot on the latest value. Use tone="warning" when a drop needs attention and neutral when it is only context. With labels it can be pointed at: the time and value float above the line without taking space; use readout="below" when the line sits at the top edge of a card. New data redraws it without a morph.

Phone: There is no hover on touch, so labels only serve screen readers there: they read the time and value of every point at once, and “No data” for a missing one. Use a full chart when people must see each point.

```tsx
import { Sparkline, TEXT_SIZE } from 'nacre-ui'
import { Text, View } from 'nsh'

export function SparklineUsage() {
  const days = Array.from({ length: 7 }, (_, i) => `12-${String(i + 10).padStart(2, '0')}`)
  const rows = [
    { key: 'chats', label: 'Chats', value: '26', values: [12, 15, 14, 18, 22, 21, 26], tone: undefined, unit: '' },
    { key: 'wait', label: 'Avg wait', value: '42s', values: [30, 32, 35, 33, 38, 41, 42], tone: 'warning' as const, unit: 's' },
    { key: 'csat', label: 'Satisfaction', value: '96%', values: [94, 95, 95, 96, 95, 96, 96], tone: 'neutral' as const, unit: '%' },
  ]
  return (
    <View class="w-90 max-w-full gap-3">
      <Each of={rows} key={(r) => r.key}>
        {(row) => (
          <View class="flex-row items-center gap-4">
            <Text class={`flex-1 ${TEXT_SIZE.body} text-muted-foreground`}>{row().label}</Text>
            <Sparkline testID={`spark-${row().key}`} values={row().values} labels={days} formatValue={(v) => `${v}${row().unit}`} tone={row().tone} accessibilityLabel={`${row().label} ${row().value}`} />
            <Text class={`w-12 text-right ${TEXT_SIZE.body} font-semibold text-foreground tabular-nums`}>{row().value}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### Donut chart

Shares across a few categories (chats by channel). Put the total in the middle and a ChartLegend beside it, one row per category with dot, name, share, and count; the segment to emphasize in the brand color, the next one in brand-soft, the rest chart-2…5 or neutral; when several segments have no color they take the default series colors in order. With many segments, or when each must be read, use labels as below. New data moves each segment, matched by key, from its old angle to the new one (300ms): a removed segment shrinks to 0 where it was, a reordered one shrinks at its old place while it grows at the new one, and the ring stays whole throughout.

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

### A donut to point at and press

With labels the chart fills its container and writes each name and share outside the ring; shares under 4% are left out, and past 8 segments or in tight space it switches to a list, with no limit on segments. The segment you point at lifts, the rest fade and the center shows its share; onOpen opens it. To link it with a list beside it, give both the same active.

```tsx
import { DonutChart, TEXT_SIZE } from 'nacre-ui'
import { Text, View, signal } from 'nsh'

const chatUnit = () => 'chats'

export function DonutPickUsage() {
  const opened = signal<string | null>(null)
  const reasons = [
    { key: 'slow', label: 'Slow reply', value: 42 },
    { key: 'unsolved', label: 'Not solved', value: 31 },
    { key: 'tone', label: 'Attitude', value: 18 },
    { key: 'transfer', label: 'Transferred', value: 14 },
    { key: 'wrong', label: 'Wrong answer', value: 9 },
    { key: 'other', label: 'Other', value: 6 },
  ]
  return (
    <View class="w-120 max-w-full gap-2">
      <DonutChart testID="donut-pick" class="h-64" labels="auto" segments={reasons} unit={chatUnit()} onOpen={(key) => opened.set(key)} accessibilityLabel="Reasons for low ratings" />
      <Text class={`h-4 text-center ${TEXT_SIZE.small} text-muted-foreground`}>
        {opened() ? ['Opened', reasons.find((r) => r.key === opened())!.label].join(' ') : 'Press a segment to open it'}
      </Text>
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
      <ProgressRing testID="ring-usage" value={value()} size={64} thickness={6} accessibilityLabel={['Resolved', `${Math.round(value() * 100)}%`].join(' ')}>
        <Text class={`${TEXT_SIZE.small} font-semibold text-foreground tabular-nums`}>{Math.round(value() * 100)}%</Text>
      </ProgressRing>
      <ProgressRing value={0.45} tone="warning" accessibilityLabel="Goal 45%" />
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

### Bars with a target line

target draws one line through all the rows. Rows that miss it turn to the alert color and get ▼ (should be higher) or ▲ (should be lower) before the value, so color is not the only sign. When the order changes, whole rows slide to their new place. With onOpen each row can be pressed.

```tsx
import { BarList } from 'nacre-ui'
import { View } from 'nsh'

export function BarTargetUsage() {
  const teams = [
    { key: 'a', label: 'Team 1', score: 94 },
    { key: 'b', label: 'Team 2', score: 88 },
    { key: 'c', label: 'Team 3', score: 81 },
    { key: 'd', label: 'Team 4', score: 72 },
  ]
  return (
    <View class="w-110 max-w-full">
      <BarList testID="bar-target" items={teams.map((t) => ({ key: t.key, label: t.label, ratio: t.score / 100, value: `${t.score}%` }))} target={{ label: 'Target', ratio: 0.85, value: '85%' }} />
    </View>
  )
}
```

### Loading, empty, failed, not ready

ChartFrame wraps any chart; every state takes the same space, so the page does not jump. A failure can be retried; empty means there is no data, pending means it has not been produced yet, and description says when it will be. When a filter changes or data refreshes, stay on ready so the chart morphs from the old data to the new.

```tsx
import { ChartFrame, LineChart, Segmented } from 'nacre-ui'
import type { ChartState } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]

const previous = (values: readonly (number | null)[]) => [null, ...values.slice(0, -1)]

export function ChartFrameUsage() {
  const state = signal<ChartState>('loading')
  return (
    <View class="w-110 max-w-full gap-3">
      <Segmented<ChartState>
        testID="frame-state"
        value={state()}
        onChange={(value) => state.set(value)}
        options={[
          { value: 'loading', label: 'Loading' },
          { value: 'empty', label: 'No data' },
          { value: 'error', label: 'Error' },
          { value: 'pending', label: 'Not ready' },
          { value: 'ready', label: 'Chart' },
        ]}
      />
      <ChartFrame testID="frame-usage" class="h-44" state={state()} onRetry={() => state.set('ready')} description={state() === 'pending' ? 'The previous day is ready at 09:00' : undefined}>
        <LineChart labels={HOUR_LABELS} series={[{ key: 'today', label: 'Today', values: CHATS }]} area accessibilityLabel="Chats today" describe={(i) => `${HOUR_LABELS[i]} ${CHATS[i]}`} />
      </ChartFrame>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| ← → | ComboChart, and Sparkline with labels: read the slot before or after the one being read. When the ComboChart readout table stands in for the legend, this works on its rows too |
| ← → ↑ ↓ | A DonutChart that can be pointed at: move to the previous or next segment |
| Home / End | Move to the first or last slot (segment) |
| Return | DonutChart, BarList and ChartLegend with onOpen: open the selected segment or row |
| Space / Return | On a ComboChart legend item: show or hide that series; the last one stays on |
| Esc | Stop pointing, while the chart has the focus; in a dialog, drawer or popover the chart uses Esc at most once, and the next press closes that layer. When the lit item is pinned (active without onActiveChange), the chart does not use Esc at all. A layer open above the chart closes first |

## Accessibility

- ColumnChart and LineChart are read-only: one screen-reader element reading “name: first slot; second…” (each told by describe), with no keyboard focus. Each BarList row is one element (“Satisfied 30.8% 4”) and, with a target, says whether it meets it; rows take focus only with onOpen.
- ComboChart is one keyboard stop that reads every visible series slot by slot: value, unit, change from the compare period and distance to the target; a slot without data reads “No data”. Each legend item is a switch; when every series with data is off, the chart says “No data” and the legend stays, so it can be switched back.
- Pointing dims the other columns or rows to about 40%, fading over 150ms; the readout line keeps its height, so changing text does not jump.
- Bars change length with a native transform over 300ms (soft settle); with reduced motion they jump into place.
- A DonutChart is one screen-reader element (describe tells each segment); when it can be pointed at it takes focus and reads the selected segment’s value, share and position. ProgressRing, and Sparkline without labels, read only accessibilityLabel, so put the value in it; with labels a Sparkline reads the time and value of each point, on touch too.
- Lines and rings draw in and morph through a native animated value the Canvas reads, so JS does not redraw each frame; with reduced motion they appear complete.
- When new data has a different number of slots, line and column charts point at the one now under the pointer; a bar list with no row left under the pointer clears pointing and the readout returns to its default.
- The line chart’s cursor and dots glide to the next slot while the pointer moves inside the chart (a spring without overshoot) and land directly when it enters; when the data changes the dots stay on the line.

## Do / Don’t

**Do**

- Use one y axis for a single metric or several metrics in the same unit. Use two axes only when people need to compare two units item by item, the x axis has the same time slots or matching report rows, and the ticks, legend and readout are clear on both sides: an amount and a ratio, or an amount and a duration.
- In a bar and line chart, bars start at zero (negative values go down from it) and read on the left axis; the line reads on the right one. Label the metric, unit and range on both sides and align the grid. Bounded percentages such as satisfaction stay at 0–100%. When either side has negative values, both zeros stay on one line: a side capped at 0 to show losses only still gets room above zero if the other side has positive values. Use two charts when zero must sit at the very top. Show which axis a series belongs to with shape and words, and never compare values by height or crossings across axes. Pointer, keyboard and screen reader can all step through every visible series with its value, unit and available comparison. Missing values say “No data”, and the line breaks there.
- With more than two units, unclear ownership or too little space, split the chart or show it in sections. Old configurations keep all their original data and tell people that the presentation changed. Stack only series that share a unit and can be added.
- Put a fixed-height readout above a ColumnChart or LineChart naming the slot worth reading; ComboChart brings its own
- Use current for the one column to emphasize (this hour, today)
- Keep one color per category across charts: pass color when the author chose one and leave it out otherwise; the chart then picks colors that avoid the chosen ones
- Compute and format ratios and values for ColumnChart, LineChart and BarList in the caller
- ComboChart totals, comparisons and target checks, and the BarList target, ignore the rounding residue of computed numbers, so (1 - 95 / 100) * 100 exactly meets a target of 5. They are exact for amounts up to trillions with two decimals and for ratios to 0.01%; anything finer is not guaranteed. Change the unit for very small numbers: pass 1.9 nanoseconds as 1.9, not 0.0000000019
- When you control active on a donut or a legend, apply each onActiveChange right away, or at least before the next pointer move or key press. Later than that, an item can stay lit after the pointer leaves, until you point at another one and leave; or an item can stay unlit under the pointer, for example when you point at it again before the clear from leaving it was applied, until you leave and point again. When you select a key the chart did not report, the chart keeps it until people point, click or press a key. New data that puts another item under a still pointer does not count; moving into another item does. If you turned a key down and then select it yourself while the pointer or the focus is still on the chart, leaving or losing focus clears it
- Legend rows can be tapped only when onOpen is set. There is no pointing on a phone, so with onActiveChange alone a tap does nothing: pass both
- To pin a segment after it is opened, keep active and drop onActiveChange: the lit one now counts as yours, the chart no longer clears it, and Esc goes straight to the layer the chart is in

**Don’t**

- Use two axes when people only look at two trends and do not compare them slot by slot (make two charts)
- Stack series with different units or that cannot be added, such as satisfaction or average durations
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

### ComboChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `labels` * | `readonly string[]` | — | 横轴每一格的标签 |
| `series` * | `readonly ComboSeries[]` | — |  |
| `left` | `ComboAxis` | — |  |
| `right` | `ComboAxis` | — | 第二根纵轴：只在逐格对照两种单位时用，柱读左轴、折线读右轴 |
| `references` | `readonly ComboReference[]` | — |  |
| `stacked` | `boolean` | — | 柱堆成一摞：只用于同单位、可以相加的系列。正数从 0 往上叠，负数从 0 往下叠，合计是相抵后的数 |
| `valueLabels` | `'key' \| 'all' \| 'none'` | — | 图上常驻的数值：key 只标最高、最低和最新（柱只在有负数时标最低）；all 每个都标，挤不下的自动不写；none 不标。默认 key |
| `slotLabel` | `(index: number) => string` | — | 读数的标题，例如「12:00–13:00」；默认同横轴标签 |
| `compareLabel` | `string` | — | compare 是哪一期：「上周同期」 |
| `legend` | `boolean` | — | 图例，默认有多个系列、双轴或参考线时显示。点一下显示或隐藏一个系列，刻度按还在的重算 |
| `accessibilityLabel` * | `string` | — |  |
| `onActiveChange` | `(index: number \| null) => void` | — | 正在看的格变了。移出后回到方向键选的那一格，没有就是 null；失焦、没有数据时也是 null |
| `class` | `string` | — | 布局类（高度、flex），默认 flex-1。图例、图和窄图的读数都在这个高度里，建议不低于 220 |
| `testID` | `string` | — |  |

\* required

### BarList

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly BarListItem[]` | — |  |
| `labelWidth` | `number` | — | 名称列的宽（pt），默认 96；名称放不下截断，悬停看全名 |
| `onActiveChange` | `(index: number \| null) => void` | — | 指向的行变了（移出为 null） |
| `onOpen` | `(key: string) => void` | — | 点一行，或聚焦后按回车；给了它每行就是一个按钮 |
| `target` | `BarTarget` | — | 目标线：一条竖虚线贯穿全部行，牌子在上方。没达标的行条换警示色、数值前加记号，默认色是品牌色； 数值单独一列、右对齐，items 换了顺序时整行滑到新位置 |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* required

### DonutChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `segments` * | `readonly DonutSegment[]` | — | 按显示顺序（从 12 点钟方向顺时针）排的各段；值为 0 的段不画 |
| `size` | `number` | `120` | 直径，标准密度为 120，随密度变化。传入数值可固定直径。 |
| `thickness` | `number` | `12` | 环的粗细，标准密度为 12，随密度变化。传入数值可固定线宽。 |
| `children` | `JSX.Element` | — | 圆心里的内容（总数、占比），调用方排版。能指向或给了 labels 时可以不给，默认写合计，指着一段时换成它的占比 |
| `describe` | `(segment: DonutSegment) => string` | — | 读屏里每一段的说法，默认「名称 值」；整张图读成「名称：第一段；第二段…」 |
| `active` | `string \| null` | — | 亮着的那一段的 key，null 是没有。和旁边的清单用同一个值，指着哪边两边都亮。不给就由图自己记 |
| `onActiveChange` | `(key: string \| null) => void` | — | 指向的段变了（指针或方向键）。移出后回到方向键选的那一段，没有就是 null；失焦、按 Esc、或者这一段从数据里撤走时也是 null。只撤图自己选的：外面改选过的 active 不动；报过、外面还没照做的，撤的时候把外面亮着的那一项报回来，值和 active 一样也会报这一次，回调里有请求或埋点的先比一下。给了它、active 或 onOpen，各段就能指向：指着的抬起，其余变淡 |
| `onOpen` | `(key: string) => void` | — | 点一段，或用方向键选中后按回车 |
| `labels` | `'auto' \| 'list'` | — | 图上写出每一段的名称和占比，图占满容器（size 不再起作用）。auto 写在环外、用线连过去，小于 4% 的不写； 超过 8 段或放不下时改成旁边的清单，窄时清单在环下面。list 总用清单 |
| `unit` | `string` | — | 单位，写进圆心、清单和读屏：「个」 |
| `formatValue` | `(value: number) => string` | — | 数值怎么写；给了就不再自动加单位 |
| `class` | `string` | — | 布局类，只在给了 labels 时用，默认 flex-1 |
| `accessibilityLabel` * | `string` | — |  |
| `testID` | `string` | — |  |

\* required

### ChartLegend

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly ChartLegendItem[]` | — |  |
| `active` | `string \| null` | — | 亮着的那一行的 key，null 是没有。和图用同一个值，指着哪边两边都亮 |
| `onActiveChange` | `(key: string \| null) => void` | — | 指向、点或聚焦的行变了；手机上靠点，要同时给 onOpen 才点得了。移出后回到键盘停着的那一行，没有就是 null；失焦、或者这一行从数据里撤走时也是 null。只撤图例自己选的：外面改选过的 active 不动；报过、外面还没照做的，撤的时候把外面亮着的那一项报回来，值和 active 一样也会报这一次，回调里有请求或埋点的先比一下 |
| `onOpen` | `(key: string) => void` | — | 点一行，或聚焦后按回车 |
| `class` | `string` | — | 布局类。给了高度（h-60、flex-1）就能滚动：亮着的那一行会滚进来，行少时上下居中 |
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
| `labels` | `readonly string[]` | — | 每个点是什么时候（「10:00」），与 values 一一对应。给了读屏就能读到每一点的时间和数值； 桌面上还能指向、用方向键逐点读，读数浮在线的旁边，不占布局 |
| `formatValue` | `(value: number) => string` | — | 读数里的数值写法，带上单位；默认按本地数字格式 |
| `readout` | `'above' \| 'below'` | — | 读数浮在线的哪一边，默认上方；线贴着卡片上沿时（平面指标卡的右上角）用 below，不伸出卡片 |
| `accessibilityLabel` * | `string` | — | 读屏名：说走势本身（「近 7 天会话量，从 12 升到 30」）。没给 labels 时图没有别的读屏内容 |
| `class` | `string` | — | 尺寸类，默认宽 80、高 32，随密度调整高度 |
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

### ChartFrame

| Prop | Type | Default | Description |
|---|---|---|---|
| `state` * | `ChartState` | — | 只有 ready 才建里面的图。换筛选、刷新时已经有图，保持 ready，图会从旧数据变到新数据 |
| `onRetry` | `() => void` | — | 重试，error 时显示按钮；不给就没有按钮 |
| `retrying` | `boolean` | — | 重试正在进行 |
| `title` | `string` | — | 这个状态的标题，默认库内文案 |
| `description` | `string` | — | 标题下的一句说明，例如什么时候能看到；用于 empty、pending |
| `class` | `string` | `'flex-1'` | 高度要由外面给定（类或父容器），各个状态占同一块地方，切换时页面不跳；默认 flex-1 |
| `testID` | `string` | — |  |
| `children` * | `JSX.Element` | — |  |

\* required

## Related

- StatCard (stat-card)
- Progress (progress)
