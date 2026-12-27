# Sidebar

> The app’s main navigation (ADR 0028, macOS 26): Sidebar is a floating sidebar card (8 from the window’s left, top and bottom edges; 224 expanded / a 48 icon rail collapsed; resizable only with onResize), SidebarGroup groups items and can collapse (with icon, its pages hang off a dotted rail), and SidebarItem is a navigation item (32 rows, 16 icons or text only, the current one on a neutral fill with weight 500). SidebarAccount is the account entry at the bottom of the sidebar card (a 24 avatar centered on the same line as the navigation icons).

Status: stable, Components: Sidebar, SidebarGroup, SidebarItem, SidebarAccount, FocusRegion

## Import

```tsx
import { Sidebar, SidebarGroup, SidebarItem, SidebarAccount, FocusRegion } from 'nacre-ui'
```

## Usage

Mark the current page with selected (a neutral fill and weight 500; the icon stays muted); counts go in trailing (on the icon’s top right when collapsed). The sidebar card is the sidebar color with an inset hairline ring and no shadow.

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
    <View class="h-60 rounded-xl border border-border overflow-hidden">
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

For desktop navigation, set rail on Sidebar and collapsed on its groups and items. The 64pt rail gives each item a 36pt target and a 32pt hover or selection background. Common symbols are drawn for a 20pt canvas. The current page uses a filled symbol when available. Tooltips appear on the right. A 6pt dot signals unread activity and screen readers get the full count.

```tsx
import { View, signal } from 'nsh'
import { Badge, Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

const pages = () => [
  { key: 'dashboard', icon: 'dashboard', label: 'Dashboard' },
  { key: 'chat', icon: 'chat', label: 'Chat' },
  { key: 'history', icon: 'history', label: 'Chat history' },
] as const

export function SidebarRail() {
  const current = signal('chat')
  return (
    <View class="h-60 flex-row rounded-xl border border-border overflow-hidden bg-sidebar">
      <Sidebar rail>
        <SidebarGroup collapsed>
          {pages().map((page) => (
            <SidebarItem
              testID={`demo-rail-${page.key}`}
              icon={page.icon}
              label={page.label}
              collapsed
              selected={current() === page.key}
              trailing={page.key === 'chat' ? <Badge testID="demo-rail-badge" count={3} label="3 unread" /> : undefined}
              onPress={() => current.set(page.key)}
            />
          ))}
        </SidebarGroup>
      </Sidebar>
    </View>
  )
}
```

### Collapsible groups

collapsible turns the group title into a disclosure button; open / onOpenChange are controlled, and expandLabel / collapseLabel give the button’s screen reader name. When the sidebar is collapsed, every item in the group shows.

```tsx
import { View, signal } from 'nsh'
import { Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

export function SidebarGroups() {
  const current = signal('profile')
  const settingsOpen = signal(true)
  return (
    <View class="h-70 rounded-xl border border-border overflow-hidden">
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

### Collapse to icons

collapsed: the in-card sidebar shrinks to a 48-wide column of icons; group titles fold away, names fade out and show in tooltips. The content stays laid out at the expanded width and is only clipped, never re-laid out. Pass collapsed to the groups and items too, and call animateLayout('spatial') before toggling so the content on the right moves over with it (Panelo sidebars-1, the settings page).

```tsx
import { View, signal } from 'nsh'
import { IconButton, Sidebar, SidebarGroup, SidebarItem, animateLayout } from 'nacre-ui'

