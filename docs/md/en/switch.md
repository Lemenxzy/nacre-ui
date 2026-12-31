# Switch

> A two-state setting that takes effect immediately; use a checkbox when it applies only after Save. The track defaults to 32 × 18 on desktop and 64 × 28 on touch. The track and thumb follow the sm height and radius tokens. The thumb grows while held on touch. The on state uses the brand color and the thumb slides on a spring in one continuous move.

Status: stable, Components: Switch

## Import

```tsx
import { Switch } from 'nacre-ui'
```

## Usage

```tsx
import { signal } from 'nsh'
import { Field, Switch } from 'nacre-ui'

export function SwitchUsage() {
  const sound = signal(true)
  const label = () => 'New message sound'
  return (
    <Field class="w-60 max-w-full" orientation="horizontal" label={label()}>
      <Switch checked={sound()} onChange={(checked) => sound.set(checked)} accessibilityLabel={label()} />
    </Field>
  )
}
```

## Examples

### Settings rows

Use TouchRow on phones with a leading label and description and a trailing switch. On desktop use a horizontal Field.

```tsx
import { View, signal } from 'nsh'
import { Field, Switch, TOUCH, TouchRow } from 'nacre-ui'

export function SwitchSettings() {
  const quiet = signal(false)
  const badge = signal(true)
  const quietLabel = () => 'Do not disturb'
  const badgeLabel = () => 'Dock badge'
  const hint = () => 'New messages won’t show notifications but still count as unread'
  const quietSwitch = <Switch checked={quiet()} onChange={(checked) => quiet.set(checked)} accessibilityLabel={quietLabel()} />
  const badgeSwitch = <Switch checked={badge()} onChange={(checked) => badge.set(checked)} accessibilityLabel={badgeLabel()} />
  if (TOUCH) return <View class="self-stretch">
    <TouchRow label={quietLabel()} description={hint()} trailing={quietSwitch} />
    <TouchRow label={badgeLabel()} trailing={badgeSwitch} />
  </View>
  return (
    <View class="w-90 max-w-full gap-3">
      <Field orientation="horizontal" label={quietLabel()} description={hint()}>{quietSwitch}</Field>
      <Field orientation="horizontal" label={badgeLabel()}>{badgeSwitch}</Field>
    </View>
  )
}
```

### Inverse surface

On a solid primary fill, use surface="inverse": a 70% foreground track when off, at least 3:1 on the primary fill, a solid foreground track when on, a primary thumb and a foreground focus ring.

```tsx
import { Text, View, signal } from 'nsh'
import { Switch, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function SwitchInverse() {
  const hk = signal(true)
  const sg = signal(false)
  return (
    <View class="items-start">
      <View class={`${TOUCH ? 'min-h-12' : 'min-h-9'} max-w-full px-3 py-1 rounded-lg bg-primary flex-row flex-wrap items-center gap-x-4 gap-y-1`}>
        <View class="flex-row items-center gap-2">
          <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>HK hotline</Text>
          <Switch surface="inverse" checked={hk()} onChange={(checked) => hk.set(checked)} accessibilityLabel="HK hotline online" />
        </View>
        <View class="flex-row items-center gap-2">
          <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>SG hotline</Text>
          <Switch surface="inverse" checked={sg()} onChange={(checked) => sg.set(checked)} accessibilityLabel="SG hotline online" />
        </View>
      </View>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus the switch |
| Space | Toggle |

## Accessibility

- role is switch and the on state reads as checked; accessibilityLabel is required and names the setting (“Do not disturb”), not “on / off”.
- A disabled switch is not in the Tab order.

## Do / Don’t

**Do**

- Take effect as soon as it’s toggled
- Label it with the setting’s name, not an action

**Don’t**

- Form fields that apply only after Save (use a checkbox)
- Use a switch for two different options (use a segmented control or radio buttons)

## API

### Switch

| Prop | Type | Default | Description |
|---|---|---|---|
| `checked` * | `boolean` | — | Whether it is on, kept by the caller. |
| `onChange` * | `(checked: boolean) => void` | — | Called when toggled, with the value it should have. It takes effect at once; for choices that count only after pressing Save, use `CheckRow`. |
| `accessibilityLabel` * | `string` | — | Accessible name: what it controls (“Do not disturb”), matching the visible label beside it. |
| `disabled` | `boolean` | — | Cannot be toggled: the whole control fades to 40%, leaves the Tab order and does not respond to hover or press. Write the reason beside it. |
| `surface` | `'default' \| 'inverse'` | `'default'` | The background it sits on. default: page, card or popover. inverse: a solid primary fill, where the track takes the foreground color of that fill, the thumb takes the primary color and the focus ring also uses the foreground color. |
| `testID` | `string` | — | Test identifier, placed on the switch. |
| `class` | `string` | — | Layout classes (margin, self alignment). |

\* required

## Related

- Checkbox (checkbox)
- Field (field)
- Slider (slider)
