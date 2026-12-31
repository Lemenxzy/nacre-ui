# Field

> One container for the label, required asterisk, description and error text; every form in the app is laid out with it. Vertical in dialogs and the right panel, horizontal on settings pages.

Status: stable, Components: Field, FormActions

## Import

```tsx
import { Field, FormActions } from 'nacre-ui'
```

## Usage

```tsx
import { signal } from 'nsh'
import { Field, TextField } from 'nacre-ui'

export function FieldUsage() {
  const name = signal('')
  return (
    <Field size="sm" class="w-65 max-w-full" label="Customer name" required>
      <TextField placeholder="Enter a name" value={name()} onChange={(value) => name.set(value)} accessibilityLabel="Customer name" />
    </Field>
  )
}
```

## Examples

### Vertical: description and error

The label sits on top; description goes below the control and is replaced by red text, aligned with the control, when there is an error. required adds a red asterisk before the label.

```tsx
import { View, signal } from 'nsh'
import { Field, SelectTrigger, TextField } from 'nacre-ui'

export function FieldVertical() {
  const reason = signal('')
  return (
    <View class="w-65 max-w-full gap-4">
      <Field size="sm" label="Category" required description="Choose the most specific level">
        <SelectTrigger block placeholder="Choose…" accessibilityLabel="Category" />
      </Field>
      <Field size="sm" label="Reason" required error={reason() ? null : 'Enter a reason for reassigning'}>
        <TextField
          multiline
          rows={2}
          maxLength={200}
          counter
          value={reason()}
          onChange={(value) => reason.set(value)}
          invalid={!reason()}
          accessibilityLabel="Reason"
        />
      </Field>
    </View>
  )
}
```

### Action next to the label

action holds a field-level action (“Fill with AI”) and only shows in the vertical layout; size="sm" is for the right panel and popovers (12pt label).

```tsx
import { Button, Field, SelectTrigger } from 'nacre-ui'

export function FieldAction() {
  return (
    <Field
      class="w-65 max-w-full"
      label="Status"
      action={
        <Button variant="secondary" size="xs" icon="sparkles">
          Fill with AI
        </Button>
      }
    >
      <SelectTrigger block value="Resolved" accessibilityLabel="Status" />
    </Field>
  )
}
```

### Form buttons: FormActions

Cancel and submit at the bottom of an inline form (right panel, popover, settings page): right-aligned, and cancel is always secondary. Pass loading while submitting: the submit button spins and won’t submit twice, while Cancel still works and the caller stops the submission; pass cancelDisabled when it can’t be stopped once sent. hint is a short note left of the buttons (unsaved changes) and leading holds a secondary action. For a bar fixed to the bottom of a page or drawer, use FormPane. Dialogs lay out their buttons with the Dialog footer.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Field, FormActions, TEXT_SIZE, TextField } from 'nacre-ui'

export function FormActionsExample() {
  const note = signal('')
  const saving = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const save = () => {
    saving.set(true)
    timer = setTimeout(() => saving.set(false), 800)
  }
  // 保存中也能取消：先停下这次保存，再清空
  const cancel = () => {
    clearTimeout(timer)
    saving.set(false)
    note.set('')
  }
  return (
    <View class="w-80 max-w-full gap-3">
      <Field size="sm" label="Note">
        <TextField multiline rows={2} value={note()} onChange={(value) => note.set(value)} />
      </Field>
      <FormActions
        testID="demo-form-actions"
        cancelTestID="demo-form-cancel"
        submitTestID="demo-form-save"
        leading={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{note() ? 'Unsaved changes' : ''}</Text>}
        loading={saving()}
        submitDisabled={!note()}
        onCancel={cancel}
        onSubmit={save}
      />
    </View>
  )
}
```

### Submit without a spinner, quiet when disabled

Without loading, the submit button reserves no room for a spinner and is as wide as a plain button with the same label. quietWhenDisabled keeps submit secondary until it can be pressed, for forms embedded in a text field footer that should stay quiet while empty.

```tsx
import { View, signal } from 'nsh'
import { Field, FormActions, TextField } from 'nacre-ui'

