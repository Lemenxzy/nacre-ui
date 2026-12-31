# ProgressRing

> One ratio, such as a resolution rate or progress to a goal. Large rings carry the percentage in the middle, small ones sit beside text.

Status: experimental, Components: ProgressRing

## Import

```tsx
import { ProgressRing } from 'nacre-ui'
```

## Progress ring

One ratio (resolution rate, progress to a goal). A new value moves from where it was over 300ms. The ring writes no text of its own: a large one has the percentage in the middle and its name beside it, a small one has both beside it.

```tsx
import { Button, ProgressRing, TEXT_SIZE } from 'nacre-ui'
import { Text, View, signal } from 'nsh'

export function ProgressRingUsage() {
  const value = signal(0.82)
  const percent = () => `${Math.round(value() * 100)}%`
  const resolved = 'Resolved'
  const goal = 'Goal'
  return (
    <View class="flex-row flex-wrap items-center gap-x-8 gap-y-4">
      <View class="flex-row items-center gap-3">
        <ProgressRing testID="ring-usage" value={value()} size={64} thickness={6} accessibilityLabel={`${resolved} ${percent()}`}>
          <Text class={`${TEXT_SIZE.small} font-semibold text-foreground tabular-nums`}>{percent()}</Text>
        </ProgressRing>
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{resolved}</Text>
      </View>
      <View class="flex-row items-center gap-3">
        <ProgressRing value={0.45} tone="warning" accessibilityLabel={`${goal} 45%`} />
        <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums`}>{`${goal} 45%`}</Text>
      </View>
      <Button testID="ring-shuffle" size="xs" onPress={() => value.set(Math.round(Math.random() * 100) / 100)}>
        New value
      </Button>
    </View>
  )
}
```

## Examples

### Ring colors

brand by default; success when the target is met, warning when it is not, destructive when over the limit, neutral when it takes no part in the comparison.

```tsx
import { ProgressRing, TEXT_SIZE } from 'nacre-ui'
import { Text, View } from 'nsh'

export function ProgressRingTones() {
  const rings = [
    { tone: 'brand' as const, label: 'Resolved', value: 0.82 },
    { tone: 'success' as const, label: 'Answered on time', value: 0.96 },
    { tone: 'warning' as const, label: 'Goal', value: 0.45 },
    { tone: 'destructive' as const, label: 'Overdue', value: 0.12 },
    { tone: 'neutral' as const, label: 'On break', value: 0.3 },
  ]
  return (
    <View class="w-110 max-w-full flex-row flex-wrap gap-x-8 gap-y-4">
      <Each of={rings} key={(r) => r.tone}>
        {(ring) => {
          const text = () => `${ring().label} ${Math.round(ring().value * 100)}%`
          return (
            <View class="w-50 flex-row items-center gap-3">
              <ProgressRing testID={`ring-${ring().tone}`} value={ring().value} tone={ring().tone} accessibilityLabel={text()} />
              <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums`}>{text()}</Text>
            </View>
          )
        }}
      </Each>
    </View>
  )
}
```

## Accessibility

- It reads only accessibilityLabel, so put the value in it.
- It draws in and morphs through a native animated value the Canvas reads, so JS does not redraw each frame; with reduced motion it appears complete.

## Do / Don’t

**Do**

- Past 100%, write the real number in the middle; the ring stays full

**Don’t**

- Show shares across categories (use a donut)
- Show loading or time left (use Progress)

## API

### ProgressRing

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `number` | — | 0 to 1. Values beyond are clipped. |
| `tone` | `ChartTone` | `'brand'` | Semantic color: `warning` when the target is not met, `destructive` when exceeded. |
| `series` | `ChartSeries` | — | Which series color to use when several rings sit side by side, each for its own category. When given, tone is ignored. |
| `size` | `number` | `40` | Diameter: 40 at standard density, changing with density. Pass a number to fix the diameter. |
| `thickness` | `number` | `4` | Thickness of the ring: 4 at standard density, changing with density. Pass a number to fix the line width. |
| `children` | `JSX.Element` | — | Content in the center (percentage), laid out by the caller. Small rings usually have none, with the name and value written beside them. |
| `accessibilityLabel` * | `string` | — | Accessible name, including the value (“Resolution rate 82%”). |
| `class` | `string` | — | Layout classes for the root (margin, flex). Use size for dimensions. |
| `testID` | `string` | — | Test identifier for the root. |

\* required

## Related

- Charts overview (charts)
- DonutChart (donut-chart)
- Progress (progress)
- StatCard (stat-card)
