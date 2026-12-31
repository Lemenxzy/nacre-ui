# Cascader

> Drills down a category tree level by level and only selects leaves; the popover has a search field at the top, and the result is the full path. Use it for fixed-depth data such as case and Notes categories.

Status: stable, Components: Cascader, TouchCascader, TouchCascaderSheet

## Import

```tsx
import { Cascader, TouchCascader, TouchCascaderSheet } from 'nacre-ui'
```

## Usage

```tsx
import { View, signal } from 'nsh'
import { Cascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const categories = (): CascaderNode[] => [
  { value: 'acct', label: 'Account', children: [{ value: 'open', label: 'Account opening', children: [] }, { value: 'close', label: 'Account closure', children: [] }] },
  { value: 'fund', label: 'Funds', children: [{ value: 'in', label: 'Deposit', children: [] }, { value: 'out', label: 'Withdrawal', children: [] }] },
]

export function CascaderUsage() {
  const path = signal<string[]>([])
  return (
    <View class="w-60 max-w-full">
      <Cascader testID="demo-cascader" label="Category" tree={categories()} value={path()} onChange={(next) => path.set(next)} placeholder="Choose a category" clearable />
    </View>
  )
}
```

## Examples

### Cascading touch picker

TouchCascader provides its own trigger and opens a bottom sheet. Selecting a leaf commits the full path.

```tsx
import { View, signal } from 'nsh'
import { TouchCascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const issues = (): CascaderNode[] => [
  { value: 'fund', label: 'Funds', children: [
    { value: 'in', label: 'Deposit', children: [] },
    { value: 'out', label: 'Withdrawal', children: [] },
  ] },
  { value: 'account', label: 'Account', children: [] },
]

export function CascaderTouchPicker() {
  const value = signal<string[]>([])
  return <View><TouchCascader testID="demo-touch-tree" label="Issue category"
    tree={issues()} value={value()} onChange={(path) => value.set(path)} clearable /></View>
}
```

### Invalid and disabled on a phone

An invalid field has a red outline, with the message in Field’s error. A disabled one can’t be opened but still shows the full path, and the text below says why it can’t be changed. variant="ghost" has no fill and is only as wide as its text, for changing a value in place in a description list.

```tsx
import { View, signal } from 'nsh'
import { Field, TouchCascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const issues = (): CascaderNode[] => [
  { value: 'fund', label: 'Funds', children: [
    { value: 'in', label: 'Deposit', children: [] },
    { value: 'out', label: 'Withdrawal', children: [] },
  ] },
  { value: 'account', label: 'Account', children: [] },
]

export function CascaderTouchStates() {
  const category = 'Issue category'
  const picked = signal(['fund', 'out'])
  return (
    <View class="gap-5">
      <Field label={category} required error="Choose a category to save">
        <TouchCascader testID="demo-touch-tree-invalid" label={category} tree={issues()} value={[]} onChange={() => {}} placeholder="Select" invalid />
      </Field>
      <Field label={category} description="This chat is archived and can’t be changed">
        <TouchCascader testID="demo-touch-tree-disabled" label={category} tree={issues()} value={['fund', 'in']} onChange={() => {}} disabled />
      </Field>
      <View class="flex-row">
        <TouchCascader testID="demo-touch-tree-ghost" variant="ghost" label={category} tree={issues()} value={picked()} onChange={(next) => picked.set(next)} />
      </View>
    </View>
  )
}
```

### From a form row

When the page already has an entry (a row in a group), use TouchCascaderSheet and keep open yourself. Reopening lands on the level of the selected option; tap Back and the parent is checked as well.

