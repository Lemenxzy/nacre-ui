# TextField

> Single-line or multiline input. Counts sit at the end of a single-line field or at the bottom right of a multiline field. Set counterWarnAt for a near-limit warning. Validation uses an error border and message. Use SearchField for search.

Status: stable, Components: TextField, TouchComposer

## Import

```tsx
import { TextField, TouchComposer } from 'nacre-ui'
```

## Usage

```tsx
import { signal } from 'nsh'
import { TextField, TOUCH } from 'nacre-ui'

export function TextFieldUsage() {
  const name = signal('')
  return <TextField class={TOUCH ? 'w-full' : 'w-60 max-w-full'} value={name()} onChange={(value) => name.set(value)} placeholder="Customer name" accessibilityLabel="Customer name" />
}
```

## Examples

### Multiline touch note

On touch, a multiline field is a borderless card with a live character count. maxLength limits how many characters can be entered.

```tsx
import { signal } from 'nsh'
import { TextField, TouchGroup } from 'nacre-ui'

export function TextFieldTouchNote() {
  const note = signal('')
  return <TouchGroup>
    <TextField testID="demo-touch-note" multiline accessibilityLabel="Note" placeholder="Note" maxLength={120} counter value={note()} onChange={(v) => note.set(v)} />
  </TouchGroup>
}
```

### Inline touch composer

TouchComposer is the add-new entry at the top of a list page. Collapsed it is one prompt row (showing the first line of a draft when there is one); tapping expands it in place into multiline input, an accessory area such as tags, and a footer with the count, Cancel and Submit, and focuses the input. Submit sits inside the card, so the keyboard never covers it. placeholder is the hint in the collapsed row and in the empty input; it falls back to label.

```tsx
import { signal } from 'nsh'
import { TouchComposer, TouchGroup } from 'nacre-ui'

export function TextFieldTouchComposer() {
  const note = signal('')
  const open = signal(false)
  return <TouchGroup>
    <TouchComposer
      testID="demo-touch-composer"
      label="Add a note"
      placeholder="Write down the key points"
      value={note()}
      onChange={(v) => note.set(v)}
      maxLength={500}
      expanded={open()}
      onExpand={() => open.set(true)}
      submitLabel="Save"
      canSubmit={note().trim().length > 0}
      onSubmit={() => {
        note.set('')
        open.set(false)
      }}
      onCancel={() => open.set(false)}
    />
  </TouchGroup>
}
```

### Always-open composer

A standalone edit page pins expanded to true and passes autoFocus. Use variant="titled" under value rows, so label gets its own line. Pass loading while submitting: the submit button spins and Cancel still works.

```tsx
import { cleanup, signal } from 'nsh'
import { TouchComposer, TouchGroup } from 'nacre-ui'

export function TextFieldTouchComposerOpen() {
  const note = signal('')
  const saving = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const stop = () => {
    clearTimeout(timer)
    saving.set(false)
  }
  return <TouchGroup>
    <TouchComposer
      testID="demo-touch-composer-open"
      variant="titled"
      label="Note"
      placeholder="Write down the key points"
      value={note()}
      onChange={(v) => note.set(v)}
      maxLength={500}
      expanded
      submitLabel="Save"
      canSubmit={note().trim().length > 0}
      loading={saving()}
      onSubmit={() => {
        saving.set(true)
        timer = setTimeout(() => {
          saving.set(false)
          note.set('')
        }, 1000)
      }}
      onCancel={stop}
    />
  </TouchGroup>
}
```

### Phone input

Requests NSH’s native phone-pad keyboard. The dial variant uses a 40pt field and large tabular digits. Formatting, validation and dialing remain with the caller.

Phone: On phones the dial field is 44 tall, a step above ordinary inputs (36), with 17 pt tabular digits.

