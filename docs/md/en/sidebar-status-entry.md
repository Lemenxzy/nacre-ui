# SidebarStatusEntry

> A sidebar entry that carries a status (the phone). Expanded it is a 32-high row shaped like a navigation item, ending in status text and one persistent action; collapsed it is an icon with a status dot at its bottom right. Pressing it grows a GrowMenu in place.

Status: experimental, Components: SidebarStatusEntry

## Import

```tsx
import { SidebarStatusEntry } from 'nacre-ui'
```

## Usage

label is the visible name, and accessibilityLabel reads the current status with it. trailing shows the status (offline, HK line and online, or the reason of an error). action holds one persistent IconButton xs outside the button, with its own press and focus. With menu it grows a menu in place like the account row, whose bottom row sits on the entry so the text does not move; toggles that should not close the menu set keepOpen.

```tsx
import { View, signal } from 'nsh'
import { IconButton, PresenceDot, SeparatedText, SidebarStatusEntry, TEXT_SIZE, joinText } from 'nacre-ui'

const phone = () => 'Phone'

const online = () => 'Online'

const line = () => 'HK line'

export function SidebarStatusEntryUsage() {
  const open = signal(false)
  const connected = signal(false)
  const status = () => (connected() ? [line(), online()] : ['Offline'])
  return (
    <View class="w-60 p-0.75 rounded-xl border border-border">
      <SidebarStatusEntry
        testID="sidebar-status"
        label={phone()}
        accessibilityLabel={joinText([phone(), ...status()])}
        icon="headset"
        trailing={() => <SeparatedText class={`truncate ${TEXT_SIZE.small} text-muted-foreground`} parts={status()} />}
        overlay={(inMenu) => <If when={connected()}><PresenceDot variant="overlay" size="sm" kind="online" accessibilityLabel={joinText(status())} testID={inMenu ? undefined : 'sidebar-status-dot'} /></If>}
        action={<IconButton testID="sidebar-status-action" size="xs" surface="chrome" icon="phone" label="Dial" onPress={() => {}} />}
        onPress={() => open.set(true)}
        menu={{
          open: open(),
          onClose: () => open.set(false),
          testID: 'sidebar-status-menu',
          closeTestID: 'sidebar-status-close',
          items: [
            { label: line(), checked: connected(), keepOpen: true, onSelect: () => connected.set(!connected()) },
            { type: 'separator' },
            { label: 'Dial…', shortcut: '⌃⌘N', disabled: !connected(), onSelect: () => {} },
          ],
        }}
      />
    </View>
  )
}
```

## Examples

### With the sidebar collapsed

Inside a Sidebar it collapses with it; on its own, set variant="collapsed". Only the icon and the status dot remain (use PresenceDot size="sm"), and the menu still opens 240 wide. During a call set tone="success" and put the timer in accessibilityLabel, which is also the tooltip.

```tsx
import { Text, View, signal } from 'nsh'
import { PresenceDot, SidebarStatusEntry, TEXT_SIZE, joinText } from 'nacre-ui'

const phone = () => 'Phone'

const online = () => 'Online'

const line = () => 'HK line'

export function SidebarStatusEntryCollapsed() {
  const open = signal(false)
  const status = () => 'Break'
  const call = () => 'In call 02:31'
  return (
    <View class="flex-row gap-3 p-0.75 rounded-xl border border-border">
      <SidebarStatusEntry
        testID="sidebar-status-collapsed"
        variant="collapsed"
        label={phone()}
        accessibilityLabel={joinText([phone(), status()])}
        icon="headset"
        trailing={() => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{status()}</Text>}
        overlay={(inMenu) => <PresenceDot variant="overlay" size="sm" kind="break" accessibilityLabel={status()} testID={inMenu ? undefined : 'sidebar-status-collapsed-dot'} />}
        onPress={() => open.set(true)}
        menu={{ open: open(), onClose: () => open.set(false), items: [{ label: line(), checked: true, keepOpen: true, onSelect: () => {} }] }}
      />
      <SidebarStatusEntry
        testID="sidebar-status-call"
        variant="collapsed"
        tone="success"
        label={phone()}
        accessibilityLabel={joinText([phone(), call()])}
        icon="headset"
        overlay={<PresenceDot variant="overlay" size="sm" kind="online" />}
        onPress={() => {}}
      />
    </View>
  )
}
```

### Incoming call and urgent

