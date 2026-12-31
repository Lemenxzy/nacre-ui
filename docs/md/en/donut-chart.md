# DonutChart

> Shares across a few categories, with the total in the middle. Put a ChartLegend beside it, or write names and shares outside the ring with labels; it can be pointed at, pressed, and linked with a list.

Status: experimental, Components: DonutChart, ChartLegend

## Import

```tsx
import { DonutChart, ChartLegend } from 'nacre-ui'
```

## Donut chart

Shares across a few categories (chats by channel). Put the total in the middle and a ChartLegend beside it, one row per category with dot, name, share, and count; tone="brand" for the segment to emphasize, add soft for the next one in the same direction, and series or neutral for the rest; when no segment has a color they take the default series colors in order. Give the ring and the legend the same active: point at either side and that category lights up on both, the rest fade, and the middle switches to it. With many segments, or when each must be read, use labels as below. New data moves each segment, matched by key, from its old angle to the new one (300ms): a removed segment shrinks to 0 where it was, a reordered one shrinks at its old place while it grows at the new one, and the ring stays whole throughout.

```tsx
import { ChartLegend, DonutChart, TEXT_SIZE } from 'nacre-ui'
import type { DonutSegment } from 'nacre-ui'
import { Text, View, signal } from 'nsh'

export function DonutUsage() {
  const active = signal<string | null>(null)
  const channels: DonutSegment[] = [
    { key: 'app', label: 'App', value: 62, tone: 'brand' },
    { key: 'web', label: 'Web', value: 23, tone: 'brand', soft: true },
    { key: 'wa', label: 'WhatsApp', value: 15, tone: 'neutral' },
  ]
  const total = channels.reduce((a, c) => a + c.value, 0)
  // 不指着时圆心是总数，指着一段时换成那一段
  const shown = () => channels.find((c) => c.key === active()) ?? { value: total, label: 'chats' }
  return (
    <View class="flex-row flex-wrap items-center justify-center gap-x-8 gap-y-4">
      <DonutChart testID="donut-usage" segments={channels} accessibilityLabel="By channel" active={active()} onActiveChange={(key) => active.set(key)}>
        {/* 大数字的行高收到贴近字高，两行字才在圆心正中 */}
        <Text testID="donut-value" class="text-metric leading-6 font-semibold text-foreground tabular-nums">{shown().value}</Text>
        <Text testID="donut-label" class={`${TEXT_SIZE.caption} text-muted-foreground`}>{shown().label}</Text>
      </DonutChart>
      <View class="w-56">
        <ChartLegend
          testID="donut-legend"
          active={active()}
          onActiveChange={(key) => active.set(key)}
          items={channels.map((c) => ({ key: c.key, label: c.label, tone: c.tone, soft: c.soft, value: `${Math.round((c.value / total) * 100)}%`, trailing: String(c.value), testID: `donut-legend-${c.key}` }))}
        />
      </View>
    </View>
  )
}
```

## Examples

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

## Keyboard

| Key | Action |
|---|---|
| Tab | The ring is one stop, and a legend or list with onOpen is one more: it lands on the lit row, or on the row you left |
| ← → ↑ ↓ | When it can be pointed at: move to the previous or next segment; in a legend or list, Up and Down move between rows |
| Home / End | Move to the first or last segment, or to the first or last row |
| Return | With onOpen on the ring or the legend: open the selected segment or row |
| Esc | Stop pointing, while the chart has the focus; in a dialog, drawer or popover the chart uses Esc at most once, and the next press closes that layer. When the lit item is pinned (active without onActiveChange), the chart does not use Esc at all. A layer open above the chart closes first |

## Accessibility

- The ring is one screen-reader element (describe tells each segment); when it can be pointed at it takes focus and reads the selected segment’s value, share and position.
- Pointing dims the other segments to 40%, fading over 150ms; names and values stay as they are. The center keeps its height, so changing text does not jump.
- It draws in and morphs through a native animated value the Canvas reads, so JS does not redraw each frame; with reduced motion it appears complete.

## Do / Don’t

**Do**

