import { DockArea, Tab, Tabs } from 'nsh/base'
import type { DockAreaLayout, DockAreaProps, DockDropIndicator as DropIndicatorValue, DockNode, DockTab } from 'nsh/base'
import { Image, Text, View, computed, effect, reduceMotion, signal, token, untracked } from 'nsh'
import type { ContextMenuEvent, ImageAsset, JSX, Size, ViewRef } from 'nsh'
import { Icon } from './Icon'
import { ScrollArea } from './ScrollArea'
import type { ColorToken, IconName } from './Icon'
import { controlHeight, tileRadius } from './controlMetrics'
import { textTooltip } from './HelpTip'
import { FOCUS_OUTLINE_INSET, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { FLOAT_CLASS, createSplitDrag, floatStyle, splitThumbClass } from './surface'
import { TEXT_SIZE } from './textSize'
import { IconTabBadge, moreName, tabName } from './tabBadge'
import type { TabBadge } from './tabBadge'
import { shownBadge } from './tabFit'
import { TAB_GAP, dropPlace, fitEntries } from './dockFit'
import type { Side } from './dockFit'
import { DropdownMenu } from './DropdownMenu'
import type { DropdownEntry } from './DropdownMenu'
import type { MenuEntry } from './menu'
import { MenuRowDragContext } from './menuRowDrag'
import { IconButton } from './IconButton'
import { controlMemory, handFocus, passFocus } from './focusMemory'
import { useOverlayWindow } from './overlayWindow'
import { joinText, uiText } from '../text'

/** 拖动中的落点（`nsh/base` 的 `DockDropIndicator`）：落在哪个组、哪一侧 */
export type DockDropTarget = DropIndicatorValue

/** 调一个组的大小：`horizontal` 调宽，`vertical` 调高 */
export type DockGroupSize = {
  /** 这个方向上旁边有别的组、并且还能变大 `by` 点（负数是变小）；菜单项据此显示或禁用 */
  canResize: (axis: 'horizontal' | 'vertical', by: number) => boolean
  /** 变大 `by` 点（负数是变小），旁边的组让出同样多，两边都不小于 100；新布局从 `onLayoutChange` 报出，要受控才生效 */
  resize: (axis: 'horizontal' | 'vertical', by: number) => void
}

export type DockProps = {
  /** 受控布局：`onLayoutChange` 报回的整份布局原样传回来，id 也要留着 */
  layout?: DockAreaProps['layout']
  /** 不受控时的初始布局 */
  defaultLayout?: DockAreaProps['defaultLayout']
  /** 拖拽、点页签、拖分隔条或调 ref 方法后报出整份新布局 */
  onLayoutChange?: DockAreaProps['onLayoutChange']
  /** 每个面板能否关闭、缩放、显示，按面板 id；`visible: false` 的面板隐藏页签、保留位置 */
  panels?: DockAreaProps['panels']
  /** 面板内容，按面板 id 画；面板在组之间移动时保留状态 */
  renderPanel?: DockAreaProps['renderPanel']
  /** 页签内容，放 `DockIconTab` */
  renderTab?: DockAreaProps['renderTab']
  /**
   * 页签栏末尾的工具栏，贴页签栏右端，不跟着页签走。第二个参数用来调这个组的大小：分隔条只能拖，
   * 组的菜单里放「加宽、变窄」，只用键盘的人才调得了
   */
  renderToolbar?: (tab: DockTab, group: DockGroupSize) => JSX.Element
  /** 页签栏开头、页签之前的内容，不随页签滚动 */
  renderTabBarPrefix?: DockAreaProps['renderTabBarPrefix']
  /** 拖动页签时跟着指针的预览，放 `DockDragPreview` */
  renderDragPreview?: DockAreaProps['renderDragPreview']
  /** 中心区域空了时显示的内容 */
  renderEmpty?: DockAreaProps['renderEmpty']
  /**
   * 怎么摆：split 一直分栏；single 不分栏，各组的页签并成一排，一次看一个面板；auto 自身宽度不足 600 时按 single 摆，宽了再分栏。
   * 工作台传 split
   * @default 'auto'
   */
  variant?: 'auto' | 'split' | 'single'
  /** @deprecated 用 `variant`：true 是 single，false 是 split。两个都给时以 `variant` 为准 */
  compact?: DockAreaProps['compact']
  /** 不能拖动、放置和关闭 */
  locked?: boolean
  /** 分隔条的读屏名：写拖它调整的是什么 */
  handleAccessibilityLabel?: string
  /** 拖动中放置提示换了落点时报给调用方（拆到哪个组的哪一侧）；页签栏上的插入线不报 */
  onDropTarget?: (target: DockDropTarget | null) => void
  /** 某个面板成为或不再是所在组的当前面板 */
  onPanelActiveChange?: DockAreaProps['onPanelActiveChange']
  /** 页签被拖出窗口后松手；布局不变 */
  onPanelDropOutside?: DockAreaProps['onPanelDropOutside']
  /** `DockArea` 的 ref：`splitAt`、`movePanel`、`selectPanel`、`groupOf`、`layout` 等方法 */
  ref?: DockAreaProps['ref']
  /** 根节点的布局类，一般是 `flex-1` */
  class?: string
  /** 根节点的 testID */
  testID?: string
}

const ICON = 16
const TAB_INSET = 6

/**
 * 工作台皮肤的 `DockArea`：页签栏 48 高、底部 1pt 线，左缘让 28 见方页签里 16 的图标对齐下方内容；组之间只有分隔条的发丝线，
 * 悬停与拖动时出现灰色胶囊（同 ResizablePanelGroup）；放置提示是 selected-tint 底加品牌色描边。页签内容、面板、工具栏由调用方给，
 * 页签用 `DockIconTab`，拖动预览用 `DockDragPreview`。
 */
export function Dock(props: DockProps) {
  const drag = createSplitDrag()
  const inset = () => parseFloat(String(token('space-panel'))) - TAB_INSET
  const compact = () => {
    if (!props.variant) return props.compact
    return props.variant === 'auto' ? undefined : props.variant === 'single'
  }
  const area = signal<Size>({ width: 0, height: 0 })
  // 不受控时用最近一次报出的布局，没报过就是初始布局
  const reported = signal<DockAreaLayout | null>(null)
  const resized = (panel: string, axis: Axis, by: number) => {
    const layout = props.layout ?? reported() ?? props.defaultLayout
    const hidden = new Set((props.panels ?? []).filter((option) => option.visible === false).map((option) => option.id))
    return layout ? resizeGroup(layout, area(), hidden, panel, axis, by) : null
  }
  const groupSize = (tab: DockTab): DockGroupSize => ({
    canResize: (axis, by) => !props.locked && resized(tab.panel, axis, by) !== null,
    resize: (axis, by) => {
      const layout = props.locked ? null : resized(tab.panel, axis, by)
      if (layout) report({ layout })
    },
  })
  const report = (event: { layout: DockAreaLayout }) => {
    reported.set(event.layout)
    props.onLayoutChange?.(event)
  }
  return (
    <DockArea
      ref={props.ref}
      testID={props.testID}
      class={props.class}
      layout={props.layout}
      defaultLayout={props.defaultLayout}
      onLayoutChange={report}
      onLayout={(e) => area.set(e.bounds.size)}
      panels={props.panels}
      renderPanel={props.renderPanel}
      renderTab={props.renderTab}
      renderToolbar={props.renderToolbar ? (tab) => <View class="ml-auto pl-1 flex-row items-center gap-1">{props.renderToolbar!(tab, groupSize(tab))}</View> : undefined}
      renderTabBarPrefix={props.renderTabBarPrefix}
      renderDragPreview={props.renderDragPreview}
      renderEmpty={props.renderEmpty}
      compact={compact()}
      locked={props.locked}
      handleAccessibilityLabel={props.handleAccessibilityLabel}
      onPanelActiveChange={props.onPanelActiveChange}
      onPanelDropOutside={props.onPanelDropOutside}
      // 不加 gap：调用方的前缀不显示时也占一个位置，gap 会把页签整体右推 4，图标对不齐内容
      tabBarClass="h-12 flex-row items-center pr-(--space-panel) border-b border-border bg-background"
      tabBarStyle={{ paddingLeft: inset() }}
      tabClass={`mr-1 rounded-(--r-control-sm) ${FOCUS_OUTLINE_INSET}`}
      contentClass="bg-background"
      // 不用 SPLIT_HANDLE_CLASS：它的 w-px 在上下分栏里把横线压成 1×1，只给颜色时 DockArea 按方向画 1pt 线
      handleClass="bg-border"
      handleThumbClass={splitThumbClass(drag.dragging())}
      renderHandle={(handle) => {
        drag.track(handle)
        return <View />
      }}
      renderDropIndicator={(target) => {
        props.onDropTarget?.(target)
        return <DockDropIndicator />
      }}
    />
  )
}

type Axis = 'horizontal' | 'vertical'
type Split = Extract<DockNode, { type: 'split' }>
/** 一个组最窄、最矮多少，再小页签栏就放不下页签和工具栏了 */
const MIN_GROUP = 100

const holds = (node: DockNode, panel: string): boolean => (node.type === 'tabs' ? node.panels.includes(panel) : node.children.some((child) => holds(child, panel)))
const shown = (node: DockNode, hidden: ReadonlySet<string>): boolean =>
  node.type === 'tabs' ? node.panels.some((panel) => !hidden.has(panel)) : node.children.some((child) => shown(child, hidden))

/** 分栏里每一格现在多大：拖过的有数；没拖过的是 null，平分剩下的地方；全都有数但窗口变过大小的，按比例摊 */
function slotSizes(split: Split, room: number, hidden: ReadonlySet<string>): number[] {
  const seen = split.children.map((child) => shown(child, hidden))
  const known = split.children.map((_, i) => (seen[i] ? split.sizes?.[i] : 0))
  const used = known.reduce<number>((sum, size) => sum + (size ?? 0), 0)
  const free = known.filter((size) => size == null).length
  return known.map((size) => (size == null ? (room - used) / free : free || !used ? size : (size * room) / used))
}

/** `panel` 所在的组在 `axis` 方向变大 `by` 点后的布局：动离它最近的那道分隔条；没有分隔条、已经到头时是 null */
function resizeGroup(layout: DockAreaLayout, area: Size, hidden: ReadonlySet<string>, panel: string, axis: Axis, by: number): DockAreaLayout | null {
  const grow = (node: DockNode, width: number, height: number): DockNode | null => {
    if (node.type === 'tabs') return null
    const at = node.children.findIndex((child) => holds(child, panel))
    if (at < 0) return null
    const across = node.axis === 'horizontal'
    const sizes = slotSizes(node, across ? width : height, hidden)
    const inner = grow(node.children[at]!, across ? sizes[at]! : width, across ? height : sizes[at]!)
    if (inner) return { ...node, children: node.children.map((child, i) => (i === at ? inner : child)) }
    if (node.axis !== axis) return null
    const visible = (i: number) => i >= 0 && i < sizes.length && shown(node.children[i]!, hidden)
    let beside = at + 1
    while (beside < sizes.length && !visible(beside)) beside++
    if (!visible(beside)) for (beside = at - 1; beside >= 0 && !visible(beside); ) beside--
    if (!visible(beside)) return null
    const change = by > 0 ? Math.min(by, sizes[beside]! - MIN_GROUP) : Math.max(by, MIN_GROUP - sizes[at]!)
    if (Math.abs(change) < 1 || Math.sign(change) !== Math.sign(by)) return null
    return { ...node, sizes: sizes.map((size, i) => (i === at ? size + change : i === beside ? size - change : shown(node.children[i]!, hidden) ? size : (node.sizes?.[i] ?? null))) }
  }
  const center = grow(layout.center, area.width, area.height)
  return center && { ...layout, center }
}

export type DockDropIndicatorProps = {
  /** 布局类，默认撑满落点（`flex-1`） */
  class?: string
  /** 根节点的 testID，默认 `dock-drop-indicator` */
  testID?: string
}

/** 落点提示离外框多远：外框的 1pt 边加内缩 4 */
const DROP_INSET = 5

/** 拖到组的边缘或中部时盖在落点上的提示：内缩 4 的淡选中底加品牌色描边，圆角和外面的卡片同心 */
export function DockDropIndicator(props: DockDropIndicatorProps) {
  return (
    <View
      testID={props.testID ?? 'dock-drop-indicator'}
      class={`flex-1 m-1 bg-selected-tint border border-brand-strong ${props.class ?? ''}`}
      style={{ borderRadius: Math.max(0, tileRadius() - DROP_INSET) }}
    />
  )
}

export type DockDragPreviewProps = {
  /** 面板图标：图标名或应用自己的 SVG 资源 */
  icon: IconName | ImageAsset
  /** 面板全称，写在图标后面 */
  label: string
  /** 根节点的布局类 */
  class?: string
  /** 根节点的 testID，默认 `dock-drag-preview` */
  testID?: string
}

/** 拖动页签时跟着指针的小胶囊：图标加面板全称 */
export function DockDragPreview(props: DockDragPreviewProps) {
  return (
    <View
      testID={props.testID ?? 'dock-drag-preview'}
      class={`h-7 px-2 gap-1.5 flex-row items-center ${FLOAT_CLASS} ${props.class ?? ''}`}
      style={{ ...floatStyle(), cursor: 'grabbing' }}
    >
      <TabIcon icon={props.icon} color="foreground" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>{props.label}</Text>
    </View>
  )
}

export type DockIconTabProps = {
  /** 图标名或应用自己的 SVG 资源（按 token 着色） */
  icon: IconName | ImageAsset
  /** 面板全称：读屏名与悬停提示 */
  accessibilityLabel?: string
  /** @deprecated 用 `accessibilityLabel`；两个都给时以 `accessibilityLabel` 为准 */
  label?: string
  /** 所在组正在显示它（`DockTab.active`） */
  selected: boolean
  /** 有事要看：图标右上角亮一个点，提示的是什么跟在读屏名和悬停提示后面 */
  badge?: TabBadge
  /** 页签的右键菜单 */
  onContextMenu?: (event: ContextMenuEvent) => void
  /** 根节点的布局类 */
  class?: string
  /** 根节点的 testID */
  testID?: string
}

/** 28 见方的图标页签内容，放在 `Dock` 的 `renderTab` 里：选中、悬停、按下同 IconRail 的 sm 档，名字在悬停提示与读屏名里；选中时滚进页签栏的可见区 */
export function DockIconTab(props: DockIconTabProps) {
  return <TabGlyph tab={props} filled />
}

/** 一枚图标页签。`filled` 自己画悬停、按下、选中的底；连体页签里底由外层整颗画，这里只换图标颜色 */
function TabGlyph(props: { tab: DockIconTabProps; filled?: boolean }) {
  const tab = props.tab
  const name = () => tabName(tab.accessibilityLabel ?? tab.label ?? '', tab.badge)
  const hovered = signal(false)
  let node: ViewRef | undefined
  const reveal = () => node?.reveal({ horizontal: 'nearest', vertical: 'nearest' })
  effect(() => {
    if (tab.selected) untracked(reveal)
  })
  const color = () => (tab.selected ? 'selection-indicator' : hovered() ? 'foreground' : 'text-secondary')
  return (
    <View
      ref={(ref) => {
        node = ref
        if (untracked(() => tab.selected)) reveal()
      }}
      testID={tab.testID}
      accessibilityLabel={name()}
      tooltip={textTooltip(name())}
      onContextMenu={tab.onContextMenu}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      class={`size-7 items-center justify-center rounded-(--r-control-sm) ${POINTER} ${tab.class ?? ''}`}
      classList={{ [`group ${TRANSITION.color}`]: !!props.filled, 'bg-selected-tint': !!props.filled && tab.selected, 'hover:bg-hover-tint active:bg-selected-tint': !!props.filled && !tab.selected }}
    >
      <View class={`relative ${TRANSITION.state}`} classList={{ 'group-active:scale-90': !reduceMotion() }} style={{ transitionProperty: 'transform' }}>
        <TabIcon icon={tab.icon} color={color()} />
        <IconTabBadge badge={tab.badge} selected={tab.selected} testID={tab.testID && `${tab.testID}-badge`} />
      </View>
    </View>
  )
}

export type DockTabItem<T extends string> = {
  /** 面板 id，`onChange`、`onDetach` 报它 */
  value: T
  /** 面板全称：读屏名、悬停提示、拖动预览上的字 */
  label: string
  /** 图标名或应用自己的 SVG 资源（按 token 着色） */
  icon: IconName | ImageAsset
  /** 选中时换的图标，默认同 icon */
  selectedIcon?: IconName | ImageAsset
  /** 图标右上角亮一个点；面板拖到别处、拆出去都跟着走 */
  badge?: TabBadge
}

/** `DockTabs` 末尾的「更多」 */
export type DockTabsMore = {
  /** 按钮的读屏名和悬停提示，默认「更多」。收起来的页签有提示时，后面接着写是哪个、什么提示 */
  label?: string
  /** 菜单里跟在收起来的页签后面的其他操作。给了按钮就一直在，不给只在有页签收起来时才有 */
  items?: () => readonly DropdownEntry[]
  /** 按钮的 testID；菜单是 `${testID}-menu` */
  testID?: string
  /** 拿到按钮的节点，用来把焦点交给它 */
  viewRef?: (node: ViewRef) => void
}

/** `DockTabs` 交出来的动作 */
export type DockTabsHandle = { focus: () => void }

export type DockTabsProps<T extends string> = {
  /** 每个条目自上而下的面板；一个是独立页签，多个是连体条目 */
  entries: readonly (readonly DockTabItem<T>[])[]
  /** 当前条目里的任一面板；null 没有当前条目 */
  value: T | null
  /** 点条目或 ←→ 走到条目，报条目第一个面板 */
  onChange: (value: T) => void
  /** 面板拖到页签栏上：before 是要插到其前的面板，不会是被拖的面板自己，null 放末尾 */
  onDetach: (value: T, before: T | null) => void
  /** 右键某枚图标，报它的面板 */
  onItemContextMenu?: (value: T, event: ContextMenuEvent) => void
  /** 整条页签栏的读屏名 */
  accessibilityLabel: string
  /** 页签栏的 testID */
  testID?: string
  /** 每枚图标的 testID，参数是它的面板 */
  itemTestID?: (value: T) => string
  /** 连体条目的 testID，参数是第一个面板 */
  groupTestID?: (first: T) => string
  /**
   * 放不下时，靠后的条目整个收进末尾的「更多」，不切一半；当前条目一直露着，收起来的有提示时点亮在「更多」上。
   * 不给就横向滚动
   */
  more?: DockTabsMore
  /** 创建时给一次。`focus()` 把焦点交给当前条目的页签，没有当前条目时不动；用快捷键跳到这一栏时用 */
  handle?: (handle: DockTabsHandle) => void
  /** 布局用，已含 flex-1 min-w-0 */
  class?: string
}

/** 拖放值里取出面板 id；不是 `DockTabs` 拖出来的返回 null */
export function dockDragValue(value: unknown): string | null {
  const panel = typeof value === 'object' && value !== null ? (value as { dockPanel?: unknown }).dockPanel : undefined
  return typeof panel === 'string' ? panel : null
}

/**
 * 只切换条目、不分栏的页签栏：每个条目是一枚独立页签，或并排多枚图标的连体页签（一圈 1pt 边圈住）。悬停、按下、选中都是整颗一起变。点击与 ←→ Home End 切换条目，
 * 图标可拖动；拖到条目的左右半边，面板成为独立条目插在它前后，报 `onDetach`，布局由调用方改。放不下时横向滚动，给了 `more` 就收进「更多」。
 */
export function DockTabs<T extends string>(props: DockTabsProps<T>) {
  const room = signal(0)
  // 调用方多半在 JSX 里现拼，每读一次就是一份新的：存住一份，收放页签时没动的不跟着重画
  const entries = computed(() => props.entries)
  const panels = computed(() => entries().map((entry) => entry.map((item) => item.value)))
  /** 「更多」一直在时，它占的宽先扣掉；不在时，有收起来的才扣 */
  const always = () => props.more?.items !== undefined
  const fit = (list: readonly (readonly T[])[], current: T | null) => {
    if (!props.more) return list.map((_, index) => index)
    const button = controlHeight('sm') + TAB_GAP
    return always() ? fitEntries(list, current, room() && Math.max(1, room() - button), 0) : fitEntries(list, current, room(), button)
  }
  // 露着的和收着的从同一份条目里一次分好。分两步算、中间存序号的话，条目变少的那一下序号还是旧的，会取到空
  const split = computed(() => {
    const all = entries()
    const shown = fit(all.map((entry) => entry.map((item) => item.value)), props.value)
    return { visible: shown.map((index) => all[index]!), hidden: all.filter((_, index) => !shown.includes(index)) }
  })
  const visible = () => split().visible
  const hidden = () => split().hidden
  const dragged = (value: unknown): T | null => {
    const panel = dockDragValue(value) as T | null
    return panel !== null && panels().some((entry) => entry.includes(panel)) ? panel : null
  }
  const window = useOverlayWindow()
  let currentTab: ViewRef | undefined
  untracked(() => props.handle)?.({ focus: () => untracked(() => props.value) !== null && currentTab?.focus() })
  /** 条目的排法，写成一串字：页签的提示、名字变了它不变 */
  const order = computed(() => panels().map((entry) => entry.join('+')).join(' '))
  const strip = () => (
    <Tabs testID={props.testID} orientation="horizontal" accessibilityLabel={props.accessibilityLabel} class="flex-row items-center">
      <Each of={visible()} key={(entry) => entry.map((item) => item.value).join('+')}>
        {(entry, index) => {
          const side = signal<Side | null>(null)
          const first = () => entry()[0].value
          const combined = () => entry().length > 1
          const current = () => props.value !== null && entry().some((item) => item.value === props.value)
          const last = () => index() === visible().length - 1
          const lead = () => (index() === 0 ? 0 : TAB_GAP / 2)
          const trail = () => (last() ? 0 : TAB_GAP / 2)
          // 左右半边按页签本身算，不含两侧接下来的间隙
          const place = (e: { value: unknown; x: number; width: number }) => {
            const panel = dragged(e.value)
            const at = panel !== null && dropPlace(panels(), props.value, panel, index(), e.x - lead() < (e.width - lead() - trail()) / 2 ? 'before' : 'after', fit)
            return at ? { ...at, panel: panel as T } : null
          }
          let tab: ViewRef | undefined
          effect(() => {
            if (current()) currentTab = tab
          })
          // 正拿着焦点的条目被收进「更多」，焦点交给当前条目。只登记一次：写进 JSX 里会跟着 more 反复登记
          const focus = untracked(() => props.more) ? keepFocus(() => currentTab) : undefined
          return (
            <View
              class="relative"
              style={{ paddingLeft: lead(), paddingRight: trail() }}
              canDrop={(value) => {
                const panel = dragged(value)
                return panel !== null && untracked(() => combined() || panel !== first())
              }}
              onDragOver={(e) => side.set(place(e)?.side ?? null)}
              onDragLeave={() => side.set(null)}
              onDrop={(e) => {
                side.set(null)
                const at = place(e)
                if (at && !at.stay) props.onDetach(at.panel, at.before)
              }}
            >
              <Tab
                testID={combined() ? props.groupTestID?.(first()) : undefined}
                selected={current()}
                accessibilityLabel={entry()
                  .map((item) => tabName(item.label, item.badge))
                  .join(' + ')}
                ref={(node) => {
                  tab = node
                  focus?.ref(node)
                  if (untracked(current)) currentTab = node
                }}
                onPress={() => {
                  tab?.focus()
                  props.onChange(first())
                }}
                onFocusIn={focus?.onFocusIn}
                onFocusOut={focus?.onFocusOut}
                class={`group relative flex-row rounded-(--r-control-sm) ${TRANSITION.color} ${FOCUS_OUTLINE_INSET}`}
                classList={{ 'bg-selected-tint': current(), 'hover:bg-hover-tint active:bg-selected-tint': !current() }}
              >
                {/* 边叠在里面画，连体页签和独立页签一样高 */}
                <If when={combined()}>
                  <View class="absolute inset-0 rounded-(--r-control-sm) border border-border" style={{ pointerEvents: 'none' }} />
                </If>
                <Each of={entry()} key={(item) => item.value}>
                  {(item) => (
                    <View
                      dragValue={{ dockPanel: item().value }}
                      dragPreview={<DockDragPreview icon={item().selectedIcon ?? item().icon} label={item().label} />}
                    >
                      <TabGlyph
                        tab={{
                          get testID() { return props.itemTestID?.(item().value) },
                          get icon() { return current() ? (item().selectedIcon ?? item().icon) : item().icon },
                          get accessibilityLabel() { return item().label },
                          get badge() { return item().badge },
                          get selected() { return current() },
                          get onContextMenu() { return props.onItemContextMenu ? (event: ContextMenuEvent) => props.onItemContextMenu?.(item().value, event) : undefined },
                        }}
                      />
                    </View>
                  )}
                </Each>
              </Tab>
              <If when={side()}>
                {(at) => (
                  <View
                    testID="dock-insert-line"
                    class="absolute top-0 bottom-0 w-0.5 bg-brand-strong"
                    // 线宽 2，画在间隙正中；首尾两端没有间隙，画在外面会被裁掉
                    style={{ ...(at() === 'before' ? { left: index() === 0 ? 0 : -1 } : { right: last() ? 0 : -1 }), pointerEvents: 'none' }}
                  />
                )}
              </If>
            </View>
          )
        }}
      </Each>
    </Tabs>
  )
  return (
    <If when={props.more !== undefined} else={<ScrollArea horizontal scrollbar={false} class={`flex-1 min-w-0 ${props.class ?? ''}`}>{strip()}</ScrollArea>}>
      {/* 宽量在外层，里面收几个都不影响它，不会越量越变 */}
      <View class={`flex-1 min-w-0 flex-row items-center ${props.class ?? ''}`} onLayout={(e) => room.set(e.bounds.size.width)}>
        {/* 变窄的那一帧还没来得及收，先裁住 */}
        <View class="flex-1 min-w-0 flex-row overflow-hidden">{strip()}</View>
        <If when={always() || hidden().length > 0}>
          <MoreTabs
            more={props.more!}
            hidden={hidden()}
            order={order()}
            // 收着的本来就在里面，拖回来等于没拖
            takes={(value) => {
              const panel = dragged(value)
              return panel !== null && hidden().length > 0 && !hidden().some((entry) => entry.length === 1 && entry[0]!.value === panel)
            }}
            onPutLast={(value) => {
              const panel = dragged(value)
              if (panel !== null) props.onDetach(panel, null)
            }}
            onPutFirst={(panel) => {
              const first = panels()[0]!.find((item) => item !== panel)
              // 窄到只露着当前条目时，排第一的也收着，它不用再挪
              if (first !== undefined) props.onDetach(panel, first)
            }}
            onOpen={(panel) => {
              props.onChange(panel)
              handFocus(window, () => currentTab)
            }}
            currentTab={() => currentTab}
          />
        </If>
      </View>
    </If>
  )
}

/** 能被收走的页签管好焦点：登记自己得焦、失焦，带着焦点被收走时交给 `heir` */
function keepFocus(heir: () => ViewRef | undefined) {
  const memory = controlMemory()
  const pass = passFocus(heir)
  return {
    ref: memory.ref,
    onFocusIn: () => {
      memory.onFocus()
      pass.onFocusIn?.()
    },
    onFocusOut: () => {
      memory.onBlur()
      pass.onFocusOut?.()
    },
  }
}

type MoreTabsProps<T extends string> = {
  more: DockTabsMore
  hidden: readonly (readonly DockTabItem<T>[])[]
  /** 条目现在的排法：变了说明拖完了，菜单收起 */
  order: string
  takes: (value: unknown) => boolean
  onPutLast: (value: unknown) => void
  onPutFirst: (panel: T) => void
  onOpen: (panel: T) => void
  currentTab: () => ViewRef | undefined
}

/** 页签栏末尾的「更多」：菜单里先是收起来的页签，再是「移到最前」和调用方的其他操作。行能拖到页签栏上；页签拖到按钮上，排到最后收起来 */
function MoreTabs<T extends string>(props: MoreTabsProps<T>) {
  const over = signal(false)
  const rows = new WeakMap<MenuEntry, DockTabItem<T>>()
  const badged = (item: DockTabItem<T>, alone: boolean) => {
    const badge = shownBadge(item.badge)
    return badge && (alone ? badge.label : `${item.label} ${badge.label}`)
  }
  const leading = (item: DockTabItem<T>) => <View class="w-4"><TabIcon icon={item.icon} color="muted-foreground" /></View>
  /** 连体的只能整个打开：`onDetach` 一次挪一个面板，拖出来、移到最前会把它拆散 */
  const single = () => props.hidden.filter((entry) => entry.length === 1).map((entry) => entry[0]!)
  const items = (): DropdownEntry[] => {
    const tabs = props.hidden.map((entry): MenuEntry => {
      const row: MenuEntry = {
        label: entry.map((item) => item.label).join(' + '),
        detail: joinText(entry.map((item) => badged(item, entry.length === 1))) || undefined,
        leading: leading(entry[0]!),
        onSelect: () => props.onOpen(entry[0]!.value),
      }
      if (entry.length === 1) rows.set(row, entry[0]!)
      return row
    })
    const others = props.more.items?.() ?? []
    return [
      ...tabs,
      tabs.length > 0 && (single().length > 0 || others.some(Boolean)) && { type: 'separator' },
      single().length > 0 && { label: uiText('ui.dock.moveFirst'), submenu: single().map((item) => ({ label: item.label, leading: leading(item), onSelect: () => props.onPutFirst(item.value) })) },
      ...others,
    ]
  }
  return (
    <View
      class="shrink-0 rounded-(--r-control-sm)"
      classList={{ 'bg-selected-tint': over() }}
      canDrop={(value) => untracked(() => props.takes(value))}
      onDragEnter={() => over.set(true)}
      onDragLeave={() => over.set(false)}
      onDrop={(e) => {
        over.set(false)
        props.onPutLast(e.value)
      }}
    >
      <MenuRowDragContext.Provider
        value={{
          of: (row) => {
            const item = rows.get(row)
            return item && { value: { dockPanel: item.value }, preview: () => <DockDragPreview icon={item.selectedIcon ?? item.icon} label={item.label} /> }
          },
          moved: () => props.order,
        }}
      >
        <DropdownMenu
          testID={props.more.testID && `${props.more.testID}-menu`}
          items={items}
          trigger={(open) => (
            <IconButton
              testID={props.more.testID}
              icon="more"
              label={moreName(props.more.label ?? uiText('ui.tabs.more'), props.hidden.flat())}
              dot={props.hidden.some((entry) => entry.some((item) => shownBadge(item.badge)))}
              pressed={open()}
              expanded={open()}
              tooltip={open() ? null : undefined}
              viewRef={props.more.viewRef}
              returnFocus={props.currentTab}
            />
          )}
        />
      </MenuRowDragContext.Provider>
    </View>
  )
}

function TabIcon(props: { icon: IconName | ImageAsset; color: ColorToken }) {
  return (
    <If
      when={typeof props.icon === 'string' ? (props.icon as IconName) : undefined}
      else={<Image src={props.icon as ImageAsset} style={{ width: ICON, height: ICON, tintColor: token(props.color) }} />}
    >
      {(name) => <Icon name={name()} size={ICON} color={props.color} />}
    </If>
  )
}
