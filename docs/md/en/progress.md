# Progress

> Progress shows task completion. Use RatioBar for read-only shares such as remaining credit or the distribution of ratings.

Status: experimental, Components: Progress, RatioBar, SegmentBar

## Import

```tsx
import { Progress, RatioBar, SegmentBar } from 'nacre-ui'
```

## Usage

value / max give the progress (max is 100 by default), and accessibilityLabel says what is happening; it fills its parent’s width. Put the specifics (“Item 3 of 8”) in a line of text above it.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Progress, TEXT_SIZE } from 'nacre-ui'

export function ProgressUsage() {
  const done = signal(3)
  const total = 8
  return (
    <View class="w-70 max-w-full gap-2">
      <Text testID="progress-usage-text" class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>
        {'Checking item {n} of {total}'
          .replace('{n}', String(Math.min(done() + 1, total)))
          .replace('{total}', String(total))}
      </Text>
      <Progress testID="progress-usage" value={done()} max={total} accessibilityLabel="Environment self-check" />
      <View class="flex-row gap-2">
        <Button testID="progress-usage-next" size="xs" onPress={() => done.update((n) => Math.min(n + 1, total))}>
          Next item
        </Button>
        <Button size="xs" variant="ghost" onPress={() => done.set(0)}>
          Restart
        </Button>
      </View>
    </View>
  )
}
```

## Examples

### Read-only ratio

Like HTML meter (https://developer.mozilla.org/docs/Web/HTML/Element/meter), this shows a bounded quantity, not task completion. NSH exposes the name and percentage as static text; there are no adjustment keys. Callers choose thresholds, tones and visible labels: success means safe or in effect, warning and destructive mean close to the limit and over it. It writes no text of its own, so its name and value must sit beside it; pointing at it shows the name and the ratio to 0.1%.

```tsx
import { Text, View } from 'nsh'
import { RatioBar, TEXT_SIZE } from 'nacre-ui'

export function RatioReading() {
  const label = 'Remaining credit'
  const validity = 'Validity'
  return (
    <View class="w-50 gap-3">
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>{`${label} 25%`}</Text>
        <RatioBar testID="ratio-reading" accessibilityLabel={label} size="sm" tone="warning" ratio={0.25} />
      </View>
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>{`${validity} 80%`}</Text>
        <RatioBar testID="ratio-reading-success" accessibilityLabel={validity} size="sm" tone="success" ratio={0.8} />
      </View>
    </View>
  )
}
```

### SegmentBar

What a total is made of (the macOS storage bar, a budget bar): each segment is as wide as its share of the sum, with a 2pt gap between segments and a legend below (dot, name, text). Use RatioBar for a single ratio and Progress for a task. tone="brand" for the segment to emphasize, add soft for one that counts but ranks below it, and tone="neutral" for one that does not count. Pointing at a segment shows its name, value and share; with legend={false} write every segment out beside the bar.

```tsx
import { View } from 'nsh'
import { SegmentBar } from 'nacre-ui'

export function SegmentComposition() {
  return (
    <View class="w-72">
      <SegmentBar
        testID="segment-usage"
        accessibilityLabel="Time today"
        segments={[
          { testID: 'segment-online', label: 'Online', tone: 'brand', value: 290, text: '4h 50m' },
          { testID: 'segment-break', label: 'Break', tone: 'brand', soft: true, value: 22, text: '22m' },
          { testID: 'segment-away', label: 'Away', tone: 'neutral', value: 15, text: '15m' },
        ]}
      />
    </View>
  )
}
```

### SegmentBar: how much data

A segment of 0 is not drawn but stays in the legend; a total of 0 leaves the empty track. The legend wraps when there are many, and even the narrowest segment shows 2pt and can be pointed at for its number.

```tsx
import { Text, View } from 'nsh'
import { SegmentBar, TEXT_SIZE } from 'nacre-ui'

export function SegmentStates() {
  const topics = [
    'Deposits and withdrawals',
    'Account opening',
    'Trading',
    'Quotes',
    'Verification',
    'Promotions',
    'Other',
  ]
  const counts = [420, 260, 180, 90, 40, 12, 4]
  const groups = [
    { key: 'empty', title: 'Nothing yet', values: [0, 0, 0], size: 'md' as const },
    { key: 'one', title: 'Just one', values: [420], size: 'md' as const },
    { key: 'many', title: 'Seven segments', values: counts, size: 'md' as const },
    { key: 'small', title: 'Small', values: counts.slice(0, 3), size: 'sm' as const },
  ]
  return (
    <View class="w-72 max-w-full gap-6">
      <Each of={groups} key={(g) => g.key}>
        {(group) => (
          <View class="gap-2">
            <Text class={`${TEXT_SIZE.small} text-foreground`}>{group().title}</Text>
            <SegmentBar
              testID={`segment-${group().key}`}
              accessibilityLabel="By topic"
              size={group().size}
              segments={group().values.map((value, i) => ({ testID: `segment-${group().key}-${i}`, label: topics[i], value, text: String(value), ...(i < 5 ? { series: ([1, 2, 3, 4, 5] as const)[i] } : i === 5 ? { series: 1 as const, soft: true } : { tone: 'neutral' as const }) }))}
            />
          </View>
        )}
      </Each>
    </View>
  )
}
```

### Sizes

sm, 2pt (the default), goes under a line of text in dialogs and cards; md, 4pt, is for a standalone upload or export.

Phone: On phones sm is 4 pt (default) and md 6 pt, like the iOS progress view, with a darker track that stays visible outdoors.

```tsx
import { Text, View } from 'nsh'
import { Progress, TEXT_SIZE } from 'nacre-ui'

