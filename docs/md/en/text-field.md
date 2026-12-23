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

TouchComposer is the add-new entry at the top of a list page. Collapsed it is one prompt row (showing the first line of a draft when there is one); tapping expands it in place into multiline input, an accessory area such as tags, and a footer with the count, Cancel and Submit, and focuses the input. Submit sits inside the card, so the keyboard never covers it. A standalone edit page pins expanded to true and passes autoFocus.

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

### Phone input

Requests NSH’s native phone-pad keyboard. The dial variant uses a 40pt field and large tabular digits. Formatting, validation and dialing remain with the caller.

Phone: On phones the dial field is 44 tall, a step above ordinary inputs (36), with 17 pt tabular digits.

```tsx
import { signal } from 'nsh'
import { TextField } from 'nacre-ui'

export function TextFieldDial() {
  const number = signal('+852')
  return <TextField variant="dial" keyboardType="phone-pad" autoCorrect={false} value={number()} onChange={(value) => number.set(value)} accessibilityLabel="Phone number" />
}
```

### States

Editable, error (invalid) and disabled. Disabled: 40% opacity, not editable, and not in the Tab order; pair an error with a Field that shows the error text.

```tsx
import { View, signal } from 'nsh'
import { TextField } from 'nacre-ui'

export function TextFieldStates() {
  const name = signal('')
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <TextField class="w-50 max-w-full" size="md" value={name()} onChange={(value) => name.set(value)} placeholder="Click to see focus" accessibilityLabel="Example" />
      <TextField class="w-50 max-w-full" size="md" value="138 0000" invalid accessibilityLabel="Error" />
      <TextField class="w-50 max-w-full" size="md" value="Disabled" disabled accessibilityLabel="Disabled" />
    </View>
  )
}
```

### Multiline and count

The counter and native maxLength both count Unicode code points, so 😀 counts as one. counter with maxLength shows the count at the end of a single line or below multiline input. counterWarnAt is an absolute count: this field changes color at 180/200 without rejecting input.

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

xs 24 / sm 28 (default) / md 32 / lg 36; dialog forms use md, and controls in one row share one size.

Phone: On phones: xs 28 / sm 36 (default) / md 44 / lg 50 with 16 pt text and the tap area padded to 44, a light gray fill with no idle border, switching to a white fill and accent outline on focus.

```tsx
import { View } from 'nsh'
import { TextField } from 'nacre-ui'

export function TextFieldSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <TextField testID={`demo-textfield-${size}`} class="w-50 max-w-full" size={size} placeholder="Enter text" accessibilityLabel={`$Enter text ${size}`} />
      ))}
    </View>
  )
}
```

### Leading and trailing

leading / trailing hold an icon, a unit or a small button; the focus ring wraps the whole field.

