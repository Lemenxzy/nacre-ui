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
  return (
    <View class="w-96 max-w-full">
      <FormGroup testID="form-group-layout">
        <FormRow testID="form-row-note" label="Notification permission" description="macOS asks once. You can turn it off any time in System Settings." trailing={<Switch testID="form-switch-note" accessibilityLabel="note" checked={a()} onChange={(v) => a.set(v)} />} />
        <FormRow testID="form-row-plain" label="Sound alerts" trailing={<Switch testID="form-switch-plain" accessibilityLabel="plain" checked={b()} onChange={(v) => b.set(v)} />} />
        <FormRow testID="form-row-long" label="Play a sound and show a Dock badge when the current chat gets a new message, even while the window is in the background" trailing={<Switch testID="form-switch-long" accessibilityLabel="long" checked={b()} onChange={(v) => b.set(v)} />} />
        <FormRow testID="form-row-error" label="Nickname" description="Name clients see" error="Enter a nickname" errorTestID="form-row-error-msg" trailing={<View class="w-64"><TextField size="md" testID="form-nickname" value="" invalid onChange={() => {}} /></View>} />
      </FormGroup>
    </View>
  )
}
```

### Full-width content and highlight

content replaces the label and control columns. With a label, the label and description sit above the content; without one, pass accessibilityLabel. highlighted lays a highlight over the row; the caller decides when to clear it.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, FormGroup, FormRow, SwatchPicker } from 'nacre-ui'

export function FormGroupContent() {
  const lit = signal(false)
  const skin = signal('olo')
  return (
    <View class="gap-3">
      <FormGroup testID="form-group-content" title="Display">
        <FormRow
          testID="form-row-content-labeled"
          label="Theme color"
          description="Used for primary buttons, focus rings and selection"
          highlighted={lit()}
          content={<View testID="form-content-labeled"><SwatchPicker accessibilityLabel="swatch" options={[{ value: 'olo', label: 'Olo', color: '#6e56cf' }, { value: 'whale', label: 'Whale', color: '#00a3a3' }]} value={skin()} onChange={(v) => skin.set(v)} /></View>}
        />
        <FormRow testID="form-row-content-bare" accessibilityLabel="Theme" content={<Text>Preview cards</Text>} />
      </FormGroup>
      <Button testID="form-row-flash-toggle" size="sm" variant="outline" onPress={() => lit.set(!lit())}>Toggle highlight</Button>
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
| `testID` | `string` | — |  |
| `title` | `string` | — |  |
| `hint` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* required

### FormRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` | `string` | — |  |
| `label` | `string` | — |  |
| `description` | `string` | — |  |
| `detail` | `string` | — |  |
| `trailing` | `JSX.Element` | — |  |
| `content` | `JSX.Element` | — |  |
| `accessibilityLabel` | `string` | — |  |
| `error` | `string \| null` | — |  |
| `errorTestID` | `string` | — |  |
| `required` | `boolean` | — |  |
| `highlighted` | `boolean` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |

\* required

## Related

- Card (card)
- Field (field)
- List (list)
- Tooltip (tooltip)
