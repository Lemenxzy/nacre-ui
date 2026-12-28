# Tabs

> Switch content panes with a controlled value and onChange. The default underline variant marks the current section with a 2 pt underline and moves overflow into More on desktop. Use variant="pill" for borderless pill tabs that switch second-level views. Set variant="rail" for an icon rail in an inspector. The rail supports collapsing and compact horizontal layouts.

> Phone: Primary navigation between a few large sections of an area: a 44 bar, the current item in the foreground color with a 3 pt brand-colored indicator, others secondary; when they don’t fit, the bar scrolls horizontally and fades at the right edge. Controlled value + onChange.

Status: experimental, Components: Tabs, TabPanel

## Import

```tsx
import { Tabs, TabPanel } from 'nacre-ui'
```

## Usage

Place the bar at the top of the area. The bottom divider spans its width. Each label sits 8 pt inside its tab, in addition to any horizontal padding on the bar. On desktop the default sm bar is 40 pt tall and md is 44 pt. Tab labels use body text in both sizes. More uses small text in sm and body text in md.

```tsx
import { Text, View, signal } from 'nsh'
import { Tabs, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { TabItem } from 'nacre-ui'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: 'Profile' },
  { value: 'assets', label: 'Assets' },
  { value: 'trading', label: 'Trading' },
  { value: 'access', label: 'Accounts' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'service', label: 'Service' },
]

export function TabsUsage() {
  const section = signal<Section>('profile')
  return (
    <View class="rounded-xl border border-border overflow-hidden bg-card">
      <Tabs
        testID="tabs-usage"
        accessibilityLabel="Customer sections"
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
        class="px-2"
      />
      <View class={TOUCH ? 'px-5 py-4' : 'p-4'}>
        <Text testID="tabs-usage-current" class={`${TEXT_SIZE.body} text-foreground`}>
          {sections().find((s) => s.value === section())?.label ?? ''}
        </Text>
      </View>
    </View>
  )
}
```

## Examples

### When tabs don’t fit

Tabs are packed in order and the rest go into “More ⌄”; a tab chosen from the menu swaps into the last visible place and the one it pushes out goes back into the menu. A width change redistributes them.

Phone: On phones nothing moves into “More”: the bar scrolls horizontally and fades at the right edge to show there are more items.

```tsx
import { Text, View, signal } from 'nsh'
import { Tabs, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { TabItem } from 'nacre-ui'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: 'Profile' },
  { value: 'assets', label: 'Assets' },
  { value: 'trading', label: 'Trading' },
  { value: 'access', label: 'Accounts' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'service', label: 'Service' },
]

export function TabsOverflow() {
  const section = signal<Section>('profile')
  return (
    <View class="w-60 rounded-xl border border-border bg-card">
      <Tabs
        testID="tabs-overflow"
        size="md"
        accessibilityLabel="Customer sections"
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
        class="px-2"
      />
      <View class={TOUCH ? 'px-5 py-4' : 'p-4'}>
        <Text testID="tabs-overflow-current" class={`${TEXT_SIZE.body} text-foreground`}>
          {sections().find((s) => s.value === section())?.label ?? ''}
        </Text>
      </View>
    </View>
  )
}
```

### Pill tabs

Use variant="pill" on the first row of a content area for second-level views. There is no divider or underline: the current tab gets a soft fill and the body color, the others stay muted, hover shows a lighter fill, and the weight never changes. Tabs are 24 pt tall with 4 pt between them, and overflow goes into More. Navigation layers: underline for the first level, pill for the second, Segmented inside cards for the third.

```tsx
import { Text, View, signal } from 'nsh'
import { Tabs, TEXT_SIZE } from 'nacre-ui'
import type { TabItem } from 'nacre-ui'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: 'Profile' },
  { value: 'assets', label: 'Assets' },
  { value: 'trading', label: 'Trading' },
  { value: 'access', label: 'Accounts' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'service', label: 'Service' },
]

export function TabsPill() {
  const section = signal<Section>('profile')
  return (
    <View class="w-60 gap-3 rounded-xl border border-border bg-card p-3">
      <Tabs
        variant="pill"
        testID="tabs-pill"
        accessibilityLabel="Customer sections"
        items={sections()}
        value={section()}
        onChange={(value) => section.set(value)}
      />
      <Text testID="tabs-pill-current" class={`${TEXT_SIZE.body} text-foreground`}>
        {sections().find((s) => s.value === section())?.label ?? ''}
      </Text>
    </View>
  )
}
```