```tsx
import { View, signal } from 'nsh'
import { TouchCascaderSheet, TouchGroup, TouchValueRow } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const issues = (): CascaderNode[] => [
  { value: 'fund', label: 'Funds', children: [
    { value: 'in', label: 'Deposit', children: [] },
    { value: 'out', label: 'Withdrawal', children: [] },
  ] },
  { value: 'account', label: 'Account', children: [] },
]

export function CascaderTouchSheet() {
  const open = signal(false)
  const path = signal<string[]>(['fund', 'in'])
  const category = 'Issue category'
  const labels = () => {
    const parent = issues().find((node) => node.value === path()[0])
    return [parent, parent?.children.find((node) => node.value === path()[1])].flatMap((node) => node ? [node.label] : [])
  }
  return <View>
    <TouchGroup>
      <TouchValueRow testID="demo-touch-tree-row" label={category} value={labels().join(' / ')} placeholder="Select" onPress={() => open.set(true)} />
    </TouchGroup>
    <TouchCascaderSheet testID="demo-touch-tree-panel" label={category} tree={issues()} value={path()} onChange={(next) => path.set(next)} clearable
      open={open()} onClose={() => open.set(false)} />
  </View>
}
```

### States

Pair invalid with Field for the error text. When disabled it doesn’t open and still shows the full path, and the text below says why it can’t be changed. With no categories at all, the popover shows emptyText.

Phone: Pair invalid with Field for the error text. When disabled it doesn’t open and still shows the full path, and the text below says why it can’t be changed. With no categories at all, the sheet shows emptyText.

```tsx
import { View } from 'nsh'
import { Cascader, Field, TOUCH } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const categories = (): CascaderNode[] => [
  { value: 'acct', label: 'Account', children: [{ value: 'open', label: 'Account opening', children: [] }, { value: 'close', label: 'Account closure', children: [] }] },
  { value: 'fund', label: 'Funds', children: [{ value: 'in', label: 'Deposit', children: [] }, { value: 'out', label: 'Withdrawal', children: [] }] },
]

export function CascaderStates() {
  const category = 'Category'
  const choose = 'Choose a category'
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-48'} required label={category} error="Choose a category to save">
        <Cascader testID="demo-cascader-invalid" label={category} tree={categories()} value={[]} onChange={() => {}} placeholder={choose} invalid />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-48'} label={category} description="This chat is archived and can’t be changed">
        <Cascader testID="demo-cascader-disabled" label={category} tree={categories()} value={['fund', 'in']} onChange={() => {}} disabled />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-48'} label={category} description="No categories yet. Add one in Settings">
        <Cascader testID="demo-cascader-empty" label={category} tree={[]} value={[]} onChange={() => {}} placeholder={choose} emptyText="No categories" />
      </Field>
    </View>
  )
}
```

### Two looks

field (the default) is for forms and fills the row. ghost has no fill until hovered; use it in dense places such as a property list, where it is as wide as its content.

Phone: On a phone both are drawn as a form select.

```tsx
import { View, signal } from 'nsh'
import { Cascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const categories = (): CascaderNode[] => [
  { value: 'acct', label: 'Account', children: [{ value: 'open', label: 'Account opening', children: [] }, { value: 'close', label: 'Account closure', children: [] }] },
  { value: 'fund', label: 'Funds', children: [{ value: 'in', label: 'Deposit', children: [] }, { value: 'out', label: 'Withdrawal', children: [] }] },
]

export function CascaderVariants() {
  const path = signal<string[]>(['fund', 'in'])
  const category = 'Category'
  return (
    <View class="flex-row flex-wrap items-center gap-6">
      <View class="w-48">
        <Cascader testID="demo-cascader-field" label={category} tree={categories()} value={path()} onChange={(next) => path.set(next)} />
      </View>
      <View class="flex-row">
        <Cascader testID="demo-cascader-ghost" variant="ghost" label={category} tree={categories()} value={path()} onChange={(next) => path.set(next)} />
      </View>
    </View>
  )
}
```

### Three levels and breadcrumbs

After drilling down, a breadcrumb “‹ Category / Trading / HK stocks” appears at the top; click any level to go back. Reopening lands on the level of the selected leaf.