variant="ringing" has a pale success fill, for an incoming call. variant="solid" has the primary fill, for an entry that must be handled at once; use at most one in a sidebar. Both show the icon only.

```tsx
import { View } from 'nsh'
import { SidebarStatusEntry, joinText } from 'nacre-ui'

const phone = () => 'Phone'

export function SidebarStatusEntryUrgent() {
  return (
    <View class="flex-row gap-3 p-0.75 rounded-xl border border-border">
      <SidebarStatusEntry testID="sidebar-status-ringing" variant="ringing" label={phone()} accessibilityLabel={joinText([phone(), 'Incoming call'])} icon="phone" onPress={() => {}} />
      <SidebarStatusEntry testID="sidebar-status-solid" variant="solid" label={phone()} accessibilityLabel={joinText([phone(), 'Incoming call'])} icon="phone" onPress={() => {}} />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus the entry; the trailing action is the next stop. |
| Space / Return | Open the menu, or run onPress without one. |
| ↑ ↓ / Home / End（菜单） | Move between enabled items and the bottom close row; End goes straight to the close row. |
| Esc | Close the menu and return focus to the entry. |

## Accessibility

- Reads as a button named by accessibilityLabel, or label without it; reads as expanded while open.
- The trailing action is its own button with its own name, not nested in the entry.
- Give the status dot an accessibilityLabel; the copy in the menu’s bottom row carries no testID.

## Do / Don’t

**Do**

- Use warning-text trailing text for errors
- Set keepOpen on toggles so the menu stays
- Use size="sm" for the status dot when collapsed, so it covers only one corner of the icon

**Don’t**

- Nest other controls in the row (use action)
- Replace the collapsed icon with a timer (it does not fit the cell, and nobody can tell it is the phone)

## API

### SidebarStatusEntry

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | Visible name (“Phone”). Hidden when only the icon remains. |
| `accessibilityLabel` | `string` | — | Accessible name including the current status (“Phone, Hong Kong hotline, Online”, joined with `joinText`). Also the hover tooltip when only the icon remains. Defaults to `label`. |
| `title` | `string` | — | Deprecated. |
| `icon` * | `IconName` | — | Icon at the start of the row. |
| `variant` | `'default' \| 'collapsed' \| 'ringing' \| 'solid'` | `'default'` | Without it, follows the enclosing `Sidebar`. The last three all show only the icon: `collapsed` is the collapsed look; `ringing` is an incoming call, with a light success fill; `solid` needs someone to act now, with a solid primary fill. |
| `collapsed` | `boolean` | — | Deprecated. Use `variant="collapsed"`. |
| `tone` | `'neutral' \| 'success' \| 'default' \| 'connected' \| 'ringing' \| 'inverse'` | `'neutral'` | Color of the icon; `success` means the call is connected. The old value `default` is the same as neutral and `connected` as success; `inverse` and `ringing` are the same as solid and ringing of `variant`. |
| `expanded` | `boolean` | — | Whether the popover it opens is open (for popovers other than the menu, such as the call bar when collapsed). The menu reports its own state through `menu.open`. |
| `disabled` | `boolean` | — | Can’t be pressed: the whole row is dimmed and announced as unavailable. State the reason in `trailing`. |
| `trailing` | `(inMenu: boolean) => JSX.Element` | — | Status text or timer at the end of the row, shown only when expanded and not pressable. When `inMenu` is true it is drawn in the bottom row of the menu, so don’t attach a testID. |
| `action` | `JSX.Element` | — | One action that is always at the end of the row (an xs `IconButton`), taking pointer and focus on its own. Shown only when expanded, and covered while the menu is open. |
| `leading` | `JSX.Element` | — | Deprecated. |
| `overlay` | `JSX.Element \| ((inMenu: boolean) => JSX.Element)` | — | Status dot at the bottom right of the icon: use `PresenceDot` with `variant="overlay" size="sm"`. When `inMenu` is true it is drawn in the bottom row of the menu, so don’t attach a testID. |
| `onPress` | `() => void` | — | Called when the entry is pressed. When used as a `Popover` trigger, change its `open` here; both mouse and Enter go through this. |
| `menu` | `SidebarStatusEntryMenu` | — | Menu that grows in place from this row when pressed. |
| `viewRef` | `(node: ViewRef) => void` | — | Receives the button of the entry: use it as the anchor of another popover, or move focus to it from code. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | Test identifier for the entry button. Its fill is `${testID}-surface`. |

\* required

## Related

- Sidebar (sidebar)
- GrowMenu (grow-menu)
