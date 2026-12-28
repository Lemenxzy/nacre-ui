# Bottom sheet TouchSheet

> Present a temporary task from the bottom of a phone screen. The title and search field stay above the scrolling results. Options and the bottom safe area share the sheet material, with inset separators between rows.

Status: experimental, Components: TouchSheet, TouchSheetFrame, TouchPageSheet, TouchSearchField, TouchTrigger

## Import

```tsx
import { TouchSheet, TouchSheetFrame, TouchPageSheet, TouchSearchField, TouchTrigger } from 'nacre-ui'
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
    <TouchTrigger label={value() ? `${title()}: ${value()}` : title()} expanded={open()} onPress={() => { query.set(''); open.set(true) }}>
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

## Examples

### Form sheet with a header

Tap Add note to open the sheet, with Cancel at the top left and Done at the top right. On iOS it is the system sheet: the grabber, corners, swipe to dismiss and keyboard avoidance come from the system, and the header shows the system close and done buttons. On Android the library draws the sheet. Done stays disabled until the note has text.

```tsx
import { signal, View } from 'nsh'
import { Button, TextField, TouchPageSheet } from 'nacre-ui'

export function TouchPageSheetForm() {
  const open = signal(false)
  const note = signal('')
  const saved = signal('')
  return <View class="gap-2">
    <Button onPress={() => { note.set(saved()); open.set(true) }}>Add note</Button>
    <TouchPageSheet testID="demo-touch-page-sheet" open={open()} onOpenChange={(next) => open.set(next)} title="Note"
      left={{ label: 'Cancel', onPress: () => open.set(false) }}
      right={{ label: 'Done', primary: true, disabled: note().trim() === '', onPress: () => { saved.set(note()); open.set(false) } }}>
      <View class="pt-2 px-4">
        <TextField multiline size="lg" height={96} autoFocus accessibilityLabel="Note" value={note()} onChange={(v) => note.set(v)} />
      </View>
    </TouchPageSheet>
  </View>
}
```

## Accessibility

- Give TouchTrigger a label with the field name and current value, and keep expanded in sync with the sheet.
- TouchSheet uses its title as the accessible name.
- TouchPageSheet uses the label of left and right as their accessible names, including the system close and done buttons on iOS.

## Do / Don’t

**Do**

- Pass the search field to top so it stays visible while the list scrolls
- Update the open state in onClose
- Use TouchSheetFrame for detents, a custom header, or multi-step confirmation, and size the scrolling viewport for the active detent
- Use TouchPageSheet for a Cancel / title / Done form sheet; on iOS it becomes the system sheet with the system header
- To push a page inside the sheet (list → detail), give TouchPageSheet detents and pages, and drop the top page in onPop. On iOS it uses the system navigation stack with the system back button and swipe back; on Android the back button pops the page before it closes the sheet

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

### TouchPageSheet

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — |  |
| `onOpenChange` * | `(open: boolean) => void` | — |  |
| `title` * | `string` | — | 根页顶栏标题，也是弹层的读屏名称 |
| `left` | `TouchNavigationAction` | — | 根页左上操作。iOS 画成系统的关闭钮（玻璃圆钮 ✕），读屏名称是 label |
| `right` | `TouchNavigationAction` | — | 根页右上操作。primary 在 iOS 画成系统的完成钮（主题色 ✓），否则是文字钮 |
| `rootHeader` | `boolean` | — | 根页不要顶栏（根页自己画标题区，如客户资料的身份区与分段）；推入页照常有顶栏 |
| `pages` | `readonly TouchSheetPage[]` | — | 压在根页上的推入页，从下到上，要配合 detents（按内容定高的弹层不推页）。用户返回（左上返回、右滑）时调 onPop，由调用方去掉最上面一页 |
| `onPop` | `() => void` | — |  |
| `back` | `{ label: string; testID?: string }` | — | 推入页左上返回钮的读屏名称与 testID（iOS 是系统返回钮，用系统的名称） |
| `detents` | `SheetDetent[]` | — | 停靠档位；省略时按内容定高 |
| `detent` | `SheetDetent` | — |  |
| `onDetentChange` | `(detent: SheetDetent) => void` | — |  |
| `insetGroups` | `boolean` | — | 内容是页面式的圆角分组（iOS inset grouped，如客户资料）：组件库的列表、搜索框、输入框按页面画，不平铺在弹层材质上。 默认 false：选择面板、表单弹层里的列表与输入框平铺在弹层材质上（同 TouchSheet） |
| `surfaceClass` | `string` | — | 内容区与顶栏的底色（两端一致），默认 bg-card |
| `dismissible` | `boolean` | — | false 时下滑、点遮罩、返回键都不关弹层（如提交进行中），默认 true |
| `overlay` | `JSX.Element` | — | 盖在所有页之上的层（提示条、图片查看器） |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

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
