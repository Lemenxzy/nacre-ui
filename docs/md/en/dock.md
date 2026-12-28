# Dock

> A panel area the user arranges by dragging: tab groups nested in side-by-side or stacked splits; dragging a tab splits, joins or reorders groups, and the split handles resize them. It is NSH DockArea with the workbench skin: a 48-tall tab bar with a 1pt line below, and only the handle hairline between groups. Modeled on GPUI docks and VS Code editor groups; give closable: false and zoomable: false in panels when panels never close or zoom.

Status: experimental, Components: Dock, DockTabs, DockIconTab, DockDragPreview, DockDropIndicator

## Import

```tsx
import { Dock, DockTabs, DockIconTab, DockDragPreview, DockDropIndicator } from 'nacre-ui'
```

## Usage

The layout is controlled: pass layout and store whatever onLayoutChange reports, ids included. Put DockIconTab in renderTab and DockDragPreview in renderDragPreview; renderPanel draws each panel by id and keeps its state as it moves between groups. Drop on a group edge to split off a new group, in the middle to join it, on a tab bar to insert there; onDropTarget reports the target while dragging.

```tsx
import { Text, View, signal } from 'nsh'
import type { DockAreaLayout } from 'nsh/base'
import { Dock, DockDragPreview, DockIconTab, DropdownMenu, IconButton, TEXT_SIZE } from 'nacre-ui'
import type { DockDropTarget, IconName } from 'nacre-ui'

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
      <View class="h-100 rounded-lg border border-border overflow-hidden">
        <Dock
          testID="dock-demo"
          class="flex-1"
          compact={false}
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
              label={labelOf(tab.panel as Panel)}
              selected={tab.active}
            />
          )}
          renderToolbar={(tab) => (
            <DropdownMenu
              align="end"
              items={() => [{ label: labelOf(tab.panel as Panel), checked: true, onSelect: () => {} }]}
              trigger={(open) => (
                <IconButton testID={`dock-demo-more-${tab.panel}`} icon="more" size="sm" label="More tools" expanded={open()} />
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

DockIconTab: 28 square, selected-tint fill and a selection-indicator icon when selected; its name is in the tooltip and for screen readers. With badge, a dot shows at the icon’s top right and badge.label follows the name. DockDragPreview: the floating capsule under the pointer while dragging, icon plus full name. DockDropIndicator: a tinted fill with a ring border inset 4 over the target; Dock draws it itself.

```tsx
import { View } from 'nsh'
import { DockDragPreview, DockDropIndicator, DockIconTab } from 'nacre-ui'

