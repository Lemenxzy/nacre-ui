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
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$Submitted: ${committed() || EMPTY_VALUE}`}</Text>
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
        <SearchField class={TOUCH ? 'w-full' : 'w-55 max-w-full'} size={size} value="" onChange={() => {}} placeholder="Search" accessibilityLabel={`$Search ${size}`} />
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
  const keyword = signal('')
  return (
    <View class={TOUCH ? 'w-full' : 'w-72 max-w-full'}>
      <SearchField variant="filled" value={keyword()} onChange={(value) => keyword.set(value)} />
    </View>
  )
}
```

### Search by field

KeywordSearch combines several text fields into one box, with a switcher on the left for the field to search; it hands over the full filter values on Return and on clear.

Phone: KeywordSearch merges several text fields into one box with a field switcher on the left; it hands over the full filter value when you tap the keyboard’s search key or clear it.

```tsx
import { Text, View, signal } from 'nsh'
import { KeywordSearch, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'
import type { FilterField, FilterValues } from 'nacre-ui'

const fields = (): FilterField[] => [
  { key: 'customer', label: 'Customer ID', type: 'text' },
  { key: 'phone', label: 'Phone number', type: 'int' },
]

export function SearchFieldKeyword() {
  const field = signal('customer')
  const values = signal<FilterValues>({})
  return (
    <View class="gap-2">
      <KeywordSearch fields={fields()} field={field()} onField={(key) => field.set(key)} values={values()} onSearch={(next) => values.set(next)} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`$Query: ${Object.keys(values()).length ? JSON.stringify(values()) : EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### Hand ↓ to a list

onArrowDown runs when ↓ is pressed in the field, to move focus to the results below; without it, ↓ is left alone.

```tsx
import { Text, View, signal } from 'nsh'
import { SearchField, TEXT_SIZE } from 'nacre-ui'

export function SearchFieldArrow() {
  const value = signal('')
  const downs = signal(0)
  return (
    <View class="gap-2">
      <SearchField testID="search-arrow" value={value()} onChange={(v) => value.set(v)} onArrowDown={() => downs.update((n) => n + 1)} placeholder="Press ↓ to move to the list" />
      <Text testID="search-arrow-count" class={`${TEXT_SIZE.small} text-muted-foreground`}>{String(downs())}</Text>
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

- The screen reader name defaults to “Search”, and the placeholder doesn’t count as a name; when a page has several search fields, tell them apart with accessibilityLabel.
- The clear button’s screen reader name is “Clear”.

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
| `value` * | `string` | — |  |
| `onChange` * | `(value: string) => void` | — |  |
| `onCommit` | `(value: string) => void` | — | 给了就是提交式（回车、清空、删空时提交，走服务端的搜索用）；不给就只有 onChange 实时过滤 |
| `placeholder` | `string` | — |  |
| `class` | `string` | — | 宽度与外边距；不给就撑满父容器 |
| `testID` | `string` | — |  |
| `autoFocus` | `boolean` | — |  |
| `inputRef` | `(node: InputRef) => void` | — |  |
| `leading` | `JSX.Element` | — | 放大镜之前的附加控件（如搜索字段的切换） |
| `trailing` | `JSX.Element` | — | 清除钮之后的附加控件（查找栏的「3/12」与上下跳转） |
| `onSubmit` | `(value: string) => void` | — | 回车：给了就交给它（查找栏跳到下一处），不再按提交式处理 |
| `onBlur` | `() => void` | — | 失焦（查找栏失焦时收起高亮） |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | xs 24 / sm 28（默认）12pt；md 32 / lg 36 13pt（独立成条时，如查找栏，用 md） |
| `onArrowDown` | `() => void` | — | 焦点在框里按 ↓ 时调用；不给时不接管 ↓ |
| `accessibilityLabel` | `string` | — | 读屏名；不给时是「搜索」（placeholder 不算名字） |
| `variant` | `'outline' \| 'filled'` | — | outline（默认）：发丝边 + 很淡的底，工具条、表单里的搜索框。filled：无边的淡灰井，栏顶的搜索（会话列表这类侧栏式的栏： macOS 信息、邮件、备忘录的侧栏搜索框没有描边，2026-12-03 用户截图「描边加底色、层次太多」）；聚焦时两者一样出焦点环 |

\* required

## Related

- TextField (text-field)
- FilterBar / FilterChip (filter)
