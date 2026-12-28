# 面板组 Dock

> 可拖动组合的面板区：左右、上下分栏里嵌套页签组，拖页签可以拆组、并组、调顺序，分隔条可拖。是 NSH DockArea 套上工作台皮肤：页签栏 48 高、底部 1pt 线，组之间只有分隔条的发丝线。参照 GPUI 的 dock 与 VS Code 的编辑器组；面板不关闭、不缩放时给 panels 写 closable: false、zoomable: false。

状态：experimental，组件：Dock、DockTabs、DockIconTab、DockDragPreview、DockDropIndicator

## 引入

```tsx
import { Dock, DockTabs, DockIconTab, DockDragPreview, DockDropIndicator } from 'nacre-ui'
```

## 用法

布局受控：layout 传进去，onLayoutChange 报回的整份布局原样存回（id 也要留着）。renderTab 里放 DockIconTab，renderDragPreview 放 DockDragPreview，renderPanel 按面板 id 画内容，面板在组之间移动时保留状态。拖到组的边缘拆出新组，拖到中部并入该组，拖到页签栏插到那一格；onDropTarget 报出拖动中的落点。

```tsx
import { Text, View, signal } from 'nsh'
import type { DockAreaLayout } from 'nsh/base'
import { Dock, DockDragPreview, DockIconTab, DropdownMenu, IconButton, TEXT_SIZE } from 'nacre-ui'
import type { DockDropTarget, IconName } from 'nacre-ui'

type Panel = 'member' | 'copilot' | 'knowledge' | 'note' | 'quickReply'

const ICONS: Record<Panel, IconName> = { member: 'user', copilot: 'sparkles', knowledge: 'search', note: 'pencil', quickReply: 'zap' }

const labelOf = (panel: Panel) =>
  ({
    member: '客户资料',
    copilot: 'AI 助手',
    knowledge: '知识库',
    note: '小记',
    quickReply: '快捷语',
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
          handleAccessibilityLabel="调整面板大小"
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
                <IconButton testID={`dock-demo-more-${tab.panel}`} icon="more" size="sm" label="更多工具" expanded={open()} />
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
        {`布局变化 ${changes()}`}
      </Text>
      <Text testID="dock-demo-target" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {`落点 ${target() ? target()!.side ?? 'center' : '-'}`}
      </Text>
    </View>
  )
}
```

## 示例

### 组成部分

DockIconTab：28 见方，选中 selected-tint 底、图标换 selection-indicator，名字在悬停提示与读屏名里；给 badge 时图标右上角亮一个点，badge.label 跟在名字后面。DockDragPreview：拖动时跟着指针的浮层胶囊，图标加面板全称。DockDropIndicator：落点上内缩 4 的淡底加 ring 描边，Dock 自己画，不用调用方传。

```tsx
import { View } from 'nsh'
import { DockDragPreview, DockDropIndicator, DockIconTab } from 'nacre-ui'

export function DockParts() {
  return (
    <View class="flex-row items-center gap-4">
      <View class="flex-row items-center gap-1">
        <DockIconTab icon="user" label="客户资料" selected />
        <DockIconTab icon="sparkles" label="AI 助手" selected={false} />
        <DockIconTab icon="pencil" label="小记" selected={false} />
      </View>
      <DockDragPreview testID="dock-parts-preview" icon="pencil" label="小记" />
      <View class="w-40 h-24 rounded-lg border border-border">
        <DockDropIndicator testID="dock-parts-indicator" />
      </View>
    </View>
  )
}
```

### 页签栏 DockTabs

只切换条目、不分栏时用：每个条目是一枚独立图标页签，或并排多枚图标的连体页签（浅灰底）。entries 传每个条目自上而下的面板，value 是当前条目里的任一面板，onChange 报条目第一个面板。图标可拖，拖到条目的左右半边，面板成为独立条目插在它前后，onDetach 报被拖的面板和要插到其前的面板（null 放末尾）；布局由调用方改。面板有事要看时给 badge，图标右上角亮一个点，拖到哪跟到哪。横向滚动已含在内，dockDragValue 从拖放值取出面板 id，供内容区的放置目标校验。