export function FormActionsPlain() {
  const name = signal('')
  return (
    <View class="w-80 max-w-full gap-3">
      <Field size="sm" label="Category name">
        <TextField testID="demo-form-plain-name" value={name()} onChange={(value) => name.set(value)} placeholder="For example: Deposits" />
      </Field>
      <FormActions
        testID="demo-form-plain"
        submitTestID="demo-form-plain-save"
        quietWhenDisabled
        submitDisabled={!name()}
        onSubmit={() => name.set('')}
      />
    </View>
  )
}
```

### Horizontal

The label has a fixed width on the left (96 by default), one setting per row; the description and error sit under the control.

```tsx
import { View, signal } from 'nsh'
import { Field, TextField } from 'nacre-ui'

export function FieldHorizontal() {
  const nickname = signal('Jiayi')
  return (
    <View testID="example-horizontal-fields" class="w-105 max-w-full gap-3">
      <Field orientation="horizontal" label="Nickname">
        <TextField size="md" value={nickname()} onChange={(value) => nickname.set(value)} />
      </Field>
      <Field orientation="horizontal" label="Employee ID" error="This employee ID is already taken">
        <TextField size="md" value="A1024" invalid />
      </Field>
    </View>
  )
}
```

### Setting row

labelWidth="flex": the label and description fill the left and wrap, and the control sits at the right. It stacks when the control leaves the label less than 96.

```tsx
import { View, signal } from 'nsh'
import { Field, Switch } from 'nacre-ui'

export function FieldSettingRow() {
  const quiet = signal(true)
  return (
    <View testID="example-setting-row" class="w-105 max-w-full">
      <Field orientation="horizontal" labelWidth="flex" label="Do not disturb" description="No ringtone and no notifications">
        <Switch testID="example-field-trailing-switch" checked={quiet()} onChange={(checked) => quiet.set(checked)} accessibilityLabel="Do not disturb" />
      </Field>
    </View>
  )
}
```

### Narrow and long

When a horizontal field is too narrow to leave 160 for the control (below 272 with the default label), the label moves on top. A long fixed-width label truncates and shows in full on hover.

```tsx
import { View, signal } from 'nsh'
import { Field, Switch, TextField } from 'nacre-ui'

