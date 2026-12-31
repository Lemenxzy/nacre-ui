# ComboChart

> The chart for reports, with bars, lines, stacks, two axes, reference lines and value labels. Pointer, arrow keys and screen readers step through every series, and the legend shows or hides each one.

Status: experimental, Components: ComboChart

## Import

```tsx
import { ComboChart } from 'nacre-ui'
```

## Bars and a line on two axes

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

## Examples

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

### Resting on the current slot

current is the slot shown while nobody points at the chart, such as “now” or the slot a playback has reached: the tint rests there, its x label turns bold and only its values are written on the chart, leaving out any that do not fit. Pointing at another slot shows that one first, and the chart returns when the pointer leaves. readout="dock" keeps the readout under the chart; readout="none" leaves it out, so the page can write it elsewhere from onActiveChange. tickCount sets how many ticks the y axes write, fewer when the chart is too short for them, and tag on a reference sets the words on its tag.

```tsx
import { ComboChart } from 'nacre-ui'
import { View } from 'nsh'

const SLOTS = Array.from({ length: 12 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const slotRange = (i: number) => `${SLOTS[i]}–${String(9 + i).padStart(2, '0')}:00`

const ANSWERED = [32, 48, 66, 81, 74, 58, 63, 88, 96, 79, 54, 37]

const SCORE = [82, 88, 91, 86, 79, null, 84, 93, 95, 90, 87, 81]

const chatUnit = () => 'chats'

export function ComboCurrentUsage() {
  return (
    <View class="w-140 max-w-full">
      <ComboChart
        testID="combo-current"
        class="h-80"
        labels={SLOTS}
        slotLabel={slotRange}
        series={[
          { key: 'answered', label: 'Answered', mark: 'bar', values: ANSWERED },
          { key: 'score', label: 'Satisfaction', mark: 'line', axis: 'right', values: SCORE },
        ]}
        current={8}
        readout="dock"
        tickCount={5}
        left={{ unit: chatUnit(), max: 200 }}
        right={{ unit: '%', max: 100 }}
        references={[{ key: 'target', label: 'Target', value: 85, axis: 'right', goal: 'above', tag: 'Target 85%' }]}
        accessibilityLabel="Answered chats and satisfaction at 16:00"
      />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | The legend is one stop and the chart is another. A readout table that stands in for the legend is one stop too |
| ← → | On the chart: read the slot before or after the one being read; this also works on the rows of a readout table that stands in for the legend. On the legend: move to the item before or after |
| ↑ ↓ | On a legend item or a row of the readout table: move to the one before or after |
| Home / End | Move to the first or last slot on the chart, or to the first or last item on the legend |
| Space / Return | On a legend item: show or hide that series; the last one stays on |
| Esc | Stop pointing, while the chart has the focus; in a dialog, drawer or popover the chart uses Esc at most once, and the next press closes that layer. When the lit item is pinned (active without onActiveChange), the chart does not use Esc at all. A layer open above the chart closes first |

## Accessibility

- The chart is one keyboard stop that reads every visible series slot by slot: value, unit, change from the compare period and distance to the target; a slot without data reads “No data”. Each legend item is a switch; when every series with data is off, the chart says “No data” and the legend stays, so it can be switched back.
- Pointing tints the slot and puts dots on the lines; the readout keeps its height, so changing text does not jump.
- It draws in and morphs through a native animated value the Canvas reads, so JS does not redraw each frame; with reduced motion it appears complete.

## Do / Don’t

**Do**

- For short ticks such as “1k”, give the axis tick, which changes the ticks only; format changes the readout and the values on the chart as well
- Use one y axis for a single metric or several metrics in the same unit. Use two axes only when people need to compare two units item by item, the x axis has the same time slots or matching report rows, and the ticks, legend and readout are clear on both sides: an amount and a ratio, or an amount and a duration.
- In a bar and line chart, bars start at zero (negative values go down from it) and read on the left axis; the line reads on the right one. Label the metric, unit and range on both sides and align the grid. Bounded percentages such as satisfaction stay at 0–100%. When either side has negative values, both zeros stay on one line: a side capped at 0 to show losses only still gets room above zero if the other side has positive values. Use two charts when zero must sit at the very top. Show which axis a series belongs to with shape and words, and never compare values by height or crossings across axes. Pointer, keyboard and screen reader can all step through every visible series with its value, unit and available comparison. Missing values say “No data”, and the line breaks there.
- With more than two units, unclear ownership or too little space, split the chart or show it in sections. Old configurations keep all their original data and tell people that the presentation changed. Stack only series that share a unit and can be added.
- The chart brings its own readout, so do not add another above it
- Totals, comparisons and target checks ignore the rounding residue of computed numbers, so (1 - 95 / 100) * 100 exactly meets a target of 5. They are exact for amounts up to trillions with two decimals and for ratios to 0.01%; anything finer is not guaranteed. Change the unit for very small numbers: pass 1.9 nanoseconds as 1.9, not 0.0000000019

**Don’t**

- Use two axes when people only look at two trends and do not compare them slot by slot (make two charts)
- Stack series with different units or that cannot be added, such as satisfaction or average durations
- Give soft to a shape with no number beside it, such as a line: one step lighter is under 2:1 on a light card. Give the second line series 2 to 5 and keep soft for bar lists, donuts and segment bars, whose names and values are written next to them

## API

### ComboChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `labels` * | `readonly string[]` | — | Label of each slot on the x axis. |
| `series` * | `readonly ComboSeries[]` | — | The series. The legend, the readout and side-by-side bars follow this order. |
| `left` | `ComboAxis` | — | The y axis on the left, which all bars read on: unit, upper limit and number format. |
| `right` | `ComboAxis` | — | A second y axis. Use it only when two units are compared slot by slot: bars read on the left axis, lines on the right one. |
| `references` | `readonly ComboReference[]` | — | Reference lines, such as a target or a limit. Data that misses one is marked. |
| `stacked` | `boolean` | — | Stacks the bars. Only for series that share a unit and can be added. Positive values pile up from 0 and negative ones pile down from it; the total is the net amount. |
| `valueLabels` | `'key' \| 'all' \| 'none'` | `'key'` | Values written on the chart: `key` marks only the highest, lowest and latest (bars mark the lowest only when there are negative values), `all` marks every one that fits, `none` marks none. |
| `current` | `number` | — | The slot shown while nobody points at the chart (“now”, or the slot a playback has reached). The tint rests here and its x label turns bold. With `key`, only its values are written, leaving out any that do not fit, and a readout under the chart shows it too. Pointing at another slot shows that one first; it returns when the pointer leaves. An index out of range is ignored. |
| `readout` | `'auto' \| 'dock' \| 'none'` | `'auto'` | On touch screens the readout stays below the plot. On desktop, `auto` follows the pointer when space allows and `dock` stays below. Use `none` on either platform for a custom readout with onActiveChange. Screen readers always have access to the values. |
| `tickCount` | `number` | — | Number of ticks on the y axes, counting 0 (5 gives 0, 50, 100, 150 and 200); both axes get the same number. With negative values it is approximate, and a chart too short for them gets fewer. Without it, 3 to 6 are chosen by height. |
| `slotLabel` | `(index: number) => string` | — | Heading of the readout, such as “12:00–13:00”. Defaults to the x-axis label. |
| `compareLabel` | `string` | — | Which period compare refers to, such as “Same day last week”. |
| `legend` | `boolean` | — | Shows the legend. By default it appears with several series, two axes or reference lines. Press an item to show or hide its series; the ticks fit what is left. |
| `accessibilityLabel` * | `string` | — | Name of the chart, for screen readers only. |
| `onActiveChange` | `(index: number \| null) => void` | — | The slot being read changed. When the pointer leaves, this returns the keyboard selection or null. On touch screens tapping the same slot or outside clears the selection and reports null. |
| `class` | `string` | — | Layout classes (height, flex). Defaults to flex-1. The legend, the chart and the readout of a narrow chart all fit in this height; at least 220 is recommended. |
| `testID` | `string` | — | Test identifier for the root. |

\* required

## Related

- Charts overview (charts)
- ColumnChart (column-chart)
- LineChart (line-chart)
- BarList (bar-list)
- ChartFrame (chart-frame)