### Keep a draft across tabs

Give each tab that should remember its state a TabPanel with the same name. The selected prop controls visibility. Type a note, open Profile, and return to Notes to find the draft intact.

```tsx
import { Text, View, signal } from 'nsh'
import { TabPanel, Tabs, TextField, TEXT_SIZE } from 'nacre-ui'
import type { IconTabItem, TabItem } from 'nacre-ui'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: 'Profile' },
  { value: 'assets', label: 'Assets' },
  { value: 'trading', label: 'Trading' },
  { value: 'access', label: 'Accounts' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'service', label: 'Service' },
]

function NoteDraft() {
  const draft = signal('')
  return (
    <TextField
      testID="tabs-note-draft"
      accessibilityLabel="Draft note"
      placeholder="Write a note"
      value={draft()}
      onChange={(value) => draft.set(value)}
    />
  )
}

export function TabsWithPanels() {
  const page = signal<'profile' | 'note'>('profile')
  const items = () => [
    { value: 'profile' as const, label: 'Profile' },
    { value: 'note' as const, label: 'Notes' },
  ]
  return (
    <View class="rounded-xl border border-border bg-card">
      <Tabs
        testID="tabs-panels"
        accessibilityLabel="Customer sections"
        items={items()}
        value={page()}
        onChange={(value) => page.set(value)}
        class="px-2"
      />
      <Each of={items()} key={(item) => item.value}>
        {(item) => (
          <TabPanel selected={page() === item().value} accessibilityLabel={item().label} class="p-4">
            <If
              when={item().value === 'note'}
              else={<Text class={`${TEXT_SIZE.body} text-foreground`}>Casey Lin</Text>}
            >
              <NoteDraft />
            </If>
          </TabPanel>
        )}
      </Each>
    </View>
  )
}

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): IconTabItem<Panel>[] => [
  { value: 'member', label: 'Customer info', shortLabel: 'Info', icon: 'user' },
  { value: 'copilot', label: 'AI answers', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: 'Service notes', shortLabel: 'Notes', icon: 'pencil' },
  { value: 'quickReply', label: 'Quick replies', shortLabel: 'Replies', icon: 'zap' },
]
```

### Icon rail

Use variant="rail" on the edge of an inspector. Each 52 × 46 pt tab shows its icon and short name, with the full name in its tooltip. With collapsible, pressing the current tab calls onChange with null and closes the panel. The rail stays visible.

```tsx
import { Text, View, signal } from 'nsh'
import { Swap, Tabs, TEXT_SIZE } from 'nacre-ui'
import type { IconTabItem } from 'nacre-ui'

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): IconTabItem<Panel>[] => [
  { value: 'member', label: 'Customer info', shortLabel: 'Info', icon: 'user' },
  { value: 'copilot', label: 'AI answers', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: 'Service notes', shortLabel: 'Notes', icon: 'pencil' },
  { value: 'quickReply', label: 'Quick replies', shortLabel: 'Replies', icon: 'zap' },
]

export function TabsRail() {
  const panel = signal<Panel | null>('member')
  const current = () => panels().find((p) => p.value === panel())
  return (
    <View class="flex-row w-110 max-w-full h-60 rounded-xl border border-border overflow-hidden">
      <View class="flex-1 p-3 bg-card">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Conversation</Text>
      </View>
      {/* 面板开合：轨道页签在收起 / 打开前自己配好布局动画，面板宽度 0 ↔ 180 顺滑过去；面板之间切换用 Swap 换内容 */}
      <If when={current()}>
        {(item) => (
          <View testID="rail-tabs-usage-panel" class="w-45 p-3 border-l border-border bg-card overflow-hidden">
            <Swap value={item().value}>
              <Text testID="rail-tabs-usage-current" class="text-body font-medium text-foreground">{item().label}</Text>
            </Swap>
          </View>
        )}
      </If>
      <View class="w-15 items-center py-2 border-l border-border bg-background">
        <Tabs
          variant="rail"
          testID="rail-tabs-usage"
          accessibilityLabel="Panels"
          items={panels()}
          value={panel()}
          onChange={(value) => panel.set(value)}
          collapsible
        />
      </View>
    </View>
  )
}
```