```tsx
import { View, signal } from 'nsh'
import { Cascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const trade = (): CascaderNode[] => [
  {
    value: 'trade',
    label: 'Trading',
    children: [
      { value: 'hk', label: 'HK stocks', children: [{ value: 'order-failed', label: 'Order failed', children: [] }, { value: 'cancel', label: 'Cancellation failed', children: [] }] },
      { value: 'us', label: 'US stocks', children: [{ value: 'premarket', label: 'Pre-market trading', children: [] }, { value: 'fractional', label: 'Fractional shares', children: [] }] },
    ],
  },
  { value: 'quote', label: 'Quotes', children: [{ value: 'delay', label: 'Delayed quotes', children: [] }, { value: 'level2', label: 'Level 2 access', children: [] }] },
]

export function CascaderDeep() {
  const path = signal<string[]>(['trade', 'hk', 'order-failed'])
  return (
    <View class="w-70 max-w-full">
      <Cascader testID="example-cascader-trade" label="Issue type" tree={trade()} value={path()} onChange={(next) => path.set(next)} clearable />
    </View>
  )
}
```

### Multilingual search

searchText holds the names in three languages (newline-separated); search matches a leaf in any of them, and results show the full path.

```tsx
import { View, signal } from 'nsh'
import { Cascader } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

const trilingual = (): CascaderNode[] => [
  {
    value: 'security',
    label: 'Account security',
    searchText: '账户安全\n帳戶安全\nAccount security',
    children: [
      { value: 'password', label: 'Reset password', searchText: '重置密码\n重設密碼\nReset password', children: [] },
      { value: '2fa', label: 'Two-factor authentication', searchText: '两步验证\n兩步驗證\nTwo-factor authentication', children: [] },
    ],
  },
]

export function CascaderSearchText() {
  const path = signal<string[]>([])
  return (
    <View class="w-70 max-w-full">
      <Cascader
        testID="example-cascader-trilingual"
        label="Inquiry category"
        tree={trilingual()}
        value={path()}
        onChange={(next) => path.set(next)}
        placeholder="Try searching 密码"
        searchPlaceholder="Search in Simplified Chinese, Traditional Chinese or English"
      />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Space / Return | Open from the trigger |
| ↑ ↓ | Move between options on the current level, wrapping at the ends, starting from the selected one; with none selected, the first ↓ goes to the first option and the first ↑ to the last |
| → | Go into the next level of the highlighted option (while the search field is empty) |
| ← | Go back one level, highlighting the option you came from (while the search field is empty) |
| Return | Drill down when there are children; select a leaf, close, and return focus to the trigger |
| Esc | Close |
| Tab / ⇧Tab | Close and move focus away |

## Accessibility

- label is required: it names the trigger and list for screen readers, and is the root of the breadcrumb.
- When clearable, a “Clear” button appears, read as “Clear”. After clearing from the keyboard, focus goes back to the trigger.

## Do / Don’t

**Do**

- Keep it to 3 levels or fewer
- Show the full path once selected
- Provide searchText in multilingual setups

**Don’t**

- Use a cascader for flat options (use a select or combobox)
- Allow selecting intermediate nodes

## API

### Cascader

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` * | `string` | — | Test identifier for the trigger. The popover, search field, list and clear button append `-popup`, `-search`, `-list` and `-clear` to it. |
| `label` * | `string` | — | Field name: the accessible name and breadcrumb root (“‹ Category”). |
| `tree` * | `readonly CascaderNode[]` | — | Category tree. An item with empty children is a leaf. |
| `value` * | `readonly string[]` | — | Full path of the selected leaf (values from root to leaf). |
| `onChange` * | `(path: string[]) => void` | — | Called only when a leaf is selected. With clearable, clearing passes []. |
| `placeholder` | `string` | — | Placeholder shown when nothing is selected. Defaults to the field name. |
| `searchPlaceholder` | `string` | — | Placeholder of the search field in the popover. Defaults to “Search by keyword”. |
| `emptyText` | `string` | — | Message when the tree is empty. |
| `invalid` | `boolean` | — | Error: the trigger gets a red border and the state is announced by the screen reader. Field supplies the error text. |
| `disabled` | `boolean` | — | Disabled: pressing does not open it, and the selected path still shows. |
| `clearable` | `boolean` | — | Can be cleared once a value is selected: the arrow becomes a clear button. |
| `variant` | `'field' \| 'ghost'` | — | `field` (default): a select box in a form that fills its row. `ghost`: no background until hover, sized to content (editing a value in place in a description list). |