```tsx
import { signal } from 'nsh'
import { Field, TextField } from 'nacre-ui'

export function TextFieldDial() {
  const number = signal('+852')
  return (
    <Field class="w-60 max-w-full" label="Phone number">
      <TextField variant="dial" keyboardType="phone-pad" autoCorrect={false} value={number()} onChange={(value) => number.set(value)} />
    </Field>
  )
}
```

### States

Editable, error, read-only and disabled. Pass invalid for an error and say how to fix it in Field’s error. readOnly drops the box without fading the text, which can still be selected and copied. disabled means it can’t be filled in yet: 40% opacity, not in the Tab order, with the reason next to it.

```tsx
import { View, signal } from 'nsh'
import { Field, TextField, TOUCH } from 'nacre-ui'

export function TextFieldStates() {
  const name = signal('')
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field class={TOUCH ? 'w-full' : 'w-50'} label="Customer name">
        <TextField size="md" value={name()} onChange={(value) => name.set(value)} placeholder="Click to see focus" />
      </Field>
      <Field class={TOUCH ? 'w-full' : 'w-50'} label="Phone" error="One digit is missing. Enter all 8.">
        <TextField size="md" defaultValue="138 0000" invalid />
      </Field>
      <Field class={TOUCH ? 'w-full' : 'w-50'} label="Customer ID" description="Generated by the system">
        <TextField size="md" value="H20481024" readOnly />
      </Field>
      <Field class={TOUCH ? 'w-full' : 'w-50'} label="Referrer" description="Enter the customer name first">
        <TextField size="md" placeholder="Enter the referrer’s name" disabled />
      </Field>
    </View>
  )
}
```

### Gray fill

variant="filled" has a gray fill and no border until it is focused, when the border takes the accent color. Use it when two inputs share a screen and must read apart, such as a question for AI next to a message to a customer. Forms keep the default look.

Phone: On phones a single-line field looks the same as the default, which already has a gray fill and no border. A multiline field keeps the card fill and its border takes the accent color on focus; the default multiline field draws no border on focus.

```tsx
import { View, signal } from 'nsh'
import { IconButton, TextField } from 'nacre-ui'

export function TextFieldFilled() {
  const question = signal('')
  const label = 'Ask AI'
  return (
    <View class="gap-2 w-80 max-w-full">
      <TextField
        testID="example-filled"
        variant="filled"
        size="md"
        multiline
        rows={1}
        value={question()}
        onChange={(value) => question.set(value)}
        accessibilityLabel={label}
        placeholder="Ask a question"
        trailing={<IconButton icon="ai" variant="float" size="md" round label="Ask" disabled={!question().trim()} onPress={() => question.set('')} />}
      />
      <TextField testID="example-filled-disabled" variant="filled" size="md" disabled value="" placeholder="Answering" accessibilityLabel="Disabled question field" />
    </View>
  )
}
```

### Multiline and count

On focus only the border changes, without the soft ring a single line gets; an invalid field still has its red ring. The counter and native maxLength both count Unicode code points, so 😀 counts as one. counter with maxLength shows the count at the end of a single line or below multiline input. counterWarnAt is an absolute count: this field changes color at 180/200 without rejecting input.

```tsx
import { signal } from 'nsh'
import { TextField } from 'nacre-ui'

export function TextFieldMultiline() {
  const note = signal('Identity verified')
  return (
    <TextField
      testID="example-notes-field"
      class="w-80 max-w-full"
      multiline
      rows={3}
      maxLength={200}
      counter
      counterWarnAt={180}
      value={note()}
      onChange={(value) => note.set(value)}
      placeholder="Write a chat note"
      accessibilityLabel="Chat notes"
    />
  )
}
```

### Sizes

xs 24 / sm 28 (default) / md 32 / lg 36, with 12 / 13 / 14 / 14 text; dialog forms use md, and controls in one row share one size. In every size the text starts 13 from the outer edge, in line with dropdown options and multiline input.

Phone: On phones: xs 28 / sm 36 (default) / md 44 / lg 50 with 16 pt text and the tap area padded to 44, a light gray fill with no idle border, switching to a white fill and accent outline on focus.

