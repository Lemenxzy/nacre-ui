# GrowMenu

> An account or status menu at the foot of a sidebar. GrowMenu holds actions and submenus, and GrowMenuFooter closes the panel. Use GrowMenuTrigger to show a status or timer in both the entry and the footer.

Status: experimental, Components: GrowMenu, GrowMenuFooter, GrowMenuTrigger, MenuMark

## Import

```tsx
import { GrowMenu, GrowMenuFooter, GrowMenuTrigger, MenuMark } from 'nacre-ui'
```

## Usage

left, bottom and width place and size the panel in the window, with its bottom edge aligned to the trigger row; footer shows the same content as the trigger row. When any item has an icon or a status dot, the others leave the same space, so all text starts on one line. Text that does not fit is truncated; hover to read it all.

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Avatar, Button, GrowMenu, GrowMenuFooter } from 'nacre-ui'

export function GrowMenuUsage() {
  const open = signal(false)
  /** 键盘（Enter / Space）打开时菜单焦点落到第一行 */
  const byKeyboard = signal(false)
  let trigger: ViewRef | undefined
  return (
    <>
      <Button viewRef={(node) => (trigger = node)} variant="outline" pressed={open()} expanded={open()} onPress={(e) => {
        byKeyboard.set(e.clickCount === 0)
        open.set(!open())
      }}>
        Open account menu
      </Button>
      <GrowMenu
        testID="demo-grow"
        returnFocus={() => trigger}
        focusFirst={byKeyboard()}
        open={open()}
        onClose={() => open.set(false)}
        left={24}
        bottom={24}
        width={240}
        items={[
          { type: 'heading', label: 'Online, 4 chats' },
          { label: 'Online', presence: 'online', checked: true, onSelect: () => open.set(false) },
          { label: 'Break', presence: 'break', onSelect: () => open.set(false) },
          { label: 'Training, needs approval', presence: 'offline', disabled: true },
          { type: 'separator' },
          { label: 'Hand the current chats to whoever is on the Hong Kong line…', icon: 'users', onSelect: () => open.set(false) },
          {
            label: 'Appearance',
            icon: 'sun-moon',
            submenu: [
              { label: 'System', checked: true, onSelect: () => {} },
              { label: 'Light', onSelect: () => {} },
              { label: 'Dark', onSelect: () => {} },
            ],
          },
          { label: 'Log out', icon: 'logout', destructive: true, onSelect: () => open.set(false) },
        ]}
        footer={
          <GrowMenuFooter
            leading={<Avatar name="Zhiyuan" self size={28} />}
            title="Zhiyuan"
            subtitle={['Online', '00:12:40']}
            onPress={() => open.set(false)}
          />
        }
      />
    </>
  )
}
```

## Examples

### Status or timer trigger

Give the trigger and the close row the same content, with variant="footer" on the close row. accessibilityLabel names the button and includes the visible text and the timer. Tab focuses it, and Space or Return opens the menu. The close row is as high as the entry, and its hover and focus fill is inset by 4 on every side.

```tsx
import { signal, Text, View, windowSize } from 'nsh'
import type { ViewRef } from 'nsh'
import { GrowMenu, GrowMenuTrigger, Icon, PresenceDot, TEXT_SIZE, joinText } from 'nacre-ui'