\* required

### TouchCascader

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` * | `string` | — | Test identifier for the trigger. The popover, search field, list and clear button append `-popup`, `-search`, `-list` and `-clear` to it. |
| `label` * | `string` | — | Field name: the accessible name and breadcrumb root (“‹ Category”). |
| `tree` * | `readonly CascaderNode[]` | — | Category tree. An item with empty children is a leaf. |
| `value` * | `readonly string[]` | — | Full path of the selected leaf (values from root to leaf). |
| `onChange` * | `(path: string[]) => void` | — | Called only when a leaf is selected. With clearable, clearing passes []. |
| `placeholder` | `string` | — | Placeholder shown when nothing is selected. Defaults to the field name. |
| `searchPlaceholder` | `string` | — | Placeholder of the search field in the popover. Defaults to “Search by keyword”. |
| `emptyText` | `string` | — | Message when the tree is empty. |
| `invalid` | `boolean` | — | Error: the trigger gets a red border and the state is announced by the screen reader. Field supplies the error text. |
| `disabled` | `boolean` | — | Disabled: pressing does not open it, and the selected path still shows. |
| `clearable` | `boolean` | — | Can be cleared once a value is selected: the arrow becomes a clear button. |
| `variant` | `'field' \| 'ghost'` | `'field'` | `field` (default): a select box in a form that fills its row. `ghost`: no background until hover, sized to content (editing a value in place in a description list). |

\* required

### TouchCascaderSheet

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` * | `string` | — | Test identifier for the trigger. The popover, search field, list and clear button append `-popup`, `-search`, `-list` and `-clear` to it. |
| `label` * | `string` | — | Field name: the accessible name and breadcrumb root (“‹ Category”). |
| `tree` * | `readonly CascaderNode[]` | — | Category tree. An item with empty children is a leaf. |
| `value` * | `readonly string[]` | — | Full path of the selected leaf (values from root to leaf). |
| `onChange` * | `(path: string[]) => void` | — | Called only when a leaf is selected. With clearable, clearing passes []. |
| `placeholder` | `string` | — | Placeholder shown when nothing is selected. Defaults to the field name. |
| `searchPlaceholder` | `string` | — | Placeholder of the search field in the popover. Defaults to “Search by keyword”. |
| `emptyText` | `string` | — | Message when the tree is empty. |
| `invalid` | `boolean` | — | Error: the trigger gets a red border and the state is announced by the screen reader. Field supplies the error text. |
| `disabled` | `boolean` | — | Disabled: pressing does not open it, and the selected path still shows. |
| `clearable` | `boolean` | — | Can be cleared once a value is selected: the arrow becomes a clear button. |
| `variant` | `'field' \| 'ghost'` | — | `field` (default): a select box in a form that fills its row. `ghost`: no background until hover, sized to content (editing a value in place in a description list). |
| `open` * | `boolean` | — | Whether the sheet is open, kept by the caller. Each open starts at the level of the selected item. |
| `onClose` * | `() => void` | — | Called after a selection or clear, when Cancel is pressed or on swipe down. Set `open` to false here. |

\* required

## Related

- Combobox (combobox)
- Select (select)
- Field (field)
