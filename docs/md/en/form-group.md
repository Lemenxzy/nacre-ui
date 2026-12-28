# FormGroup

> Grouped cards for desktop settings pages: a group of settings sits in one flat card, with an optional title above and a hint below; one setting per row, with a hairline between rows. Use TouchGroup / TouchRow on touch.

Status: experimental, Components: FormGroup, FormRow

## Import

```tsx
import { FormGroup, FormRow } from 'nacre-ui'
```

## Usage

```tsx
import { signal } from 'nsh'
import { FormGroup, FormRow, SelectMenu, SelectTrigger, Switch } from 'nacre-ui'

const LANGS = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-HK', label: '繁體中文' },
  { value: 'en', label: 'English' },
]

export function FormGroupUsage() {
  const desktop = signal(true)
  const lang = signal('zh-CN')
  return (
    <FormGroup testID="form-group-basic" title="Notifications" hint="Changes apply right away.">
      <FormRow testID="form-row-a" label="Desktop notifications" description="Show a system notification for new messages" trailing={<Switch testID="form-switch-a" accessibilityLabel="Desktop notifications" checked={desktop()} onChange={(v) => desktop.set(v)} />} />
      <FormRow testID="form-row-b" label="Email" detail="agent@example.com" />
      <FormRow
        testID="form-row-c"
        label="Translation language"
        trailing={
          <SelectMenu
            testID="form-lang-select"
            accessibilityLabel="Translation language"
            options={LANGS}
            value={lang()}
            minWidth={192}
            onChange={(v) => lang.set(v)}
            trigger={<SelectTrigger size="md" class="w-48" testID="form-lang" accessibilityLabel="Translation language" value={LANGS.find((l) => l.value === lang())?.label ?? ''} />}
          />
        }
      />
    </FormGroup>
  )
}
```

## Examples

### Long labels, descriptions and errors

Labels use regular weight and the description sits under the label. Long labels wrap and the trailing control keeps its width and stays on the right. error replaces description.

```tsx
import { View, signal } from 'nsh'
import { FormGroup, FormRow, Switch, TextField } from 'nacre-ui'

export function FormGroupLayout() {
  const a = signal(true)
  const b = signal(false)
  const permission = 'Notification permission'
  const sound = 'Sound alerts'
  const background = 'Play a sound and show a Dock badge when the current chat gets a new message, even while the window is in the background'
  return (
    <View class="w-96 max-w-full">
      <FormGroup testID="form-group-layout">
        <FormRow testID="form-row-note" label={permission} description="macOS asks once. You can turn it off any time in System Settings." trailing={<Switch testID="form-switch-note" accessibilityLabel={permission} checked={a()} onChange={(v) => a.set(v)} />} />
        <FormRow testID="form-row-plain" label={sound} trailing={<Switch testID="form-switch-plain" accessibilityLabel={sound} checked={b()} onChange={(v) => b.set(v)} />} />
        <FormRow testID="form-row-long" label={background} trailing={<Switch testID="form-switch-long" accessibilityLabel={background} checked={b()} onChange={(v) => b.set(v)} />} />
        <FormRow testID="form-row-error" label="Nickname" description="Name clients see" error="Enter a nickname" errorTestID="form-row-error-msg" trailing={<View class="w-64"><TextField size="md" testID="form-nickname" value="" invalid onChange={() => {}} /></View>} />
      </FormGroup>
    </View>
  )
}
```

### As narrow as 240

Label and control stay side by side while they fit; when they don’t, the control moves below the label.

```tsx
import { View, signal } from 'nsh'
import { FormGroup, FormRow, Switch, TextField } from 'nacre-ui'

export function FormGroupNarrow() {
  const sound = signal(true)
  const name = signal('Chen Zhiyuan')
  const label = 'New message sound'
  return (
    <View class="w-60 max-w-full">
      <FormGroup testID="form-group-narrow">
        <FormRow label={label} trailing={<Switch testID="form-narrow-switch" accessibilityLabel={label} checked={sound()} onChange={(v) => sound.set(v)} />} />
        <FormRow testID="form-narrow-name" label="Nickname" description="Name clients see" trailing={<View class="w-50 max-w-full"><TextField testID="form-narrow-input" size="md" value={name()} onChange={(v) => name.set(v)} /></View>} />
      </FormGroup>
    </View>
  )
}
```

