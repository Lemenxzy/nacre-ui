# Sparkline

> A small trend beside a number: no axes, a dot on the latest value. With labels, each point can be pointed at to read its time and value.

Status: experimental, Components: Sparkline

## Import

```tsx
import { Sparkline } from 'nacre-ui'
```

## Sparkline

Next to a number to show its trend: no axes, scaled to the data, a dot on the latest value. Use tone="warning" when it nears a limit, destructive once it is past it, and neutral when it is only context. Screen readers start with accessibilityLabel, so put the number and the trend in it. With labels it can be pointed at: the time and value float above the line without taking space; use readout="below" when the line sits at the top edge of a card. New data redraws it without a morph.

```tsx
import { Sparkline, TEXT_SIZE } from 'nacre-ui'
import { Text, View } from 'nsh'

export function SparklineUsage() {
  const days = Array.from({ length: 7 }, (_, i) => `12-${String(i + 10).padStart(2, '0')}`)
  const rows = [
    { key: 'chats', label: 'Chats', value: '26', values: [12, 15, 14, 18, 22, 21, 26], tone: undefined, unit: '' },
    { key: 'wait', label: 'Avg wait', value: '42s', values: [30, 32, 35, 33, 38, 41, 42], tone: 'warning' as const, unit: 's' },
    { key: 'lost', label: 'Abandoned', value: '12%', values: [4, 5, 5, 7, 8, 10, 12], tone: 'destructive' as const, unit: '%' },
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

## Examples

### Series colors

For several categories side by side use series (1 to 5), so each one matches the same category in a donut or line chart on the page. Lines, donut segments, bars, legends and read-only ratios all take series; it wins over tone. To match a custom dashboard color, pass color as in BarList. It overrides both series and tone.

```tsx
import { Sparkline, TEXT_SIZE } from 'nacre-ui'
import type { ChartSeries } from 'nacre-ui'
import { Text, View } from 'nsh'

const CHANNELS = (): { key: string; label: string; values: number[]; series: ChartSeries }[] => [
  { key: 'app', label: 'App', values: [30, 34, 33, 41, 46, 52, 58], series: 1 },
  { key: 'web', label: 'Web', values: [22, 21, 25, 24, 28, 26, 29], series: 2 },
  { key: 'wa', label: 'WhatsApp', values: [9, 12, 11, 15, 14, 18, 17], series: 3 },
  { key: 'mail', label: 'Email', values: [14, 12, 13, 10, 9, 9, 8], series: 4 },
  { key: 'phone', label: 'Phone', values: [6, 8, 5, 7, 9, 6, 7], series: 5 },
]

export function SparklineSeries() {
  return (
    <View class="w-90 max-w-full gap-3">
      <Each of={CHANNELS()} key={(c) => c.key}>
        {(channel) => {
          const latest = () => channel().values[channel().values.length - 1]
          return (
            <View class="flex-row items-center gap-4">
              <Text class={`flex-1 ${TEXT_SIZE.body} text-muted-foreground`}>{channel().label}</Text>
              <Sparkline testID={`spark-series-${channel().key}`} values={channel().values} series={channel().series} accessibilityLabel={`${channel().label} ${latest()}`} />
              <Text class={`w-12 text-right ${TEXT_SIZE.body} font-semibold text-foreground tabular-nums`}>{latest()}</Text>
            </View>
          )
        }}
      </Each>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| ← → | With labels: read the previous or next point |
| Home / End | Move to the first or last point |
| Esc | Stop pointing, while the line has the focus |

## Accessibility

- Without labels it reads only accessibilityLabel, so put the value in it; with labels it reads the time and value of each point, on touch too.

## Do / Don’t

**Do**

- Write the number beside it; the line only shows the trend
- Give the lines in one column the same size and number of points

**Don’t**

- Compare the size of two metrics with it: each line is scaled to its own data

## API

### Sparkline

| Prop | Type | Default | Description |
|---|---|---|---|
| `values` * | `readonly (number \| null)[]` | — | A series of values in time order. null means no data, and the line breaks there. |
| `tone` | `ChartTone` | `'brand'` | Semantic color: `warning` or `destructive` to flag a drop, `neutral` when it is only supporting. |
| `series` | `ChartSeries` | — | Which series color to use when several metrics sit side by side. When given, tone is ignored. |
| `color` | `string` | — | Custom color for the line and dots. Takes precedence over tone and series. |
| `area` | `boolean` | `true` | Faint fill under the line. |
| `min` | `number` | — | Lower limit of the vertical range. Defaults to the smallest data value (a sparkline shows the trend and does not start at 0). |
| `max` | `number` | — | Upper limit of the vertical range. Defaults to the largest data value. |
| `labels` | `readonly string[]` | — | A time for each point, such as “10:00”. Screen readers can read all times and values. On desktop, hover or use the arrow keys. On touch screens, tap or drag horizontally to read a point below the line. |
| `formatValue` | `(value: number) => string` | — | How a value is written in the readout, unit included. Defaults to the local number format. |
| `readout` | `'above' \| 'below'` | `'above'` | On desktop, choose which side of the line shows the floating readout. Use `below` near the top edge of a card. |
| `accessibilityLabel` * | `string` | — | Accessible name: describe the trend itself (“Conversations over the last 7 days, up from 12 to 30”). Without labels the chart has no other screen reader content. |
| `class` | `string` | — | Size classes. The default width is 80 and the height is 32, adjusted for density. With labels on touch screens the height is at least 44. |
| `testID` | `string` | — | Test identifier for the root. |

\* required

## Related

- Charts overview (charts)
- LineChart (line-chart)
- StatCard (stat-card)
