# Bottom sheet TouchSheet

> Present a temporary task from the bottom of a phone screen. The title and search field stay above the scrolling results. Options and the bottom safe area share the sheet material, with inset separators between rows.

Status: experimental, Components: TouchSheet, TouchSheetFrame, TouchSearchField, TouchTrigger

## Import

```tsx
import { TouchSheet, TouchSheetFrame, TouchSearchField, TouchTrigger } from 'nacre-ui'
```

## Search and select

Tap the language field and type to filter the list. Choosing a result dismisses the sheet and updates the field.

```tsx
import { signal, View } from 'nsh'
import { SelectTrigger, TouchGroup, TouchRow, TouchSearchField, TouchSheet, TouchTrigger } from 'nacre-ui'

export function TouchSheetSearch() {
  const open = signal(false)
  const query = signal('')
  const value = signal('')
  const title = () => 'Language'
  const languages = ['English', '日本語', '简体中文']
  return <View>
    <TouchTrigger label={value() ? `${title()}：${value()}` : title()} expanded={open()} onPress={() => { query.set(''); open.set(true) }}>
      <SelectTrigger accessibilityLabel={title()} placeholder={title()} value={value()} expanded={open()} />
    </TouchTrigger>
    <TouchSheet testID="demo-touch-sheet" open={open()} title={title()} contentHeight={176} onClose={() => open.set(false)}
      top={<TouchSearchField value={query()} onChange={(v) => query.set(v)} />}>
      <TouchGroup><Each of={languages.filter((name) => name.toLowerCase().includes(query().trim().toLowerCase()))} key={(name) => name}>
        {(name) => <TouchRow label={name()} checked={name() === value()} onPress={() => { value.set(name()); open.set(false) }} />}
      </Each></TouchGroup>
    </TouchSheet>
  </View>
}
```

## Accessibility

- Give TouchTrigger a label with the field name and current value, and keep expanded in sync with the sheet.
- TouchSheet uses its title as the accessible name.

## Do / Don’t

**Do**

- Pass the search field to top so it stays visible while the list scrolls
- Update the open state in onClose
- Use TouchSheetFrame for detents, a custom header, or multi-step confirmation, and size the scrolling viewport for the active detent

**Don’t**

- Use a bottom sheet for desktop confirmation dialogs
- Reimplement a standard picker already provided by SelectMenu or ComboboxPopover

## API

### TouchSheet

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — |  |
| `onClose` * | `() => void` | — |  |
| `title` * | `string` | — |  |
| `testID` | `string` | — |  |
| `left` | `TouchSheetAction` | — |  |
| `right` | `TouchSheetAction` | — |  |
| `footer` | `TouchSheetAction` | — | 底部确认按钮左边的次要操作（多选的「清空」）；只在 right 是 primary 时出现 |
| `top` | `JSX.Element` | — | 列表上方固定不滚的一行（搜索框） |
| `contentHeight` * | `number` | — | 首次显示时的列表高度估算。布局完成后使用实际内容高度，整张面板最高为屏高的 85%。 |
| `children` | `JSX.Element` | — |  |

\* required

### TouchSheetFrame

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — | Controls whether the sheet is visible. |
| `onOpenChange` * | `(open: boolean) => void` | — | Receives the new open state when the sheet opens or closes. |
| `title` * | `string` | — | Accessible name for the sheet and its grabber. |
| `detents` | `SheetDetent[]` | — | Heights at which the sheet can rest. |
| `detent` | `SheetDetent` | — | Currently selected height for a controlled sheet. |
| `onDetentChange` | `(detent: SheetDetent) => void` | — | Receives the new detent when the user drags or activates the grabber. |
| `grabber` | `boolean` | — | Show a handle for adjusting the sheet. |
| `children` | `JSX.Element` | — | Contents, including navigation, scrolling and safe-area padding. |

\* required

### TouchSearchField

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` * | `string` | — |  |
| `onChange` * | `(value: string) => void` | — |  |
| `testID` | `string` | — |  |
| `placeholder` | `string` | — |  |
| `inputRef` | `(node: InputRef) => void` | — |  |
| `autoFocus` | `boolean` | — | 出现时就聚焦并弹出键盘（专门的搜索页）；面板里的搜索框不要设，免得一打开就顶起键盘 |
| `onFocus` | `() => void` | — |  |
| `onBlur` | `() => void` | — |  |
| `surface` | `'secondary' \| 'card' \| 'glass'` | — | 页面底为 plane 时可用 card 加强对比；`glass` 是浮在内容上的玻璃胶囊（iOS 26 Liquid Glass，更早的系统退回半透明底 + 模糊），用在玻璃顶栏里。选择面板里的搜索框跟随面板材质。 |
| `size` | `'sm' \| 'md'` | `'sm'` | 高度档：`sm` 36 用在面板和列表里；`md` 44 给整页搜索的顶栏（专门的搜索页，框是这一屏的主角） |

\* required

### TouchTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `onPress` * | `() => void` | — |  |
| `disabled` | `boolean` | — |  |
| `block` | `boolean` | — |  |
| `label` | `string` | — |  |
| `expanded` | `boolean` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |
| `children` | `JSX.Element` | — |  |

\* required

## Related

- Dialog (dialog)
- Select (select)
- Combobox (combobox)
