# Segmented

> Picks one of 2–5 mutually exclusive values, all visible at a glance; controlled value + onChange, the selection slides to the chosen segment (240ms ease-in-out). When its width can’t hold every option, the whole control becomes a dropdown of the same size.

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
        <Segmented size={size} accessibilityLabel={`Chats ${size}`} value={tab()} onChange={(value) => tab.set(value)} options={sessionTabs()} />
      ))}
    </View>
  )
}
```

### Fill

Use fill to align a list filter with the search field above it. Each segment takes its content width and an equal share of the remaining space. On desktop, sm segments reduce side padding to 3 in narrow columns. With counts, add dropCounts so the counts go first there.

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

### Dropdown when it doesn’t fit

Option text is never truncated. When the available width can’t hold every option, the control becomes a dropdown of the same size with the counts inside the options, and returns when there’s room. If it rarely fits, use a select instead.

```tsx
import { View, signal } from 'nsh'
import { Segmented } from 'nacre-ui'

export function SegmentedCrowded() {
  const tab = signal<'current' | 'pending' | 'closed'>('pending')
  return (
    <View class="w-50 max-w-full">
      <Segmented
        fill
        testID="seg-crowded"
        accessibilityLabel="Messages"
        value={tab()}
        onChange={tab.set}
        options={[
          { value: 'current', label: 'Following up by me' },
          { value: 'pending', label: 'Waiting for assignment', count: '3' },
          { value: 'closed', label: 'Already closed' },
        ]}
      />
    </View>
  )
}
```

### Drop counts first

Set dropCounts: “Open 12” shows while it fits; when it doesn’t, all counts go first, and it becomes a dropdown only when the names don’t fit either. Counts come back when there is room, and screen readers always read them. The width doesn’t shrink when a count gets shorter, so nothing beside it moves. Put it in a row that can shrink, or use it with fill. Without fill it still holds its original width once the counts are gone, which leaves a gap on the right; when another control follows, use fill or push that control to the end of the row.

```tsx
import { View, signal } from 'nsh'
import { Segmented } from 'nacre-ui'

export function SegmentedDropCounts() {
  const status = signal('open')
  const options = [
    { value: 'open', label: 'Open', count: '12' },
    { value: 'waiting', label: 'Waiting', count: '5' },
    { value: 'closed', label: 'Closed', count: '128' },
  ]
  return (
    <View class="max-w-full gap-3">
      {['w-80', 'w-52'].map((width) => (
        <View class={`${width} max-w-full flex-row`}>
          <Segmented dropCounts testID={`seg-drop-${width}`} accessibilityLabel="Chat status" value={status()} onChange={(value) => status.set(value)} options={options} />
        </View>
      ))}
    </View>
  )
}
```

### With icons

icon sits before the name at 14. Give one to every segment or to none.

```tsx
import { signal } from 'nsh'
import { Segmented } from 'nacre-ui'

