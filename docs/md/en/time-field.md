# TimeField

> Edit hours and minutes in 24-hour time, starting empty if needed. Used for quiet hours, working hours and date filters.

Status: experimental, Components: TimeField

## Import

```tsx
import { TimeField } from 'nacre-ui'
```

## Usage

```tsx
import { View, signal } from 'nsh'
import { Field, TimeField } from 'nacre-ui'

export function TimeFieldUsage() {
  const start = signal('09:30')
  const end = signal('18:00')
  // 都是 HH:mm，直接比字就是比早晚
  const wrong = () => end() <= start()
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field label="Start time">
        <TimeField testID="demo-time" class="w-24" value={start()} onChange={start.set} />
      </Field>
      <Field class="w-55 max-w-full" label="End time" error={wrong() ? 'Must be after the start time' : null}>
        <TimeField testID="demo-time-end" class="w-24" invalid={wrong()} value={end()} onChange={end.set} />
      </Field>
    </View>
  )
}
```

## Examples

### Empty, error, read-only and disabled

An empty string shows “--:--”; typing digits or pressing ↑ ↓ fills it in. If people need to clear it again, add your own button. Pass invalid for an error and say how to fix it in Field’s error. Read-only has no box and its text can be selected and copied. Disabled skips keyboard focus, with the reason next to it.

```tsx
import { View, signal } from 'nsh'
import { Field, TimeField } from 'nacre-ui'

export function TimeFieldStates() {
  const remind = signal('')
  const close = signal('08:30')
  const open = '09:00'
  const wrong = () => close() <= open
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field class="w-40" label="Reminder" description="Leave empty for none">
        <TimeField testID="demo-time-empty" size="md" class="w-24" value={remind()} onChange={remind.set} />
      </Field>
      <Field class="w-40" label="Closing time" error={wrong() ? 'Must be after 09:00' : null}>
        <TimeField testID="demo-time-invalid" size="md" class="w-24" invalid={wrong()} value={close()} onChange={close.set} />
      </Field>
      <Field class="w-40" label="Opening time" description="Set by your lead">
        <TimeField testID="demo-time-readonly" size="md" class="w-24" readOnly value={open} onChange={() => {}} />
      </Field>
      <Field class="w-40" label="Break starts" description="Turn on break shifts first">
        <TimeField testID="demo-time-disabled" size="md" class="w-24" disabled value="12:00" onChange={() => {}} />
      </Field>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| ← / → | Select the hour or minute segment |
| ↑ / ↓ | Adjust the selected segment |

## Accessibility

- Inside a Field it reads the label and error by itself; without a visible label, use accessibilityLabel to distinguish start and end times. An empty field adds “Not filled” to its name. The ring surrounds the field and a soft fill and inset stroke mark the active segment.

## Do / Don’t

**Do**

- Write the HH:mm value back in onChange
- Label it with Field and give the box a width of about w-24

**Don’t**

- Use a minute field when only whole hours are available

## API

### TimeField

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `string` | — | Time in 24-hour HH:mm, kept by the caller. An empty string means not filled yet and shows “--:--”. |
| `onChange` * | `(value: string) => void` | — | Called when the hour or minute changes, with HH:mm. If only one part is filled, the other is 00. |
| `accessibilityLabel` | `string` | — | Accessible name (“Start time”). Inside a `Field` its label is read, so this can be omitted. With neither, a console warning is shown in development. |
| `disabled` | `boolean` | — | Can’t be filled in yet: the whole box fades to 40% and leaves the Tab order. State the reason next to it. |
| `readOnly` | `boolean` | — | Read only, like TextField: no border or fill, the text is not dimmed and can be selected and copied. An unfilled value reads “Not filled”. |
| `invalid` | `boolean` | — | The value is wrong (end earlier than start): the border turns red. Say how to fix it in the error of the surrounding `Field`; without `invalid`, the field follows that error. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | 24 / 28 / 32 / 36 high with 12 / 13 / 14 / 14 text, the same set as TextField. Use one size across a row. |
| `class` | `string` | — | Box width, outer margin and the like. Without a width it fills its column; `w-24` is common. |
| `testID` | `string` | — | Test identifier, set on the outer box. |

\* required

## Related

- Select (select)
- FilterBar / FilterChip (filter)
