# Segmented

> Picks one of 2–5 mutually exclusive values, all visible at a glance; controlled value + onChange, the selection slides to the chosen segment (240ms ease-in-out).

Status: stable, Components: Segmented

## Import

```tsx
import { Segmented } from 'nacre-ui'
```

## Usage

```tsx
import { signal } from 'nsh'
import { Segmented } from 'nacre-ui'

export function SegmentedUsage() {
  const range = signal<'today' | 'week' | 'month'>('today')
  return (
    <Segmented
      accessibilityLabel="Time range"
      value={range()}
      onChange={(value) => range.set(value)}
      options={[
        { value: 'today', label: 'Today' },
        { value: 'week', label: 'This week' },
        { value: 'month', label: 'This month' },
      ]}
    />
  )
}
```

## Examples

### With counts

count follows the name in tabular digits; the screen reader name combines them (“Pending 3”).

```tsx
import { signal } from 'nsh'
import { Segmented } from 'nacre-ui'

const sessionTabs = () => [
  { value: 'current' as const, label: 'Current chats' },
  { value: 'pending' as const, label: 'Pending', count: '3' },
  { value: 'closed' as const, label: 'Closed' },
]

export function SegmentedCounts() {
  const tab = signal<'current' | 'pending' | 'closed'>('current')
  return <Segmented accessibilityLabel="Chats" value={tab()} onChange={(value) => tab.set(value)} options={sessionTabs()} />
}
```

### Sizes

xs 24 (in section title rows) / sm 28 (default) / md 32; there’s no lg. Controls in one row share one size.

Phone: On phones: xs 28 / sm 32 (default, the iOS segmented control) / md 40, with equal-width options when it fills the row; each option’s tap area is padded to 44.

```tsx
import { View, signal } from 'nsh'
import { Segmented } from 'nacre-ui'

const sessionTabs = () => [
  { value: 'current' as const, label: 'Current chats' },
  { value: 'pending' as const, label: 'Pending', count: '3' },
  { value: 'closed' as const, label: 'Closed' },
]

export function SegmentedSizes() {
  const tab = signal<'current' | 'pending' | 'closed'>('pending')
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md'] as const).map((size) => (
        <Segmented size={size} accessibilityLabel={`$Chats ${size}`} value={tab()} onChange={(value) => tab.set(value)} options={sessionTabs()} />
      ))}
    </View>
  )
}
```

### Fill

Use fill to align a list filter with the search field above it. Each segment takes its content width and an equal share of the remaining space. On desktop, sm segments reduce side padding before truncating labels. Omit counts in narrow columns.

```tsx
import { View, signal } from 'nsh'
import { Segmented } from 'nacre-ui'

export function SegmentedFill() {
  const filter = signal('all')
  return (
    <View class="w-57.5 max-w-full">
      <Segmented
        fill
        testID="seg-fill"
        accessibilityLabel="Filter chats"
        value={filter()}
        onChange={(v) => filter.set(v)}
        options={[
          { value: 'all', label: 'All' },
          { value: 'on', label: 'Active' },
          { value: 'todo', label: 'To-do' },
          { value: 'closed', label: 'Closed' },
        ]}
      />
    </View>
  )
}
```

### Disabled

The whole group can’t be pressed and drops to 40% opacity.

```tsx
import { Segmented } from 'nacre-ui'

export function SegmentedDisabled() {
  return (
    <Segmented
      disabled
      accessibilityLabel="Time range (no permission)"
      value="today"
      onChange={() => {}}
      options={[
        { value: 'today', label: 'Today' },
        { value: 'week', label: 'This week' },
      ]}
    />
  )
}
```

### Conversation volume

Filter by date range and channel to see total and peak volume. Point to a column to inspect that interval.

