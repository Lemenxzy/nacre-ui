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
        align="start"
        trigger={(open) => <IconButton icon="more" label="Row actions" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} />}
        items={() => [
          { label: 'View', onSelect: () => last.set('View') },
          { label: 'Assign…', onSelect: () => last.set('Assign') },
          { label: 'Copy link', onSelect: () => last.set('Copy link') },
          { label: 'Archive', onSelect: () => last.set('Archive') },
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
          { label: 'Group by (list view only)', disabled: true, submenu: [] },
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
          canTransfer() && { testID: 'demo-conditional-transfer', label: 'Transfer to another agent…', icon: 'reply', onSelect: () => {} },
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

LongPressMenu: on phones a long press on content opens a menu (the touch counterpart of a context menu); the screen dims, the pressed content stays lit in place and the menu appears next to it. Entries are the same MenuEntry as DropdownMenu. Where the whole screen is content (chat messages), pass variant="inverse": nothing dims and the menu inverts its colors. On desktop the content renders as is and the menu comes from right-click. When the content has its own pressable view, pass children as a function and hand openMenu to that view's onLongPress.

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

openContextMenu(items, e.pagePosition): opens at the right-click, with the same surface, rows, shortcut column and keyboard as DropdownMenu; its top-left corner sits at the pointer and it flips when there is no room. For “Delete” in a context menu, confirmAt(e.pagePosition, …) shows an inline confirmation at the same spot instead of a system dialog (ADR 0033); for “Delete” in a “…” dropdown, confirmNear(the trigger’s ViewRef, …) shows it under the trigger button.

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
                label: 'Delete…',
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

### One ContextMenuHost per window

ContextMenuHost draws context menus and the confirmations that follow them. Like ToastHost, it sits at the root of the window: once is enough for a single-window app; with several windows, mount one inside each window’s OverlayScope. The menu opens in the window under the pointer, or in the main window when that window has no host.

```tsx
import { signal, Text, View } from 'nsh'
import { ContextMenuHost, openContextMenu, OverlayScope, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function ContextMenuHostUsage() {
  const last = signal('')
  return (
    <OverlayScope class="self-stretch gap-2">
      <View
        testID="demo-host-target"
        class="w-64 px-4 py-3 rounded-xl bg-card border border-border"
        onContextMenu={(e) =>
          void openContextMenu(
            [
              { label: 'Copy ticket number', icon: 'copy', onSelect: () => last.set('Copy ticket number') },
              { label: 'Open in new window', icon: 'external-link', onSelect: () => last.set('Open in new window') },
            ],
            e.pagePosition,
          )
        }
      >
        <Text class={`${TEXT_SIZE.body} text-foreground`}>This block stands in for a window: right-click here</Text>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Last action: ${last() || EMPTY_VALUE}`}</Text>
      <ContextMenuHost />
    </OverlayScope>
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
        ...PRESENCES.map((p) => ({ label: p.label(), leading: <PresenceDot kind={p.kind} />, checked: value() === p.value, onSelect: () => value.set(p.value) })),
      ]}
      trigger={(open) => (
        <Button
          variant="ghost"
          pressed={open()}
          expanded={open()}
          icon={() => <PresenceDot kind={current().kind} />}
          trailingIcon="chevron-down"
          accessibilityLabel={`Status: ${current().label()}`}
        >
          {current().label()}
        </Button>
      )}
    />
  )
}
```

### A very long menu

When the items don’t fit, the menu scrolls inside and fades the edge that can still scroll. The checked item is in view when it opens, and the arrow keys bring the row they move to into view. A label that doesn’t fit is truncated, with the full text on hover. DropdownMenu, MenuContent and context menus all work this way.

Phone: The menu stays inside the safe area and its rows scroll; in a submenu the back row stays put. Long-press the card for the same menu.

```tsx
import { signal, Text, View } from 'nsh'
import { Button, DropdownMenu, IconButton, LongPressMenu, MenuContent, openContextMenu, Popover, TEXT_SIZE, TOUCH } from 'nacre-ui'

const QUEUES: readonly (() => string)[] = [
  () => 'Account opening',
  () => 'Identity checks',
  () => 'Cross-border transfer arrival times (including holiday delays and bank fees)',
  () => 'Deposits',
  () => 'Withdrawals',
  () => 'Currency exchange',
  () => 'Stocks',
  () => 'Funds',
  () => 'Options',
  () => 'Bonds',
  () => 'IPOs',
  () => 'Margin',
  () => 'Market data',
  () => 'Statements',
  () => 'Tax',
  () => 'Promotions',
  () => 'Sign-in',
  () => 'App issues',
  () => 'Complaints',
  () => 'Other',
]

