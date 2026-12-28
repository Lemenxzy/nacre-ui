# DropdownMenu

> DropdownMenu opens a set of actions from a button and closes after a choice. The same actions can appear in a long-press or context menu. Use the experimental MenuContent to embed rows in an existing popover or keep it open while making several choices.

Status: stable, Components: DropdownMenu, MenuContent, LongPressMenu, ContextMenuHost

## Import

```tsx
import { DropdownMenu, MenuContent, LongPressMenu, ContextMenuHost } from 'nacre-ui'
```

## Usage

The most common case is the “More” at the end of a table row or the corner of a card: an IconButton triggers it, and its tooltip is hidden while the menu is open (tooltip={open() ? null : undefined}).

```tsx
import { signal, Text, View } from 'nsh'
import { DropdownMenu, IconButton, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function DropdownMenuUsage() {
  const last = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        trigger={(open) => <IconButton icon="more" label="Row actions" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} />}
        items={() => [
          { label: 'View', onSelect: () => last.set('View') },
          { label: 'Assign', onSelect: () => last.set('Assign') },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Last action: ${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

## Examples

### Entries

heading for group titles, icon, shortcut at the end of the row, checked for a checkmark, disabled, separator for a divider, and destructive for dangerous items (placed last).

Phone: On phones rows are 44 tall and shortcut is hidden; icons, checks, disabled items, separators and destructive items work as on desktop.

```tsx
import { signal, Text, View } from 'nsh'
import { Button, DropdownMenu, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function DropdownMenuEntries() {
  const last = signal('')
  const pinned = signal(true)
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        align="start"
        trigger={(open) => (
          <Button variant="outline" icon="more" trailingIcon="chevron-down" expanded={open()} pressed={open()} tooltip={open() ? null : undefined}>
            Actions
          </Button>
        )}
        items={() => [
          { type: 'heading', label: 'Chat' },
          { label: 'Copy link', icon: 'copy', shortcut: '⌘C', onSelect: () => last.set('Copy link') },
          { label: 'Export…', icon: 'export', shortcut: '⇧⌘E', onSelect: () => last.set('Export') },
          { label: 'Pin', checked: pinned(), onSelect: () => pinned.update((v) => !v) },
          { label: 'Transfer (no permission)', icon: 'reply', disabled: true },
          { type: 'separator' },
          { label: 'Delete chat', icon: 'trash', destructive: true, onSelect: () => last.set('Delete') },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Selected: ${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### Why an item is disabled, and external links

disabledReason goes on a line under the item name; it wraps, stays at full strength while the name fades, and shows only while the item cannot be chosen. external draws an external-link icon at the end of the row, for items that open a page outside the app; the leading icon stays free for the item, and a shortcut sits to the left of it. Screen readers hear both. MenuContent items have neither field.

Phone: Phones have no hover; the reason is written under the item name there too.

```tsx
import { signal, Text, View } from 'nsh'
import { Button, DropdownMenu, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function DropdownMenuReason() {
  const last = signal('')
  const name = 'User guide'
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        testID="demo-reason-menu"
        align="start"
        trigger={(open) => (
          <Button testID="demo-reason-trigger" variant="outline" trailingIcon="chevron-down" expanded={open()} pressed={open()}>
            Dashboard actions
          </Button>
        )}
        items={() => [
          { label: 'Push', icon: 'send', disabled: true, disabledReason: 'You can’t push this dashboard', onSelect: () => {} },
          { label: 'Edit', icon: 'pencil', disabled: true, disabledReason: 'Zhang Min is editing. You can edit once it’s saved.', onSelect: () => {} },
          { type: 'separator' },
          { label: name, icon: 'file', external: true, onSelect: () => last.set(name) },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Selected: ${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### Submenu

submenu: a nested menu opens beside its row, which ends with a right arrow and cannot be chosen itself; it moves to the other side when there is no room. When the current value is in the submenu, give the parent row checked too so both levels show the check. Give disabled when nothing can be chosen for now: the row fades, keeps its arrow and does not open. Nest one level only; deeper choices belong in a dialog or a page.

Phone: On phones a tap on the parent row replaces the panel's items with the submenu's.

```tsx
import { signal, Text, View } from 'nsh'
import { Button, DropdownMenu, TEXT_SIZE } from 'nacre-ui'

export function DropdownMenuSubmenu() {
  const preview = signal(true)
  const sort = signal('time')
  const SORTS = [
    { value: 'time', label: () => 'Time' },
    { value: 'name', label: () => 'Name' },
    { value: 'size', label: () => 'Size' },
  ]
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        testID="view-menu"
        align="start"
        trigger={(open) => (
          <Button variant="outline" trailingIcon="chevron-down" expanded={open()} pressed={open()}>
            View
          </Button>
        )}
        items={() => [
          { label: 'Show preview', checked: preview(), onSelect: () => preview.update((v) => !v) },
          {
            label: 'Sort by',
            checked: true,
            submenu: SORTS.map((option) => ({ label: option.label(), checked: sort() === option.value, onSelect: () => sort.set(option.value) })),
          },
          { label: 'Group by', disabled: true, submenu: [] },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Sort: ${SORTS.find((option) => option.value === sort())?.label() ?? ''}`}</Text>
    </View>
  )
}
```

### Conditional items

items is evaluated each time the menu opens; write permission-gated items as `cond && { … }`, and falsy values are skipped. With a menu `testID`, an item id defaults to `${testID}-item-${index}`, so removing one item shifts the ids after it. For a menu whose items come and go, set `testID` on each item and it stays the same when others appear or disappear (MenuContent works the same way).

```tsx
import { signal, Text, View } from 'nsh'
import { Button, DropdownMenu, Switch, TEXT_SIZE } from 'nacre-ui'

export function DropdownMenuConditional() {
  const canTransfer = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <DropdownMenu
        testID="demo-conditional-menu"
        align="start"
        trigger={(open) => (
          <Button testID="demo-conditional-trigger" variant="outline" trailingIcon="chevron-down" expanded={open()} pressed={open()}>
            Chat actions
          </Button>
        )}
        items={() => [
          { testID: 'demo-conditional-follow', label: 'Mark for follow-up', icon: 'star', onSelect: () => {} },
          canTransfer() && { testID: 'demo-conditional-transfer', label: 'Transfer to another agent', icon: 'reply', onSelect: () => {} },
          { type: 'separator' },
          { testID: 'demo-conditional-end', label: 'End chat', icon: 'close', destructive: true, onSelect: () => {} },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Can transfer</Text>
      <Switch testID="demo-conditional-switch" checked={canTransfer()} onChange={(next) => canTransfer.set(next)} accessibilityLabel="Can transfer" />
    </View>
  )
}
```

### Long-press menu

LongPressMenu: on phones a long press on content opens a menu (the touch counterpart of a context menu); the screen dims, the pressed content stays lit in place and the menu appears next to it. Entries are the same MenuEntry as DropdownMenu. On desktop the content renders as is and the menu comes from right-click. When the content has its own pressable view, pass children as a function and hand openMenu to that view's onLongPress.

Phone: Long-press the card to open the menu; tap the scrim to close it. Taps still go to the content.

```tsx
import { signal, Text, View } from 'nsh'
import { LongPressMenu, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function DropdownMenuLongPress() {
  const last = signal('')
  return (
    <View class="gap-2">
      <LongPressMenu
        testID="long-press-demo"
        items={() => [
          { label: 'Copy', icon: 'copy', onSelect: () => last.set('Copy') },
          { label: 'Delete', icon: 'trash', destructive: true, onSelect: () => last.set('Delete') },
        ]}
      >
        <View class="w-64 px-4 py-3 rounded-xl bg-card border border-border">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>Long-press this card</Text>
        </View>
      </LongPressMenu>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Last action: ${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### Context menu

openContextMenu(items, e.pagePosition): opens at the right-click, with the same surface, rows, shortcut column and keyboard as DropdownMenu; its top-left corner sits at the pointer and it flips when there is no room. Mount ContextMenuHost once at the app root (like ToastHost); in an app with several windows, mount one inside each window’s OverlayScope and the menu opens in the window under the pointer. For “Delete” in a context menu, confirmAt(e.pagePosition, …) shows an inline confirmation at the same spot instead of a system dialog (ADR 0033); for “Delete” in a “…” dropdown, confirmNear(the trigger’s ViewRef, …) shows it under the trigger button.

Phone: Phones have no right-click: use LongPressMenu for long presses.

```tsx
import { signal, Text, View } from 'nsh'
import { confirmAt, openContextMenu, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function ContextMenuUsage() {
  const last = signal('')
  return (
    <View class="gap-2">
      <View
        testID="demo-context-target"
        class="w-64 px-4 py-3 rounded-xl bg-card border border-border"
        onContextMenu={(e) => {
          const at = e.pagePosition
          void openContextMenu(
            [
              { label: 'Copy chat ID', icon: 'copy', shortcut: '⌘C', onSelect: () => last.set('copy') },
              { label: 'Mark as to-do', icon: 'clipboard-list', onSelect: () => last.set('todo') },
              { type: 'separator' },
              {
                label: 'Delete',
                icon: 'trash',
                destructive: true,
                onSelect: () => {
                  void confirmAt(at, { title: 'Delete this chat?' }).then((ok) => last.set(ok ? 'deleted' : 'kept'))
                },
              },
            ],
            at,
          )
        }}
      >
        <Text class={`${TEXT_SIZE.body} text-foreground`}>Right-click this card</Text>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Last action: ${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### Menu showing the current value

selectLike: when the trigger shows the current value and a choice writes it back (the title bar status), the menu follows the dropdown alignment rule: its left edge sits on the trigger's and the items start from the menu's left edge (no indent to line up with the value). Without room on the right it narrows first, then aligns to the right edge. Pass the trigger as a function holding one Button: it reserves room for the longest choice so its width stays put when the value changes. Only a Button in sizes xs–lg, not inline or accent, is supported; inline and accent buttons warn in development and fall back to align. A button ending in up-down arrows (trailingIcon="chevrons-up-down") is laid out as a field: it is at least as wide as the menu, the menu matches its width and the check sits under the arrows. Leave it off for plain action menus.

Phone: selectLike only applies on desktop: on phones the touch menu anchors next to the trigger with 44-pt rows; testID still applies.

```tsx
import { signal } from 'nsh'
import { Button, DropdownMenu, PresenceDot } from 'nacre-ui'
import type { PresenceKind } from 'nacre-ui'

const PRESENCES: readonly { value: string; kind: PresenceKind; label: () => string }[] = [
  { value: 'online', kind: 'online', label: () => 'Online' },
  { value: 'break', kind: 'break', label: () => 'On break' },
  { value: 'offline', kind: 'offline', label: () => 'Away' },
]

export function DropdownMenuValue() {
  const value = signal('break')
  const current = () => PRESENCES.find((p) => p.value === value()) ?? PRESENCES[0]
  return (
    <DropdownMenu
      testID="demo-dropdown-value"
      selectLike
      items={() => [
        { type: 'heading', label: 'Status' },
        ...PRESENCES.map((p) => ({ label: p.label(), leading: <PresenceDot kind={p.kind} label="" />, checked: value() === p.value, onSelect: () => value.set(p.value) })),
      ]}
      trigger={(open) => (
        <Button variant="ghost" pressed={open()} expanded={open()} icon={() => <PresenceDot kind={current().kind} label="" />} trailingIcon="chevron-down">
          {current().label()}
        </Button>
      )}
    />
  )
}
```

### Open on hover

openOnHover: the menu also opens when the pointer rests on the trigger for 150ms, for dense “More” buttons such as at the end of table rows.

Phone: Phones have no hover: openOnHover does nothing and a tap opens the menu; rows are 44 tall and shortcuts are hidden.

```tsx
import { View } from 'nsh'
import { DropdownMenu, IconButton } from 'nacre-ui'

export function DropdownMenuHover() {
  return (
    <DropdownMenu
      openOnHover
      trigger={(open) => <IconButton icon="more" label="More actions" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} />}
      items={() => [
        { label: 'View details', icon: 'eye', onSelect: () => {} },
        { label: 'Copy ticket number', icon: 'copy', onSelect: () => {} },
        { label: 'Close', icon: 'check', onSelect: () => {} },
      ]}
    />
  )
}
```

### Embed menu rows in a popover

Put it in a Popover (flush: MenuContent has its own inset). onClose sets the Popover’s open to false and the Popover returns focus to the trigger. Items can carry an icon, a shortcut, a disabled or destructive state; group headings are written explicitly as type: "heading".

```tsx
import { signal, Text, View } from 'nsh'
import { IconButton, MenuContent, Popover, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function MenuContentUsage() {
  const open = signal(false)
  const last = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <Popover
        open={open()}
        onOpenChange={(next) => open.set(next)}
        flush
        trigger={({ open, ref }) => (
          <IconButton testID="demo-menuc-trigger" icon="more" label="More actions" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
        )}
      >
        <MenuContent
          testID="demo-menuc"
          width={220}
          onClose={() => open.set(false)}
          onSelect={(item) => last.set(item.label ?? '')}
          entries={[
            { type: 'heading', label: 'Chat' },
            { label: 'Mark as pending', icon: 'history', shortcut: '⌘P' },
            { label: 'Transfer', icon: 'reply' },
            { label: 'Export history', icon: 'download', disabled: true },
            { type: 'separator' },
            { testID: 'demo-menuc-end', label: 'End chat', icon: 'close', destructive: true },
          ]}
        />
      </Popover>
      <Text testID="demo-menuc-last" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Last chosen: ${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

### Checkable items that keep the menu open

closeOnSelect={false}: choosing only moves the check and the menu stays open so people can try several; Escape, a press outside or the trigger closes it. The check sits at the end of the row; the start shows an icon or a color swatch.

Phone: closeOnSelect={false}: choosing an item only moves the check and the menu stays open for more; tap outside or the trigger again to close it.

```tsx
import { signal, token } from 'nsh'
import { IconButton, MenuContent, Popover } from 'nacre-ui'

const APPEARANCES = [
  { value: 'system', icon: 'monitor', label: () => 'System' },
  { value: 'light', icon: 'sun', label: () => 'Light' },
  { value: 'dark', icon: 'moon', label: () => 'Dark' },
] as const

export function MenuContentCheckable() {
  const open = signal(false)
  const appearance = signal<string>('system')
  const skin = signal<string>('teal')
  const icon = () => APPEARANCES.find((a) => a.value === appearance())?.icon ?? 'monitor'
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => open.set(next)}
      align="start"
      flush
      trigger={({ open, ref }) => (
        <IconButton testID="demo-menuc-theme-trigger" icon={icon()} label="Appearance" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
      )}
    >
      <MenuContent
        testID="demo-menuc-theme"
        width={220}
        closeOnSelect={false}
        entries={[
          ...APPEARANCES.map((a) => ({ label: a.label(), icon: a.icon, checked: appearance() === a.value, onSelect: () => appearance.set(a.value) })),
          { type: 'separator' },
          { type: 'heading', label: 'Accent' },
          { label: 'Teal', swatch: token('brand') as string, checked: skin() === 'teal', onSelect: () => skin.set('teal') },
          { label: 'Neutral', swatch: token('foreground') as string, checked: skin() === 'neutral', onSelect: () => skin.set('neutral') },
        ]}
      />
    </Popover>
  )
}
```

### Checking by value

Give items a value and MenuContent a value (an array for several): matching items are checked. It closes after a choice by default.

```tsx
import { signal } from 'nsh'
import { IconButton, MenuContent, Popover } from 'nacre-ui'

export function MenuContentValue() {
  const open = signal(false)
  const sort = signal('latest')
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => open.set(next)}
      align="start"
      flush
      trigger={({ open, ref }) => (
        <IconButton testID="demo-menuc-sort-trigger" icon="filter" label="Sort" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
      )}
    >
      <MenuContent
        testID="demo-menuc-sort"
        width={200}
        value={sort()}
        onSelect={(item) => item.value && sort.set(item.value)}
        onClose={() => open.set(false)}
        entries={[
          { label: 'Newest first', value: 'latest' },
          { label: 'Longest wait first', value: 'waiting' },
          { label: 'Unread first', value: 'unread' },
        ]}
      />
    </Popover>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Space / Return | Open from the trigger or choose the current item. DropdownMenu then closes. MenuContent can stay open with closeOnSelect={false}. |
| ↑ ↓ | Move between selectable items (skipping headings, separators and disabled items) |
| → / ← | Open a submenu with focus on its first item / close it with focus back on its row |
| Home / End | Go to the first / last item |
| 字母键 | Jump to the item starting with that letter |
| Esc | Close an open submenu first, then the whole menu, returning focus to the trigger |

## Accessibility

- The trigger passes expanded, read as expanded / collapsed; an icon-only trigger is an IconButton whose label names the action (“Row actions”).
- MenuContent handles arrow keys and typeahead while mounted in a popover. Its checkable rows have the menuitemcheckbox role and announce their checked state.
- Checked items read as checked; plain items without onSelect read as disabled.
- Group titles must set type: 'heading' explicitly; screen readers and the keyboard both skip them.

## Do / Don’t

**Do**

- Mark dangerous items red (destructive), put them last and add a separator before them
- Say why an item is disabled in disabledReason, not in the label
- Set heading explicitly for group titles
- Put shortcuts in shortcut, not in the label
- For a custom menu row, import MENU_CURRENT_ROW and MENU_CURRENT_TEXT from the package entry point.

**Don’t**

- Use it for a value field in a form (use SelectMenu or Select; for a control showing the current value with a summary or actions in its menu, such as the title bar status, use selectLike)
- Use the system Menu.popup for a context menu (use openContextMenu: the same surface and rows)
- Tuck one or two actions into a menu (show them as buttons)

## API

### DropdownMenu

| Prop | Type | Default | Description |
|---|---|---|---|
| `trigger` * | `JSX.Element \| ((open: () => boolean) => JSX.Element)` | — | 触发器（一般是一枚 IconButton），按下开合。写成函数时拿到「菜单开着吗」：开着时把触发器的悬停提示收起 （NSH 不会替你收，提示会压在菜单第一行上，FINDINGS 49）。只调用一次，open 是读值函数，不会因开合重建触发器 |
| `items` * | `() => readonly DropdownEntry[]` | — | 菜单项，每次打开时取值；`{ type: 'separator' }` 是分隔线，`{ type: 'heading' }` 是组标题；没有 onSelect 的普通项是禁用行 |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | — | 弹层落在触发器哪一侧，默认下 |
| `align` | `'start' \| 'center' \| 'end'` | — | 与触发器对齐，默认 end：这些菜单都在窗口右侧，靠右不出界 |
| `offset` | `number` | — |  |
| `openOnHover` | `boolean` | — | 指针停在触发器上 150ms 也展开（表格行尾「更多」）；悬停开着时再点触发器不收起 |
| `selectLike` | `boolean` | — | 触发器显示当前值、选中写回这个值（顶栏在线状态）时给，让菜单按钮表现得像选择框：按下拉对齐铁规摆——浮层左沿贴触发器左沿，选项从菜单左边排（不为对齐值加缩进）； 浮层按内容定宽（不窄于触发器），不为贴住触发器把选项收窄截断：右边放不下整宽就改右沿对齐（dropdownFit.ts），这时 align 不再起作用。 触发器写成函数、里面是一枚 Button（它报上自己的位置与宽，并按最长的可选项留宽；字段式按钮的行尾勾对着上下箭头）。纯动作菜单（更多、导出）不给。 只承诺 Button 的 xs–lg 尺寸、非 inline、非 accent；inline / accent 开发期提示并退回 align。 只在桌面生效：触控端是锚在触发器旁的触控菜单，行高 44 |
| `valueFontSize` | `number` | `13` | 触发器里当前值的字号，按它估最长可选项的宽来给触发器留宽（selectLike 时，只在桌面生效）。触发器文字不是 13 号时给（TitleSelect 的 panel 档 16） |
| `testID` | `string` | — | 菜单行是 `${testID}-item-${n}`（只数可选的行），行区是 `${testID}-list`；触控端同名 |

\* required

### MenuContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `entries` * | `readonly MenuContentEntry[]` | — | 项：普通项、组标题、分隔线、勾选项 |
| `onSelect` | `(item: MenuContentItem) => void` | — | 选了一项（项自己的 `onSelect` 先跑） |
| `closeOnSelect` | `boolean` | `true` | 选完要不要收起，默认 true：选完调 `onClose`。外观、主题色这类「连着试几个」的菜单传 false，选了只换勾、菜单留着， Esc、点外面、再点触发器才收起（由外面的 Popover 负责） |
| `onClose` | `() => void` | — | 选完收起（`closeOnSelect` 为 true 时）：一般是把外面 Popover 的 `open` 设成 false，焦点由 Popover 交回触发器 |
| `value` | `string \| readonly string[]` | — | 勾选值：单选给一个值，多选给数组；项的 `value` 命中就打勾 |
| `width` | `number` | — | 宽度（pt）；不给时随外面的面 |
| `testID` | `string` | — | 菜单的 testID；行是 `${testID}-item-${序号}`，项自己写了 `testID` 就用它（序号按 entries 里滤掉假值后的位置数，分隔线、组标题也占号） |
| `accessibilityLabel` | `string` | — | 读屏对这个菜单的称呼 |

\* required

### LongPressMenu

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `() => readonly DropdownEntry[]` | — | 菜单项，每次长按时取值；全是假值（没有可选项）时长按不响应 |
| `class` | `string` | — | 外层的布局类：依赖兄弟顺序的样式（`border-b last:border-b-0` 这类分隔线）写在这里，不写在 children 上 |
| `testID` | `string` | — |  |
| `placement` | `'top' \| 'bottom'` | `'bottom'` | 菜单落在内容哪一侧，默认下（放不下换到上） |
| `scrim` | `boolean` | `true` | 是否压暗内容以外的屏幕，默认压暗；false 时不画蒙层（聊天消息这类整屏都是内容的场景），点外面照样收起 |
| `inverse` | `boolean` | — | 菜单面反色（浅色模式深底白字、深色模式浅底黑字，微信长按消息的样子）：不压蒙层时菜单要和聊天背景拉开 |
| `anchor` | `() => ViewRef \| undefined` | — | 留亮与定位的锚点：默认是整个内容；给了就按这个视图量位置（聊天消息只亮气泡，不亮整行留白，iOS 上下文菜单的样子）。 长按仍由外层整块接，锚点只决定亮哪一块、菜单贴着谁 |
| `anchorRadius` | `number \| CornerRadii` | — | 留亮那块的圆角（压暗层在它四角绕开），默认 0；气泡这类四角不一的给四个角（nacre-ui/chat 的 bubbleRadii） |
| `anchorDecor` | `() => JSX.Element \| undefined` | — | 叠在蒙层上、与锚点同位同大的装饰（伸出锚点框外、本该一起亮的部分，如角标），长按时取值 |
| `align` | `'start' \| 'end'` | `'start'` | 菜单与锚点哪条竖边对齐，默认 start（左沿）；右侧的内容（我方消息）给 end |
| `children` * | `JSX.Element \| ((openMenu: () => void) => JSX.Element)` | — | 内容。内容里有自己接点按的视图（行点了进详情）时写成函数，把拿到的 `openMenu` 交给那个视图的 `onLongPress`： 长按只派给最里层接按压的视图，外层收不到；交给它后长按归菜单，松手也不再算一次点按 |

\* required

### ContextMenuHost

No props.

## Related

- Select (select)
- Popover (popover)
- GrowMenu (grow-menu)
- IconButton (icon-button)
- Button (button)
