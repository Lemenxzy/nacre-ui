# GrowMenu

> An account or status menu at the foot of a sidebar. GrowMenu holds actions and submenus, and GrowMenuFooter closes the panel. Use GrowMenuTrigger to show a status or timer in both the entry and the footer.

Status: experimental, Components: GrowMenu, GrowMenuFooter, GrowMenuTrigger, MenuMark

## Import

```tsx
import { GrowMenu, GrowMenuFooter, GrowMenuTrigger, MenuMark } from 'nacre-ui'
```

## Usage

left / bottom / width place and size the panel in the window, with its bottom edge aligned to the trigger row; footer shows the same content as the trigger row.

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
          { type: 'separator' },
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

Give the trigger and footer the same content. The localized label names the button. Tab focuses it, and Space or Return opens the menu. The footer keeps a 28pt hit area with the focus indicator inset 6pt horizontally and 4pt vertically.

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
  const label = () => joinText(['Change status', currentLabel()])
  const body = () => <><PresenceDot kind={status()} label={currentLabel()} /><Text class={`${TEXT_SIZE.small} text-foreground`}>{currentLabel()}</Text><Text class={`${TEXT_SIZE.caption} tabular-nums text-muted-foreground`}>{elapsed()}</Text><Icon name="chevron-down" size={14} color="muted-foreground" /></>
  return <View>
    <GrowMenuTrigger testID="status-trigger" inset={14} label={label()} expanded={open()} viewRef={(node) => trigger = node} onPress={(e) => {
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
      footer={<GrowMenuTrigger footer testID="status-close" label={label()} onPress={() => open.set(false)}>{body()}</GrowMenuTrigger>} />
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
| Space / Return | Choose the current row; on the desktops a row with a submenu opens it at its right and moves into its first item, on phones it expands in place |
| → / ← | Right opens the submenu at the row and moves into its first item; Left closes it and returns focus to its row (desktops) |
| Esc | With a submenu open, close only the submenu and return focus to its row; otherwise close the menu and return focus to the entry point (returnFocus) |

## Accessibility

- MenuMark draws the leading presence dot, icon, color swatch or language mark. The menu item supplies its accessible name.
- The panel’s role is menu; checked items read as checked, rows with a submenu read as expanded / collapsed, and the submenu beside it is a menu named after its row.
- GrowMenuFooter is a button whose screen reader name defaults to title; override it with accessibilityLabel.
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
| `open` * | `boolean` | — |  |
| `onClose` * | `() => void` | — |  |
| `items` * | `readonly GrowMenuEntry[]` | — |  |
| `footer` | `JSX.Element` | — | 面板底部那一行：与触发行同一个位置、同一个内容，按下收起（向上长时用；向下展开时不给） |
| `left` | `number` | — | 面板在窗口里的位置与宽度。向上长（侧栏底部的账号行）：给 left + bottom，底边对齐触发行； 向下展开（工具栏右侧的坐席入口，ADR 0028）：给 top + right，顶边落在触发器下方、右缘对齐触发器，子菜单改从面板左侧弹出 |
| `bottom` | `number` | — |  |
| `top` | `number` | — |  |
| `right` | `number` | — |  |
| `width` * | `number` | — |  |
| `testID` | `string` | — |  |
| `returnFocus` | `() => ViewRef \| undefined` | — | 收起后把键盘焦点交还的触发元素（WCAG 2.4.3：焦点回到触发点，与 DropdownMenu 一致） |
| `focusFirst` | `boolean` | — | 打开后把焦点放到第一个可用行（显示当前行）：键盘（Enter / Space，`PressEvent.clickCount === 0`）打开时给 true， 同 DropdownMenu；指针打开时不给，macOS 菜单不预先高亮（2026-11-27 组件交互复评：键盘打开后看不到当前行） |

\* required

### GrowMenuFooter

| Prop | Type | Default | Description |
|---|---|---|---|
| `leading` * | `JSX.Element` | — | 行首：和触发行同一个头像 / 图标（28） |
| `title` * | `string` | — |  |
| `subtitle` | `PartedText` | — | 副行（状态与时长）；几段时传数组，段间画分隔圆点 |
| `subtitleTone` | `'muted' \| 'warning'` | — | 副行的语气：warning 是连接中断这类要注意的状态 |
| `onPress` * | `() => void` | — | 按下收起菜单 |
| `accessibilityLabel` | `string` | — |  |
| `testID` | `string` | — |  |

\* required

### GrowMenuTrigger

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — |  |
| `expanded` | `boolean` | — |  |
| `footer` | `boolean` | — | 菜单内的收起行，焦点提示左右各内缩 4pt、上下各 4pt。 |
| `inset` | `number` | — | 内容左内缩，触发行默认 4pt，菜单底行默认 12pt（行区内缩 4 + 行内边距 8）。原地展开时可传触发内容的实际偏移。 |
| `size` | `'sm' \| 'md' \| 'lg'` | — | sm 28 紧凑入口、md 32 侧栏行、lg 36（图标栏的格：菜单底行与 36 格同高同心） |
| `onPress` * | `(event: PressEvent) => void` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — | 自定义状态点、文字、计时和箭头；不额外包 Text |

\* required

### MenuMark

| Prop | Type | Default | Description |
|---|---|---|---|
| `item` * | `MarkedItem` | — |  |

\* required

## Related

- DropdownMenu (dropdown-menu)
- Sidebar (sidebar)
- Avatar (avatar)
