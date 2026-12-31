# LineChart

> Show how an amount moves over time, or compare it with the previous period. area fills softly under the line; give null for times not reached yet and the line stops there.

Status: experimental, Components: LineChart

## Import

```tsx
import { LineChart } from 'nacre-ui'
```

## Line / area chart

For a continuous trend (each hour of a day, each day of a month). The y axis starts at 0 and the grid has only three hairlines; current marks the current slot, and later slots take null so the line stops there. On desktop put a fixed-height readout above the plot. onActiveChange tells you which slot is pointed at. On first show the line draws from left to right (600ms); after that new data morphs it from its current shape (300ms), even when the number of slots changes.

```tsx
import { LineChart, TEXT_SIZE, TOUCH, SeparatedText } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]
/** 13:00 那一格没采到：线在两边停住 */

const until = (values: readonly number[], now: number) => values.map((v, i) => (i > now ? null : v))

const notYet = () => 'no data yet'

export function LineChartUsage() {
  const active = signal<number | null>(null)
  const now = 6
  const today = until(CHATS, now)
  const unit = () => ' chats'
  const read = (i: number) => [HOUR_LABELS[i], today[i] === null ? notYet() : `${today[i]}${unit()}`]
  const readout = () => {
    const i = active()
    return i === null ? [`Today ${today.reduce<number>((a, b) => a + (b ?? 0), 0)}${unit()}`] : read(i)
  }
  return (
    <View class="w-110 max-w-full gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
      <SeparatedText testID="line-readout" class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <LineChart
        testID="line-usage"
        class="h-44"
        labels={HOUR_LABELS}
        series={[{ key: 'today', label: 'Today', values: today }]}
        area
        current={now}
        accessibilityLabel="Chats today"
        describe={(i) => read(i).join(' ')}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}
```

## Examples

### Two lines compared

Against the previous period: the line to read in the brand color, the reference one with tone="neutral"; with more than one line the legend shows above. A missing slot in the middle breaks the line, with a small dot at each end, instead of dropping to 0. The readout and describe come from the same data that is drawn: a slot without a number says so.

```tsx
import { LineChart, TEXT_SIZE, TOUCH, SeparatedText, joinText } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]
/** 13:00 那一格没采到：线在两边停住 */

const LAST_WEEK = [6, 8, 13, 19, 21, null, 24, 22, 17, 12, 9, 6, 4]

const until = (values: readonly number[], now: number) => values.map((v, i) => (i > now ? null : v))

const notYet = () => 'no data yet'

export function LineChartCompare() {
  const active = signal<number | null>(null)
  const now = 8
  const today = { label: 'Today', values: until(CHATS, now) }
  const lastWeek = { label: 'Same day last week', values: LAST_WEEK }
  const say = (line: { label: string; values: readonly (number | null)[] }, i: number) =>
    `${line.label} ${line.values[i] ?? (i > now ? notYet() : 'no data')}`
  // 读数行和读屏说同一份数据，和画出来的一致
  const read = (i: number) => [say(today, i), say(lastWeek, i)]
  return (
    <View class="w-110 max-w-full gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
      <SeparatedText testID="line-compare-readout" class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[HOUR_LABELS[active() ?? now], ...read(active() ?? now)]} />
      <LineChart
        testID="line-compare"
        class="h-48"
        labels={HOUR_LABELS}
        series={[
          { key: 'today', label: today.label, values: today.values },
          { key: 'last', label: lastWeek.label, values: lastWeek.values, tone: 'neutral' },
        ]}
        accessibilityLabel="Chats compared"
        describe={(i) => `${HOUR_LABELS[i]} ${joinText(read(i))}`}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}
```

## Accessibility

- The chart is one read-only screen-reader element reading “name: first slot; second…” (each told by describe), with no keyboard focus.
- It draws in and morphs through a native animated value the Canvas reads, so JS does not redraw each frame; with reduced motion it appears complete.
- When new data has a different number of slots, the chart points at the one now under the pointer.
- The line chart’s cursor and dots glide to the next slot while the pointer moves inside the chart (a spring without overshoot) and land directly when it enters; when the data changes the dots stay on the line.

## Do / Don’t

**Do**

- Keep a fixed-height readout above the chart on desktop and below it on touch screens
- One chart has one y axis, for a single metric or several in the same unit. Use a combo chart to compare two units slot by slot
- Compute and format ratios and values in the caller
- Take describe and the readout from the same data that is drawn, and say “no data yet” for an empty slot

**Don’t**

- Give soft to a shape with no number beside it, such as a line: one step lighter is under 2:1 on a light card. Give the second line series 2 to 5 and keep soft for bar lists, donuts and segment bars, whose names and values are written next to them

## API

### LineChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `labels` * | `readonly string[]` | — | Label of each x-axis position (“14:00”, “11-28”). The number of labels is the number of points. |
| `series` * | `readonly LineSeries[]` | — | The lines, drawn and listed in the legend in order. |
| `area` | `boolean` | — | Lays a faint fill of the same color under the line (area chart). With several lines, give it to only one. |
| `smooth` | `boolean` | — | Smooth curve (monotone interpolation, drawing no peak higher than the real one), true by default. For discrete readings pass false to draw straight segments. |
| `max` | `number` | — | Upper limit of the y axis. Defaults to the largest data value rounded up to 1 / 2 / 2.5 / 5 × 10ⁿ. |
| `current` | `number` | — | The current position (this hour, today): a dot is drawn on the line and its label is bold and always shown. |
| `formatValue` | `(value: number) => string` | — | How values are written on the y-axis ticks and for screen readers. Unchanged by default. |
| `yAxis` | `boolean` | — | Y-axis ticks on the left, shown by default. Pass false in a small card that only shows the trend. |
| `legend` | `boolean` | — | Legend (color dot plus name), shown by default when there is more than one line. |
| `describe` * | `(index: number) => string` | — | What the screen reader says for each x position. The whole chart is read as “Name: first position; second position…”. It draws on the same data as the chart, and says “no data” when empty. |
| `accessibilityLabel` * | `string` | — | Name of the chart, for screen readers only. |
| `onActiveChange` | `(index: number \| null) => void` | — | The pointed or selected slot changed. Clearing it reports null. Use a fixed-height readout. Without a callback, a touch selection shows describe in place of the x-axis labels. |
| `class` | `string` | — | Layout classes (height, flex). Defaults to flex-1. |
| `testID` | `string` | — | Test identifier for the root. The plot area is `${testID}-plot` and the x-axis label is `${testID}-label-0`. |

\* required

## Related

- Charts overview (charts)
- Sparkline (sparkline)
- ComboChart (combo-chart)
- ChartFrame (chart-frame)
