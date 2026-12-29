# Dock

> A panel area the user arranges by dragging: tab groups nested in side-by-side or stacked splits; dragging a tab splits, joins or reorders groups, and the split handles resize them. It is NSH DockArea with the workbench skin: a 48-tall tab bar with a 1pt line below, and only the handle hairline between groups. Modeled on GPUI docks and VS Code editor groups; give closable: false and zoomable: false in panels when panels never close or zoom.

Status: experimental, Components: Dock, DockTabs, DockIconTab, DockDragPreview, DockDropIndicator

## Import

```tsx
import { Dock, DockTabs, DockIconTab, DockDragPreview, DockDropIndicator } from 'nacre-ui'
```

## Usage

The layout is controlled: pass layout and store whatever onLayoutChange reports, ids included. Put DockIconTab in renderTab and DockDragPreview in renderDragPreview; renderPanel draws each panel by id and keeps its state as it moves between groups. Drop on a group edge to split off a new group, in the middle to join it, on a tab bar to insert there; onDropTarget reports the target while dragging. The split handles only drag, so renderToolbar’s second argument makes the group wider or narrower; put that in the group’s menu.

```tsx
import { Text, View, signal } from 'nsh'
import type { DockAreaLayout } from 'nsh/base'
import { Dock, DockDragPreview, DockIconTab, DropdownMenu, IconButton, TEXT_SIZE } from 'nacre-ui'
import type { DockDropTarget, DockGroupSize, DropdownEntry, IconName } from 'nacre-ui'

type Panel = 'member' | 'copilot' | 'knowledge' | 'note' | 'quickReply'

const ICONS: Record<Panel, IconName> = { member: 'user', copilot: 'sparkles', knowledge: 'search', note: 'pencil', quickReply: 'zap' }

const labelOf = (panel: Panel) =>
  ({
    member: 'Profile',
    copilot: 'AI assistant',
    knowledge: 'Knowledge base',
    note: 'Notes',
    quickReply: 'Quick replies',
  })[panel]

const STEP = 40

function sizeItems(group: DockGroupSize): DropdownEntry[] {
  const row = (label: string, axis: 'horizontal' | 'vertical', by: number): DropdownEntry => ({ label, disabled: !group.canResize(axis, by), onSelect: () => group.resize(axis, by) })
  const has = (axis: 'horizontal' | 'vertical') => group.canResize(axis, STEP) || group.canResize(axis, -STEP)
  return [
    ...(has('horizontal') ? [row('Wider', 'horizontal', STEP), row('Narrower', 'horizontal', -STEP)] : []),
    ...(has('vertical') ? [row('Taller', 'vertical', STEP), row('Shorter', 'vertical', -STEP)] : []),
  ]
}

export function DockUsage() {
  const layout = signal<DockAreaLayout>({
    center: {
      type: 'split',
      axis: 'horizontal',
      children: [
        { type: 'split', axis: 'vertical', children: [{ type: 'tabs', panels: ['member', 'copilot', 'knowledge'] }, { type: 'tabs', panels: ['note'] }] },
        { type: 'tabs', panels: ['quickReply'] },
      ],
    },
  })
  const changes = signal(0)
  const target = signal<DockDropTarget | null>(null)
  return (
    <View class="gap-2">
      <View class="h-100 rounded-xl border border-border overflow-hidden">
        <Dock
          testID="dock-demo"
          class="flex-1"
          variant="split"
          layout={layout()}
          onLayoutChange={(e) => {
            layout.set(e.layout)
            changes.update((n) => n + 1)
          }}
          onDropTarget={(t) => target.set(t)}
          handleAccessibilityLabel="Resize panels"
          panels={(['member', 'copilot', 'knowledge', 'note', 'quickReply'] as Panel[]).map((id) => ({ id, closable: false, zoomable: false }))}
          renderTab={(tab) => (
            <DockIconTab
              testID={`dock-demo-tab-${tab.panel}`}
              icon={ICONS[tab.panel as Panel]}
              accessibilityLabel={labelOf(tab.panel as Panel)}
              selected={tab.active}
            />
          )}
          renderToolbar={(tab, group) => (
            <DropdownMenu
              align="end"
              items={() => sizeItems(group)}
              trigger={(open) => (
                <IconButton testID={`dock-demo-more-${tab.panel}`} icon="more" size="sm" label="Resize this group" expanded={open()} />
              )}
            />
          )}
          renderDragPreview={(tab) => <DockDragPreview icon={ICONS[tab.panel as Panel]} label={labelOf(tab.panel as Panel)} />}
          renderPanel={(panel) => (
            <View testID={`dock-demo-panel-${panel.id}`} class="flex-1 p-(--space-panel)">
              <Text class={`${TEXT_SIZE.body} text-foreground`}>{labelOf(panel.id as Panel)}</Text>
            </View>
          )}
        />
      </View>
      <Text testID="dock-demo-changes" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {`Layout changes ${changes()}`}
      </Text>
      <Text testID="dock-demo-target" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {`Drop target ${target() ? target()!.side ?? 'center' : '-'}`}
      </Text>
    </View>
  )
}
```

