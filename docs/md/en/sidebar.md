# Sidebar

> The app’s navigation (ADR 0029). Sidebar has four shapes: default is a 224-wide column inside the content card, collapsed is the same column folded into 48-wide icons, hidden folds it away completely, and rail is the app-wide icon rail, 64 wide, sitting on the window background. SidebarGroup groups items and can fold, SidebarItem is a navigation item (32 high, 16 icons, or text only), and SidebarAccount is the account entry at the very bottom.

Status: stable, Components: Sidebar, SidebarGroup, SidebarItem, SidebarAccount, FocusRegion

## Import

```tsx
import { Sidebar, SidebarGroup, SidebarItem, SidebarAccount, FocusRegion } from 'nacre-ui'
```

## Usage

Give selected to the page being viewed: it gets a neutral fill, and its icon and text move to the foreground color with the same weight. Counts go in trailing and become a dot on the icon’s corner when collapsed. The sidebar paints no background and no border: put it in a container with a fixed height and draw the dividing line outside.

```tsx
import { View, signal } from 'nsh'
import { Badge, Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

const pages = () => [
  { key: 'dashboard', icon: 'dashboard', label: 'Dashboard' },
  { key: 'chat', icon: 'chat', label: 'Chat' },
  { key: 'history', icon: 'history', label: 'Chat history' },
] as const

export function SidebarUsage() {
  const current = signal('chat')
  return (
    <View class="h-60 rounded-r-xl border border-border overflow-hidden">
      <Sidebar>
        <SidebarGroup title="Workbench">
          {pages().map((page) => (
            <SidebarItem
              icon={page.icon}
              label={page.label}
              selected={current() === page.key}
              trailing={page.key === 'chat' ? <Badge count={3} /> : undefined}
              onPress={() => current.set(page.key)}
            />
          ))}
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

## Examples

### Icon rail

For app-wide navigation use variant="rail"; the groups and items inside follow it, so you do not repeat it on each one. Each cell can be pressed over 36, with a centered 32 hover and selection fill. Icons are 20 and the current page prefers its filled version. Names are in the tooltip on the right. Unread is a 6 dot, with the count in the screen reader name.

```tsx
import { View, signal } from 'nsh'
import { Badge, Sidebar, SidebarGroup, SidebarItem, SidebarSeparator } from 'nacre-ui'

const pages = () => [
  { key: 'dashboard', icon: 'dashboard', label: 'Dashboard' },
  { key: 'chat', icon: 'chat', label: 'Chat' },
  { key: 'history', icon: 'history', label: 'Chat history' },
] as const