```tsx
import { Text, View, computed, signal } from 'nsh'
import { Card, ColumnChart, SectionHeader, Segmented, SelectMenu, SelectTrigger, TEXT_SIZE, SeparatedText, joinText } from 'nacre-ui'

const volume = {
  today: {
    labels: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
    chat: [7, 5, 2, 4, 17, 31, 12, 20, 42, 32, 23, 13],
    email: [3, 1, 1, 1, 5, 7, 8, 10, 6, 5, 4, 2],
  },
  week: {
    labels: ['22', '23', '24', '25', '26', '27', '28'],
    chat: [265, 192, 310, 246, 328, 153, 208], email: [42, 86, 68, 55, 91, 30, 53],
  },
  month: {
    labels: ['1–7', '8–14', '15–21', '22–28'],
    chat: [1284, 1830, 1406, 1702], email: [380, 215, 493, 425],
  },
}

const reportChannels = () => [
  { value: 'all', label: 'All channels' },
  { value: 'chat', label: 'Chat' },
  { value: 'email', label: 'Email' },
]

export function TrafficReport() {
  const range = signal<keyof typeof volume>('today')
  const compact = signal(false)
  const channel = signal('all')
  const active = signal<number | null>(null)
  const channels = reportChannels()
  const filter = 'Channel'
  const unit = () => range() === 'today' ? '' : ''
  const data = computed(() => {
    const series = volume[range()]
    return series.labels.map((label, i) => ({
      key: range() + label, label: label + unit(),
      value: (channel() === 'email' ? 0 : series.chat[i]) + (channel() === 'chat' ? 0 : series.email[i]),
    }))
  })
  const total = () => data().reduce((sum, point) => sum + point.value, 0)
  const peak = () => data().reduce((a, b) => a.value > b.value ? a : b)
  const point = () => data()[active() ?? -1] ?? peak()
  return (
    <Card variant="tile" class="w-96 max-w-full" onLayout={e => compact.set(e.bounds.size.width < 320)}>
      <SectionHeader title="Chats"
        action={<SelectMenu testID="report-channel" accessibilityLabel={filter}
          options={channels} value={channel()} onChange={channel.set} searchable={false}
          trigger={<SelectTrigger accessibilityLabel={filter}
            value={channels.find(o => o.value === channel())?.label} />} />} />
      <Segmented fill value={range()} onChange={value => { active.set(null); range.set(value) }}
        accessibilityLabel="Time range"
        options={[
          { value: 'today', label: compact() ? 'Day' : 'Today' },
          { value: 'week', label: compact() ? 'Week' : 'This week' },
          { value: 'month', label: compact() ? 'Month' : 'This month' },
        ]} />
      <View class="flex-row items-center justify-between">
        <Text class={`${TEXT_SIZE.heading} font-semibold text-foreground tabular-nums`}>{total()}</Text>
        <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[`${active() === null ? 'Peak ' : ''}${point().label}`, point().value]} />
      </View>
      <ColumnChart testID="report-chart" class="h-40" data={data()} onActiveChange={active.set}
        describe={d => joinText([d.label, d.value])}
        accessibilityLabel="Chat trend" />
    </Card>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | The group is one Tab stop: entering lands on the selected segment, pressing again leaves the group |
| ← → | Left and Right select adjacent segments, wrapping at the ends; in tabs mode Home and End go to the first and last. Horizontal tabs leave Up and Down to the page. |
| Space / Return | Select the focused segment |

## Accessibility

- By default it is a radio group (nsh/base RadioGroup), with the selected state read as checked; when it switches content panels (preview / code, page sections) pass tabs and it becomes a set of tabs (nsh/base Tabs), read as selected. accessibilityLabel says what the group picks (“Time range”).
- A lighter fill and a single contact shadow mark the selected segment. Keyboard focus adds a 1pt inset outline. Segment width and font weight stay fixed.

## Do / Don’t

**Do**

- A few options that should all be visible at a glance
- Add counts if needed (“Pending 3”)
- Keep option text short (2–4 characters)

**Don’t**

- Use more than 5 options (use a select)
- Use it as navigation
- Show selection with font weight

## API

### Segmented

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` * | `readonly SegmentedOption<T>[]` | — | Segments in display order, each with a value, label and optional count. |
| `value` * | `T` | — | Currently selected value. Update it from onChange. |
| `onChange` * | `(value: T) => void` | — | Called when another segment is selected. Each option uses the test identifier `${testID}-${value}`. |
| `size` | `'xs' \| 'sm' \| 'md'` | — | Desktop track heights are 24, 28 and 32 points for xs, sm and md. The default is sm. |
| `accessibilityLabel` | `string` | — | Spoken name for the whole group, such as Time range. |
| `testID` | `string` | — | Base test identifier for the group. |
| `disabled` | `boolean` | — | Disables the entire group. |
| `tabs` | `boolean` | — | Use tab semantics to switch content panels and radio-group semantics to select a value. Set when the component is created. |
| `fill` | `boolean` | — | Stretch across the container, as for the filter under a list column’s search field. Segments share the extra width, and in a tight column the side padding shrinks before labels truncate. |
| `focusRef` | `(focus: () => void) => void` | — | Provides a function that moves keyboard focus to the selected segment. |

\* required

## Related

- Select (select)
- Radio (radio)
