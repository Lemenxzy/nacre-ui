# 面板组 Dock

> 可拖动组合的面板区：左右、上下分栏里嵌套页签组，拖页签可以拆组、并组、调顺序，分隔条可拖。是 NSH DockArea 套上工作台皮肤：页签栏 48 高、底部 1pt 线，组之间只有分隔条的发丝线。参照 GPUI 的 dock 与 VS Code 的编辑器组；面板不关闭、不缩放时给 panels 写 closable: false、zoomable: false。

状态：experimental，组件：Dock、DockTabs、DockIconTab、DockDragPreview、DockDropIndicator

## 引入

```tsx
import { Dock, DockTabs, DockIconTab, DockDragPreview, DockDropIndicator } from 'nacre-ui'
```

## 用法

布局受控：layout 传进去，onLayoutChange 报回的整份布局原样存回（id 也要留着）。renderTab 里放 DockIconTab，renderDragPreview 放 DockDragPreview，renderPanel 按面板 id 画内容，面板在组之间移动时保留状态。拖到组的边缘拆出新组，拖到中部并入该组，拖到页签栏插到那一格；onDropTarget 报出拖动中的落点。分隔条只能拖，renderToolbar 的第二个参数给这一组「加宽、变窄」，放进组的菜单。

```tsx
import { Text, View, signal } from 'nsh'
import type { DockAreaLayout } from 'nsh/base'
import { Dock, DockDragPreview, DockIconTab, DropdownMenu, IconButton, TEXT_SIZE } from 'nacre-ui'
import type { DockDropTarget, DockGroupSize, DropdownEntry, IconName } from 'nacre-ui'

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

const STEP = 40

function sizeItems(group: DockGroupSize): DropdownEntry[] {
  const row = (label: string, axis: 'horizontal' | 'vertical', by: number): DropdownEntry => ({ label, disabled: !group.canResize(axis, by), onSelect: () => group.resize(axis, by) })
  const has = (axis: 'horizontal' | 'vertical') => group.canResize(axis, STEP) || group.canResize(axis, -STEP)
  return [
    ...(has('horizontal') ? [row('加宽', 'horizontal', STEP), row('变窄', 'horizontal', -STEP)] : []),
    ...(has('vertical') ? [row('加高', 'vertical', STEP), row('变矮', 'vertical', -STEP)] : []),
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
          handleAccessibilityLabel="调整面板大小"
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
                <IconButton testID={`dock-demo-more-${tab.panel}`} icon="more" size="sm" label="调整这一组的大小" expanded={open()} />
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

DockIconTab：28 见方，选中 selected-tint 底、图标换 selection-indicator，名字在悬停提示与读屏名里；给 badge 时图标右上角亮一个点，badge.label 跟在名字后面。DockDragPreview：拖动时跟着指针的浮层胶囊，图标加面板全称。DockDropIndicator：落点上内缩 4 的淡底加品牌色描边，圆角和外框同心，Dock 自己画，不用调用方传。

```tsx
import { View } from 'nsh'
import { DockDragPreview, DockDropIndicator, DockIconTab } from 'nacre-ui'

export function DockParts() {
  return (
    <View class="flex-row items-center gap-4">
      <View class="flex-row items-center gap-1">
        <DockIconTab icon="user" accessibilityLabel="客户资料" selected />
        <DockIconTab icon="sparkles" accessibilityLabel="AI 助手" selected={false} />
        <DockIconTab icon="pencil" accessibilityLabel="小记" selected={false} />
      </View>
      <DockDragPreview testID="dock-parts-preview" icon="pencil" label="小记" />
      <View class="w-40 h-24 rounded-xl border border-border">
        <DockDropIndicator testID="dock-parts-indicator" />
      </View>
    </View>
  )
}
```

### 窄处并成一组

variant="single" 时不分栏，所有面板的页签并成一排，一次看一个。布局没有变，换回 split 还是原来的分栏。auto 在自身宽度不足 600 时自动这样摆。

```tsx
import { Text, View, signal } from 'nsh'
import { Dock, DockIconTab, Segmented, TEXT_SIZE } from 'nacre-ui'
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

