# BarList

> One bar per row, for a distribution or a ranking, with room for long names. Give it a target to draw one line through all the rows; rows that miss it turn to the alert color.

Status: experimental, Components: BarList

## Import

```tsx
import { BarList } from 'nacre-ui'
```

## Bar list

Each row has a name, a bar on a track, its value at the bar’s end and a trailing column. The value always sits outside the bar in the foreground color: text inside the bar cannot keep its contrast on every skin’s brand color, so the track leaves room on the right and the value fits even at 100%. tone: brand for the one to emphasize, add soft for the next one in the same direction, neutral for the rest, warning / destructive for the bad ones.

```tsx
import { BarList, SeparatedText, TEXT_SIZE } from 'nacre-ui'
import type { BarListItem } from 'nacre-ui'
import { View, signal } from 'nsh'

const LEVELS = (): BarListItem[] => [
  { key: '5', label: 'Very satisfied', ratio: 0.538, value: '53.8%', trailing: '14', tone: 'brand', testID: 'bar-5' },
  { key: '4', label: 'Satisfied', ratio: 0.269, value: '26.9%', trailing: '7', tone: 'brand', soft: true, testID: 'bar-4' },
  { key: '3', label: 'Neutral', ratio: 0.077, value: '7.7%', trailing: '2', testID: 'bar-3' },
  { key: '2', label: 'Dissatisfied', ratio: 0.077, value: '7.7%', trailing: '2', tone: 'warning', testID: 'bar-2' },
  { key: '1', label: 'Very dissatisfied', ratio: 0.038, value: '3.8%', trailing: '1', tone: 'destructive', testID: 'bar-1' },
]

export function BarListUsage() {
  const active = signal<number | null>(null)
  const unit = () => ' ratings'
  const readout = () => {
    const i = active()
    return i === null ? ['All', `26${unit()}`] : [LEVELS()[i].label, `${LEVELS()[i].trailing}${unit()}`]
  }
  return (
    <View class="w-100 max-w-full gap-3">
      <SeparatedText testID="bar-readout" class={`h-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={readout()} />
      <BarList testID="bar-usage" items={LEVELS()} onActiveChange={(i) => active.set(i)} />
    </View>
  )
}
```

## Examples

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

### Mark only the values that miss

On a dashboard with several charts, whole bars in the alert color draw too much attention. missed: 'value' turns only the value and its mark red and leaves the bars in their own color. Use legend={false} when the page already explains the target.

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
      <BarList testID="bar-target-value" legend={false} items={people.map((p) => ({ key: p.key, label: p.label, ratio: p.score / 100, value: `${p.score}%`, tone: 'neutral' }))} target={{ label: 'Target', ratio: 0.85, value: '85%', missed: 'value' }} />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | With onOpen: the whole list is one stop, and the next press leaves it; coming back lands on the row you left |
| ↑ ↓ | Move to the previous or next row, without wrapping |
| Home / End | Move to the first or last row |
| Return | With onOpen: open the selected row |
| Esc | Stop pointing, while the chart has the focus; in a dialog, drawer or popover the chart uses Esc at most once, and the next press closes that layer. When the lit item is pinned (active without onActiveChange), the chart does not use Esc at all. A layer open above the chart closes first |

## Accessibility

- Each row is one element (“Satisfied 30.8% 4”) and, with a target, says whether it meets it; rows take focus only with onOpen.
- Pointing dims the other bars to 40%, fading over 150ms; names and values stay as they are. The readout line keeps its height, so changing text does not jump.
- Bars change length with a native transform over 300ms (soft settle); with reduced motion they jump into place.
- With no row left under the pointer after a data change, pointing clears and the readout returns to its default.

## Do / Don’t

**Do**

- Compute and format ratios and values in the caller
- The target check ignores the rounding residue of computed numbers, so (1 - 95 / 100) * 100 exactly meets a target of 5. They are exact for amounts up to trillions with two decimals and for ratios to 0.01%; anything finer is not guaranteed. Change the unit for very small numbers: pass 1.9 nanoseconds as 1.9, not 0.0000000019

**Don’t**

- Paint every category in the brand color (it is for the one to emphasize)
- Build tracks or bars out of Views yourself

## API

### BarList

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly BarListItem[]` | — | The rows, from top to bottom. |
| `labelWidth` | `number` | `96` | Width of the name column (pt). Names that do not fit are truncated; hover to see the full name. |
| `onActiveChange` | `(index: number \| null) => void` | — | The pointed row changed (null on leaving): use it to change the text of a readout row above the chart. |
| `onOpen` | `(key: string) => void` | — | Called when a row is clicked, or when Return is pressed on a focused row. With it, every row is a button. |
| `target` | `BarTarget` | — | Target line: one dashed line through all the rows, with its tag at the top. Rows that miss it turn to the alert color and get a mark before the value (set `missed` to `value` to mark the value only). The default color becomes the brand color, values sit in their own right-aligned column, and when items change order whole rows slide to their new place. |
| `legend` | `boolean` | `true` | The legend above a chart with a target line. Turn it off when the page already explains it elsewhere. |
| `class` | `string` | — | Layout classes (width, margin). Fills the parent by default. |
| `testID` | `string` | — | Test identifier for the root. |

\* required

## Related

- Charts overview (charts)
- DonutChart (donut-chart)
- ComboChart (combo-chart)
- Progress (progress)
