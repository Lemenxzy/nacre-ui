# SearchField

> A magnifier, an input, and a clear button once there’s text. With only onChange it filters instantly; with onCommit it submits (on Return and on clear, for server-side search). For a search across a choice of fields, see KeywordSearch in the FilterBar family.

Status: stable, Components: SearchField

## Import

```tsx
import { SearchField } from 'nacre-ui'
```

## Usage

```tsx
import { Text, View, signal } from 'nsh'
import { SearchField, TEXT_SIZE, TOUCH } from 'nacre-ui'

const sessions = () => [
  'Lin Jiayi',
  'Chen Zhiyuan',
  'Zhou Kexin',
  'Michael Wong',
]

export function SearchFieldUsage() {
  const SESSIONS = sessions()
  const keyword = signal('')
  const matched = () => SESSIONS.filter((name) => name.toLowerCase().includes(keyword().trim().toLowerCase()))
  return (
    <View class={TOUCH ? 'w-full gap-2' : 'w-60 max-w-full gap-2'}>
      <SearchField testID="search-field-usage" value={keyword()} onChange={(value) => keyword.set(value)} placeholder="Search chats" />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{matched().join(', ') || 'No matching chats'}</Text>
    </View>
  )
}
```

## Examples

### Submit on commit

onCommit fires on Return, on pressing clear and on deleting all text, with the value trimmed; suited to searches that hit the server.

Phone: onCommit fires when you tap the keyboard’s search key, tap clear or delete everything, with surrounding spaces trimmed; suited to server-side search.

```tsx
import { Text, View, signal } from 'nsh'
import { SearchField, TEXT_SIZE, TOUCH, EMPTY_VALUE } from 'nacre-ui'

export function SearchFieldCommit() {
  const keyword = signal('')
  const committed = signal('')
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <SearchField
        class={TOUCH ? 'w-full' : 'w-55 max-w-full'}
        value={keyword()}
        onChange={(value) => keyword.set(value)}
        onCommit={(value) => committed.set(value)}
        placeholder={TOUCH ? 'ID or phone' : 'Customer ID or phone number'}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Submitted: ${committed() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### Sizes

xs 24 / sm 28 (default) / md 32 / lg 36, the same scale as TextField; use md when it stands alone as a bar (a find bar).

Phone: Touch defaults are xs 28 / sm 36 / md 44 / lg 50. The radius and padding match the corresponding text field. The hit area extends to at least 44 pt.

```tsx
import { View } from 'nsh'
import { SearchField, TOUCH } from 'nacre-ui'

export function SearchFieldSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <SearchField class={TOUCH ? 'w-full' : 'w-55 max-w-full'} size={size} value="" onChange={() => {}} placeholder="Search" accessibilityLabel={`Search ${size}`} />
      ))}
    </View>
  )
}
```

### Borderless (column top)

variant="filled" is a borderless light well for the top of a sidebar-like list column, such as the conversation list (the sidebar search in macOS Messages and Mail); toolbars and forms keep the default outline. Both show the focus ring when focused.

```tsx
import { View, signal } from 'nsh'
import { SearchField, TOUCH } from 'nacre-ui'

export function SearchFieldFilled() {
  const keyword = signal('Lin Jiayi')
  return (
    <View class={TOUCH ? 'w-full' : 'w-72 max-w-full'}>
      <SearchField variant="filled" value={keyword()} onChange={(value) => keyword.set(value)} />
    </View>
  )
}
```

### Error, read-only and disabled

Inside a Field the label is the accessible name and error says how to fix it. An error turns the border red. Read-only has no box or clear button, and its text can still be selected and copied. Disabled fades to 40% and leaves the Tab order, with the reason next to it.

```tsx
import { View, signal } from 'nsh'
import { Field, SearchField, TOUCH } from 'nacre-ui'

export function SearchFieldStates() {
  const short = signal('L')
  const width = TOUCH ? 'w-full' : 'w-55 max-w-full'
  const tooShort = () => short().trim().length === 1
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field class={width} label="Customer name" error={tooShort() ? 'Enter at least 2 characters' : null}>
        <SearchField testID="search-states-invalid" invalid={tooShort()} value={short()} onChange={(value) => short.set(value)} />
      </Field>
      <Field class={width} label="Shared search" description="Saved by your lead, not editable">
        <SearchField testID="search-states-readonly" readOnly value="Deposit not credited" onChange={() => {}} />
      </Field>
      <Field class={width} label="Call records" description="Choose a date range first">
        <SearchField testID="search-states-disabled" disabled value="Lin Jiayi" onChange={() => {}} />
      </Field>
    </View>
  )
}
```

### Search by field

KeywordSearch combines several text fields into one box, with a switcher on the left for the field to search; it hands over the full filter values on Return and on clear.

Phone: KeywordSearch merges several text fields into one box with a field switcher on the left; it hands over the full filter value when you tap the keyboard’s search key or clear it.

```tsx
import { Text, View, signal } from 'nsh'
import { KeywordSearch, TEXT_SIZE } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'

const fields = (): FilterField[] => [
  { key: 'customer', label: 'Customer ID', type: 'text' },
  { key: 'phone', label: 'Phone number', type: 'int' },
]