```tsx
import { View } from 'nsh'
import { TextField } from 'nacre-ui'

export function TextFieldSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <TextField testID={`demo-textfield-${size}`} class="w-50 max-w-full" size={size} placeholder="Enter text" accessibilityLabel={`Enter text ${size}`} />
      ))}
    </View>
  )
}
```

### Leading and trailing

leading / trailing hold an icon, a unit or a small button; the focus ring wraps the whole field.

```tsx
import { Text, View, signal } from 'nsh'
import { Field, Icon, TextField, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function TextFieldAffixes() {
  const amount = signal('5000')
  const email = signal('')
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field class={TOUCH ? 'w-full' : 'w-50'} label="Display name">
        <TextField testID="example-counted-name" defaultValue="Sam" maxLength={12} counter />
      </Field>
      <Field class={TOUCH ? 'w-full' : 'w-50'} label="Deposit amount">
        <TextField value={amount()} onChange={(value) => amount.set(value)} trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>HKD</Text>} />
      </Field>
      <Field class={TOUCH ? 'w-full' : 'w-55'} label="Customer email">
        <TextField value={email()} onChange={(value) => email.set(value)} placeholder="name@example.com" leading={<Icon name="mail" size={14} color="muted-foreground" />} />
      </Field>
    </View>
  )
}
```

### Insert at the caret

onSelectionChange reports the caret or selection, only while the field has focus, so after another button is pressed the last report is still where the user left off. To insert, first copy the position into a local variable, because focus() reports a few more times; then call focus(), setSelection and insertText. While an input method is composing, the position counts the letters not yet committed, so it can go past the end of value.