export function DockSingle() {
  const mode = signal<'single' | 'split'>('single')
  return (
    <View class="w-105 max-w-full items-start gap-3">
      <Segmented
        testID="dock-single-mode"
        size="sm"
        accessibilityLabel="怎么摆"
        value={mode()}
        options={[{ value: 'single', label: '并成一组' }, { value: 'split', label: '分栏' }]}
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
          handleAccessibilityLabel="调整面板大小"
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

### 页签栏 DockTabs

只切换条目、不分栏时用：每个条目是一枚独立图标页签，或并排多枚图标的连体页签（一圈 1pt 边圈住，悬停、按下、选中整颗一起变）。entries 传每个条目自上而下的面板，value 是当前条目里的任一面板，onChange 报条目第一个面板。图标可拖，拖到条目的左右半边，面板成为独立条目插在它前后，onDetach 报被拖的面板和要插到其前的面板（null 放末尾）；布局由调用方改。面板有事要看时给 badge，图标右上角亮一个点，拖到哪跟到哪。横向滚动已含在内，dockDragValue 从拖放值取出面板 id，供内容区的放置目标校验。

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
          accessibilityLabel="工具"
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
        {`拖出 ${detached()}`}
      </Text>
    </View>
  )
}
```

### 放不下收进「更多」

给了 more，放不下的条目整个收进末尾的「更多」，不切一半，也不横向滚动；当前条目一直露着，被挤掉时换到最后一格。收起来的有 badge 时，点亮在「更多」上，菜单行尾写 badge.label，读屏在按钮名后面念是哪个、什么提示。菜单里的行能直接拖到页签栏或内容区，页签拖到「更多」上就排到最后；不拖的话，用「移到最前」。items 放其他操作，给了按钮就一直在；不给时，没有收起来的就没有按钮。

```tsx
import { View, signal } from 'nsh'
import { DockTabs, Segmented } from 'nacre-ui'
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
    badge: panel === 'quickReply' ? { label: '3 条未读' } : undefined,
  })
  return (
    <View class="w-70 max-w-full items-start gap-3">
      <Segmented
        testID="dock-more-width"
        size="sm"
        accessibilityLabel="栏宽"
        value={width()}
        options={[{ value: 'narrow', label: '放不下' }, { value: 'wide', label: '放得下' }]}
        onChange={(next) => width.set(next)}
      />
      <View class="h-12 flex-row items-center px-2 rounded-xl border border-border" style={{ width: width() === 'narrow' ? 160 : 240 }}>
        <DockTabs
          testID="dock-more-demo"
          accessibilityLabel="工具"
          entries={entries().map((entry) => entry.map(item))}
          value={value()}
          onChange={(panel) => value.set(panel)}
          onDetach={(panel, before) => entries.set(detach(entries(), panel, before))}
          itemTestID={(panel) => `dock-more-demo-${panel}`}
          more={{
            label: '更多工具',
            testID: 'dock-more-demo-more',
            items: () => [{ label: '恢复默认顺序', onSelect: () => entries.set(DEFAULT_ENTRIES) }],
          }}
        />
      </View>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| ← → / Home / End | DockTabs：在条目之间移动，Home、End 到首尾条目。 |
| DockTabs 的「更多」 | 从页签按 Tab 走到。回车或空格打开，↑ ↓ 选，选完焦点到露出来的那枚页签；「移到最前」按 → 进去选一个，选完焦点留在「更多」上，能接着挪。 |
| Tab / Shift+Tab | 焦点依次经过页签、工具栏和面板内容，顺序由 DockArea 定。Dock 的每枚页签各停一次，不用方向键。 |
| 组的菜单 | 分隔条停不到，加宽、变窄从组的菜单走（renderToolbar 的第二个参数）。拆组、移组也没有快捷键，同样放进菜单。 |

## 无障碍

- 每个组的页签栏读作 tablist，页签读作 tab，名字是 DockIconTab 的 accessibilityLabel（有 badge 时后面接 badge.label），当前页签读 selected；面板内容读作 tabpanel。
- 分隔条读作可调节（adjustable），名字由 handleAccessibilityLabel 给，写它调整的是什么。
- DockTabs 的页签栏读作 tablist，每个条目读作 tab，名字是各面板全称用「 + 」连起来，当前条目读 selected；条目里每枚图标另有自己的读屏名和悬停提示。
- 拖拽要有菜单入口：拆组、移组这类操作另放进页签右键菜单或工具栏菜单，用 ref 的 splitAt、movePanel 执行。

## 该用 / 不该用

**该用**

- 多个可切换的面板组合用 DockTabs，自由分栏用 Dock
- 布局受控，onLayoutChange 报回的布局原样存回
- 组的菜单里放「加宽、变窄」，只用键盘也能调分栏
- 面板集合固定时给 closable: false、zoomable: false，用不到的面板 visible: false 隐藏页签
- 每个拖拽动作都给一个菜单入口
- 条目可能放不下时给 DockTabs 的 more，别的操作放进它的 items，不在旁边另放一个「更多」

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
| `renderToolbar` | `(tab: DockTab, group: DockGroupSize) => JSX.Element` | — | 页签栏末尾的工具栏，贴页签栏右端，不跟着页签走。第二个参数用来调这个组的大小：分隔条只能拖， 组的菜单里放「加宽、变窄」，只用键盘的人才调得了 |
| `renderTabBarPrefix` | `DockAreaProps['renderTabBarPrefix']` | — | 页签栏开头、页签之前的内容，不随页签滚动 |
| `renderDragPreview` | `DockAreaProps['renderDragPreview']` | — | 拖动页签时跟着指针的预览，放 `DockDragPreview` |
| `renderEmpty` | `DockAreaProps['renderEmpty']` | — | 中心区域空了时显示的内容 |
| `variant` | `'auto' \| 'split' \| 'single'` | `'auto'` | 怎么摆：split 一直分栏；single 不分栏，各组的页签并成一排，一次看一个面板；auto 自身宽度不足 600 时按 single 摆，宽了再分栏。 工作台传 split |
| `compact` | `DockAreaProps['compact']` | — | 已弃用，用 `variant`：true 是 single，false 是 split。两个都给时以 `variant` 为准 |
| `locked` | `boolean` | — | 不能拖动、放置和关闭 |
| `handleAccessibilityLabel` | `string` | — | 分隔条的读屏名：写拖它调整的是什么 |
| `onDropTarget` | `(target: DockDropTarget \| null) => void` | — | 拖动中放置提示换了落点时报给调用方（拆到哪个组的哪一侧）；页签栏上的插入线不报 |
| `onPanelActiveChange` | `DockAreaProps['onPanelActiveChange']` | — | 某个面板成为或不再是所在组的当前面板 |
| `onPanelDropOutside` | `DockAreaProps['onPanelDropOutside']` | — | 页签被拖出窗口后松手；布局不变 |
| `ref` | `DockAreaProps['ref']` | — | `DockArea` 的 ref：`splitAt`、`movePanel`、`selectPanel`、`groupOf`、`layout` 等方法 |
| `class` | `string` | — | 根节点的布局类，一般是 `flex-1` |
| `testID` | `string` | — | 根节点的 testID |

\* 必填

### DockTabs

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `entries` * | `readonly (readonly DockTabItem<T>[])[]` | — | 每个条目自上而下的面板；一个是独立页签，多个是连体条目 |
| `value` * | `T \| null` | — | 当前条目里的任一面板；null 没有当前条目 |
| `onChange` * | `(value: T) => void` | — | 点条目或 ←→ 走到条目，报条目第一个面板 |
| `onDetach` * | `(value: T, before: T \| null) => void` | — | 面板拖到页签栏上：before 是要插到其前的面板，不会是被拖的面板自己，null 放末尾 |
| `onItemContextMenu` | `(value: T, event: ContextMenuEvent) => void` | — | 右键某枚图标，报它的面板 |
| `accessibilityLabel` * | `string` | — | 整条页签栏的读屏名 |
| `testID` | `string` | — | 页签栏的 testID |
| `itemTestID` | `(value: T) => string` | — | 每枚图标的 testID，参数是它的面板 |
| `groupTestID` | `(first: T) => string` | — | 连体条目的 testID，参数是第一个面板 |
| `more` | `DockTabsMore` | — | 放不下时，靠后的条目整个收进末尾的「更多」，不切一半；当前条目一直露着，收起来的有提示时点亮在「更多」上。 不给就横向滚动 |
| `handle` | `(handle: DockTabsHandle) => void` | — | 创建时给一次。`focus()` 把焦点交给当前条目的页签，没有当前条目时不动；用快捷键跳到这一栏时用 |
| `class` | `string` | — | 布局用，已含 flex-1 min-w-0 |

\* 必填

### DockIconTab

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` * | `IconName \| ImageAsset` | — | 图标名或应用自己的 SVG 资源（按 token 着色） |
| `accessibilityLabel` | `string` | — | 面板全称：读屏名与悬停提示 |
| `label` | `string` | — | 已弃用，用 `accessibilityLabel`；两个都给时以 `accessibilityLabel` 为准 |
| `selected` * | `boolean` | — | 所在组正在显示它（`DockTab.active`） |
| `badge` | `TabBadge` | — | 有事要看：图标右上角亮一个点，提示的是什么跟在读屏名和悬停提示后面 |
| `onContextMenu` | `(event: ContextMenuEvent) => void` | — | 页签的右键菜单 |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | — | 根节点的 testID |

\* 必填

### DockDragPreview

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` * | `IconName \| ImageAsset` | — | 面板图标：图标名或应用自己的 SVG 资源 |
| `label` * | `string` | — | 面板全称，写在图标后面 |
| `class` | `string` | — | 根节点的布局类 |
| `testID` | `string` | `'dock-drag-preview'` | 根节点的 testID，默认 `dock-drag-preview` |

\* 必填

### DockDropIndicator

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `class` | `string` | — | 布局类，默认撑满落点（`flex-1`） |
| `testID` | `string` | `'dock-drop-indicator'` | 根节点的 testID，默认 `dock-drop-indicator` |

\* 必填

## 相关

- 页签 Tabs（tabs）
- 栏头 PaneHeader（pane-header）