export function SegmentedIcons() {
  const channel = signal('chat')
  return (
    <Segmented
      accessibilityLabel="Channel"
      value={channel()}
      onChange={(value) => channel.set(value)}
      options={[
        { value: 'chat', icon: 'chat', label: 'Chat' },
        { value: 'email', icon: 'mail', label: 'Email' },
        { value: 'phone', icon: 'phone', label: 'Phone' },
      ]}
    />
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

### One segment disabled

When just one segment can’t be chosen, give it disabled and disabledReason. It drops to 40%, can’t be pressed, arrow keys skip it, hovering shows the reason and screen readers read it after the name. When the whole group is disabled, per-segment reasons are neither shown nor read, so write the reason beside it.

Phone: There is no hover on phones, so only screen readers get the reason. Write it below the segments if people need to see it.

```tsx
import { signal } from 'nsh'
import { Segmented } from 'nacre-ui'

export function SegmentedOptionDisabled() {
  const lang = signal('zh')
  return (
    <Segmented
      testID="seg-option-disabled"
      accessibilityLabel="Article language"
      value={lang()}
      onChange={(value) => lang.set(value)}
      options={[
        { value: 'zh', label: 'Chinese' },
        { value: 'en', label: 'English', disabled: true, disabledReason: 'This article has no English version' },
        { value: 'ja', label: 'Japanese' },
      ]}
    />
  )
}
```

### Mark segments with errors

In a form filled in per language or per level, set error on the segments that still need fixing: an error icon follows the name, stays when you switch away, and screen readers say “Has errors”. Drop it once the content is right.

```tsx
import { View, signal } from 'nsh'
import { Field, Segmented, TextField } from 'nacre-ui'

export function SegmentedErrors() {
  const lang = signal<'zh' | 'en'>('zh')
  const titles = { zh: signal('Documents for opening an account'), en: signal('') }
  const missing = (value: 'zh' | 'en') => titles[value]().trim() === ''
  return (
    <View class="w-72 max-w-full gap-3">
      <Segmented
        tabs
        testID="seg-errors"
        accessibilityLabel="Editing language"
        value={lang()}
        onChange={(value) => lang.set(value)}
        options={[
          { value: 'zh', label: 'Chinese', error: missing('zh') },
          { value: 'en', label: 'English', error: missing('en') },
        ]}
      />
      <Field label="Title" error={missing(lang()) ? 'Enter a title' : undefined}>
        <TextField testID="seg-errors-title" value={titles[lang()]()} invalid={missing(lang())} onChange={(value) => titles[lang()].set(value)} />
      </Field>
    </View>
  )
}
```

### Something happened in another segment

dot: something unseen arrived in that segment. A primary dot sits at its top right until the caller clears it, and screen readers hear “Has new items”. flash: something was just filed there. Raise the number and the segment glows with a light primary tint for 900ms. Neither changes the segment width.

```tsx
import { View, signal } from 'nsh'
import { Button, Segmented } from 'nacre-ui'

export function SegmentedSignals() {
  const tab = signal<'open' | 'waiting' | 'closed'>('waiting')
  const unseen = signal(false)
  const closed = signal(0)
  const pick = (value: 'open' | 'waiting' | 'closed') => {
    tab.set(value)
    if (value === 'open') unseen.set(false)
  }
  return (
    <View class="w-72 max-w-full gap-3">
      <Segmented
        fill
        testID="seg-signals"
        accessibilityLabel="Conversation filter"
        value={tab()}
        onChange={pick}
        options={[
          { value: 'open', label: 'Open', dot: unseen() },
          { value: 'waiting', label: 'To do' },
          { value: 'closed', label: 'Closed', flash: closed() },
        ]}
      />
      <View class="flex-row gap-2">
        <Button size="sm" variant="outline" testID="seg-signals-arrive" onPress={() => unseen.set(tab() !== 'open')}>New one</Button>
        <Button size="sm" variant="outline" testID="seg-signals-close" onPress={() => closed.update((n) => n + 1)}>Close one</Button>
      </View>
    </View>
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
      <View class="flex-row items-baseline justify-between">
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
- A lighter fill and a single contact shadow mark the selected segment. Keyboard focus adds a 1.5pt inset outline. Segment width and font weight stay fixed.

## Do / Don’t

**Do**

- A few options that should all be visible at a glance
- Add counts if needed (“Pending 3”)
- Keep option text short (2–4 characters)
- Say why a segment can’t be chosen

**Don’t**

- Use more than 5 options, or a set that rarely fits (use a select)
- Use it as navigation
- Show selection with font weight

## API

### Segmented

| Prop | Type | Default | Description |
|---|---|---|---|
| `options` * | `readonly SegmentedOption<T>[]` | — | Segments in display order, each with a value and label, plus an optional count, icon, error mark, and disabled state with its reason. |
| `value` * | `T` | — | Currently selected value. Update it from onChange. |
| `onChange` * | `(value: T) => void` | — | Called when another segment is selected. |
| `size` | `'xs' \| 'sm' \| 'md'` | `'sm'` | Desktop track heights are 24, 28 and 32 points for xs, sm and md. The default is sm. |
| `accessibilityLabel` | `string` | — | Spoken name for the whole group, such as Time range. |
| `class` | `string` | — | Layout classes for the whole group. Set a fixed width here, together with `fill`. |
| `testID` | `string` | — | Test identifier for the group. Each segment is `${testID}-${value}`. When the segments don’t fit and turn into a dropdown, the trigger is `${testID}` and the options are `${testID}-list-option-${value}`. |
| `disabled` | `boolean` | — | Disables the entire group. |
| `tabs` | `boolean` | — | Use tab semantics to switch content panels and radio-group semantics to select a value. Set when the component is created. |
| `fill` | `boolean` | — | Stretch across the container, as for the filter under a list column’s search field. Segments share the extra width; at the desktop sm size the side padding first shrinks to 3 pt. Phones always stretch. |
| `dropCounts` | `boolean` | — | Drops counts when space runs out, and turns into a dropdown only when the labels don’t fit either. Counts come back when there is room, and screen readers always read them. The width doesn’t shrink when a count gets shorter. Without fill, put it in a row that can shrink; once the counts are gone it still holds its original width, which leaves a gap on the right. When another control follows, use fill or push that control to the end of the row. |
| `focusRef` | `(focus: () => void) => void` | — | Provides a function that moves keyboard focus to the selected segment. |

\* required

## Related

- Select (select)
- Radio (radio)