```tsx
import { Text, View, signal } from 'nsh'
import { DockTabs, TEXT_SIZE } from 'nacre-ui'
import type { IconName } from 'nacre-ui'

type Panel = 'member' | 'copilot' | 'knowledge' | 'note' | 'quickReply'

const ICONS: Record<Panel, IconName> = { member: 'user', copilot: 'sparkles', knowledge: 'search', note: 'pencil', quickReply: 'zap' }

const labelOf = (panel: Panel) =>
  ({
    member: '客户资料',
    copilot: 'AI 助手',
    knowledge: '知识库',
    note: '小记',
    quickReply: '快捷语',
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
          accessibilityLabel="工具"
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
        {`拖出 ${detached()}`}
      </Text>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| ← → / Home / End | DockTabs：在条目之间移动，Home、End 到首尾条目。 |
| Tab / Shift+Tab | 焦点依次经过页签、工具栏和面板内容，顺序由 DockArea 定。拆组、移组没有快捷键，从调用方给的菜单走。 |

## 无障碍

- 每个组的页签栏读作 tablist，页签读作 tab，名字是 DockIconTab 的 label（有 badge 时后面接 badge.label），当前页签读 selected；面板内容读作 tabpanel。
- 分隔条读作可调节（adjustable），名字由 handleAccessibilityLabel 给，写它调整的是什么。
- DockTabs 的页签栏读作 tablist，每个条目读作 tab，名字是各面板全称用「 + 」连起来，当前条目读 selected；条目里每枚图标另有自己的读屏名和悬停提示。
- 拖拽要有菜单入口：拆组、移组这类操作另放进页签右键菜单或工具栏菜单，用 ref 的 splitAt、movePanel 执行。

## 该用 / 不该用

**该用**

- 多个可切换的面板组合用 DockTabs，自由分栏用 Dock
- 布局受控，onLayoutChange 报回的布局原样存回
- 面板集合固定时给 closable: false、zoomable: false，用不到的面板 visible: false 隐藏页签
- 每个拖拽动作都给一个菜单入口

**不该用**

- 用 DockTabs 做分栏（它只有一行页签栏，分栏用 Dock）
- 自己改 tabBarClass、handleClass 这些皮肤属性（Dock 固定了）
- 只切换内容、不需要组合时用它（用 Tabs）
- 比较布局时比 id：组 id 每次启动不同

## API

### Dock

| 属性 | 类型 | 默认 | 说明 |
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

\* 必填

### DockTabs

| 属性 | 类型 | 默认 | 说明 |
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

\* 必填

### DockIconTab

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` * | `IconName \| ImageAsset` | — | 图标名或应用自己的 SVG 资源（按 token 着色） |
| `label` * | `string` | — | 面板全称：读屏名与悬停提示 |
| `selected` * | `boolean` | — | 所在组正在显示它（`DockTab.active`） |
| `badge` | `TabBadge` | — | 图标右上角亮一个点，提示的是什么跟在读屏名和悬停提示后面 |
| `testID` | `string` | — |  |
| `onContextMenu` | `(event: ContextMenuEvent) => void` | — | 页签的右键菜单 |

\* 必填

### DockDragPreview

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` * | `IconName \| ImageAsset` | — | 面板图标：图标名或应用自己的 SVG 资源 |
| `label` * | `string` | — | 面板全称 |
| `testID` | `string` | `'dock-drag-preview'` |  |

\* 必填

### DockDropIndicator

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` | `string` | `'dock-drop-indicator'` |  |

\* 必填

## 相关

- 页签 Tabs（tabs）
- 栏头 PaneHeader（pane-header）