### Vertical and compact horizontal rails

The rail is vertical by default. Use orientation="horizontal" and size="sm" in an inspector toolbar for 28 pt square icons with tooltips and full accessible names. Set overflowLabel to fill the row and move excess tabs into a menu only when needed. The current tab takes priority. Use onItemContextMenu for tab actions on right-click.

```tsx
import { View, signal } from 'nsh'
import { Tabs } from 'nacre-ui'
import type { IconTabItem } from 'nacre-ui'

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): IconTabItem<Panel>[] => [
  { value: 'member', label: 'Customer info', shortLabel: 'Info', icon: 'user' },
  { value: 'copilot', label: 'AI answers', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: 'Service notes', shortLabel: 'Notes', icon: 'pencil' },
  { value: 'quickReply', label: 'Quick replies', shortLabel: 'Replies', icon: 'zap' },
]

export function TabsRailLayouts() {
  const panel = signal<Panel | null>('copilot')
  return (
    <View class="flex-row flex-wrap items-start gap-6">
      <Tabs
        variant="rail"
        testID="rail-tabs-fixed"
        accessibilityLabel="Panels (always open)"
        items={panels()}
        value={panel()}
        onChange={(value) => panel.set(value)}
      />
      <View class="w-40 max-w-full">
        <Tabs
          variant="rail"
          testID="rail-tabs-row"
          orientation="horizontal"
          size="sm"
          overflowLabel="More tools"
          accessibilityLabel="Panels (row)"
          items={panels()}
          value={panel()}
          onChange={(value) => panel.set(value)}
        />
      </View>
    </View>
  )
}
```

### Close and reorder documents

Use variant="document" for a desktop browser-style tab strip. Omit closeLabel on the first item to keep a home tab. It fits its label and collapses to its icon in narrow strips. The current document stays visible. Supply onReorder to drag visible documents. On drop it returns the full order, including home and overflow items. Update items in that order and keep the current selection. onClose reports the target. The parent handles unsaved changes and selects the next document.

```tsx
import { Text, View, signal } from 'nsh'
import { Tabs, TEXT_SIZE } from 'nacre-ui'

export function TabsDocuments() {
  const current = signal('first')
  const files = signal([
    { value: 'first', label: 'Call log', suffix: '#104' },
    { value: 'second', label: 'Feedback', suffix: '#105' },
  ])
  const home = () => 'Overview'
  return (
    <View class="rounded-xl overflow-hidden border border-border bg-background">
      <Tabs<string> variant="document" testID="tabs-files"
        accessibilityLabel="Open documents"
        items={[
          { value: 'home', label: home(), icon: 'dashboard' },
          ...files().map((item) => ({ ...item, closeLabel: 'Close' + ' ' + item.label })),
        ]}
        value={current()} onChange={(value) => current.set(value)}
        onReorder={(order) => files.update((items) => [...items].sort((a, b) => order.indexOf(a.value) - order.indexOf(b.value)))}
        onClose={(id) => {
          files.update((items) => items.filter((item) => item.value !== id))
          if (current() === id) current.set(files()[0]?.value ?? 'home')
        }}
      />
      <Text class={`p-4 ${TEXT_SIZE.body} text-foreground`}>{files().find((item) => item.value === current())?.label ?? home()}</Text>
    </View>
  )
}
```

### Tabs that need attention

Set badge only while a tab has something to read or handle, and drop it once that is done. Text tabs show a dot after the name, or a number when badge.count is set; 0 and negative numbers count as no badge. Icon tabs always show a dot at the icon’s top right. When a tab moves into More, the dot moves to More and its menu row ends with badge.label. The item’s own count is something else: it says how many there are, not that they need attention.

Phone: The dot or number follows the name and scrolls with its tab.