- Keep one color per category across charts: pass color when the author chose one and leave it out otherwise; the chart then picks colors that avoid the chosen ones; for categories you lay out yourself, use series
- When you control active on a donut or a legend, apply each onActiveChange right away, or at least before the next pointer move or key press. Later than that, an item can stay lit after the pointer leaves, until you point at another one and leave; or an item can stay unlit under the pointer, for example when you point at it again before the clear from leaving it was applied, until you leave and point again. When you select a key the chart did not report, the chart keeps it until people point, click or press a key. New data that puts another item under a still pointer does not count; moving into another item does. If you turned a key down and then select it yourself while the pointer or the focus is still on the chart, leaving or losing focus clears it
- Legend rows can be tapped only when onOpen is set. There is no pointing on a phone, so with onActiveChange alone a tap does nothing: pass both
- To pin a segment after it is opened, keep active and drop onActiveChange: the lit one now counts as yours, the chart no longer clears it, and Esc goes straight to the layer the chart is in

**Don’t**

- Paint every category in the brand color (it is for the one to emphasize)
- Compare categories of similar size (a few points are hard to see on a ring; use a bar list)

## API

### DonutChart

| Prop | Type | Default | Description |
|---|---|---|---|
| `segments` * | `readonly DonutSegment[]` | — | Segments in display order (clockwise from 12 o’clock). Segments with value 0 are not drawn. |
| `size` | `number` | `120` | Diameter: 120 at standard density, changing with density. Pass a number to fix the diameter. |
| `thickness` | `number` | `12` | Thickness of the ring: 12 at standard density, changing with density. Pass a number to fix the line width. |
| `children` | `JSX.Element` | — | Content in the center (total, share), laid out by the caller. Can be left out when segments can be pointed at or labels is given: the total is shown, or the share of the pointed segment. |
| `describe` | `(segment: DonutSegment) => string` | — | What the screen reader says for each segment, “name value” by default. The whole chart is read as “Name: first segment; second segment…”. |
| `active` | `string \| null` | — | Key of the segment that is lit; null means none. Use the same value for a list beside it and pointing at either side lights up both. Without it the chart keeps track on its own. |
| `onActiveChange` | `(key: string \| null) => void` | — | The segment being pointed at changed, by pointer or arrow keys. After the pointer leaves, it returns to the segment chosen with the arrow keys, or null. It is also null on losing focus, on Esc, and when that segment is removed from the data. Only choices the chart reported are cleared; an active you changed from outside stays. With this, active or onOpen, segments can be pointed at: the pointed one lifts and the rest fade. |
| `onOpen` | `(key: string) => void` | — | Called when a segment is clicked, or when Return is pressed on the one chosen with the arrow keys. |
| `labels` | `'auto' \| 'list'` | — | Writes the name and share of every segment on the chart, which then fills its container (size no longer applies). `auto` puts them outside the ring with leader lines and leaves out shares under 4%; past 8 segments, or when they do not fit, it becomes a list beside the ring, or below it when narrow. `list` always uses the list. |
| `unit` | `string` | — | Unit, written in the center, in the list and for screen readers. |
| `formatValue` | `(value: number) => string` | — | How a value is written. When given, the unit is no longer added. |
| `accessibilityLabel` * | `string` | — | Name of the chart, for screen readers only. |
| `class` | `string` | — | Layout classes for the root (margin, flex). With labels the chart fills its container and defaults to flex-1; otherwise use size for dimensions. |
| `testID` | `string` | — | Test identifier for the root. |

\* required

### ChartLegend

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly ChartLegendItem[]` | — | The categories, one row each, in the same order as the segments on the chart. |
| `active` | `string \| null` | — | Key of the row that is lit; null means none. Use the same value as the chart and pointing at either side lights up both. |
| `onActiveChange` | `(key: string \| null) => void` | — | The row being pointed at or focused changed. Works like onActiveChange of DonutChart. |
| `onOpen` | `(key: string) => void` | — | Called when a row is clicked, or when Return is pressed on a focused row. With it, every row is a button. |
| `class` | `string` | — | Layout classes for the root (width, margin). Fills the parent by default. |
| `testID` | `string` | — | Test identifier for the root. |

\* required

## Related

- Charts overview (charts)
- BarList (bar-list)
- ProgressRing (progress-ring)
- ChartFrame (chart-frame)