## Examples

### Parts

DockIconTab: 28 square, selected-tint fill and a selection-indicator icon when selected; its name is in the tooltip and for screen readers. With badge, a dot shows at the icon’s top right and badge.label follows the name. DockDragPreview: the floating capsule under the pointer while dragging, icon plus full name. DockDropIndicator: a tinted fill with a brand-color border inset 4 over the target, its corners concentric with the frame; Dock draws it itself.

```tsx
import { View } from 'nsh'
import { DockDragPreview, DockDropIndicator, DockIconTab } from 'nacre-ui'

export function DockParts() {
  return (
    <View class="flex-row items-center gap-4">
      <View class="flex-row items-center gap-1">
        <DockIconTab icon="user" accessibilityLabel="Profile" selected />
        <DockIconTab icon="sparkles" accessibilityLabel="AI assistant" selected={false} />
        <DockIconTab icon="pencil" accessibilityLabel="Notes" selected={false} />
      </View>
      <DockDragPreview testID="dock-parts-preview" icon="pencil" label="Notes" />
      <View class="w-40 h-24 rounded-xl border border-border">
        <DockDropIndicator testID="dock-parts-indicator" />
      </View>
    </View>
  )
}
```

### One group where space is tight

With variant="single" nothing is split: every panel’s tab joins one row and one panel shows at a time. The layout stays the same, so split brings the original arrangement back. auto does this on its own when the dock is narrower than 600.

```tsx
import { Text, View, signal } from 'nsh'
import { Dock, DockIconTab, Segmented, TEXT_SIZE } from 'nacre-ui'
import type { IconName } from 'nacre-ui'

type Panel = 'member' | 'copilot' | 'knowledge' | 'note' | 'quickReply'

const ICONS: Record<Panel, IconName> = { member: 'user', copilot: 'sparkles', knowledge: 'search', note: 'pencil', quickReply: 'zap' }

const labelOf = (panel: Panel) =>
  ({
    member: 'Profile',
    copilot: 'AI assistant',
    knowledge: 'Knowledge base',
    note: 'Notes',
    quickReply: 'Quick replies',
  })[panel]

export function DockSingle() {
  const mode = signal<'single' | 'split'>('single')
  return (
    <View class="w-105 max-w-full items-start gap-3">
      <Segmented
        testID="dock-single-mode"
        size="sm"
        accessibilityLabel="Arrangement"
        value={mode()}
        options={[{ value: 'single', label: 'One group' }, { value: 'split', label: 'Split' }]}
        onChange={(value) => mode.set(value)}
      />
      <View class="self-stretch h-60 rounded-xl border border-border overflow-hidden">
        <Dock
          testID="dock-single"
          class="flex-1"
          variant={mode()}
          defaultLayout={{
            center: { type: 'split', axis: 'horizontal', children: [{ type: 'tabs', panels: ['member', 'copilot'] }, { type: 'tabs', panels: ['note'] }] },
          }}
          handleAccessibilityLabel="Resize panels"
          panels={(['member', 'copilot', 'note'] as const).map((id) => ({ id, closable: false, zoomable: false }))}
          renderTab={(tab) => <DockIconTab testID={`dock-single-tab-${tab.panel}`} icon={ICONS[tab.panel as Panel]} accessibilityLabel={labelOf(tab.panel as Panel)} selected={tab.active} />}
          renderPanel={(panel) => (
            <View testID={`dock-single-panel-${panel.id}`} class="flex-1 p-(--space-panel)">
              <Text class={`${TEXT_SIZE.body} text-foreground`}>{labelOf(panel.id as Panel)}</Text>
            </View>
          )}
        />
      </View>
    </View>
  )
}
```

### DockTabs

Use it when entries only switch and nothing splits: each entry is one icon tab, or several icons side by side in one joined tab (a 1pt border around them; hover, press and selection fill the whole tab). entries lists each entry’s panels top to bottom, value is any panel of the current entry, and onChange reports the entry’s first panel. Icons drag; dropping on the left or right half of an entry makes the panel its own entry before or after it, and onDetach reports the dragged panel and the panel to insert before (null for the end); the caller changes the layout. Give a panel badge while it needs attention: a dot shows at the icon’s top right and follows the panel as it is dragged. Horizontal scrolling is built in, and dockDragValue reads the panel id out of a drop value so the content area can check its own drop targets.