### Full-width content and highlight

content replaces the label and control columns. With a label, the label and description sit above the content; without one, pass accessibilityLabel. highlighted lays a highlight over the row, to point out one setting after a jump from elsewhere; the caller decides when to clear it.

```tsx
import { View, signal } from 'nsh'
import { Button, FormGroup, FormRow, SwatchPicker, ThemePicker } from 'nacre-ui'
import type { ThemeChoice } from 'nacre-ui'

export function FormGroupContent() {
  const lit = signal(false)
  const skin = signal('olo')
  const theme = signal<ThemeChoice>('system')
  const color = 'Theme color'
  const appearance = 'Appearance'
  return (
    <View class="w-120 max-w-full gap-3">
      <FormGroup testID="form-group-content" title="Display">
        <FormRow
          testID="form-row-content-labeled"
          label={color}
          description="Used for primary buttons, focus rings and selection"
          highlighted={lit()}
          content={<View testID="form-content-labeled"><SwatchPicker accessibilityLabel={color} options={[{ value: 'olo', label: 'Teal', color: '#00a3a3' }, { value: 'whale', label: 'Violet', color: '#6e56cf' }]} value={skin()} onChange={(v) => skin.set(v)} /></View>}
        />
        <FormRow
          testID="form-row-content-bare"
          accessibilityLabel={appearance}
          content={
            <ThemePicker
              accessibilityLabel={appearance}
              labels={{ light: 'Light', dark: 'Dark', system: 'System' }}
              value={theme()}
              onChange={(v) => theme.set(v)}
            />
          }
        />
      </FormGroup>
      <View class="flex-row">
        <Button testID="form-row-flash-toggle" size="sm" variant="outline" onPress={() => lit.set(!lit())}>{lit() ? 'Clear highlight' : 'Point out theme color'}</Button>
      </View>
    </View>
  )
}
```

## Accessibility

- Field lays out the label, and TextField takes it as its accessible name; give other controls an accessibilityLabel that matches the label.
- A row with only full-width content names the content with accessibilityLabel.

## Do / Don’t

**Do**

- Keep one topic per group
- Write the description under the label in one sentence
- Space trailing controls 12 apart

**Don’t**

- Nest a card inside the card
- Make a settings row pressable
- Mount a dialog inside the card (the card clips it)

## API

### FormGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` | `string` | — | Test identifier, placed on the whole group. The card is `${testID}-card`. |
| `title` | `string` | — | Small heading above the card saying what this group controls (“Notifications”). |
| `hint` | `string` | — | A sentence of explanation under the card for something that applies to the whole group (“Changes apply immediately”). Put what concerns only one row in that row’s description. |
| `children` | `JSX.Element` | — | One `FormRow` per row. The hairlines between rows are drawn automatically, with none after the last. |

\* required

### FormRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` | `string` | — | Test identifier, placed on the whole row. The line under the row is `${testID}-line` and the highlight layer is `${testID}-highlight`. |
| `label` | `string` | — | Label on the left (name of the setting). Give the control at the end of the row the same words as its accessible name; TextField reads it automatically. |
| `description` | `string` | — | Gray description under the label. Gives way to error when there is one. |
| `detail` | `string` | — | Read-only value to the left of the control (“agent@example.com”). It can also be used on its own. |
| `trailing` | `JSX.Element` | — | Control at the end of the row: switch, select, text field, button. When placing two or more, wrap them in a row yourself, spaced 12 apart. |
| `content` | `JSX.Element` | — | Content that takes the full row (preview card, color swatches), drawn below the label and description. When given, detail, trailing and error are not shown. |
| `accessibilityLabel` | `string` | — | Required when there is only content and no label: the accessible name of this content. |
| `error` | `string \| null` | — | Error text, taking the place of description. A text field or select trigger at the end of the row gets a red border with it when it has no `invalid` of its own. |
| `errorTestID` | `string` | — | testID of the error text. |
| `required` | `boolean` | — | Required field: a red asterisk before the label. |
| `highlighted` | `boolean` | — | Lays a highlight fill over the row to point out “this is the one” (when jumping here from elsewhere). The caller decides when to remove it. |
| `viewRef` | `(node: ViewRef) => void` | — | Receives the view of this row, used to scroll to it. |

\* required

## Related

- Card (card)
- Field (field)
- List (list)
- Tooltip (tooltip)