```tsx
import { Text, View, signal } from 'nsh'
import { Icon, TextField, TEXT_SIZE } from 'nacre-ui'

export function TextFieldAffixes() {
  const amount = signal('5000')
  const email = signal('')
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <TextField testID="example-counted-name" class="w-50" defaultValue="Sam" maxLength={12} counter
        accessibilityLabel="Display name" />
      <TextField
        class="w-50 max-w-full"
        value={amount()}
        onChange={(value) => amount.set(value)}
        accessibilityLabel="Deposit amount"
        trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>HKD</Text>}
      />
      <TextField
        class="w-55 max-w-full"
        value={email()}
        onChange={(value) => email.set(value)}
        placeholder="Customer email"
        accessibilityLabel="Customer email"
        leading={<Icon name="mail" size={14} color="muted-foreground" />}
      />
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

- accessibilityLabel is required when there is no visible label; inside a Field, make it match the label (NSH has no label-for).
- Don’t rely on a red border alone for errors: use Field’s error for a warning icon plus text.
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
| `value` | `string` | — |  |
| `defaultValue` | `string` | — |  |
| `onChange` | `(value: string) => void` | — |  |
| `onSubmit` | `(value: string) => void` | — |  |
| `submitBehavior` | `'submit' \| 'blurAndSubmit' \| 'newline'` | — | 回车的行为：多行默认换行，单行默认提交 |
| `placeholder` | `string` | — |  |
| `multiline` | `boolean` | — |  |
| `height` | `number` | — | 多行的固定高（pt）；不给时按 rows 行算 |
| `rows` | `number` | — | 多行的行数，每行桌面 20、手机 24；默认桌面 3 行、手机 5 行（120，备注类卡片的常用高） |
| `maxLength` | `number` | — |  |
| `counter` | `boolean` | — | 显示「已输入 / 上限」（配 maxLength）：单行在行尾，多行在右下角 |
| `counterWarnAt` | `number` | — | 计数达到此字数时换警示色，不影响输入与校验 |
| `disabled` | `boolean` | — |  |
| `invalid` | `boolean` | — |  |
| `autoFocus` | `boolean` | — |  |
| `autoCorrect` | `boolean` | — |  |
| `autoCapitalize` | `AutoCapitalize` | — | 软键盘自动大写（默认 sentences，句首大写）；账号、编号这类区分大小写的值传 none |
| `keyboardType` | `KeyboardType` | — | 原生软键盘布局；phone-pad 用于拨号，不负责号码格式化与校验 |
| `variant` | `'default' \| 'dial'` | — | 单行大号等宽数字，适合键盘输入与屏上拨号键共用的号码框 |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | xs 24 / sm 28（默认）12pt；md 32 / lg 36 13pt（对话框表单用 md） |
| `class` | `string` | — | 框的宽度、外边距等 |
| `leading` | `JSX.Element` | — | 单行的前缀或多行输入上方的内容（如引用） |
| `trailing` | `JSX.Element` | — | 行尾操作，多行时贴齐输入区域底部 |
| `footer` | `JSX.Element` | — | 多行框底部一行（计数之外的东西：附件、提示） |
| `testID` | `string` | — |  |
| `accessibilityLabel` | `string` | — |  |
| `inputRef` | `(node: InputRef) => void` | — |  |
| `onFocus` | `() => void` | — |  |
| `onBlur` | `() => void` | — |  |
| `onContentSizeChange` | `(event: { size: { width: number; height: number } }) => void` | — |  |
| `scrollbar` | `boolean` | — |  |

\* required

### TouchComposer

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` | `string` | — | 输入框的 testID；收起行、取消、提交分别是 `-collapsed` / `-cancel` / `-submit` |
| `label` * | `string` | — | 读屏名；没给 placeholder 时也当收起行的提示文字 |
| `value` * | `string` | — |  |
| `onChange` * | `(value: string) => void` | — |  |
| `placeholder` | `string` | — |  |
| `maxLength` | `number` | — |  |
| `minHeight` | `number` | — | 展开后输入区最小高，默认 96；随内容长高 |
| `expanded` * | `boolean` | — | 受控：是否展开。收起时是一行「✎ 提示文字」，有草稿时显示草稿首行 |
| `onExpand` | `() => void` | — | 点收起行：调用方把 expanded 置 true，输入框随即聚焦弹出键盘 |
| `autoFocus` | `boolean` | — | 展开时一出现就聚焦（推入的编辑页）；从收起行点开的总会聚焦 |
| `header` | `JSX.Element` | — | 输入区上方（表单的值行） |
| `titled` | `boolean` | — | 展开态在输入区上方单独一行显示 label（放在值行下面时给 true，名字对齐成一列；placeholder 另给「请输入」） |
| `accessory` | `JSX.Element` | — | 输入区下方、底栏上方（标签胶囊） |
| `submitLabel` * | `string` | — |  |
| `canSubmit` * | `boolean` | — |  |
| `submitting` | `boolean` | — |  |
| `onSubmit` * | `() => void` | — |  |
| `onCancel` | `() => void` | — | 不给就不出「取消」（必须填完的表单） |
| `cancelLabel` | `string` | — |  |

\* required

## Related

- Field (field)
- FixedTextField (fixed-text-field)
- SearchField (search-field)
- Select (select)
