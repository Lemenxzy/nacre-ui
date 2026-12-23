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

Empty, read-only, error and disabled. When both sides are empty the placeholder follows the fixed text. Read-only drops the fill and still lets the user select and copy the whole sentence. Disabled leaves the Tab order.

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
      <Field label="Disabled">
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
- Don’t rely on a red border alone for errors: use Field’s error for a warning icon plus text.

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
| `fixedText` * | `string` | — | 夹在中间、用户改不了也删不掉的字 |
| `value` | `FixedTextValue` | — | 固定文字前后的两段字；不受控时用 defaultValue |
| `defaultValue` | `FixedTextValue` | — |  |
| `onChange` | `(value: FixedTextValue) => void` | — |  |
| `onSubmit` | `(value: FixedTextValue) => void` | — | 按回车 |
| `placeholder` | `string` | — | 两段都空时跟在固定文字后面的提示 |
| `maxLength` | `number` | — | 前后两段合计的字数上限，不含固定文字；打字和粘贴只收得下的部分 |
| `counter` | `boolean` | — | 行尾显示「已输入 / 上限」（配 maxLength） |
| `counterWarnAt` | `number` | — | 计数达到此字数时换警示色，不影响输入与校验 |
| `readOnly` | `boolean` | — | 不可编辑，仍可选中和复制整句 |
| `disabled` | `boolean` | — |  |
| `invalid` | `boolean` | — |  |
| `autoFocus` | `boolean` | — |  |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | 同 TextField：xs 24 / sm 28（默认）/ md 32 / lg 36；写满一行后换行、框跟着长高 |
| `class` | `string` | — | 框的宽度、外边距等 |
| `testID` | `string` | — |  |
| `accessibilityLabel` | `string` | — |  |
| `onFocus` | `() => void` | — |  |
| `onBlur` | `() => void` | — |  |

\* required

## Related

- TextField (text-field)
- Field (field)