```tsx
import { Text, View, signal } from 'nsh'
import { DockTabs, TEXT_SIZE } from 'nacre-ui'
import type { IconName } from 'nacre-ui'

type Panel = 'member' | 'copilot' | 'knowledge' | 'note' | 'quickReply'

const ICONS: Record<Panel, IconName> = { member: 'user', copilot: 'sparkles', knowledge: 'search', note: 'pencil', quickReply: 'zap' }

const labelOf = (panel: Panel) =>
  ({
    member: 'Profile',
    copilot: 'AI assistant',
    knowledge: 'Knowledge base',
    note: 'Notes',
    quickReply: 'Quick replies',
  })[panel]

type Entry = Panel[]

function detach(entries: Entry[], panel: Panel, before: Panel | null): Entry[] {
  const rest = entries.map((entry) => entry.filter((p) => p !== panel)).filter((entry) => entry.length > 0)
  const at = before === null ? rest.length : rest.findIndex((entry) => entry.includes(before))
  return [...rest.slice(0, at), [panel], ...rest.slice(at)]
}

export function DockTabsDemo() {
  const entries = signal<Entry[]>([['member'], ['copilot', 'note'], ['knowledge']])
  const value = signal<Panel | null>('member')
  const detached = signal('-')
  const item = (panel: Panel) => ({ value: panel, label: labelOf(panel), icon: ICONS[panel] })
  return (
    <View class="w-70 max-w-full gap-2">
      <View class="h-12 flex-row items-center px-2 rounded-xl border border-border">
        <DockTabs
          testID="dock-tabs-demo"
          accessibilityLabel="Tools"
          entries={entries().map((entry) => entry.map(item))}
          value={value()}
          onChange={(panel) => value.set(panel)}
          onDetach={(panel, before) => {
            entries.set(detach(entries(), panel, before))
            detached.set(`${panel} ${before ?? '-'}`)
          }}
          itemTestID={(panel) => `dock-tabs-demo-${panel}`}
          groupTestID={(first) => `dock-tabs-demo-combo-${first}`}
        />
      </View>
      <Text testID="dock-tabs-demo-detached" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {`Detached ${detached()}`}
      </Text>
    </View>
  )
}
```

### Entries that do not fit go into More

With more, entries that do not fit move whole into the More button at the end: none is cut in half and nothing scrolls. The current entry always shows, taking the last place when it would be pushed out. When a hidden entry has a badge, the dot is on More, the menu row ends with badge.label, and screen readers hear which one and what after the button’s name. Menu rows drag straight onto the tab bar or the content area, and a tab dropped on More goes to the end; without dragging, use Move to front. items adds other actions and keeps the button there all the time; without it the button is gone when nothing is hidden.

