# ColumnChart

> Compare one amount by time or category, such as chats per hour or over the last 30 days. Each column has a faint track, the bar rises to its amount, and current marks the present one.

Status: experimental, Components: ColumnChart

## Import

```tsx
import { ColumnChart } from 'nacre-ui'
```

## Column chart

Set r-control-sm for the bar and track corners and control-gap-sm for the gap between columns. Each column has a faint track that stands for “full”, and the bar rises to its amount; columns up to the current one are solid brand and the ones after it (not reached yet) a lighter tint; the current column is in the brand color with a ring and a bold label. On desktop put a fixed-height readout above the plot. When nothing is pointed at it names the column worth reading (the busiest hour). onActiveChange tells you which column is pointed at so the readout can switch to it. New data moves the bars from where they were (a native transform, no layout).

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
      <View class="gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
        <SeparatedText testID="column-readout" class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
        <ColumnChart
          testID="column-usage"
          class="h-40"
          data={data()}
          accessibilityLabel="Chat trend"
          describe={(d) => `${d.label} ${d.value}${unit()}`}
          onActiveChange={(i) => active.set(i)}
        />
      </View>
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

### Solid and light

emphasis decides which bars are solid. elapsed (the default): solid up to current, one step lighter for the slots booked but not reached yet; current: only the current slot is solid. Light bars carry a thin outline in the same color, so even a short one shows how tall it is.

```tsx
import { ColumnChart, TEXT_SIZE, TOUCH, SeparatedText, joinText } from 'nacre-ui'
import type { ColumnDatum } from 'nacre-ui'
import { Text, View, signal } from 'nsh'

const hourly = (counts: readonly number[], now: number): ColumnDatum[] =>
  counts.map((value, i) => ({ key: String(9 + i), label: `${String(9 + i).padStart(2, '0')}:00`, value, current: i === now }))

const CALLS = [5, 9, 12, 8, 14, 11, 7, 10, 6, 4]

export function ColumnChartEmphasis() {
  const data = hourly(CALLS, 5)
  const unit = () => ' calls'
  const read = (i: number) => {
    const state = i > 5 ? 'Booked' : 'Done'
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
                accessibilityLabel="Follow-up calls today"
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

### Many columns, all emphasized

With more columns the gaps narrow and labels thin out to every 1, 2, 3, 4, 6, 8 or 12, with room kept at both ends; emphasis="all" puts every bar in the brand color (one series with no “current”).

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
  const unit = () => ' chats'
  const total = days.reduce((sum, d) => sum + d.value, 0)
  const readout = () => {
    const i = active()
    return i === null ? ['Last 30 days', `${total}${unit()}`] : [days[i].label, `${days[i].value}${unit()}`]
  }
  return (
    <View class="w-110 max-w-full gap-3" classList={{ 'flex-col-reverse': TOUCH }}>
      <SeparatedText testID="column-daily-readout" class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <ColumnChart
        testID="column-daily"
        class="h-32"
        data={days}
        emphasis="all"
        accessibilityLabel="Last 30 days"
        describe={(d) => `${d.label} ${d.value}${unit()}`}
        onActiveChange={(i) => active.set(i)}
      />
    </View>
  )
}
```

## Accessibility

- The chart is one read-only screen-reader element reading “name: first slot; second…” (each told by describe), with no keyboard focus.
- Pointing dims the other bars to 40%, fading over 150ms; labels stay as they are. The readout line keeps its height, so changing text does not jump.
- Bars change length with a native transform over 300ms (soft settle); with reduced motion they jump into place.
- When new data has a different number of slots, the chart points at the one now under the pointer.

## Do / Don’t

**Do**

- Keep a fixed-height readout above the chart on desktop and below it on touch screens
- Use current for the one column to emphasize (this hour, today)
- One chart has one y axis, for a single metric or several in the same unit. Use a combo chart to compare two units slot by slot
- Compute and format ratios and values in the caller
- Take describe and the readout from the same data that is drawn, and say “no data yet” for an empty slot

**Don’t**

- Build tracks or bars out of Views yourself

## API

### ColumnChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `data` * | `readonly ColumnDatum[]` | — | Data for each column, in time order from left to right. |
| `max` | `number` | — | Value of a full column. Defaults to the largest value in the data. |
| `describe` * | `(datum: ColumnDatum) => string` | — | What the screen reader says for each column (“14:00, 27 conversations”). The whole chart is read as “Name: first column; second column…”. |
| `accessibilityLabel` * | `string` | — | Name of the chart, for screen readers only. |
| `onActiveChange` | `(index: number \| null) => void` | — | The pointed or selected column changed. Clearing it reports null. Use a fixed-height readout. Without a callback, a touch selection shows describe in place of the x-axis labels. |
| `emphasis` | `'elapsed' \| 'current' \| 'all'` | `'elapsed'` | Color of the columns. The whole chart uses only shades of the accent color. elapsed (the default): solid up to the current column, and columns after it (not yet reached) are a shade fainter with a thin border of the same color; all solid when there is no current column. current: only the current column is solid and the rest are faint. all: all solid. |
| `class` | `string` | `'flex-1'` | Layout classes (height, flex). Fills the parent by default. |
| `testID` | `string` | — | Test identifier for the root. The first column is `${testID}-column-0` (its bar adds `-bar`), and the x-axis label is `${testID}-label-0`. |

\* required

## Related

- Charts overview (charts)
- LineChart (line-chart)
- ComboChart (combo-chart)
- ChartFrame (chart-frame)