export function SearchFieldKeyword() {
  const field = signal('customer')
  const values = signal<FilterValues>({})
  const colon = ': '
  const query = () => fields().filter(({ key }) => values()[key]).map(({ key, label }) => `${label}${colon}${values()[key]}`).join('')
  return (
    <View class="gap-2">
      <KeywordSearch fields={fields()} field={field()} onField={(key) => field.set(key)} values={values()} onSearch={(next) => values.set(next)} />
      <Text testID="search-keyword-query" class={`${TEXT_SIZE.small} text-muted-foreground`}>{query() || 'Nothing searched yet. Type and press Return'}</Text>
    </View>
  )
}
```

### Hand ↓ to a list

onArrowDown runs when ↓ is pressed in the field, to move focus to the results below; without it, ↓ is left alone.

```tsx
import { Text, View, signal } from 'nsh'
import { SearchField, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function SearchFieldArrow() {
  const value = signal('')
  const downs = signal(0)
  return (
    <View class={TOUCH ? 'w-full gap-2' : 'w-60 max-w-full gap-2'}>
      <SearchField testID="search-arrow" value={value()} onChange={(v) => value.set(v)} onArrowDown={() => downs.update((n) => n + 1)} placeholder="Press ↓ to move to the list" />
      <Text testID="search-arrow-count" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{'↓ handed over {n} times'.replace('{n}', String(downs()))}</Text>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Return | Submit (onCommit; onSubmit takes it when given) |
| Esc | Clear when there’s text; blur when empty |
| ↓ | Calls onArrowDown when given |

## Accessibility

- The screen reader name defaults to “Search”, or to the label of the Field around it; the placeholder doesn’t count as a name. When a page has several search fields, tell them apart with accessibilityLabel.
- The clear button’s screen reader name is “Clear”. After clearing, focus goes back to the input so people can keep typing.

## Do / Don’t

**Do**

- Instant filtering at the top of a list
- Submit server-side searches on Return (onCommit)
- Say what is searched in the placeholder (“Search chats”)

**Don’t**

- Put filter conditions in the search field (use filter chips)
- Hit the server on every keystroke

## API

### SearchField

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `string` | — | Search term, kept by the caller. |
| `onChange` * | `(value: string) => void` | — | Called when the search term changes (typing, clearing). |
| `onCommit` | `(value: string) => void` | — | When given, search is submit-based (commits on Enter, on clear and when emptied by deleting, for server-side search). Without it only onChange filters live. |
| `placeholder` | `string` | — | Gray text shown when empty, saying what to search (“Search conversations”). Defaults to “Search”. Truncates when it does not fit, with the full text on hover. |
| `class` | `string` | — | Width and outer margin. Without it the box fills its parent. |
| `testID` | `string` | — | Test identifier, set on the input. The outer box is `${testID}-frame` and the clear button is `${testID}-clear`. |
| `autoFocus` | `boolean` | — | Put the cursor in it when it appears. |
| `inputRef` | `(node: InputRef) => void` | — | Receives the native input, used to return focus to it. |
| `leading` | `JSX.Element` | — | Extra control before the magnifier (such as a search field switcher). |
| `trailing` | `JSX.Element` | — | Extra control after the clear button (the “3/12” and previous / next buttons of a find bar). |
| `onSubmit` | `(value: string) => void` | — | Enter: when given, it handles the key (a find bar jumps to the next match) and submit-based handling is skipped. |
| `onBlur` | `() => void` | — | Called on blur (a find bar removes its highlights when it loses focus). |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | 24 / 28 / 32 / 36 high with 12 / 13 / 14 / 14 text, the same set as TextField. Use md when it stands as a bar of its own (a find bar). On phones the heights are 28 / 36 / 44 / 50. |
| `onArrowDown` | `() => void` | — | Called when ↓ is pressed with focus in the box. Without it ↓ is not intercepted. |
| `accessibilityLabel` | `string` | — | Accessible name. Without it the label of the surrounding `Field` is read, and failing that “Search” (the placeholder does not count as a name). |
| `variant` | `'outline' \| 'filled'` | `'outline'` | outline: hairline border and a very faint fill, for search boxes in toolbars and forms. filled: a borderless light gray well, for search at the top of a column (sidebar-like columns such as a conversation list: the sidebar search boxes in macOS Messages, Mail and Notes have no border). Both show the same focus ring when focused. |
| `disabled` | `boolean` | — | Search is not available yet: the whole box drops to 40%, leaves the Tab order and has no clear button. Give the reason next to it. The caller disables its own controls in leading and trailing. |
| `readOnly` | `boolean` | — | Read only, like TextField: no border, fill, placeholder or clear button. The search term is not dimmed and can be selected and copied. Without a search term it reads “Not filled”. |
| `invalid` | `boolean` | — | The search term is wrong (fewer than 2 characters, bad format): the border turns red and the screen reader reports it as invalid. Say how to fix it in the error of the surrounding `Field`. |

\* required

## Related

- TextField (text-field)
- FilterBar / FilterChip (filter)
