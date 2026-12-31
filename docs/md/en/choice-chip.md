# ChoiceChip

> A set of short options where several can be picked, drawn as rounded chips: feedback reasons, interest tags. Reads as a checkbox and toggles with Space; the checked chip shows a checkmark on a subtle tint, and pressing only changes the fill, without scaling.

Status: experimental, Components: ChoiceChip

## Import

```tsx
import { ChoiceChip } from 'nacre-ui'
```

## Usage

One chip per option, controlled with checked and onChange(checked), the same callback as CheckBox / CheckRow; lay a set out with flex-row flex-wrap gap-1.5. label is the text on the chip and its screen reader name.

```tsx
import { Text, View, signal } from 'nsh'
import { ChoiceChip, TEXT_SIZE } from 'nacre-ui'

const reasons = () => [
  { value: 'inaccurate', label: 'Inaccurate' },
  { value: 'incomplete', label: 'Incomplete' },
  { value: 'tone', label: 'Wrong tone' },
  { value: 'outdated', label: 'Outdated' },
]

export function ChoiceChipUsage() {
  const picked = signal<string[]>(['incomplete'])
  const toggle = (value: string, checked: boolean) => picked.update((list) => (checked ? [...list, value] : list.filter((v) => v !== value)))
  return (
    <View class="gap-2">
      <View class="flex-row flex-wrap gap-1.5">
        <Each of={reasons()} key={(r) => r.value}>
          {(reason) => (
            <ChoiceChip
              testID={`choice-usage-${reason().value}`}
              size="xs"
              label={reason().label}
              checked={picked().includes(reason().value)}
              onChange={(checked) => toggle(reason().value, checked)}
            />
          )}
        </Each>
      </View>
      <Text testID="choice-usage-count" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`Selected ${picked().length}`}</Text>
    </View>
  )
}
```

## Examples

### Sizes and states

xs 24 for a set of reasons inside a form, sm 28 (default) on a row of its own; unchecked is an outline with secondary text, checked adds a checkmark on a subtle tint, one step darker while pressed; disabled drops to 40% and ignores presses, with the reason next to the group.

Phone: On phones the default heights are 28 (xs) and 32 (sm). Corners follow the theme. The tap target is at least 44. Unselected shows an outline and a plus, selected a tint, an accent outline and a check; disabled drops to 40%.

```tsx
import { View, signal } from 'nsh'
import { ChoiceChip } from 'nacre-ui'

export function ChoiceChipStates() {
  const on = signal(true)
  const off = signal(false)
  const small = signal(true)
  const idle = signal(false)
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-1.5">
        <ChoiceChip testID="choice-sm-on" label="Account opening" checked={on()} onChange={(next) => on.set(next)} />
        <ChoiceChip testID="choice-sm-off" label="Deposit" checked={off()} onChange={(next) => off.set(next)} />
        <ChoiceChip testID="choice-sm-disabled" label="Withdrawal" checked={false} disabled onChange={() => {}} />
        <ChoiceChip testID="choice-sm-disabled-on" label="Trading" checked disabled onChange={() => {}} />
      </View>
      <View class="flex-row flex-wrap items-center gap-1.5">
        <ChoiceChip testID="choice-xs-on" size="xs" label="Account opening" checked={small()} onChange={(next) => small.set(next)} />
        <ChoiceChip testID="choice-xs-off" size="xs" label="Deposit" checked={idle()} onChange={(next) => idle.set(next)} />
        <ChoiceChip size="xs" label="Withdrawal" checked={false} disabled onChange={() => {}} />
        <ChoiceChip size="xs" label="Trading" checked disabled onChange={() => {}} />
      </View>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Each chip is one stop |
| Space | Toggle |

## Accessibility

- Reads as a checkbox named by label, reporting checked / not checked, and disabled when disabled.
- On selection the plus shrinks and fades as a check grows into place. Clearing the chip brings the plus back. Neighboring options stay put.

## Do / Don’t

**Do**

- A set of short options where several can be picked (one to three words)
- Wrap onto more rows when there are many
- Use it in a form with a submit button

**Don’t**

- Use it as a filter (use FilterChip)
- Allow only one choice (use Segmented or RadioRow)
- Settings that apply immediately (use Switch)
- Put long sentences in it

## API

### ChoiceChip

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | Text on the chip, also the accessible name. |
| `checked` * | `boolean` | — | Whether it is selected, kept by the caller. |
| `onChange` * | `(checked: boolean) => void` | — | Receives the value it should have after the press (!checked), the same as CheckBox / CheckRow. |
| `disabled` | `boolean` | — | Not pressable: the whole chip fades to 40%, leaves the Tab order and does not respond to hover or press. Write the reason beside the group. |
| `size` | `'xs' \| 'sm'` | `'sm'` | Height: xs is 24, for a set of reasons or tags inside a form; sm is 28, on its own line. 28 and 32 on phones. |
| `class` | `string` | — | Layout classes (margin, width limit, self alignment). Text is truncated when it does not fit. |
| `testID` | `string` | — | Test identifier, placed on the whole chip. |

\* required

## Related

- Checkbox (checkbox)
- Tag (tag)
- FilterBar / FilterChip (filter)