export function ProgressSizes() {
  const importing = 'Import'
  const uploading = 'Uploading attachment'
  return (
    <View class="w-70 max-w-full gap-4">
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>{`${importing} 40%`}</Text>
        <Progress value={40} accessibilityLabel={importing} />
      </View>
      <View class="gap-2">
        <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>{`${uploading} 72%`}</Text>
        <Progress testID="progress-md" size="md" value={72} accessibilityLabel={uploading} />
      </View>
    </View>
  )
}
```

### Indeterminate

indeterminate: when the total is unknown (waiting on the server, in a queue), the whole bar breathes slowly without showing a specific amount; it stays still with reduced motion. Don’t use it when the total is known.

```tsx
import { Text, View } from 'nsh'
import { Progress, TEXT_SIZE } from 'nacre-ui'

export function ProgressIndeterminate() {
  return (
    <View class="w-70 max-w-full gap-2">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Queued, waiting for the server…</Text>
      <Progress testID="progress-indeterminate" indeterminate value={0} accessibilityLabel="Exporting chat records" />
    </View>
  )
}
```

## Accessibility

- role="progressbar", reading accessibilityLabel and the percentage; when indeterminate it reads “busy” and no value.
- RatioBar and SegmentBar are read-only text: RatioBar reads its name and percentage, SegmentBar reads every segment in one go. Neither takes keyboard focus.
- Progress changes transition over 150ms; with reduced motion it jumps into place, and the indeterminate bar does not breathe.

## Do / Don’t

**Do**

- Tasks that take more than a few seconds and have countable steps (self-check, bulk export)
- Say which item it is on in text next to it
- Make accessibilityLabel say what is happening (“Environment self-check”), and write the visible line above the bar

**Don’t**

- Requests that finish in a second or two (use a button’s loading)
- First-load placeholders (use Skeleton)
- Use indeterminate when the total is known
- Hand-write an h-0.5 bg-secondary progress bar

## API

### Progress

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `number` | — | Amount completed, 0..max. Values beyond either end are treated as that end. |
| `max` | `number` | `100` | Total amount. |
| `accessibilityLabel` | `string` | — | What is being done (“Environment check”), for screen readers only, which also read the progress value. Put visible explanation above the progress bar. |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `indeterminate` | `boolean` | — | The total is unknown (waiting for the server, queued): the whole bar breathes slowly without showing progress. Static when reduced motion is on. |
| `size` | `ProgressSize` | `'sm'` | Track thickness: sm 2, under a line of text in a dialog or card; md 4, for a standalone upload or export. On phones both are 2. |
| `class` | `string` | — | Layout classes (width, outer margin). By default it fills the parent horizontally. |
| `testID` | `string` | — | Test identifier for the root. The fill is `${testID}-fill`. |

\* required

### RatioBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `ratio` * | `number` | — | Share of the part in the whole, 0–1. Values out of range are clipped to the track. |
| `tone` | `RatioTone` | `'neutral'` | Semantic color: `success` for safe or in effect, `warning` for near the limit, `destructive` for over the limit, `brand` for the one to emphasize. |
| `series` | `ChartSeries` | — | Which series color to use when several bars sit side by side, each for its own category. When given, tone is ignored. |
| `soft` | `boolean` | — | A shade fainter of the same color: for a neutral bar with no conclusion yet. It is below 3:1 against the track, so state it in writing beside it. |
| `accessibilityLabel` | `string` | — | Name of the ratio, for screen readers only. The value is provided to screen readers separately. |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `size` | `'sm' \| 'md'` | `'md'` | Thickness of the track: sm 6, md 8. |
| `class` | `string` | — | Layout classes for the root (width, margin). Fills the parent by default. |
| `testID` | `string` | — | Test identifier for the root. |

\* required

### SegmentBar

| Prop | Type | Default | Description |
|---|---|---|---|
| `segments` * | `SegmentBarItem[]` | — | Segments from left to right in order, each as wide as its value’s share of the sum. A segment with value 0 draws no bar but is still listed in the legend. |
| `accessibilityLabel` | `string` | — | Name of the whole bar, for screen readers only (“Today’s time breakdown”). |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `legend` | `boolean` | `true` | Legend under the bar: color dot, segment name, value. When false, the name and value of every segment must be written elsewhere nearby. |
| `size` | `'sm' \| 'md'` | `'md'` | Thickness of the bar: sm 6, md 8. |
| `class` | `string` | — | Layout classes for the root (width, margin). Fills the parent by default. |
| `testID` | `string` | — | Test identifier for the root. |

\* required

## Related

- Skeleton (skeleton)
- Button (button)
- Dialog (dialog)