export function GrowMenuTriggerUsage() {
  const open = signal(false)
  const byKeyboard = signal(false)
  const status = signal<'online' | 'break'>('online')
  const elapsed = signal('02:15')
  const online = () => 'Online'
  const resting = () => 'Break'
  const currentLabel = () => status() === 'online' ? online() : resting()
  const anchor = signal({ left: 0, bottom: 0, width: 240 })
  let trigger: ViewRef | undefined
  const label = () => joinText(['Change status', `${currentLabel()} ${elapsed()}`])
  const body = () => <><PresenceDot kind={status()} /><Text class={`${TEXT_SIZE.small} text-foreground`}>{currentLabel()}</Text><Text class={`${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>{elapsed()}</Text><Icon name="chevron-down" size={14} color="muted-foreground" /></>
  return <View>
    <GrowMenuTrigger testID="status-trigger" inset={14} accessibilityLabel={label()} expanded={open()} viewRef={(node) => trigger = node} onPress={(e) => {
      byKeyboard.set(e.clickCount === 0)
      trigger?.measure().then((frame) => {
        if (!frame) return
        anchor.set({ left: frame.pagePosition.x - 1, bottom: windowSize().height - frame.pagePosition.y - frame.bounds.size.height - 1, width: 240 })
        open.set(true)
      })
    }}>{body()}</GrowMenuTrigger>
    <GrowMenu testID="status-panel" open={open()} onClose={() => open.set(false)} returnFocus={() => trigger} focusFirst={byKeyboard()} left={anchor().left} bottom={anchor().bottom} width={anchor().width}
      items={[{
        label: status() === 'online' ? resting() : online(),
        presence: status() === 'online' ? 'break' : 'online',
        onSelect: () => {
          status.set(status() === 'online' ? 'break' : 'online')
          elapsed.set('00:00')
        },
      }]}
      footer={<GrowMenuTrigger variant="footer" testID="status-close" accessibilityLabel={label()} onPress={() => open.set(false)}>{body()}</GrowMenuTrigger>} />
  </View>
}
```

### With the sidebar collapsed

When the sidebar shows icons only, the panel keeps the menu width (it does not shrink to the trigger button); MenuMark renders the leading icon, presence dot, swatch or text mark. The submenu items use a text mark for each language, and the footer’s second line uses subtitleTone="warning" to flag a lost connection.

```tsx
import { signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Avatar, Button, GrowMenu, GrowMenuFooter } from 'nacre-ui'

export function GrowMenuCollapsed() {
  const open = signal(false)
  /** 键盘（Enter / Space）打开时菜单焦点落到第一行 */
  const byKeyboard = signal(false)
  const lang = signal('en')
  let trigger: ViewRef | undefined
  const pick = (value: string) => {
    lang.set(value)
    open.set(false)
  }
  return (
    <>
      <Button viewRef={(node) => (trigger = node)} variant="outline" pressed={open()} expanded={open()} onPress={(e) => {
        byKeyboard.set(e.clickCount === 0)
        open.set(!open())
      }}>
        Open from the collapsed sidebar
      </Button>
      <GrowMenu
        returnFocus={() => trigger}
        focusFirst={byKeyboard()}
        open={open()}
        onClose={() => open.set(false)}
        left={24}
        bottom={24}
        width={240}
        items={[
          {
            label: 'Language',
            icon: 'translate',
            submenu: [
              { label: '简体中文', mark: '简', checked: lang() === 'zh-CN', onSelect: () => pick('zh-CN') },
              { label: '繁體中文', mark: '繁', checked: lang() === 'zh-HK', onSelect: () => pick('zh-HK') },
              { label: 'English', mark: 'EN', checked: lang() === 'en', onSelect: () => pick('en') },
            ],
          },
          { type: 'separator' },
          { label: 'Log out', icon: 'logout', destructive: true, onSelect: () => open.set(false) },
        ]}
        footer={
          <GrowMenuFooter
            leading={<Avatar name="Zhiyuan" self size={28} />}
            title="Zhiyuan"
            subtitle="Connection lost, reconnecting…"
            subtitleTone="warning"
            onPress={() => open.set(false)}
          />
        }
      />
    </>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| ↑ ↓ | Move through available menu items and the footer, wrapping at the ends and skipping disabled items; while a submenu is open, move through the submenu |
| Home / End | Go to the first available item or the footer |
| Tab | Stop at the footer first; press again to close the menu. Reached with Tab the footer shows a focus ring, reached with the arrow keys it is filled like any other row |
| Space / Return | Choose the current row; on the desktops a row with a submenu opens it at its right and moves into its first item, on phones it expands in place |
| → / ← | Right opens the submenu at the row and moves into its first item; Left closes it and returns focus to its row (desktops) |
| Esc | With a submenu open, close only the submenu and return focus to its row; otherwise close the menu and return focus to the entry point (returnFocus) |

## Accessibility

- MenuMark draws the leading presence dot, icon, color swatch or language mark. The menu item supplies its accessible name.
- The panel’s role is menu; checked items read as checked, rows with a submenu read as expanded / collapsed, and the submenu beside it is a menu named after its row.
- GrowMenuFooter is a button whose screen reader name defaults to title plus the line under it; override it with accessibilityLabel.
- Always pass returnFocus: after closing, keyboard focus returns to the entry point (WCAG 2.4.3).

## Do / Don’t

**Do**

- Return focus to the entry point on close (returnFocus)
- Set heading explicitly for group titles; longer notes (error reasons) are headings too and wrap
- Expand only one submenu at a time (the component enforces this)
- Set keepOpen on toggles people tick several of in a row
- Say why an item is disabled in disabledReason: it goes under the name and wraps. Set external on items that open a page outside the app

**Don’t**

- Use it as a regular dropdown (use DropdownMenu)
- Use it when there is no room above the entry point (the panel only grows upward)

## API

### GrowMenu

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — | Whether the menu is open. |
| `onClose` * | `() => void` | — | Close the menu: an item was selected, a press outside, or Esc or Tab. |
| `items` * | `readonly GrowMenuEntry[]` | — | Menu content. An entry with `submenu` pops out to the right on desktop and expands in place on phones. Write group headings as `type: 'heading'` and dividers as `type: 'separator'`. |
| `footer` | `JSX.Element` | — | Bottom row of the panel, using `GrowMenuFooter` or `GrowMenuTrigger` with `variant="footer"`: same position and content as the trigger row, and pressing it closes the menu. Omit it when expanding downward. |
| `left` | `number` | — | Distance of the panel’s left edge from the left of the window. Give it with `bottom` when growing upward, so the bottom edge aligns with the trigger row. |
| `bottom` | `number` | — | Distance of the panel’s bottom edge from the bottom of the window. |
| `top` | `number` | — | Distance of the panel’s top edge from the top of the window. Give it with `right` when expanding downward; submenus then pop out to the left. |
| `right` | `number` | — | Distance of the panel’s right edge from the right of the window. |
| `width` * | `number` | — | Width of the panel. |
| `testID` | `string` | — | testID of the panel. The content area is `${testID}-content`, the scroll area is `${testID}-scroll` and the side submenu is `${testID}-submenu`. |
| `returnFocus` | `() => ViewRef \| undefined` | — | Who gets keyboard focus back after closing, usually the trigger row (WCAG 2.4.3). After a press outside, focus goes to the field that was pressed; only a press on an empty spot returns it (the window root needs an `OverlayScope` to tell them apart), and not when that row has been scrolled out of sight, so the page stays where it is. Focus that has already gone elsewhere by then stays there. |
| `focusFirst` | `boolean` | `false` | Focus the first selectable row after opening. Pass true when opened by keyboard (`PressEvent.clickCount === 0`). Omit it when opened by pointer, so no row is highlighted at first. |

\* required

### GrowMenuFooter

| Prop | Type | Default | Description |
|---|---|---|---|
| `leading` * | `JSX.Element` | — | Start of the row, the same avatar or icon as the trigger row, up to 28. Its center is on the same vertical line as the icons of the rows above. |
| `title` * | `string` | — | Name. |
| `subtitle` | `PartedText` | — | Line under the name (status and duration). Pass an array for several parts, drawn with separator dots between them. |
| `subtitleTone` | `'neutral' \| 'warning' \| 'muted'` | `'neutral'` | Tone of that line. `warning` is for things to watch, such as a lost connection. `muted` is the old name for neutral. |
| `onPress` * | `() => void` | — | Pressed: close the menu. |
| `accessibilityLabel` | `string` | — | Accessible name, which must include the visible name. Without it, `title` and the line under it are used. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | testID of the whole row. The hover and focus background is `${testID}-feedback`. |

\* required

### GrowMenuTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `accessibilityLabel` | `string` | — | Accessible name, required; include the visible text (“Change status, Online”). |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `expanded` | `boolean` | — | Whether the menu it opens is open: while open the pressed fill stays on. |
| `variant` | `'default' \| 'footer'` | `'default'` | `footer` is the collapse row at the bottom of `GrowMenu`: left indent 12, no rounded fill of its own, and the focus indication is inset 4 on all sides. |
| `footer` | `boolean` | — | Deprecated. Use `variant="footer"`. |
| `inset` | `number` | — | Left indent of the content. Defaults to 4 for the trigger row and 12 for the collapse row. When expanding in place, pass the actual offset of the trigger content so the text doesn’t move on open. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'sm'` | sm is 28 for compact entries, md 32 for sidebar rows, lg 36 for rail cells. All are 44 on phones. |
| `disabled` | `boolean` | — | Can’t be pressed: the whole row is dimmed and announced as unavailable. |
| `onPress` * | `(event: PressEvent) => void` | — | Called on press. `event.clickCount === 0` means it came from the keyboard; give the menu `focusFirst` then. |
| `viewRef` | `(node: ViewRef) => void` | — | Receives the trigger row: measure its position, or return focus after closing. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | Test identifier for the trigger row. With `variant="footer"` the fill is `${testID}-feedback`. |
| `children` | `JSX.Element` | — | Status dot, text, timer and arrow, laid out horizontally. Give the trigger row and the collapse row the same content. |

\* required

### MenuMark

| Prop | Type | Default | Description |
|---|---|---|---|
| `item` * | `MarkedItem` | — | Menu item: draws the mark from `presence`, `icon`, `swatch` and `mark`; `checked` and `destructive` decide the color. |

\* required

## Related

- DropdownMenu (dropdown-menu)
- Sidebar (sidebar)
- Avatar (avatar)