```tsx
import { View, signal } from 'nsh'
import { Button, Tabs, TOUCH } from 'nacre-ui'
import type { IconTabItem, TabItem } from 'nacre-ui'

type Section = 'profile' | 'assets' | 'trading' | 'access' | 'marketing' | 'service'

const sections = (): TabItem<Section>[] => [
  { value: 'profile', label: 'Profile' },
  { value: 'assets', label: 'Assets' },
  { value: 'trading', label: 'Trading' },
  { value: 'access', label: 'Accounts' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'service', label: 'Service' },
]

type Panel = 'member' | 'copilot' | 'note' | 'quickReply'

const panels = (): IconTabItem<Panel>[] => [
  { value: 'member', label: 'Customer info', shortLabel: 'Info', icon: 'user' },
  { value: 'copilot', label: 'AI answers', shortLabel: 'AI', icon: 'sparkles' },
  { value: 'note', label: 'Service notes', shortLabel: 'Notes', icon: 'pencil' },
  { value: 'quickReply', label: 'Quick replies', shortLabel: 'Replies', icon: 'zap' },
]

export function TabsBadge() {
  const section = signal<Section>('profile')
  const panel = signal<Panel | null>('member')
  const waiting = signal(true)
  const unread = signal(3)
  // 有事才给 badge：确认过、读完了就不给
  const confirm = () => (waiting() ? { label: 'Waiting for you' } : undefined)
  const messages = () => ({ label: `${unread()} unread`, count: unread() })
  return (
    <View class="gap-4">
      <Tabs
        testID="tabs-badge"
        accessibilityLabel="Customer sections"
        items={sections().map((item) => (item.value === 'assets' ? { ...item, badge: confirm() } : item.value === 'service' ? { ...item, badge: messages() } : item))}
        value={section()}
        onChange={(value) => section.set(value)}
      />
      <If when={!TOUCH}>
        <Tabs
          variant="rail"
          orientation="horizontal"
          testID="tabs-badge-rail"
          accessibilityLabel="Panels"
          items={panels().map((item) => (item.value === 'copilot' ? { ...item, badge: confirm() } : item.value === 'note' ? { ...item, badge: messages() } : item))}
          value={panel()}
          onChange={(value) => panel.set(value)}
        />
      </If>
      <View class="flex-row gap-2">
        <Button testID="tabs-badge-confirm" onPress={() => waiting.set(!waiting())}>{waiting() ? 'Confirm' : 'Add another'}</Button>
        <Button testID="tabs-badge-read" onPress={() => unread.set(unread() ? 0 : 3)}>{unread() ? 'Mark all read' : 'New messages'}</Button>
      </View>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | The group is one Tab stop: entering lands on the current tab; Tab again reaches “More”, again leaves |
| ← → | Move between the visible tabs and switch at once, wrapping at the ends |
| Home / End | Go to the first / last visible tab and switch to it |
| Ctrl+Shift+← / → | With onReorder, move the focused document one place left or right, including past overflow items. Home stays fixed. |
| Space / Return | On “More”: open the menu, ↑↓ to pick, Return to switch |
| ↑ ↓ / ← → | In a rail, arrows along its axis switch panes and wrap at the ends. Home and End select the first and last tabs. The rail is one Tab stop. |
| Space / Return | On the current tab in a collapsible rail, close the panel and keep focus in the rail. |

## Accessibility

- The group is a tab list (nsh/base Tabs, tablist) and the current tab is read as selected; accessibilityLabel says what the group switches (“Customer sections”).
- “More” reads as a button with its expanded state; the menu holds the tabs that didn’t fit.
- TabPanel exposes the current content as a named tabpanel. Inactive panels and their descendants leave the layout and accessibility tree. Remove a TabPanel from the page when its content should unmount.
- The current tab is shown by color and the indicator; the weight never changes, so other tabs don’t move.
- Each rail tab uses label for both its tooltip and accessible name. Standard rail tabs show shortLabel and size="sm" tabs show only the icon. A collapsed panel has no selected tab.
- badge.label says what the badge is about. Screen readers say it after the tab name (“Tickets, 3 unread”), and rail tabs show it in the tooltip too. “More” says which of the tabs it holds have a badge.

## Do / Don’t

**Do**

- Use a single underline row per area and put second-level views in the first row of the content (pill tabs, Segmented xs or a dropdown)
- Keep names to a couple of words
- Give the root a background matching the surface when it sticks in a scroll view

**Don’t**

- Stack two rows of underline tabs
- Scroll tabs sideways when they don’t fit
- Use it to pick a value (use Segmented)

## API

### Tabs

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'underline' \| 'pill' \| 'rail' \| 'document'` | `'underline'` | Use underline for the main sections of an area, pill for a secondary view switch in the first row of the content, rail for inspector icons whose panel can collapse, or document for documents that close one by one. pill ignores size and stays an underline on phones. |
| `items` * | `readonly TabItem<T>[] \| readonly IconTabItem<T>[] \| readonly DocumentTabItem<T>[]` | — | Tabs in display order. Underline and pill items can carry a count and be disabled; rail items need an icon and a shortLabel. |
| `value` * | `T \| null` | — | The selected tab. A rail also accepts null when the panel is collapsed. |
| `onChange` * | `((value: T) => void) \| ((value: T \| null) => void)` | — | Receives the selected value. A collapsible rail sends null when its current tab closes. |
| `size` | `'sm' \| 'md' \| 'default'` | `variant="rail" 时 'md'；其他 variant 'sm'` | Desktop underline bars are 40 pt (sm) or 44 pt (md) tall. Both use body text for the tabs. More uses small text in sm and body text in md. A rail uses md for 52 × 46 pt tabs with short names, or sm for 28 pt square icon tabs whose full labels stay in tooltips and screen reader names. |
| `bar` | `'control' \| 'pane'` | `'control'` | Height of an underline bar. control follows size. pane matches PaneHeader at 48 pt, so the bar can head a column and share a bottom edge with the header next to it. Tabs keep their size. pill ignores it. |
| `accessibilityLabel` | `string` | — | Accessible name of the tab list. |
| `testID` | `string` | — | Test identifier for the group. The bar is `${testID}-bar`, each tab is `${testID}-${value}` and More is `${testID}-more`. |
| `trailing` | `JSX.Element` | — | Content after the underline tabs and their overflow menu, such as a refresh button. |
| `class` | `string` | — | Layout classes on the underline bar. Its divider spans the full width. |
| `collapsible` | `boolean` | `false` | Allow pressing the selected rail tab to close its panel. |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Use vertical for an inspector rail or horizontal for a row. The arrow keys follow the orientation. |
| `compact` | `boolean` | — | Deprecated. Use size="sm". When both are given, size wins. |
| `itemTestID` | `(value: T) => string` | — | Return a custom test identifier for each tab. |
| `overflowLabel` | `string` | — | Name of the More button. When a horizontal sm bar is given it, the bar fills the available width, tabs that do not fit go into the menu, and the current item always stays outside. Read once when the group is created. |
| `onItemContextMenu` | `(value: T, event: ContextMenuEvent) => void` | — | Called when a segment is right-clicked. It does not change the current item. |
| `focusRef` | `(focus: () => void) => void` | — | Receives a function that moves focus to the current item (the first item when collapsed), used as the entry of a focus region and the F6 landing point. |
| `onClose` | `(value: T) => void` | — | Called when Close is pressed. It only reports which tab; the caller decides whether to close it and which one to show next. |
| `onReorder` | `(values: T[]) => void` | — | Give it to allow dragging left and right. On release it reports the complete order, including the home tab and overflow items, and does not change the selection. |

\* required

### TabPanel

| Prop | Type | Default | Description |
|---|---|---|---|
| `selected` | `boolean` | — | Whether it is the current page. When you switch away, the content is only hidden, and state such as input and pagination is kept. |
| `active` | `boolean` | `false` | Deprecated. Use `selected`. |
| `accessibilityLabel` * | `string` | — | Accessible name of the panel. Use the label of the tab that opens it. |
| `testID` | `string` | — | Test identifier for the panel. |
| `class` | `string` | — | Layout classes for the panel, such as padding or flex sizing. |
| `children` * | `JSX.Element` | — | Content that remains mounted when another tab is selected. |

\* required

## Related

- Segmented (segmented)
- Title and tab bars (touch-navigation)
- Sidebar (sidebar)
- DropdownMenu (dropdown-menu)
