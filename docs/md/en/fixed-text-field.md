# FixedTextField

> A sentence with a piece of text the user can’t change or delete, free to write on both sides, such as “Tap Live agent to reach us”. The frame, focus, error and count match TextField.

Status: experimental, Components: FixedTextField

## Import

```tsx
import { FixedTextField } from 'nacre-ui'
```

## Usage

No upstream component to follow; it comes from a product need: editing a prompt whose button name must match the interface and stay as it is. The fixed text is an atom node in the editor (after ProseMirror’s NodeSpec.atom: https://prosemirror.net/docs/ref/#model.NodeSpec.atom), so the caret steps over it as one piece; unlike there, backspace and cut can’t remove it. The frame and every state follow TextField.

```tsx
import { View, signal } from 'nsh'
import { Field, FixedTextField, TOUCH } from 'nacre-ui'
import type { FixedTextValue } from 'nacre-ui'

const agent = () => 'Live agent'

const label = () => 'Hand-off message'

const width = TOUCH ? 'w-full' : 'w-80 max-w-full'

export function FixedTextFieldUsage() {
  const text = signal<FixedTextValue>({
    before: 'You can tap ',
    after: ' to reach our team',
  })
  return (
    <View class={width}>
      <Field label={label()}>
        <FixedTextField testID="example-fixed" size="md" fixedText={agent()} value={text()} onChange={(value) => text.set(value)} maxLength={40} counter counterWarnAt={36} />
      </Field>
    </View>
  )
}
```

## Examples

### States

Empty, read-only, error and disabled. When both sides are empty the placeholder follows the fixed text. Read-only drops the box and still lets the user select and copy the whole sentence; with both sides empty it says “Not filled”. Disabled leaves the Tab order, with the reason next to it.

```tsx
import { View } from 'nsh'
import { Field, FixedTextField, TOUCH } from 'nacre-ui'

const agent = () => 'Live agent'

const label = () => 'Hand-off message'

const width = TOUCH ? 'w-full' : 'w-80 max-w-full'

export function FixedTextFieldStates() {
  const sample = () => ({ before: 'Tap ', after: ' for help' })
  return (
    <View class={`${width} gap-3`}>
      <Field label="Empty">
        <FixedTextField testID="example-fixed-empty" size="md" fixedText={agent()} placeholder="Write around it" />
      </Field>
      <Field label="Read-only">
        <FixedTextField testID="example-fixed-readonly" size="md" readOnly fixedText={agent()} defaultValue={sample()} />
      </Field>
      <Field label="Error" error="Enter a message">
        <FixedTextField testID="example-fixed-error" size="md" invalid fixedText={agent()} />
      </Field>
      <Field label="Disabled" description="Turn on live agent hand-off first">
        <FixedTextField testID="example-fixed-disabled" size="md" disabled fixedText={agent()} defaultValue={sample()} />
      </Field>
    </View>
  )
}
```

### Longer than one line

The field grows when the text reaches a second line, and the count stays at the bottom right. maxLength counts both sides without the fixed text. Longer content set from outside still shows, with the count in red.

```tsx
import { View } from 'nsh'
import { Field, FixedTextField, TOUCH } from 'nacre-ui'

const agent = () => 'Live agent'

const label = () => 'Hand-off message'

const width = TOUCH ? 'w-full' : 'w-80 max-w-full'

export function FixedTextFieldLong() {
  return (
    <View class={width}>
      <Field label={label()}>
        <FixedTextField
          testID="example-fixed-long"
          size="md"
          fixedText={agent()}
          maxLength={40}
          counter
          defaultValue={{
            before: 'If this did not answer your question, tap ',
            after: ' and our team will help you from 9:00 to 18:00',
          }}
        />
      </Field>
    </View>
  )
}
```

### Sizes

xs 24 / sm 28 (default) / md 32 / lg 36, the same heights as TextField and buttons in one row.

Phone: On phones: xs 28 / sm 36 (default) / md 44 / lg 50 with 16 pt text.

```tsx
import { View } from 'nsh'
import { FixedTextField, TOUCH } from 'nacre-ui'

const agent = () => 'Live agent'

const label = () => 'Hand-off message'

const width = TOUCH ? 'w-full' : 'w-80 max-w-full'

export function FixedTextFieldSizes() {
  return (
    <View class={`${width} gap-2`}>
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <FixedTextField testID={`example-fixed-${size}`} size={size} fixedText={agent()} placeholder="Write around it" accessibilityLabel={`${label()} ${size}`} />
      ))}
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus the field with the caret at the end (disabled fields are skipped) |
| ← / → | Move by character, stepping over the fixed text as one piece |
| Backspace / Delete | Next to the fixed text the caret steps over it; press again to delete on the other side |
| ⌘A 后删除、剪切或打字 | Clear or replace both sides only; the fixed text stays |
| Return | Submit (onSubmit) without a new line |
| Esc | Close the surrounding dialog, drawer or popover; outside one, give up the focus |

## Accessibility

- accessibilityLabel is required when there is no visible label; inside a Field it takes the label, description and error from the Field.
- Screen readers read the whole sentence as the value, fixed text included.
- Don’t rely on a red border alone for errors: say what is wrong in Field’s error. The box turns red and reports invalid to screen readers with it, so you don’t have to pass invalid.

## Do / Don’t

**Do**

- Use words that really appear in the interface, such as a button name
- Save before and after separately and add the fixed text when showing the sentence
- Turn on the count when there is a length limit

**Don’t**

- Use it to let people insert several variables
- Put a whole explanation into the fixed text
- Use a placeholder instead of a label

## API

### FixedTextField

| Prop | Type | Default | Description |
|---|---|---|---|
| `fixedText` * | `string` | — | Text in the middle that the user can’t change or delete. |
| `value` | `FixedTextValue` | — | The two parts of text before and after the fixed text. Use defaultValue when uncontrolled. |
| `defaultValue` | `FixedTextValue` | — | Initial value when uncontrolled. |
| `onChange` | `(value: FixedTextValue) => void` | — | Called when the text of the two parts before and after changes. |
| `onSubmit` | `(value: FixedTextValue) => void` | — | Called on Enter. |
| `placeholder` | `string` | — | Hint that follows the fixed text when both parts are empty. It is not an accessible name. |
| `maxLength` | `number` | — | Character limit for the two parts combined, excluding the fixed text. Typing and pasting take only what fits. |
| `counter` | `boolean` | — | Show “typed / limit” at the end of the row (with maxLength). |
| `counterWarnAt` | `number` | — | Switch the counter to the warning color once it reaches this many characters. Input and validation are not affected. |
| `readOnly` | `boolean` | — | Read-only, like TextField: removes the border, input fill and placeholder without dimming the text, and the whole sentence can still be selected and copied. Shows “Not filled in” when both parts are empty. |
| `disabled` | `boolean` | — | Can’t be filled in yet: the whole box fades to 40% and leaves the Tab order. State the reason next to it. |
| `invalid` | `boolean` | — | Filled in wrong: the border turns red and it is announced as invalid. Say how to fix it in the error of the surrounding `Field`; without `invalid`, the field follows that error. Pass false to a control in the same `Field` that is not wrong. |
| `autoFocus` | `boolean` | — | Put the cursor in it when it appears. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | Same as TextField: xs 24 / sm 28 (default) / md 32 / lg 36. Text wraps once a line is full, and the box grows with it. |
| `class` | `string` | — | Box width, outer margin and the like. |
| `testID` | `string` | — | Test identifier, on the editing area. The frame is `${testID}-box` and the fixed text is `${testID}-fixed`. |
| `accessibilityLabel` | `string` | — | Accessible name. Inside a `Field` its label is read, so this can be omitted. With neither, a warning is logged to the console in development. |
| `onFocus` | `() => void` | — | Called when focus is gained. |
| `onBlur` | `() => void` | — | Called on blur; a good time to validate. |

\* required

## Related

- TextField (text-field)
- Field (field)