export function DockParts() {
  return (
    <View class="flex-row items-center gap-4">
      <View class="flex-row items-center gap-1">
        <DockIconTab icon="user" label="Profile" selected />
        <DockIconTab icon="sparkles" label="AI assistant" selected={false} />
        <DockIconTab icon="pencil" label="Notes" selected={false} />
      </View>
      <DockDragPreview testID="dock-parts-preview" icon="pencil" label="Notes" />
      <View class="w-40 h-24 rounded-lg border border-border">
        <DockDropIndicator testID="dock-parts-indicator" />
      </View>
    </View>
  )
}
```

### DockTabs

Use it when entries only switch and nothing splits: each entry is one icon tab, or several icons side by side in one joined tab (light gray fill). entries lists each entry’s panels top to bottom, value is any panel of the current entry, and onChange reports the entry’s first panel. Icons drag; dropping on the left or right half of an entry makes the panel its own entry before or after it, and onDetach reports the dragged panel and the panel to insert before (null for the end); the caller changes the layout. Give a panel badge while it needs attention: a dot shows at the icon’s top right and follows the panel as it is dragged. Horizontal scrolling is built in, and dockDragValue reads the panel id out of a drop value so the content area can check its own drop targets.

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

export function DockTabsDemo() {
  const entries = signal<Entry[]>([['member'], ['copilot', 'note'], ['knowledge']])
  const value = signal<Panel | null>('member')
  const detached = signal('-')
  const item = (panel: Panel) => ({ value: panel, label: labelOf(panel), icon: ICONS[panel] })
  return (
    <View class="w-70 max-w-full gap-2">
      <View class="h-12 flex-row items-center px-2 rounded-lg border border-border">
        <DockTabs
          testID="dock-tabs-demo"
          accessibilityLabel="Tools"
          entries={entries().map((entry) => entry.map(item))}
          value={value()}
          onChange={(panel) => value.set(panel)}
          onDetach={(panel, before) => {
            const rest = entries()
              .map((entry) => entry.filter((p) => p !== panel))
              .filter((entry) => entry.length > 0)
            const at = before === null ? rest.length : rest.findIndex((entry) => entry.includes(before))
            entries.set([...rest.slice(0, at), [panel], ...rest.slice(at)])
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

## Keyboard

| Key | Action |
|---|---|
| ← → / Home / End | DockTabs: ← → move between entries, Home and End go to the first and last. |
| Tab / Shift+Tab | Focus moves through the tabs, the toolbar and the panel content in DockArea’s order. Splitting and moving have no shortcuts; they go through the caller’s menus. |

## Accessibility

- Each tab bar is a tablist and each tab a tab named by DockIconTab’s label (followed by badge.label when it has a badge), the selected one marked selected; panel content is a tabpanel.
- A DockTabs bar is a tablist and each entry a tab named by its panels’ full names joined with " + ", the current one marked selected; each icon in it keeps its own name and tooltip.
- Split handles are adjustable elements named by handleAccessibilityLabel: say what they resize.
- Give every drag a menu path: put split and move actions in the tab context menu or a toolbar menu and run them with the ref’s splitAt and movePanel.

## Do / Don’t

**Do**

- Use DockTabs for switchable panel combinations and Dock for free splitting
- Keep the layout controlled and store what onLayoutChange reports as is
- With a fixed set of panels give closable: false and zoomable: false, and hide unused ones with visible: false
- Give every drag a menu path

**Don’t**

- Use DockTabs to split (it is one row of tabs; use Dock for splits)
- Restyle tabBarClass, handleClass and the other skin props (Dock fixes them)
- Use it where tabs only switch content and never combine (use Tabs)
- Compare layouts by id: group ids change every launch

## API

### Dock

| Prop | Type | Default | Description |
|---|---|---|---|
| `layout` | `DockAreaProps['layout']` | — | 受控布局：`onLayoutChange` 报回的整份布局原样传回来，id 也要留着 |
| `defaultLayout` | `DockAreaProps['defaultLayout']` | — | 不受控时的初始布局 |
| `onLayoutChange` | `DockAreaProps['onLayoutChange']` | — | 拖拽、点页签、拖分隔条或调 ref 方法后报出整份新布局 |
| `panels` | `DockAreaProps['panels']` | — | 每个面板能否关闭、缩放、显示，按面板 id；`visible: false` 的面板隐藏页签、保留位置 |
| `renderPanel` | `DockAreaProps['renderPanel']` | — | 面板内容，按面板 id 画；面板在组之间移动时保留状态 |
| `renderTab` | `DockAreaProps['renderTab']` | — | 页签内容，放 `DockIconTab` |
| `renderToolbar` | `DockAreaProps['renderToolbar']` | — | 页签栏末尾的工具栏，贴页签栏右端，不跟着页签走 |
| `renderTabBarPrefix` | `DockAreaProps['renderTabBarPrefix']` | — | 页签栏开头、页签之前的内容，不随页签滚动 |
| `renderDragPreview` | `DockAreaProps['renderDragPreview']` | — | 拖动页签时跟着指针的预览，放 `DockDragPreview` |
| `renderEmpty` | `DockAreaProps['renderEmpty']` | — | 中心区域空了时显示的内容 |
| `compact` | `DockAreaProps['compact']` | — | true 时只显示一个组；默认宽度不足 600 时自动进入。工作台传 false |
| `locked` | `boolean` | — | 不能拖动、放置和关闭 |
| `handleAccessibilityLabel` | `string` | — | 分隔条的读屏名：写拖它调整的是什么 |
| `onDropTarget` | `(target: DockDropTarget \| null) => void` | — | 拖动中放置提示换了落点时报给调用方（拆到哪个组的哪一侧）；页签栏上的插入线不报 |
| `onPanelActiveChange` | `DockAreaProps['onPanelActiveChange']` | — | 某个面板成为或不再是所在组的当前面板 |
| `onPanelDropOutside` | `DockAreaProps['onPanelDropOutside']` | — | 页签被拖出窗口后松手；布局不变 |
| `ref` | `DockAreaProps['ref']` | — | `DockArea` 的 ref：`splitAt`、`movePanel`、`selectPanel`、`groupOf`、`layout` 等方法 |
| `class` | `string` | — |  |
| `testID` | `string` | — |  |

\* required

### DockTabs

| Prop | Type | Default | Description |
|---|---|---|---|
| `entries` * | `readonly (readonly DockTabItem<T>[])[]` | — | 每个条目自上而下的面板；一个是独立页签，多个是连体条目 |
| `value` * | `T \| null` | — | 当前条目里的任一面板；null 没有当前条目 |
| `onChange` * | `(value: T) => void` | — | 点条目或 ←→ 走到条目，报条目第一个面板 |
| `onDetach` * | `(value: T, before: T \| null) => void` | — | 面板拖到页签栏上：before 是要插到其前的面板，不会是被拖的面板自己，null 放末尾 |
| `onItemContextMenu` | `(value: T, event: ContextMenuEvent) => void` | — |  |
| `accessibilityLabel` * | `string` | — |  |
| `testID` | `string` | — |  |
| `itemTestID` | `(value: T) => string` | — |  |
| `groupTestID` | `(first: T) => string` | — | 连体条目的 testID，参数是第一个面板 |
| `class` | `string` | — | 布局用，已含 flex-1 min-w-0 |

\* required

### DockIconTab

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` * | `IconName \| ImageAsset` | — | 图标名或应用自己的 SVG 资源（按 token 着色） |
| `label` * | `string` | — | 面板全称：读屏名与悬停提示 |
| `selected` * | `boolean` | — | 所在组正在显示它（`DockTab.active`） |
| `badge` | `TabBadge` | — | 图标右上角亮一个点，提示的是什么跟在读屏名和悬停提示后面 |
| `testID` | `string` | — |  |
| `onContextMenu` | `(event: ContextMenuEvent) => void` | — | 页签的右键菜单 |

\* required

### DockDragPreview

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` * | `IconName \| ImageAsset` | — | 面板图标：图标名或应用自己的 SVG 资源 |
| `label` * | `string` | — | 面板全称 |
| `testID` | `string` | `'dock-drag-preview'` |  |

\* required

### DockDropIndicator

| Prop | Type | Default | Description |
|---|---|---|---|
| `testID` | `string` | `'dock-drop-indicator'` |  |

\* required

## Related

- Tabs (tabs)
- PaneHeader (pane-header)