export function FieldNarrow() {
  const remind = signal(true)
  return (
    <View class="flex-row flex-wrap items-start gap-6">
      <View testID="example-narrow-fields" class="w-60 max-w-full gap-3">
        <Field orientation="horizontal" label="Nickname">
          <TextField testID="example-narrow-field" size="md" defaultValue="Jiayi" />
        </Field>
        <Field orientation="horizontal" label="Employee ID" error="This employee ID is taken. Try another one.">
          <TextField size="md" defaultValue="A1024" invalid />
        </Field>
      </View>
      <View class="w-90 max-w-full gap-3">
        <Field orientation="horizontal" label="Name customers see in chat">
          <TextField size="md" defaultValue="Jiayi" />
        </Field>
        <Field orientation="horizontal" labelWidth="flex" label="Send a reminder when the customer hasn’t replied for 5 minutes">
          <Switch checked={remind()} onChange={(checked) => remind.set(checked)} accessibilityLabel="Send a reminder when the customer hasn’t replied for 5 minutes" />
        </Field>
      </View>
    </View>
  )
}
```

## Accessibility

- NSH has no label-for: TextField and FixedTextField read the label by themselves; give other controls an accessibilityLabel that matches it.
- Errors don’t rely on color alone: the text says what is wrong, the control gets a red border and reports invalid to screen readers, and the text is announced when it appears. Text, search and time fields and select triggers follow error when invalid isn’t given; when a field holds several controls and only one is wrong, pass invalid={false} to the others.

## Do / Don’t

**Do**

- Use FormActions for cancel and submit at the bottom of an inline form
- Say how to fix it in the error (“Enter a reason for reassigning”)
- Mark required fields with an asterisk, not “(required)”
- Match the accessibilityLabel of controls other than TextField to the label

**Don’t**

- Put the description in the placeholder
- Mix vertical and horizontal layouts in one form
- Hand-write labels and error text outside Field

## API

### Field

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | — | Visible label. TextField inherits it automatically; give other controls the same words as accessibilityLabel. |
| `required` | `boolean` | — | Required field: a red asterisk before the label (same as the web version). |
| `description` | `string` | — | Description under the label. Replaced by the error when there is one. |
| `error` | `string \| null` | — | Error text: say what is wrong and how to fix it. An empty string / undefined is not shown. Text, search and time fields and select triggers inside get a red border when they have no `invalid` of their own, and report invalid and this text to screen readers. When a field holds several controls and only one is wrong, pass `invalid={false}` to the others. |
| `labelAccessory` | `JSX.Element` | — | Small mark right after the label text (such as “Filled by AI”, not an action). |
| `action` | `JSX.Element` | — | Field-level action at the right of the label row (“Fill with AI”, a counter). Shown only in the vertical layout. |
| `orientation` | `'vertical' \| 'horizontal'` | — | vertical (the default): label on top, for forms and right panels. horizontal: label on the left with a fixed width (96 by default). When it is so narrow that a control 160 wide does not fit beside the label, the label moves above automatically. |
| `labelWidth` | `number \| 'flex'` | — | Width of the label column when horizontal. flex is a settings row: the label and description take the remaining width on the left (description and error sit under the label), and the control sits at the right. |
| `alignTop` | `boolean` | — | When horizontal, aligns the label with the first line of the control (multiline controls). By default the whole row is vertically centered. |
| `size` | `'sm' \| 'md'` | — | Label font size. sm: for right panels and popovers, 12 on desktop. md (the default): for dialogs and settings pages, 13 on desktop. |
| `labelWeight` | `'medium' \| 'normal'` | — | Label font weight: medium (the default). normal is for cases like settings rows, where labels sit beside controls and the whole page is labels. |
| `errorTestID` | `string` | — | testID of the error text (the container has no testID, to avoid clashing with the testID of the control inside). |
| `class` | `string` | — | Layout classes (width, margin, flex). |
| `children` | `JSX.Element` | — | The control; put only one. TextField, SelectTrigger and the like pick up the label, description and error for screen readers themselves. |

\* required

### FormActions

| Prop | Type | Default | Description |
|---|---|---|---|
| `onSubmit` * | `() => void` | — | Submit: save, create, transfer, apply and so on go here. Set the button text with submitLabel. |
| `submitLabel` | `string` | — | Submit button text. Defaults to “Save”. |
| `submitTestID` | `string` | — | Test identifier for the submit button. |
| `submitTooltip` | `string` | — | Hover hint for the submit button: its shortcut (“⌘↵”), or why it is disabled. Do not repeat the button text. Phones have no hover, so nothing is shown. |
| `loading` | `boolean` | — | Submitting: the submit button spins and ignores presses, and focus stays where it is. Cancel can still be pressed and calls onCancel, where the caller stops the submission. If it cannot be stopped, pass cancelDisabled. |
| `submitDisabled` | `boolean` | — | Disable only submit (required fields empty, no changes). Cancel can still be pressed. |
| `busy` | `boolean` | — | Deprecated. Use `loading`. |
| `quietWhenDisabled` | `boolean` | — | Use the secondary look while submit cannot be pressed, and the primary color only when it can (for a form embedded in an input’s bottom bar: unobtrusive while empty or unchanged). |
| `tone` | `'destructive'` | — | The submit is an irreversible action such as delete or reject: light red fill with red text. |
| `destructive` | `boolean` | — | Deprecated. Use `tone="destructive"`. |
| `onCancel` | `() => void` | — | Without it there is no cancel (a create form that stays on the page has nothing to cancel). |
| `cancelLabel` | `string` | — | Cancel button text. Defaults to “Cancel”. |
| `cancelTestID` | `string` | — | Test identifier for the cancel button. |
| `cancelDisabled` | `boolean` | — | Disable only Cancel: canceling is meaningless with no changes, or once sent the submission cannot be stopped and leaving Cancel enabled would suggest it had been canceled. |
| `hint` | `string` | — | A short note left of the buttons, such as Unsaved changes. It truncates before the buttons move. |
| `leading` | `JSX.Element` | — | To the left of the buttons: unsaved notice, error message, or a secondary action such as “Regenerate”. The buttons always stay on the right. |
| `size` | `'sm' \| 'md'` | `'sm'` | Defaults to sm (inline forms in a right column or popover); use md for a full settings page. On phones the given value is used, and md when omitted. |
| `class` | `string` | — | Layout classes (outer margin, width). |
| `testID` | `string` | — | Test identifier, placed on the whole row. |

\* required

## Related

- TextField (text-field)
- Select (select)
- Switch (switch)