```tsx
import { View, signal } from 'nsh'
import type { InputRef } from 'nsh'
import { Button, TextField } from 'nacre-ui'
import type { FieldSelection } from 'nacre-ui'

export function TextFieldSelection() {
  const value = signal('Hello, thanks for writing')
  let field: InputRef | undefined
  let last: FieldSelection | undefined
  const insert = (text: string) => {
    const at = last ?? { start: value().length, end: value().length }
    field?.focus()
    field?.setSelection(at.start, at.end)
    field?.insertText(text)
  }
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <TextField
        testID="textfield-selection"
        class="w-60 max-w-full"
        value={value()}
        onChange={(next) => value.set(next)}
        inputRef={(node) => (field = node)}
        onSelectionChange={(at) => (last = at)}
        accessibilityLabel="Email subject"
      />
      <Button testID="textfield-selection-insert" onPress={() => insert('{customer}')}>Insert customer name</Button>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus the field (disabled fields are skipped) |
| Return | Single-line: submit (onSubmit); multiline: new line |

## Accessibility

- Inside a Field it reads the label by itself; accessibilityLabel is required when there is no visible label, and a placeholder doesn’t count as a name.
- Don’t rely on a red border alone for errors: say what is wrong in Field’s error. The box turns red and reports invalid to screen readers with it, so you don’t have to pass invalid.
- Disabled: 40% opacity and not editable; announced as disabled and not in the Tab order.

## Do / Don’t

**Do**

- Use TouchComposer for the add-new entry at the top of a list page instead of a full-width confirm button at the bottom, which the keyboard covers
- Pair it with Field for a label and error text
- Give accessibilityLabel when there is no visible label
- Turn on the count for multiline input with a length limit

**Don’t**

- Use a placeholder instead of a label
- Show errors with color alone
- Use it for search (use SearchField)

## API

### TextField

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | Controlled value. Without it the input keeps its own value; set the initial one with defaultValue. |
| `defaultValue` | `string` | — | Initial value when uncontrolled. |
| `onChange` | `(value: string) => void` | — | Called when the content changes, with the full text. |
| `onSubmit` | `(value: string) => void` | — | Called on submit (Enter in a single-line field), with the current text. |
| `onSelectionChange` | `(selection: FieldSelection) => void` | — | Called when the caret or selection moves, only while the field has focus. Pressing another button, or changing `value` from outside after blur, reports nothing, so the last report is where the user left off. macOS drops the selection on blur. To insert there, copy the last position into a local variable first (`focus()` reports a few more times), then use `inputRef`: `focus()`, `setSelection`, `insertText`. While an input method is composing, the position counts letters not yet committed, and it is reported before `onChange`. |
| `submitBehavior` | `'submit' \| 'blurAndSubmit' \| 'newline'` | — | What Enter does: multiline fields insert a new line by default, single-line fields submit. |
| `placeholder` | `string` | — | Gray text shown when empty, saying what to enter and in what format. It disappears on typing, and is neither a label nor an accessible name. |
| `multiline` | `boolean` | — | Multiline input. |
| `height` | `number` | — | Fixed height in points for multiline. Without it the height follows rows. |
| `rows` | `number` | — | Number of rows for multiline, each 20 on desktop and 24 on phones. Defaults to 3 rows on desktop and 5 on phones (120, the usual height in cards such as notes). |
| `maxLength` | `number` | — | Character limit, counted in Unicode code points (😀 counts as one). Typing stops at the limit. |
| `counter` | `boolean` | — | Show “typed / limit” (with maxLength): at the end of the row for single-line, in the bottom right corner for multiline. |
| `counterWarnAt` | `number` | — | Switch the counter to the warning color once it reaches this many characters. Input and validation are not affected. |
| `disabled` | `boolean` | — | Can’t be filled in yet: the whole box fades to 40% and leaves the Tab order. State the reason next to it. |
| `readOnly` | `boolean` | — | Read only: the content stays clearly legible but cannot be changed for now. Text color and contrast are unchanged; the border, fill and placeholder are removed, and the text can be selected, copied and reached with Tab. An empty value reads “Not filled”. Do not use `disabled` to mean read only: disabled dims the whole control to 40% and is for actions that are unavailable right now. |
| `invalid` | `boolean` | — | Filled in wrong: the border turns red and it is announced as invalid. Say how to fix it in the error of the surrounding `Field`; without `invalid`, the field follows that error. Pass false to a control in the same `Field` that is not wrong. |
| `autoFocus` | `boolean` | — | Put the cursor in it when it appears. |
| `autoCorrect` | `boolean` | — | The system’s autocorrect. Pass false for phone numbers, codes, account numbers and the like. |
| `autoCapitalize` | `AutoCapitalize` | — | Software keyboard auto-capitalization (defaults to sentences, capitalizing the start of each sentence). Pass none for case-sensitive values such as account numbers and IDs. |
| `keyboardType` | `KeyboardType` | — | Native software keyboard layout. phone-pad is for dialing; it does not format or validate the number. |
| `variant` | `'default' \| 'filled' \| 'dial'` | — | filled: a gray fill with no border until it is focused, for telling two inputs on one screen apart, such as a question for AI; on phones a multiline field keeps the same card fill as the default and only gains the border on focus. dial: large single-line monospaced digits, for a number box shared by keyboard entry and an on-screen dial pad. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | Desktop heights are 24 / 28 (default) / 32 / 36 with 12 / 13 / 14 / 14 text. Use md in dialog forms. |
| `class` | `string` | — | Box width, outer margin and the like. |
| `leading` | `JSX.Element` | — | A prefix for single-line, or content above the multiline input (such as a quote). |
| `trailing` | `JSX.Element` | — | Action at the end of the row. In multiline it aligns to the bottom of the input area. |
| `footer` | `JSX.Element` | — | Bottom row of a multiline box (things other than the counter: attachments, hints). |
| `testID` | `string` | — | Test identifier, set on the input. The outer box is `${testID}-box`. |
| `accessibilityLabel` | `string` | — | Accessible name. Inside a `Field` its label is read, so this can be omitted. With neither, a warning is logged to the console in development. |
| `inputRef` | `(node: InputRef) => void` | — | Receives the native input, used to return focus to it. |
| `onFocus` | `() => void` | — | Called when focus is gained. |
| `onBlur` | `() => void` | — | Called on blur; a good time to validate. |
| `onContentSizeChange` | `(event: { size: { width: number; height: number } }) => void` | — | Called when the content’s width or height changes, so the surrounding box can grow with it. |
| `scrollbar` | `boolean` | — | Show a scrollbar when multiline content overflows. |

\* required

### TouchComposer

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` | `string` | — | testID of the input. The collapsed row, cancel and submit are `-collapsed` / `-cancel` / `-submit`. |
| `label` * | `string` | — | Accessible name. Without a placeholder it is also the hint in the collapsed row. |
| `value` * | `string` | — | The entered content, kept by the caller. |
| `onChange` * | `(value: string) => void` | — | Called when the content changes (on every keystroke). |
| `placeholder` | `string` | — | Gray text shown when there is no content, also used when collapsed. Without it label is used. |
| `maxLength` | `number` | — | Maximum number of characters: the left of the bottom bar shows “typed/limit”, turning red when over. Input is not blocked; the caller sets `canSubmit` to false when over. |
| `minHeight` | `number` | — | Minimum height of the input area when expanded, 96 by default. It grows with the content. |
| `expanded` * | `boolean` | — | Controlled: whether it is expanded. Collapsed it is a single row, “✎ hint text”, showing the first line of the draft when there is one. |
| `onExpand` | `() => void` | — | The collapsed row was pressed: the caller sets expanded to true, and the input then takes focus and brings up the keyboard. |
| `autoFocus` | `boolean` | — | Focus as soon as it appears expanded (a pushed edit page). Opening from the collapsed row always focuses. |
| `header` | `JSX.Element` | — | Above the input area (the form’s value rows). |
| `variant` | `'plain' \| 'titled'` | — | Look when expanded: `titled` writes label on its own line above the input area. Use it below value rows so the names line up in a column, and give placeholder separately as “Enter text”. The default `plain` does not show it. |
| `titled` | `boolean` | — | Deprecated. Use `variant="titled"`. |
| `accessory` | `JSX.Element` | — | Below the input area and above the bottom bar (tag chips). |
| `submitLabel` * | `string` | — | Text on the submit button, naming the action (“Save”, “Send”). |
| `canSubmit` * | `boolean` | — | Whether submitting is possible now: pass false when there is no content or it is over the limit, and the submit button fades. |
| `loading` | `boolean` | — | Submitting: the submit button spins and ignores presses. Cancel can still be pressed and calls onCancel, where the caller stops the submission. If it cannot be stopped, pass cancelDisabled. |
| `submitting` | `boolean` | — | Deprecated. Use `loading`. |
| `onSubmit` * | `() => void` | — | Called when the submit button is pressed. After a successful submit, the caller clears the content and collapses. |
| `onCancel` | `() => void` | — | Without it there is no “Cancel” (a form that must be completed). |
| `cancelLabel` | `string` | — | Text on the cancel button. Defaults to “Cancel”. |
| `cancelDisabled` | `boolean` | — | Disable only Cancel: once sent, the submission cannot be stopped, and leaving Cancel enabled would suggest it had been canceled. |
| `disabled` | `boolean` | — | Writing is not possible now: the whole block fades and the collapsed row does not open. State the reason next to it. |
| `readOnly` | `boolean` | — | Read only: the content stays clearly legible and selectable, reads “Not filled” when empty, and there is no bottom bar. |
| `invalid` | `boolean` | — | The content is wrong: the input area gets a red border and the screen reader reports the error. Say what to change next to it. When over maxLength the counter turns red by itself. |
| `class` | `string` | — | Layout only: outer margin, flex. |

\* required

## Related

- Field (field)
- FixedTextField (fixed-text-field)
- SearchField (search-field)
- Select (select)