export function SidebarRail() {
  const current = signal('chat')
  return (
    <View class="h-60 flex-row rounded-r-xl border border-border overflow-hidden bg-sidebar">
      <Sidebar variant="rail">
        <SidebarGroup>
          {pages().map((page) => (
            <SidebarItem
              testID={`demo-rail-${page.key}`}
              icon={page.icon}
              label={page.label}
              selected={current() === page.key}
              trailing={page.key === 'chat' ? <Badge testID="demo-rail-badge" count={3} accessibilityLabel="3 unread" /> : undefined}
              onPress={() => current.set(page.key)}
            />
          ))}
          <SidebarSeparator />
          <SidebarItem icon="settings" label="Settings" selected={current() === 'settings'} onPress={() => current.set('settings')} />
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

### Collapsible groups

collapsible turns the group title into a disclosure button. Give open and onOpenChange together to control it, or neither to let it keep its own state. Name the button with expandLabel and collapseLabel. When the sidebar is collapsed to icons, every item in the group shows.

```tsx
import { View, signal } from 'nsh'
import { Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

export function SidebarGroups() {
  const current = signal('profile')
  const settingsOpen = signal(true)
  return (
    <View class="h-70 rounded-r-xl border border-border overflow-hidden">
      <Sidebar>
        <SidebarGroup title="Workbench">
          <SidebarItem icon="chat" label="Chat" selected={current() === 'chat'} onPress={() => current.set('chat')} />
        </SidebarGroup>
        <SidebarGroup
          title="Personal settings"
          collapsible
          open={settingsOpen()}
          onOpenChange={(open) => settingsOpen.set(open)}
          expandLabel="Expand personal settings"
          collapseLabel="Collapse personal settings"
        >
          <SidebarItem icon="user" label="Profile" selected={current() === 'profile'} onPress={() => current.set('profile')} />
          <SidebarItem icon="bell" label="Notifications" selected={current() === 'notify'} onPress={() => current.set('notify')} />
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

### Group with pages under it

With an icon, the group title is drawn as a row like a navigation item. Mark the items inside nested: they hang off a dotted rail, and the current page has a solid dot.

```tsx
import { View, signal } from 'nsh'
import { Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

export function SidebarNested() {
  const current = signal('members')
  return (
    <View class="h-60 rounded-r-xl border border-border overflow-hidden">
      <Sidebar>
        <SidebarGroup title="Team" icon="users" collapsible>
          <SidebarItem nested icon="user" label="Members" selected={current() === 'members'} onPress={() => current.set('members')} />
          <SidebarItem nested icon="user" label="Skill groups" selected={current() === 'skills'} onPress={() => current.set('skills')} />
          <SidebarItem nested icon="user" label="Shifts" selected={current() === 'shifts'} onPress={() => current.set('shifts')} />
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

### Collapse to icons

Switch variant between default and collapsed. Call animateLayout('spatial') first so the content on the right moves over with it. The content stays laid out at the expanded width and is only clipped. The toggle in the header is inset by 10 so it lines up with the icons below.

```tsx
import { View, signal } from 'nsh'
import { IconButton, Sidebar, SidebarGroup, SidebarItem, animateLayout } from 'nacre-ui'

export function SidebarCollapsible() {
  const current = signal('profile')
  const collapsed = signal(false)
  const label = () => (collapsed() ? 'Expand sidebar' : 'Collapse sidebar')
  return (
    <View class="h-70 flex-row rounded-r-xl border border-border overflow-hidden">
      <Sidebar
        testID="demo-collapsible"
        variant={collapsed() ? 'collapsed' : 'default'}
        header={
          <View class="h-12 px-2.5 flex-row items-center">
            <IconButton
              testID="demo-collapsible-toggle"
              icon="sidebar-left"
              label={label()}
              expanded={!collapsed()}
              onPress={() => {
                animateLayout('spatial')
                collapsed.set(!collapsed())
              }}
            />
          </View>
        }
      >
        <SidebarGroup title="Account">
          <SidebarItem testID="demo-collapsible-profile" icon="user" label="Profile" selected={current() === 'profile'} onPress={() => current.set('profile')} />
        </SidebarGroup>
        <SidebarGroup title="Notifications">
          <SidebarItem testID="demo-collapsible-system" icon="bell" label="System notifications" selected={current() === 'system'} onPress={() => current.set('system')} />
          <SidebarItem testID="demo-collapsible-sound" icon="volume" label="Sounds" selected={current() === 'sound'} onPress={() => current.set('sound')} />
        </SidebarGroup>
      </Sidebar>
      <View class="w-px bg-border" />
      <View class="flex-1" />
    </View>
  )
}
```

### Text-only rows

Without icon an item is a plain text row whose label lines up with the group title, for secondary navigation with many pages and no icons. Put a count or an external-link mark in trailing and read its meaning out through accessibilityLabel. open / onOpenChange control the group, so the caller can store its state. When the sidebar collapses to a column of icons, these rows show the first character of the label, or shortLabel when given.

```tsx
import { View, signal } from 'nsh'
import { Badge, Icon, Sidebar, SidebarGroup, SidebarItem, joinText } from 'nacre-ui'

export function SidebarTextRows() {
  const current = signal('members')
  const teamOpen = signal(true)
  const external = () => 'Opens in the browser'
  return (
    <View class="h-70 flex-row rounded-xl border border-border overflow-hidden">
      <Sidebar width={180}>
        <SidebarGroup
          title="Team"
          collapsible
          open={teamOpen()}
          onOpenChange={(open) => teamOpen.set(open)}
          expandLabel="Expand team"
          collapseLabel="Collapse team"
        >
          <SidebarItem label="Members" selected={current() === 'members'} onPress={() => current.set('members')} />
          <SidebarItem
            label="Pending review"
            accessibilityLabel={joinText(['Pending review', '12'])}
            trailing={<Badge variant="plain" tone="neutral" count={12} />}
            selected={current() === 'review'}
            onPress={() => current.set('review')}
          />
        </SidebarGroup>
        <SidebarGroup title="Other">
          <SidebarItem
            label="Activity log"
            accessibilityLabel={joinText(['Activity log', external()])}
            trailing={<Icon name="external-link" size={12} color="muted-foreground" />}
            onPress={() => {}}
          />
        </SidebarGroup>
      </Sidebar>
      <View class="w-px bg-border" />
      <View class="flex-1" />
    </View>
  )
}
```

### Hide the whole sidebar

variant="hidden" shrinks the sidebar to zero width, out of reach of Tab and screen readers; the scroll position and open groups are still there when it comes back. Leave the groups and items inside as they are, keep the toggle outside the sidebar, and drop the line on its right so none is left at the edge.

```tsx
import { View, signal } from 'nsh'
import { IconButton, Sidebar, SidebarGroup, SidebarItem, animateLayout } from 'nacre-ui'

export function SidebarHidden() {
  const current = signal('general')
  const hidden = signal(false)
  return (
    <View class="h-60 flex-row rounded-xl border border-border overflow-hidden">
      <Sidebar testID="demo-hidden" width={180} variant={hidden() ? 'hidden' : 'default'}>
        <SidebarGroup title="Settings">
          <SidebarItem label="General" selected={current() === 'general'} onPress={() => current.set('general')} />
          <SidebarItem label="Shortcuts" selected={current() === 'shortcuts'} onPress={() => current.set('shortcuts')} />
        </SidebarGroup>
      </Sidebar>
      <View class="flex-1 p-2" classList={{ 'border-l border-border': !hidden() }}>
        <IconButton
          testID="demo-hidden-toggle"
          icon="sidebar-left"
          label={hidden() ? 'Expand sidebar' : 'Collapse sidebar'}
          expanded={!hidden()}
          onPress={() => {
            animateLayout('spatial')
            hidden.set(!hidden())
          }}
        />
      </View>
    </View>
  )
}
```

### Account entry at the bottom

SidebarAccount goes at the very bottom: an avatar with a status dot, and the status and its duration under the name. Pressing it grows the account menu in place, with the menu’s bottom row on top of the entry so the avatar and name do not move. The menu measures the row for its position and width, so the sidebar can sit anywhere.

```tsx
import { View, signal } from 'nsh'
import { Avatar, PresenceDot, Sidebar, SidebarAccount } from 'nacre-ui'

export function SidebarAccountMenu() {
  const open = signal(false)
  const away = signal(false)
  const name = () => 'Lin Jiayi'
  const presence = () => (away() ? 'Suspended' : 'Online')
  return (
    <View class="h-40 rounded-r-xl border border-border overflow-hidden">
      <Sidebar>
        <View class="flex-1" />
        <SidebarAccount
          testID="demo-account"
          menuTestID="demo-account-menu"
          closeTestID="demo-account-close"
          accessibilityLabel="Lin Jiayi, account actions"
          tooltip={name()}
          avatar={() => <Avatar name={name()} self size={24} badge={<PresenceDot variant="overlay" size="sm" kind={away() ? 'offline' : 'online'} accessibilityLabel={presence()} />} />}
          name={name()}
          status={away() ? [presence(), 'Not taking new chats'] : [presence(), '01:24:08']}
          open={open()}
          onPress={() => open.set(true)}
          onClose={() => open.set(false)}
          items={[
            { label: 'Online', presence: 'online', checked: !away(), onSelect: () => away.set(false) },
            { label: 'Suspended', presence: 'offline', checked: away(), onSelect: () => away.set(true) },
            { type: 'separator' },
            { label: 'Sign out', icon: 'logout', destructive: true, onSelect: () => {} },
          ]}
        />
      </Sidebar>
    </View>
  )
}
```

### Separate screen reader name

When a row ends with extra text (the page it belongs to), accessibilityLabel reads it out too; without it, label is read.

```tsx
import { Text, View } from 'nsh'
import { Sidebar, SidebarGroup, SidebarItem, TEXT_SIZE } from 'nacre-ui'

export function SidebarResultLabel() {
  return (
    <View class="h-20 rounded-r-xl border border-border overflow-hidden">
      <Sidebar testID="sidebar-result">
        <SidebarGroup>
          <SidebarItem
            testID="sidebar-result-nickname"
            icon="user"
            label="Nickname"
            accessibilityLabel="Nickname, Profile"
            trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Profile</Text>}
            selected={false}
            onPress={() => {}}
          />
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

### Move between regions with F6

Wrap the navigation and the content in a FocusRegion each, with an order. entry returns a function that sends the focus somewhere: the current page in the navigation, the reply button in the content. Return null when there is nothing to focus and F6 skips the region.

```tsx
import { View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, FocusRegion, Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

const pages = () => [
  { key: 'dashboard', icon: 'dashboard', label: 'Dashboard' },
  { key: 'chat', icon: 'chat', label: 'Chat' },
  { key: 'history', icon: 'history', label: 'Chat history' },
] as const

export function SidebarFocusRegions() {
  const current = signal('chat')
  const items = new Map<string, ViewRef>()
  let reply: ViewRef | undefined
  return (
    <View class="h-60 flex-row rounded-r-xl border border-border overflow-hidden">
      <FocusRegion id="demo-nav" order={4.1} class="h-full" entry={() => () => items.get(current())?.focus()}>
        <Sidebar>
          <SidebarGroup>
            {pages().map((page) => (
              <SidebarItem testID={`demo-region-${page.key}`} icon={page.icon} label={page.label} buttonRef={(node) => items.set(page.key, node)} selected={current() === page.key} onPress={() => current.set(page.key)} />
            ))}
          </SidebarGroup>
        </Sidebar>
      </FocusRegion>
      <View class="w-px bg-border" />
      <FocusRegion id="demo-body" order={4.2} class="flex-1 p-4 items-start" entry={() => () => reply?.focus()}>
        <Button testID="demo-region-reply" variant="secondary" viewRef={(node) => { reply = node }} onPress={() => {}}>Reply</Button>
      </FocusRegion>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | A group of navigation items takes one stop, on the current page; the next Tab leaves the group. Collapsible group titles, status entries and the account entry each take their own stop. |
| ↑ ↓ / Home / End | Move between navigation items, stopping at the ends and skipping folded groups. Focus moves and Return opens; with arrowActivates each item opens as you reach it. |
| Space / Return | Open a navigation item, fold or unfold a group, open the account menu. |
| → | With onEnterContent, move into the content of that item. |
| F6 / Shift+F6 | Cycle through the page’s FocusRegions in either direction. Regions can be nested; the innermost one counts. |
| ↑ ↓ / Home / End（菜单） | With the account menu open, move between menu items, wrapping at the ends. |
| Esc | Close the account menu and return focus to the account entry. |

## Accessibility

- SidebarItem is a button named by accessibilityLabel, or label without it. The current page reads as the current page; an item that opens a popover reports only whether it is expanded and is not the current page.
- Collapsed to an icon, label is also the tooltip.
- A collapsible group title is a button that reads as expanded or collapsed, named by expandLabel and collapseLabel.
- SidebarAccount requires accessibilityLabel, including the visible name (“Lin Jiayi, account actions”); the menu’s role is menu.

## Do / Don’t

**Do**

- Use selected for the current page
- Put the sidebar in a container with a fixed height
- Change only the variant of Sidebar to collapse it; do not repeat it on groups and items
- With a large table on the page, toggle in one step (120fps, FINDINGS 125)

**Don’t**

- Bold the current page (its width jumps)
- Put business content or filters in the sidebar
- Give selected to an item that opens a popover

## API

### Sidebar

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `SidebarVariant` | `'default'` | Look of the sidebar; the groups, items and account entry inside change with it. `default`, `collapsed` and `hidden` can be switched back and forth; call `animateLayout('spatial')` before switching and the content on the right moves with it. Once `rail` is set, it is not switched. |
| `rail` | `boolean` | — | Deprecated. Use `variant="rail"`. |
| `collapsed` | `boolean` | — | Deprecated. Use `variant="collapsed"`. |
| `collapsedAs` | `'icons' \| 'hidden'` | — | Deprecated. |
| `width` | `number` | `224` | Width when expanded. The rail and the collapsed state have fixed widths and ignore it. |
| `header` | `JSX.Element` | — | Section at the top (title, search). Without it the first item is 8 from the top. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | testID of the root. The fixed-width content layer inside is `${testID}-card`. |
| `children` | `JSX.Element` | — | `SidebarGroup` and `SidebarItem`, with `SidebarAccount` at the very bottom. |

\* required

### SidebarGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | — | Group title. Hidden when collapsed to icons. |
| `icon` | `IconName` | — | With an icon, the group title is drawn as a row like a navigation item, and subpages (`nested` on `SidebarItem`) hang on a dotted guide rail below it. Without one it is a small 12 pt section heading. |
| `variant` | `SidebarPartVariant` | — | Without it, follows the enclosing `Sidebar`. `collapsed` hides the group title; items in the group still show. |
| `collapsed` | `boolean` | — | Deprecated. Use `variant="collapsed"`. |
| `end` | `boolean` | — | Put this group at the bottom of the sidebar (notifications, settings, account); the spare height above goes to the groups before it. |
| `slide` | `boolean` | — | Deprecated, no need to pass it: the selected fill always moves to the new item at once. |
| `collapsible` | `boolean` | — | The group title can be pressed to expand and collapse. The title takes its own Tab stop. |
| `open` | `boolean` | — | Controlled open state, used with `onOpenChange`. Without it the group keeps its own. |
| `defaultOpen` | `boolean` | `true` | Whether it starts expanded when uncontrolled. |
| `onOpenChange` | `(open: boolean) => void` | — | Receives the new open state when the group title is pressed. |
| `expandLabel` | `string` | — | Accessible name and tooltip of the group title button while collapsed (“Expand personal settings”). Defaults to `title`. |
| `collapseLabel` | `string` | — | Accessible name and tooltip of the group title button while expanded (“Collapse personal settings”). Defaults to `title`. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | Test identifier for the root. A collapsible group title is `${testID}-toggle`. |
| `children` | `JSX.Element` | — | `SidebarItem`, `SidebarSeparator` and status entries. |

\* required

### SidebarItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` | `IconName` | — | Icon. In the icon rail the current page prefers its filled version. Leave it out for a plain text row whose label lines up with a group title that has no icon, for secondary navigation without icons. |
| `label` * | `string` | — | Name. Moves into the hover tooltip when collapsed to icons. |
| `shortLabel` | `string` | — | One or two characters a text row shows when the sidebar collapses to a column of icons. Defaults to the first character of label; the tooltip has the full name. |
| `selected` | `boolean` | — | The page being viewed: neutral fill, announced as “Current page”. Don’t pass it on items that only trigger an overlay. |
| `active` | `boolean` | — | Deprecated. Use `selected`. |
| `expanded` | `boolean` | — | When used as an overlay trigger, whether the overlay is open: while open the pressed fill stays on and the screen reader says expanded. It is not the current page, so don’t also set `selected`. |
| `variant` | `SidebarPartVariant` | — | Without it, follows the enclosing `Sidebar`. `collapsed` leaves only the icon. |
| `collapsed` | `boolean` | — | Deprecated. Use `variant="collapsed"`. |
| `accessibilityLabel` | `string` | — | Accessible name. When there is other text at the end of the row, include it (“Nickname, profile”). Defaults to `label`. |
| `trailing` | `JSX.Element` | — | A count, short text or external-link mark at the end of the row; it moves to the icon’s top right when collapsed, where a count becomes a dot. Screen readers skip the mark, so say what it means in `accessibilityLabel`. |
| `size` | `'sm' \| 'md' \| 'lg' \| 'default'` | `'md'` | Row height: sm 28, md 32, lg 48; on phones 44, 48 and 56. Fixed at 36 in a rail. `default` is the old name of md. |
| `onPress` | `() => void` | — | Called on press to open this page. When used as a `Popover` trigger, change its `open` here; both mouse and Enter go through this. |
| `arrowActivates` | `boolean` | — | Open an item as soon as ↑↓ reaches it, like the Finder sidebar. Without it arrows only move focus and Enter opens. Don’t use it for pages that fetch data on open: holding an arrow key would fire a burst of requests. |
| `onEnterContent` | `() => void` | — | Pressing → while this item has focus enters its content. Without it → is not taken over. |
| `tabOut` | `{ next?: () => void; previous?: () => void }` | — | Where focus goes on Tab and Shift+Tab out of this group. Without it, focus moves to the next and previous control in visual order. |
| `navGroup` | `string` | — | Which items ↑↓ move between: items with the same name form a group and take a single Tab stop. By default all items in one `Sidebar` form one group. |
| `nested` | `boolean` | — | A subpage under a collapsible group with an icon: no icon, a dot on the guide rail at the left, filled for the current page. |
| `buttonRef` | `(node: ViewRef) => void` | — | Receives the button of this item, for moving focus to it from code. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | Test identifier for the button. The selected fill is `${testID}-selection` and the name layer is `${testID}-label`. |

\* required

### SidebarAccount

| Prop | Type | Default | Description |
|---|---|---|---|
| `avatar` * | `(inMenu: boolean) => JSX.Element` | — | Avatar with a status dot. When `inMenu` is true it is drawn in the bottom row of the menu: use a 24 avatar and drop the testID (both copies exist at once). |
| `name` * | `string` | — | Name. |
| `status` * | `PartedText` | — | The line under the name: status and duration. Pass an array for several parts, which are separated by dots; when the connection is lost, give the reason. |
| `statusTone` | `'neutral' \| 'warning' \| 'muted'` | `'neutral'` | Tone of that line. `warning` is for things to watch, such as a lost connection. `muted` is the old name for neutral. |
| `variant` | `SidebarPartVariant` | — | Without it, follows the enclosing `Sidebar`. `collapsed` shrinks to a single round avatar. |
| `collapsed` | `boolean` | — | Deprecated. Use `variant="collapsed"`. |
| `width` | `number` | — | Deprecated. |
| `rail` | `boolean` | — | Deprecated. |
| `open` * | `boolean` | — | Whether the account menu is open. |
| `onPress` * | `() => void` | — | Called when this row is pressed: open the menu. |
| `onClose` * | `() => void` | — | Close the menu: an item was chosen, a click outside, Esc, or a press on the bottom row. |
| `items` * | `readonly GrowMenuEntry[]` | — | Menu content, written like `items` of `GrowMenu`. |
| `accessibilityLabel` * | `string` | — | Accessible name; include the visible name (“Jamie Lin, account actions”). Shared by this row and the bottom row of the menu. |
| `tooltip` | `string` | — | Hover tooltip when shrunk to a round avatar. Not shown when expanded, since the name is right there. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | Test identifier for the trigger row. |
| `menuTestID` | `string` | — | Test identifier for the menu panel. |
| `closeTestID` | `string` | — | Test identifier for the bottom row of the menu. |
| `statusTestID` | `string` | — | Test identifier for the status line. |

\* required

### FocusRegion

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` * | `string` | — | Name of the region. Regions shown at the same time cannot share a name; pages kept alive but hidden can have the same one. |
| `order` * | `number` | — | Order in which F6 reaches it, smaller first. Decimals are allowed, to insert between two regions. |
| `entry` * | `FocusEntry` | — | Where focus lands when entering with F6: return a function that moves focus there (the navigation item of the current page, the selected segment). Return null when there is nowhere to land now, and F6 skips it. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | Test identifier for the root. |
| `children` * | `JSX.Element` | — | Content of this region. |

\* required

## Related

- SidebarStatusEntry (sidebar-status-entry)
- GrowMenu (grow-menu)
- Avatar (avatar)
- Badge (badge)