export function SidebarCollapsible() {
  const current = signal('profile')
  const collapsed = signal(false)
  const label = () => (collapsed() ? 'Expand sidebar' : 'Collapse sidebar')
  return (
    <View class="h-70 flex-row rounded-xl border border-border overflow-hidden">
      <Sidebar
        testID="demo-collapsible"
        collapsed={collapsed()}
        header={
          <View class="h-12 px-2 flex-row items-center">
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
        <SidebarGroup title="Account" collapsed={collapsed()}>
          <SidebarItem testID="demo-collapsible-profile" icon="user" label="Profile" collapsed={collapsed()} selected={current() === 'profile'} onPress={() => current.set('profile')} />
        </SidebarGroup>
        <SidebarGroup title="Notifications" collapsed={collapsed()}>
          <SidebarItem testID="demo-collapsible-system" icon="bell" label="System notifications" collapsed={collapsed()} selected={current() === 'system'} onPress={() => current.set('system')} />
          <SidebarItem testID="demo-collapsible-sound" icon="volume" label="Sounds" collapsed={collapsed()} selected={current() === 'sound'} onPress={() => current.set('sound')} />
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

collapsedAs="hidden" shrinks the sidebar to zero width, out of reach of Tab and screen readers; the scroll position and open groups are still there when it comes back. Do not pass collapsed to groups and items, keep the toggle outside the sidebar, and drop the line on its right so none is left at the edge.

```tsx
import { View, signal } from 'nsh'
import { IconButton, Sidebar, SidebarGroup, SidebarItem, animateLayout } from 'nacre-ui'

export function SidebarHidden() {
  const current = signal('general')
  const hidden = signal(false)
  return (
    <View class="h-60 flex-row rounded-xl border border-border overflow-hidden">
      <Sidebar testID="demo-hidden" width={180} collapsed={hidden()} collapsedAs="hidden">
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

### Account entry at the bottom of the sidebar

SidebarAccount goes at the very bottom of the sidebar card: the avatar carries the presence status, and the line under the name shows the status and its duration; pressing it grows the account menu up from the row, its bottom row matching the trigger in place and content.

```tsx
import { View, signal } from 'nsh'
import { Avatar, PresenceDot, SIDEBAR_WIDTH, Sidebar, SidebarAccount } from 'nacre-ui'

export function SidebarAccountMenu() {
  const open = signal(false)
  const away = signal(false)
  return (
    <View class="h-40 rounded-xl border border-border overflow-hidden">
      <Sidebar>
        <View class="flex-1" />
        {/* 账号菜单按侧栏贴窗口左下定位：放在应用侧栏的最底部 */}
        <SidebarAccount
          testID="demo-account"
          menuTestID="demo-account-menu"
          closeTestID="demo-account-close"
          accessibilityLabel="Account actions"
          tooltip="Lin Jiayi"
          avatar={() => <Avatar name="Lin Jiayi" self size={24} badge={<PresenceDot ring kind={away() ? 'offline' : 'online'} label={away() ? 'Suspended' : 'Online'} />} />}
          name="Lin Jiayi"
          status={away() ? ['Suspended', 'Not taking new chats'] : ['Online', '01:24:08']}
          collapsed={false}
          width={SIDEBAR_WIDTH}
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

When a row ends with extra information (the page it belongs to), accessibilityLabel reads it out too; without it, label is read.

```tsx
import { Text } from 'nsh'
import { Sidebar, SidebarGroup, SidebarItem, TEXT_SIZE } from 'nacre-ui'

export function SidebarResultLabel() {
  return (
    <Sidebar testID="sidebar-result">
      <SidebarGroup>
        <SidebarItem testID="sidebar-result-nickname" icon="user" label="Nickname" accessibilityLabel="Nickname, Profile" trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Profile</Text>} selected={false} onPress={() => {}} />
      </SidebarGroup>
    </Sidebar>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| F6 / Shift+F6 | Cycle through the page’s FocusRegion boundaries in either direction. Each has a unique id and an order. Use entry={() => item ? () => item.focus() : null} to focus the current destination or skip an empty region. |
| Tab | Move between navigation items, collapsible group titles and the account entry |
| Space / Return | Open a navigation item; toggle a group; open the account menu |
| ↑ ↓ / Home / End | With focus on a navigation item, move to the previous / next item or the first / last in display order (stopping at the ends, skipping collapsed groups); with arrowActivates the item opens at once (the gallery), otherwise focus moves and Return opens it. Arrow keys are not the sidebar’s while focus is elsewhere |
| →（画廊） | Enter the selected page. At the reading pane, Left returns to navigation; on a component page, Right again enters the first example. Tabs, fields and menus keep their own arrow keys. |
| ↑ ↓ / Home / End（菜单） | With the account menu open, move between menu items, wrapping at the ends |
| Esc | Close the account menu and return focus to the account entry |

## Accessibility

- SidebarItem is a button whose screen reader name is accessibilityLabel when given, otherwise label; the current item (selected) reports aria-current="page" (read as the current page), not selected; as a popover trigger it reports only expanded and is not the current page. Collapsed to an icon, label is also the hover tooltip.
- A collapsible group title is a button whose open state reads as expanded, with its screen reader name from expandLabel / collapseLabel (the library has no built-in text).
- SidebarAccount requires accessibilityLabel (“Account actions”), and the entry reads as expanded / collapsed; the menu is role="menu".
- resizeLabel gives the resize handle’s screen reader name.

## Do / Don’t

**Do**

- Mark the current item with selected (a neutral fill and weight 500)
- Give each item a tooltip when collapsed (label becomes the tooltip automatically)
- With a large table on the page, toggle in one step (120fps, FINDINGS 125)

**Don’t**

- Bold the current item (its width jumps)
- Put business content or filters in the sidebar
- Mix sizes between group titles and navigation items

## API

### Sidebar

| Prop | Type | Default | Description |
|---|---|---|---|
| `rail` | `boolean` | — | 图标栏：宽 64 的一列图标直接坐在窗口底色上，没有展开态——名字在悬停提示里（弹在图标右侧）。 应用的全局导航用它（ADR 0029，Panelo dashboard-pages-16）；里面的项、组、坐席入口给 `collapsed` |
| `width` | `number` | — | 卡内导航栏的宽（不是图标栏时），默认 224 |
| `collapsed` | `boolean` | — | 卡内导航栏收成一列图标（宽 48，Panelo sidebars-1）：里面的组与项同样给 `collapsed`，名字淡出、悬停提示里给名字。 收起 / 展开由调用方在改状态前 `animateLayout('spatial')`，侧栏右边的内容跟着让位；导航内容固定为展开宽、不随宽度重排 |
| `collapsedAs` | `'icons' \| 'hidden'` | `'icons'` | What collapsing leaves behind. icons (the default) keeps a 48-wide column of icons. hidden shrinks the whole sidebar to zero width, out of reach of Tab and screen readers, for secondary navigation made of text rows. With hidden, do not pass collapsed to the groups and items inside; the scroll position and open groups are kept. Put the button that opens it outside the sidebar. |
| `header` | `JSX.Element` | — | 卡内导航栏顶部的一段（标题、搜索），由调用方给 |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* required

### SidebarGroup

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | — |  |
| `icon` | `IconName` | — | 给了图标：组标题画成和侧栏项一样的一行（图标 + 名字 + 箭头），子页（SidebarItem nested）挂在图标竖中线上的虚线导轨下（Panelo dashboard-pages-12）；不给是 12 号的分组小标题 |
| `collapsed` | `boolean` | — | 侧栏收成图标栏：不显示组标题，组内项照常显示 |
| `end` | `boolean` | — | 这一组靠侧栏底部（图标栏下面那组：电话、通知、设置、坐席头像），上面空出来的高度留给它之前的组 |
| `slide` | `boolean` | — | 当前项的选中底在组内的项之间滑（默认）；false：直接落位，没有任何过渡（切页频繁的导航，或不是并列导航页的一组） |
| `collapsible` | `boolean` | — | 组标题可点开合（网页版导航面板的分支） |
| `open` | `boolean` | — | 受控开合；不给就用内部状态，默认展开 |
| `defaultOpen` | `boolean` | `true` |  |
| `onOpenChange` | `(open: boolean) => void` | — |  |
| `expandLabel` | `string` | — | 开合按钮的无障碍名与 tooltip，由调用方给文案（库不碰 i18n） |
| `collapseLabel` | `string` | — |  |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* required

### SidebarItem

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` | `IconName` | — | Leave it out for a plain text row whose label lines up with a group title that has no icon. |
| `label` * | `string` | — |  |
| `shortLabel` | `string` | — | One or two characters a text row shows when the sidebar collapses to a column of icons. Defaults to the first character of label; the tooltip has the full name. |
| `selected` | `boolean` | — | 当前项（导航里正在看的这一页）：中性底 + 500 字重，读屏报 current=page。不参与选中的项（弹层触发器）不传 |
| `active` | `boolean` | — | 已弃用，改用 selected（component-standard §1：当前项一律叫 selected，不用 active）；两者都给时以 selected 为准。 |
| `expanded` | `boolean` | — | 作为弹层触发器时的展开态：按下底常亮，读屏报 expanded；不是当前页，不要同时给 selected |
| `collapsed` | `boolean` | — |  |
| `accessibilityLabel` | `string` | — | 读屏名；不给时用 label |
| `trailing` | `JSX.Element` | — | A count, presence dot or external-link mark at the end of the row; it moves to the icon’s top right when collapsed. Screen readers skip an icon mark, so say what it means in accessibilityLabel. |
| `size` | `'sm' \| 'default' \| 'lg'` | `'default'` | sm / default / lg：桌面 28 / 32 / 48，手机 44 / 48 / 56 |
| `onPress` | `() => void` | — |  |
| `arrowActivates` | `boolean` | — | ↑↓ 走到这一项时直接打开它（onPress），像 Finder 侧栏；不给时只移动焦点，回车才打开。 打开要拉数据的导航（会话页、看板）别开：按住方向键扫过会连发请求 |
| `onEnterContent` | `() => void` | — | 双栏浏览：焦点在这一项时按 →，进入它对应的正文；没给时不接管 → |
| `tabOut` | `{ next?: () => void; previous?: () => void }` | — | 整组只算一个 Tab 停点：焦点在任一项上时 Tab 交给 next、Shift+Tab 交给 previous，不再逐项走完。 NSH 没有 tabIndex=-1（FINDINGS 76），各项仍可聚焦，这里在键盘层面做成 roving 的效果。 |
| `navGroup` | `string` | — | 方向键在哪一组项之间走（同一个侧栏的项给同一个名字），默认 `sidebar` |
| `nested` | `boolean` | — | 挂在 SidebarGroup（给了 icon 的可折叠组）下面的子页：不画图标，左侧导轨上挂一个圆点，当前页实心（Panelo dashboard-pages-12） |
| `buttonRef` | `(node: ViewRef) => void` | — | 拿到这一项的按钮（焦点区域的入口：F6 进侧栏时落在当前页那一项） |
| `testID` | `string` | — |  |

\* required

### SidebarAccount

| Prop | Type | Default | Description |
|---|---|---|---|
| `avatar` * | `(inMenu: boolean) => JSX.Element` | — | 头像（含状态点）：卡内侧栏与菜单底行 24，图标栏（rail）的触发钮里 28；`inMenu` 为真时画在菜单底行，状态点不要再挂 testID（同一时刻会有两份） |
| `name` * | `string` | — |  |
| `status` * | `PartedText` | — | 名字下一行：状态与时长（几段时传数组，段间画分隔圆点），或连接中断的提示 |
| `statusTone` | `'muted' \| 'warning'` | — |  |
| `collapsed` * | `boolean` | — |  |
| `width` * | `number` | — | 侧栏展开宽：展开时账号菜单与侧栏同宽 |
| `rail` | `boolean` | — | 放在图标栏（Sidebar rail）里：菜单的落点按图标栏的几何算（左内边 12、下内边 12） |
| `open` * | `boolean` | — | 账号菜单开着 |
| `onPress` * | `() => void` | — |  |
| `onClose` * | `() => void` | — |  |
| `items` * | `readonly GrowMenuEntry[]` | — |  |
| `accessibilityLabel` * | `string` | — | 读屏名（「账号操作」），触发行与菜单底行共用 |
| `tooltip` | `string` | — | 收起成 36 圆钮时的悬停提示；展开时不显示（名字就在旁边） |
| `testID` | `string` | — |  |
| `menuTestID` | `string` | — |  |
| `closeTestID` | `string` | — | 菜单底行 |
| `statusTestID` | `string` | — | 状态那一行文字 |

\* required

### FocusRegion

| Prop | Type | Default | Description |
|---|---|---|---|
| `id` * | `string` | — | 区域的身份（同一时刻激活的区域里唯一；保活隐藏的页面可以有同名的） |
| `order` * | `number` | — | F6 的先后（小的在前） |
| `entry` * | `FocusEntry` | — | 进区域时焦点落在哪（当前页的导航项、选中的分段、第一个示例的页签） |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |
| `children` * | `JSX.Element` | — |  |

\* required

## Related

- GrowMenu (grow-menu)
- Avatar (avatar)
- Badge (badge)