```tsx
import { View, signal } from 'nsh'
import { DockTabs, Segmented } from 'nacre-ui'
import type { IconName } from 'nacre-ui'

type Panel = 'member' | 'copilot' | 'knowledge' | 'note' | 'quickReply'

const ICONS: Record<Panel, IconName> = { member: 'user', copilot: 'sparkles', knowledge: 'search', note: 'pencil', quickReply: 'zap' }

const labelOf = (panel: Panel) =>
  ({
    member: 'Profile',
    copilot: 'AI assistant',
    knowledge: 'Knowledge base',
    note: 'Notes',
    quickReply: 'Quick replies',
  })[panel]

type Entry = Panel[]

function detach(entries: Entry[], panel: Panel, before: Panel | null): Entry[] {
  const rest = entries.map((entry) => entry.filter((p) => p !== panel)).filter((entry) => entry.length > 0)
  const at = before === null ? rest.length : rest.findIndex((entry) => entry.includes(before))
  return [...rest.slice(0, at), [panel], ...rest.slice(at)]
}

const DEFAULT_ENTRIES: Entry[] = [['member'], ['copilot'], ['knowledge'], ['note'], ['quickReply']]

export function DockTabsMoreDemo() {
  const entries = signal(DEFAULT_ENTRIES)
  const value = signal<Panel>('member')
  const width = signal<'narrow' | 'wide'>('narrow')
  const item = (panel: Panel) => ({
    value: panel,
    label: labelOf(panel),
    icon: ICONS[panel],
    badge: panel === 'quickReply' ? { label: '3 unread' } : undefined,
  })
  return (
    <View class="w-70 max-w-full items-start gap-3">
      <Segmented
        testID="dock-more-width"
        size="sm"
        accessibilityLabel="Width"
        value={width()}
        options={[{ value: 'narrow', label: 'Tight' }, { value: 'wide', label: 'Roomy' }]}
        onChange={(next) => width.set(next)}
      />
      <View class="h-12 flex-row items-center px-2 rounded-xl border border-border" style={{ width: width() === 'narrow' ? 160 : 240 }}>
        <DockTabs
          testID="dock-more-demo"
          accessibilityLabel="Tools"
          entries={entries().map((entry) => entry.map(item))}
          value={value()}
          onChange={(panel) => value.set(panel)}
          onDetach={(panel, before) => entries.set(detach(entries(), panel, before))}
          itemTestID={(panel) => `dock-more-demo-${panel}`}
          more={{
            label: 'More tools',
            testID: 'dock-more-demo-more',
            items: () => [{ label: 'Reset order', onSelect: () => entries.set(DEFAULT_ENTRIES) }],
          }}
        />
      </View>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| ← → / Home / End | DockTabs: ← → move between entries, Home and End go to the first and last. |
| DockTabs 的「更多」 | More in DockTabs: Tab from the tabs reaches it. Return or Space opens it and ↑ ↓ move; after choosing, the focus is on the tab that came out. → on Move to front lists the hidden ones; after choosing, the focus stays on More so you can move another. |
| Tab / Shift+Tab | Focus moves through the tabs, the toolbar and the panel content in DockArea’s order. Each Dock tab is its own stop; arrow keys do not move between them. |
| 组的菜单 | The split handles take no focus: make a group wider or narrower from its menu (renderToolbar’s second argument). Splitting and moving go through menus too. |

## Accessibility

- Each tab bar is a tablist and each tab a tab named by DockIconTab’s accessibilityLabel (followed by badge.label when it has a badge), the selected one marked selected; panel content is a tabpanel.
- A DockTabs bar is a tablist and each entry a tab named by its panels’ full names joined with " + ", the current one marked selected; each icon in it keeps its own name and tooltip.
- Split handles are adjustable elements named by handleAccessibilityLabel: say what they resize.
- Give every drag a menu path: put split and move actions in the tab context menu or a toolbar menu and run them with the ref’s splitAt and movePanel.

## Do / Don’t

**Do**

- Use DockTabs for switchable panel combinations and Dock for free splitting
- Keep the layout controlled and store what onLayoutChange reports as is
- Put wider and narrower in each group’s menu so the splits can be resized from the keyboard
- With a fixed set of panels give closable: false and zoomable: false, and hide unused ones with visible: false
- Give every drag a menu path
- Give DockTabs more when entries may not fit, and put other actions in its items instead of a second More button beside it

**Don’t**

- Use DockTabs to split (it is one row of tabs; use Dock for splits)
- Restyle tabBarClass, handleClass and the other skin props (Dock fixes them)
- Use it where tabs only switch content and never combine (use Tabs)
- Compare layouts by id: group ids change every launch

## API

### Dock

| Prop | Type | Default | Description |
|---|---|---|---|
| `layout` | `DockAreaProps['layout']` | — | Controlled layout: pass back the whole layout reported by `onLayoutChange` unchanged, ids included. |
| `defaultLayout` | `DockAreaProps['defaultLayout']` | — | Initial layout when uncontrolled. |
| `onLayoutChange` | `DockAreaProps['onLayoutChange']` | — | Reports the whole new layout after dragging, pressing a tab, dragging a divider or calling a ref method. |
| `panels` | `DockAreaProps['panels']` | — | Whether each panel can close, zoom and show, keyed by panel id. A panel with `visible: false` hides its tab and keeps its place. |
| `renderPanel` | `DockAreaProps['renderPanel']` | — | Panel content, drawn by panel id. A panel keeps its state when it moves between groups. |
| `renderTab` | `DockAreaProps['renderTab']` | — | Tab content. Use `DockIconTab`. |
| `renderToolbar` | `(tab: DockTab, group: DockGroupSize) => JSX.Element` | — | Toolbar at the end of the tab bar, attached to the right end of the bar rather than following the tabs. Use the second argument to resize the group: the divider can only be dragged, so put “Wider” and “Narrower” in the group’s menu for keyboard-only users. |
| `renderTabBarPrefix` | `DockAreaProps['renderTabBarPrefix']` | — | Content at the start of the tab bar, before the tabs. It does not scroll with them. |
| `renderDragPreview` | `DockAreaProps['renderDragPreview']` | — | Preview that follows the pointer while a tab is dragged. Use `DockDragPreview`. |
| `renderEmpty` | `DockAreaProps['renderEmpty']` | — | Content shown when the center area is empty. |
| `variant` | `'auto' \| 'split' \| 'single'` | `'auto'` | How to lay out: split always shows split panes; single never splits: the tabs of every group join one row and one panel shows at a time; auto lays out like single when its own width is under 600 and splits once it is wider. The workbench passes split. |
| `compact` | `DockAreaProps['compact']` | — | Deprecated. Use `variant`. |
| `locked` | `boolean` | — | Disable dragging, dropping and closing. |
| `handleAccessibilityLabel` | `string` | — | Accessible name of the divider: say what dragging it resizes. |
| `onDropTarget` | `(target: DockDropTarget \| null) => void` | — | Reports to the caller when the drop hint moves to a new target during a drag (which side of which group to split). The insertion line on the tab bar is not reported. |
| `onPanelActiveChange` | `DockAreaProps['onPanelActiveChange']` | — | A panel becomes, or stops being, the current panel of its group. |
| `onPanelDropOutside` | `DockAreaProps['onPanelDropOutside']` | — | A tab was dragged out of the window and released. The layout does not change. |
| `ref` | `DockAreaProps['ref']` | — | Ref to `DockArea`, with methods such as `splitAt`, `movePanel`, `selectPanel`, `groupOf` and `layout`. |
| `class` | `string` | — | Layout classes for the root, usually `flex-1`. |
| `testID` | `string` | — | Test identifier for the root. |

\* required

### DockTabs

| Prop | Type | Default | Description |
|---|---|---|---|
| `entries` * | `readonly (readonly DockTabItem<T>[])[]` | — | Panels of each entry, from top to bottom. One panel makes a standalone tab; several make a joined entry. |
| `value` * | `T \| null` | — | Any panel of the current entry. null means there is no current entry. |
| `onChange` * | `(value: T) => void` | — | Called when an entry is pressed or reached with ←→, with the first panel of the entry. |
| `onDetach` * | `(value: T, before: T \| null) => void` | — | Called when a panel is dragged onto the tab bar: before is the panel to insert it in front of, and null puts it at the end. |
| `onItemContextMenu` | `(value: T, event: ContextMenuEvent) => void` | — | Called when an icon is right-clicked, with its panel. |
| `accessibilityLabel` * | `string` | — | Accessible name of the whole tab bar. |
| `testID` | `string` | — | Test identifier for the tab bar. |
| `itemTestID` | `(value: T) => string` | — | testID of each icon. Receives its panel. |
| `groupTestID` | `(first: T) => string` | — | testID of a joined entry. Receives its first panel. |
| `more` | `DockTabsMore` | — | When entries do not fit, the later ones move whole into More at the end and none is cut in half. The current entry always shows, and a badge on a hidden one lights the dot on More. Without it the bar scrolls sideways. |
| `handle` | `(handle: DockTabsHandle) => void` | — | Given once on creation. focus() moves the focus to the tab of the current entry and does nothing when there is no current entry; use it for a shortcut that jumps to this bar. |
| `class` | `string` | — | For layout. flex-1 min-w-0 is already included. |

\* required

### DockIconTab

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` * | `IconName \| ImageAsset` | — | Icon name, or the app’s own SVG asset (colored by token). |
| `accessibilityLabel` | `string` | — | Full name of the panel: the accessible name and the hover tooltip. |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `selected` * | `boolean` | — | The group it belongs to is showing it (`DockTab.active`). |
| `badge` | `TabBadge` | — | Something here needs attention: a dot shows at the icon’s top right, and what it is about follows the accessible name and the tooltip. |
| `onContextMenu` | `(event: ContextMenuEvent) => void` | — | Context menu of the tab. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | Test identifier for the root. |

\* required

### DockDragPreview

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` * | `IconName \| ImageAsset` | — | Panel icon: an icon name or the app’s own SVG asset. |
| `label` * | `string` | — | Full name of the panel, written after the icon. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | `'dock-drag-preview'` | testID of the root. Defaults to `dock-drag-preview`. |

\* required

### DockDropIndicator

| Prop | Type | Default | Description |
|---|---|---|---|
| `class` | `string` | — | Layout classes. By default it fills the drop target (`flex-1`). |
| `testID` | `string` | `'dock-drop-indicator'` | testID of the root. Defaults to `dock-drop-indicator`. |

\* required

## Related

- Tabs (tabs)
- PaneHeader (pane-header)