export function DropdownMenuLong() {
  const open = signal(false)
  const queue = signal('16')
  const items = () => QUEUES.map((label, i) => ({ label: label(), checked: queue() === String(i), onSelect: () => queue.set(String(i)) }))
  const target = () => (
    <View class="w-64 px-4 py-3 rounded-xl bg-card border border-border">
      <Text class={`${TEXT_SIZE.body} text-foreground`}>{TOUCH ? 'Long-press to transfer' : 'Right-click to transfer'}</Text>
    </View>
  )
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-3">
        <DropdownMenu
          testID="demo-long-dropdown"
          align="start"
          items={items}
          trigger={(shown) => (
            <Button testID="demo-long-dropdown-trigger" variant="outline" trailingIcon="chevron-down" expanded={shown()} pressed={shown()}>
              Transfer to queue
            </Button>
          )}
        />
        <Popover
          open={open()}
          onOpenChange={(next) => open.set(next)}
          flush
          trigger={({ open: shown, ref }) => (
            <IconButton testID="demo-long-content-trigger" icon="list" label="Choose a queue" pressed={shown()} expanded={shown()} tooltip={shown() ? null : undefined} viewRef={ref} />
          )}
        >
          <MenuContent
            testID="demo-long-content"
            width={220}
            value={queue()}
            entries={QUEUES.map((label, i) => ({ label: label(), value: String(i) }))}
            onSelect={(item) => item.value && queue.set(item.value)}
            onClose={() => open.set(false)}
          />
        </Popover>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Queue: ${QUEUES[Number(queue())]()}`}</Text>
      </View>
      {TOUCH
        ? <LongPressMenu testID="demo-long-press" items={items}>{target()}</LongPressMenu>
        : <View testID="demo-long-context" onContextMenu={(e) => void openContextMenu(items(), e.pagePosition)}>{target()}</View>}
    </View>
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
      align="start"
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
            { label: 'Transfer…', icon: 'reply' },
            { label: 'Export history… (no permission)', icon: 'download', disabled: true },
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
          { label: 'Teal', swatch: '#00a3a3', checked: skin() === 'teal', onSelect: () => skin.set('teal') },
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
- Checked items read as checked, and actions that can’t be checked report no checked state; plain items without onSelect read as disabled.
- Group titles must set type: 'heading' explicitly; screen readers and the keyboard both skip them.

## Do / Don’t

**Do**

- Mark dangerous items red (destructive), put them last and add a separator before them
- End the name with “…” when the action asks for more input or a confirmation (“Transfer…”, “Delete…”)
- Say why an item is disabled in disabledReason, not in the label; leave out items that are never available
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
| `trigger` * | `JSX.Element \| ((open: () => boolean) => JSX.Element)` | — | Trigger (usually an IconButton); pressing it opens and closes. As a function it receives “is the menu open”: hide the trigger’s tooltip while open (NSH does not hide it for you, and the tooltip would cover the first menu row). Called only once; open is a getter, so opening and closing do not rebuild the trigger. |
| `items` * | `() => readonly DropdownEntry[]` | — | Menu items, read on every open. `{ type: 'separator' }` is a divider and `{ type: 'heading' }` is a group heading. A regular item without onSelect is a disabled row. |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | — | Which side of the trigger the popover appears on. Defaults to bottom. |
| `align` | `'start' \| 'center' \| 'end'` | — | Alignment with the trigger. Defaults to end: these menus are mostly at the right of the window, and aligning right keeps them in bounds. Pass start when the trigger is on the left. |
| `offset` | `number` | — | Distance of the menu from the trigger. Defaults to 4 (6 on phones). |
| `openOnHover` | `boolean` | — | Also opens when the pointer rests on the trigger for 150ms (More at the end of a table row). Pressing the trigger while opened by hover does not close it. |
| `selectLike` | `boolean` | — | Give it when the trigger shows the current value and a selection writes it back (presence status in the top bar), so the menu button behaves like a select: it follows the dropdown alignment rule, with the popover’s left edge at the trigger’s left edge and options laid out from the left of the menu (no indent to line up with the value). The popover is sized to its content (no narrower than the trigger) and options are not narrowed and truncated to stay against the trigger: if the full width does not fit on the right, it aligns right edges instead (dropdownFit.ts), and align no longer applies. Write the trigger as a function containing a Button (it reports its position and width, and reserves width for the longest option; on a field-style button the end-of-row check lines up with the up-down arrows). Don’t pass it for pure action menus (More, Export). Only Button sizes xs–lg, not inline and not accent, are supported; inline / accent warn in development and fall back to align. Desktop only: touch uses a touch menu anchored beside the trigger, with rows 44 tall. |
| `valueFontSize` | `number` | `13` | Font size of the current value in the trigger, used to estimate the width of the longest option and reserve trigger width (with selectLike, desktop only). Pass it when the trigger text is not size 13 (the panel size of TitleSelect is 16). |
| `testID` | `string` | — | Menu rows are `${testID}-item-${n}` (counting selectable rows only) and the row area is `${testID}-list`. Touch uses the same names. |

\* required

### MenuContent

| Prop | Type | Default | Description |
|---|---|---|---|
| `entries` * | `readonly MenuContentEntry[]` | — | Entries: regular items, group headings, dividers and checkable items. |
| `onSelect` | `(item: MenuContentItem) => void` | — | An item was selected (the item’s own `onSelect` runs first). |
| `closeOnSelect` | `boolean` | — | Whether to close after a selection. Defaults to true: `onClose` is called after selecting. For menus where you try several in a row, such as appearance or accent color, pass false: selecting only moves the check and the menu stays, closing only on Esc, a press outside or pressing the trigger again (handled by the outer Popover). |
| `onClose` | `() => void` | — | Close after a selection (when `closeOnSelect` is true): usually set the outer Popover’s `open` to false, and Popover returns focus to the trigger. |
| `value` | `string \| readonly string[]` | — | Checked value: one value for single selection, an array for multiple. An item whose `value` matches is checked. |
| `width` | `number` | — | Width (pt). Without it, it follows the outer surface. |
| `testID` | `string` | — | testID of the menu. Rows are `${testID}-item-${index}`, where `index` is the item’s number; an item with its own `testID` uses that (that number is the position in entries after filtering out falsy values, and dividers and group headings take a number too). |
| `accessibilityLabel` | `string` | — | Accessible name of the menu. |

\* required

### LongPressMenu

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `() => readonly DropdownEntry[]` | — | Menu items, read on every long press. When all are falsy (nothing selectable), long press does nothing. |
| `class` | `string` | — | Layout classes for the outer layer: put styles that depend on sibling order (dividers such as `border-b last:border-b-0`) here, not on children. |
| `testID` | `string` | — | testID of the layer wrapping the content. The menu is `touch-menu`, and the layer outside the menu that closes it on press is `touch-menu-scrim`. |
| `placement` | `'top' \| 'bottom'` | `'bottom'` | Which side of the content the menu appears on. Defaults to bottom (moves to the top when it does not fit). |
| `variant` | `'dimmed' \| 'inverse'` | `'dimmed'` | Appearance: `dimmed` dims the screen outside the content, with a glass menu; `inverse` does not dim and inverts the menu colors (dark background with white text in light mode, light background with black text in dark mode), for places where the whole screen is content, such as chat messages, setting the menu apart by inversion against the background. Both close on a press outside. |
| `scrim` | `boolean` | `true` | Deprecated. Use `variant`. |
| `inverse` | `boolean` | — | Deprecated. Use `variant="inverse"`. |
| `anchor` | `() => ViewRef \| undefined` | — | Anchor to keep lit and position against: the whole content by default. When given, position is measured from this view (a chat message lights only the bubble, not the whole row’s spacing, like an iOS context menu). The outer block still takes the long press; the anchor only decides what is lit and what the menu sits against. |
| `anchorRadius` | `number \| CornerRadii` | — | Corner radius of the lit area (the dimming layer goes around its four corners). Defaults to 0. For bubbles and others with unequal corners, give all four (bubbleRadii from nacre-ui/chat). |
| `anchorDecor` | `() => JSX.Element \| undefined` | — | Decoration laid over the scrim, at the same position and size as the anchor (parts that stick out of the anchor box and should be lit with it, such as a badge). Read on long press. |
| `align` | `'start' \| 'end'` | `'start'` | Which vertical edge of the menu and anchor align. Defaults to start (left edge). Pass end for content on the right (our messages). |
| `children` * | `JSX.Element \| ((openMenu: () => void) => JSX.Element)` | — | Content. When it includes a view that handles presses itself (a row that opens details), write it as a function and pass the `openMenu` it receives to that view’s `onLongPress`: a long press goes only to the innermost pressable view and the outer layer does not get it. Once passed on, the long press belongs to the menu, and releasing no longer counts as a press. |

\* required

### ContextMenuHost

No props.

## Related

- Select (select)
- Popover (popover)
- GrowMenu (grow-menu)
- IconButton (icon-button)
- Button (button)
