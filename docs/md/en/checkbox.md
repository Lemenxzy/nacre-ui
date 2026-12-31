# Checkbox

> Multiple selection and confirm-style toggles, with a mixed state. Use CheckBox for the box alone, and CheckRow for a fully clickable row with text; both call back with onChange(checked).

Status: stable, Components: CheckBox, CheckRow, CheckMark

## Import

```tsx
import { CheckBox, CheckRow, CheckMark } from 'nacre-ui'
```

## Usage

```tsx
import { signal } from 'nsh'
import { CheckRow } from 'nacre-ui'

export function CheckboxUsage() {
  const notify = signal(true)
  return <CheckRow class="self-start" label="Also notify collaborators" checked={notify()} onChange={(checked) => notify.set(checked)} />
}
```

## Examples

### Select all and mixed

The parent follows its children: all checked, none checked, or some checked (mixed); clicking the parent checks or clears them all. The check draws from left to right and fades out when cleared. The mixed bar grows from the center.

```tsx
import { View, signal } from 'nsh'
import { CheckRow } from 'nacre-ui'

const teams = () => ['Hong Kong team', 'Singapore team', 'High-net-worth line']

export function CheckboxIndeterminate() {
  const TEAMS = teams()
  const picked = signal<string[]>([TEAMS[0]])
  const all = () => picked().length === TEAMS.length
  const some = () => picked().length > 0 && !all()
  const toggle = (team: string, on: boolean) => picked.update((list) => (on ? [...list, team] : list.filter((t) => t !== team)))
  return (
    <View class="w-60 max-w-full gap-1">
      <CheckRow label="All teams" checked={all()} mixed={some()} onChange={(on) => picked.set(on ? [...TEAMS] : [])} />
      <View class="pl-6 gap-1">
        {TEAMS.map((team) => (
          <CheckRow label={team} checked={picked().includes(team)} onChange={(on) => toggle(team, on)} />
        ))}
      </View>
    </View>
  )
}
```

### Full rows

The whole CheckRow is clickable, and its text is the screen reader name; good for settings and filter lists. The hover fill reaches 6 past each side while the box stays aligned with the label above.

```tsx
import { View, signal } from 'nsh'
import { CheckRow } from 'nacre-ui'

export function CheckboxRows() {
  const sound = signal(true)
  const badge = signal(false)
  return (
    <View class="w-65 max-w-full gap-1">
      <CheckRow label="Play a sound for new messages" checked={sound()} onChange={(v) => sound.set(v)} />
      <CheckRow label="Show unread count in the Dock" checked={badge()} onChange={(v) => badge.set(v)} />
      <CheckRow label="Set by your administrator" checked={false} disabled onChange={() => {}} />
    </View>
  )
}
```

### The mark alone

When you lay out the whole clickable row yourself, draw the box with CheckMark; it looks the same as CheckBox. It can’t be pressed on its own and has no screen reader name: the row around it handles presses and provides the role and name. Put group on that row and the box darkens as the row is hovered or pressed.

```tsx
import { Text, View } from 'nsh'
import { CheckMark, TEXT_SIZE } from 'nacre-ui'

export function CheckMarkUsage() {
  const marks = [
    { label: 'Off', checked: false },
    { label: 'On', checked: true },
    { label: 'Mixed', checked: false, mixed: true },
  ]
  return (
    <View class="flex-row flex-wrap items-center gap-6">
      {marks.map((mark) => (
        <View class="flex-row items-center gap-2">
          <CheckMark checked={mark.checked} mixed={mark.mixed} />
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{mark.label}</Text>
        </View>
      ))}
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus |
| Space | Toggle the check |

## Accessibility

- The role is checkbox, and the state reads as checked / unchecked / mixed.
- CheckBox has no visible text beside it, so accessibilityLabel is required; CheckRow’s label is visible and is also its screen reader name.
- Disabled items are not in the Tab order.

## Do / Don’t

**Do**

- Use checkboxes for multiple selection, or settings that take effect only after confirming
- Give a group of related items a select-all parent (mixed)

**Don’t**

- Use a checkbox for a toggle that takes effect immediately (use Switch)
- Use checkboxes for mutually exclusive options (use Radio)

## API

### CheckBox

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` * | `boolean` | — | Whether it is checked, kept by the caller. |
| `mixed` | `boolean` | — | Partially checked (select-all column header, parent node of a tree): draws a dash and the screen reader says mixed. onChange decides where a press leads. |
| `disabled` | `boolean` | — | Not pressable: the whole control fades to 40%, leaves the Tab order and does not respond to hover or press. |
| `accessibilityLabel` | `string` | — | Accessible name. Required, since there is no visible text beside the box. When there are several in a column, say which row each is (“Select row 2”). |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `onChange` * | `(checked: boolean) => void` | — | Same callback as the rest of the check family: receives the value it should have after the press (!checked; true when partially checked). |
| `class` | `string` | — | Layout classes (margin, self alignment). |
| `testID` | `string` | — | Test identifier, placed on the press area. The visible box is `${testID}-box`. |

\* required

### CheckRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` * | `boolean` | — | Whether it is checked, kept by the caller. |
| `mixed` | `boolean` | — | Partially checked (some children of the parent item are checked): draws a dash and the screen reader says mixed. |
| `label` * | `string` | — | Visible text after the box, also the accessible name. When children is given it is only the accessible name. |
| `onChange` * | `(checked: boolean) => void` | — | Called on press or Space, with the value it should have (!checked; true when partially checked). |
| `disabled` | `boolean` | — | Not pressable: the whole row fades to 40%, leaves the Tab order and does not respond to hover or press. Write the reason beside it. |
| `testID` | `string` | — | Test identifier, placed on the whole row. |
| `class` | `string` | — | Layout classes (width, margin, flex). The light fill extends 6 on each side; pull it back with margin, and the box still lines up with the label above. When several items sit in a row, space them at least 12 apart so their press areas do not overlap. |
| `children` | `JSX.Element` | — | Content placed after the box instead of label (name with description, tags). Without it label is shown. |

\* required

### CheckMark

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` * | `boolean` | — | Checked: filled with the primary color, with a check in the middle. |
| `mixed` | `boolean` | — | Mixed: filled with the primary color, with a horizontal bar in the middle. When given with checked, the bar is drawn. |
| `testID` | `string` | — | Test identifier, placed on the box. |

\* required

## Related

- Switch (switch)
- Radio (radio)
