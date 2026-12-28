import { Tab, Tabs } from 'nsh/base'
import { Image, Text, View, cleanup, computed, createMotion, effect, platform, reduceMotion, signal, token, untracked } from 'nsh'
import type { ContextMenuEvent, ImageAsset, ViewRef } from 'nsh'
import { controlHeight } from './controlMetrics'
import { DropdownMenu } from './DropdownMenu'
import { IconButton } from './IconButton'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { textTooltip } from './HelpTip'
import { FOCUS_OUTLINE_INSET, animateLayout, POINTER } from './motion'
import { DURATION, EASE, TRANSITION } from './motionTokens'
import { TEXT_SIZE } from './textSize'
import { IconTabBadge, moreName, tabName } from './tabBadge'
import type { TabBadge } from './tabBadge'
import { shownBadge } from './tabFit'

/** 一格：宽 52、高 46（图标 18 + 间距 3 + caption 行高 14，上下各留 5）；放在 60 宽的栏里两侧各留 4 */
export const RAIL_TAB_WIDTH = 52
export const RAIL_TAB_HEIGHT = 46
const ICON_SIZE = 18
/** 紧凑档：与 sm 控件同高 28，图标 16（检查器栏头一行） */
const compactSize = () => controlHeight('sm', 28)
const COMPACT_ICON = 16
/** 短名的最大宽：格宽减两侧 2，超出才截断（四语短名都在 48 以内） */
const LABEL_MAX = RAIL_TAB_WIDTH - 4
/** 标准档和自适应栏间距 4，原有紧凑栏间距 2。测宽、格子和选中底共用 */
const GAP = 4
const COMPACT_GAP = 2

/** 图标页签的一格 */
export type IconTabItem<T extends string> = {
  /** 这一项的值，同一组里不重复 */
  value: T
  /** 全称，用在读屏名和悬停提示里 */
  label: string
  /** md 档图标下面那两三个字 */
  shortLabel: string
  /** 图标名，或应用自己的 SVG 资源（按 token 着色） */
  icon: IconName | ImageAsset
  /** 有事要看：图标右上角亮一个点；收进「更多」时点亮在「更多」按钮上，菜单里那一行的行尾写着提示的是什么 */
  badge?: TabBadge
}

export type IconRailProps<T extends string> = {
  /** 各项，按显示顺序；增减项（会话里多出「上下文」）时当前值由调用方决定落到哪一项 */
  items: readonly IconTabItem<T>[]
  /** 当前打开的面板；null 表示面板收起（没有选中项，栏本身仍在） */
  value: T | null
  /** 选中另一项时给它的值；`collapsible` 时再点当前项给 null */
  onChange: (value: T | null) => void
  /**
   * 再点当前项收起面板（Xcode 检查器、VS Code 活动栏同样）
   * @default false
   */
  collapsible?: boolean
  /**
   * 排成一列（vertical，用 ↑↓ 走）还是一行（horizontal，用 ←→ 走）
   * @default 'vertical'
   */
  orientation?: 'vertical' | 'horizontal'
  /**
   * 尺寸档：md 每格 52 × 46，图标 18 加两三个字的短名（竖排在栏外侧时用）；
   * sm 与 sm 控件同高，28 见方、图标 16，放不下短名，名字在悬停提示与读屏名里（ADR 0028，检查器栏头一行，同 Xcode 检查器顶部的图标页签）。
   * `default` 是 `md` 的旧名，照样能用
   * @default 'md'
   */
  size?: 'md' | 'sm' | 'default'
  /** @deprecated 用 `size="sm"` */
  compact?: boolean
  /** 整组的读屏名（「面板」） */
  accessibilityLabel?: string
  /** 整组的 testID；每项默认 `${testID}-${value}` */
  testID?: string
  /** 每项的 testID，给了就不用默认规则（兼容应用里已有的 testID） */
  itemTestID?: (value: T) => string
  /** 「更多」按钮的名字。横排 sm 给了它就占满可用宽度，放不下的收进菜单，当前项总留在外面。建组时读一次 */
  overflowLabel?: string
  /** 右键某一格时调用，不切换当前项 */
  onItemContextMenu?: (value: T, event: ContextMenuEvent) => void
  /** 拿到一个「把焦点交给当前项（收起时第一项）」的函数（焦点区域的入口、F6 落点） */
  focusRef?: (focus: () => void) => void
  /** 只放布局：外边距、对齐 */
  class?: string
}

/**
 * 竖向图标页签：右栏最外侧切面板的那一列（Xcode 检查器、Zendesk 上下文栏）。每格图标 + 两三个字的短名，不用悬停也知道是哪个面板；
 * 悬停提示与读屏名是全称。交互和左侧图标栏（Sidebar rail）是一套（2026-12-03 用户：「和侧边栏不一致」）：
 * 平时图标是次要文字色（深灰），悬停提到前景色、加 hover-tint 底；按下换 selected-tint 底，图标缩到 0.9（150ms，减弱动态效果时不缩）；
 * 当前项 selected-tint 底（一层底在格之间滑过去：240ms between 曲线，减弱动态效果时直接落位；从收起到打开淡入）、图标换 selection-indicator（跟主题色，Xcode 检查器同样给图标上强调色）、短名换前景色，不改字重。面板收起时没有当前项。
 * 整组是一个 nsh/base Tabs（页签语义）：一个 Tab 停点，↑↓（横排 ←→）在项之间走并直接切过去，Home / End 到首尾。
 */
export function IconRail<T extends string>(props: IconRailProps<T>) {
  const vertical = () => (props.orientation ?? 'vertical') === 'vertical'
  // size 优先，没给时兼容已弃用的 compact
  const small = () => (props.size ?? (props.compact ? 'sm' : 'md')) === 'sm'
  const iconSize = () => (small() ? COMPACT_ICON : ICON_SIZE)
  // 面板从收起到打开、或再点当前项收起：栏宽会变，先配好下一次布局动画（glide 弹簧，同侧栏开合），调用方不用自己记得配（component-standard §15 D8）；
  // 面板之间切换宽度不变，不配（内容换由调用方 Swap）
  const press = (value: T) => {
    if (props.value !== value) {
      if (props.value === null || props.value === undefined) animateLayout('spatial')
      props.onChange(value)
    } else if (props.collapsible) {
      animateLayout('spatial')
      props.onChange(null)
    }
  }
  // 选中底是整组共用的一层，按序号算位移：格等大等距，不用量
  const fit = untracked(() => !vertical() && small() && props.overflowLabel !== undefined)
  const room = signal(0)
  const gap = () => small() && !fit ? COMPACT_GAP : GAP
  const step = () => (small() ? compactSize() : vertical() ? RAIL_TAB_HEIGHT : RAIL_TAB_WIDTH) + gap()
  // 始终量整行。先按没有更多钮计算，一行恰好放满时末项不会被挤进菜单。
  const visible = computed(() => {
    const all = props.items
    if (!fit || !room()) return all
    const capacity = Math.floor((room() + gap()) / step())
    if (capacity >= all.length) return all
    const shown = all.slice(0, Math.max(0, capacity - 1))
    const current = all.find((item) => item.value === props.value)
    if (shown.length && current && !shown.includes(current)) shown[shown.length - 1] = current
    return shown
  })
  const hidden = computed(() => {
    const keys = new Set(visible().map((item) => item.value))
    return props.items.filter((item) => !keys.has(item.value))
  })
  const indexOf = () => visible().findIndex((item) => item.value === props.value)
  const startIndex = untracked(indexOf)
  // 方向建组时定下，之后不变
  const axis = untracked(vertical) ? 'translateY' : 'translateX'
  const selection = createMotion({ initial: { [axis]: Math.max(0, startIndex) * untracked(step), opacity: startIndex >= 0 ? 1 : 0 } })
  const slide = () => (axis === 'translateY' ? selection.translateY : selection.translateX)
  let wasShown = startIndex >= 0
  effect(() => {
    const index = indexOf()
    const offset = Math.max(0, index) * step()
    untracked(() => {
      const shown = index >= 0
      const snap = reduceMotion()
      if (!shown) {
        if (snap) selection.opacity.set(0)
        else void selection.opacity.timing(0, { duration: DURATION.fast, easing: [...EASE.state] as [number, number, number, number] })
      } else if (!wasShown || snap) {
        slide().set(offset)
        if (snap) selection.opacity.set(1)
        else void selection.opacity.timing(1, { duration: DURATION.fast, easing: [...EASE.state] as [number, number, number, number] })
      } else {
        void slide().timing(offset, { duration: DURATION.base, easing: [...EASE.between] as [number, number, number, number] })
      }
      wasShown = shown
    })
  })
  const layerStyle = () => {
    const size = small() ? { width: compactSize(), height: compactSize() } : { width: RAIL_TAB_WIDTH, height: RAIL_TAB_HEIGHT }
    return { ...size, pointerEvents: 'none' as const, ...selection.style }
  }
  // 焦点区域的入口：当前项，收起（没有当前项）时第一项
  const tabs = new Map<T, ViewRef>()
  let more: ViewRef | undefined
  props.focusRef?.(() => {
    const value = untracked(() => visible().length ? props.value ?? visible()[0].value : undefined)
    if (value !== undefined) tabs.get(value)?.focus()
    else more?.focus()
  })
  const testIDOf = (value: T) => (props.itemTestID ? props.itemTestID(value) : props.testID ? `${props.testID}-${value}` : undefined)
  const rail = (
    <View class={`relative ${fit ? '' : props.class ?? ''}`}>
      <View
        testID={props.testID ? `${props.testID}-selection` : undefined}
        class="absolute left-0 top-0 bg-selected-tint"
        classList={{ 'rounded-lg': !small(), 'rounded-(--r-control-sm)': small() }}
        style={layerStyle()}
      />
      <Tabs
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel}
        orientation={props.orientation ?? 'vertical'}
        class="items-center"
        classList={{ 'flex-col': vertical(), 'flex-row': !vertical(), 'gap-1': gap() === GAP, 'gap-0.5': gap() === COMPACT_GAP }}
      >
        <Each of={visible()} key={(item) => item.value}>
          {(item) => {
            let tab: ViewRef | undefined
            const value = untracked(() => item().value)
            cleanup(() => { if (tab && tabs.get(value) === tab) tabs.delete(value) })
            const selected = () => props.value === item().value
            const hovered = signal(false)
            // 同图标栏：当前项 selection-indicator，悬停前景色，平时次要文字色
            const color = () => (selected() ? 'selection-indicator' : hovered() ? 'foreground' : 'text-secondary')
            return (
              <Tab
                ref={(node) => {
                  tab = node
                  tabs.set(value, node)
                }}
                testID={testIDOf(item().value)}
                selected={selected()}
                accessibilityLabel={tabName(item().label, item().badge)}
                tooltip={textTooltip(tabName(item().label, item().badge))}
                onContextMenu={props.onItemContextMenu ? (e) => props.onItemContextMenu?.(value, e) : undefined}
                onPress={() => {
                  if (platform.desktop) tab?.focus()
                  press(item().value)
                }}
                // scale-allow: 图标与两字标签的光学间距，落在 2 与 4 之间
                class={`group items-center justify-center gap-[3px] ${TRANSITION.color} ${FOCUS_OUTLINE_INSET} ${POINTER}`}
                classList={{ 'hover:bg-hover-tint active:bg-selected-tint': !selected(), 'rounded-lg': !small(), 'rounded-(--r-control-sm)': small() }}
                onMouseEnter={() => hovered.set(true)}
                onMouseLeave={() => hovered.set(false)}
                style={small() ? { width: compactSize(), height: compactSize() } : { width: RAIL_TAB_WIDTH, height: RAIL_TAB_HEIGHT }}
              >
                {/* 按下时图标跟着缩一点（同图标栏），短名不动 */}
                <View class={`relative ${TRANSITION.state}`} classList={{ 'group-active:scale-90': !reduceMotion() }} style={{ transitionProperty: 'transform' }}>
                  <If
                    when={typeof item().icon === 'string' ? (item().icon as IconName) : undefined}
                    else={<Image src={item().icon as ImageAsset} style={{ width: iconSize(), height: iconSize(), tintColor: token(color()) }} />}
                  >
                    {(name) => <Icon name={name()} size={iconSize()} color={color()} />}
                  </If>
                  <IconTabBadge badge={item().badge} selected={selected()} testID={testIDOf(item().value) && `${testIDOf(item().value)}-badge`} />
                </View>
                <If when={!small()}>
                  <Text class={`truncate ${TEXT_SIZE.caption}`} classList={{ 'text-foreground': selected(), 'text-muted-foreground': !selected() }} style={{ maxWidth: LABEL_MAX }}>
                    {item().shortLabel}
                  </Text>
                </If>
              </Tab>
            )
          }}
        </Each>
      </Tabs>
    </View>
  )
  if (!fit) return rail
  const menuId = () => props.testID ? `${props.testID}-overflow` : undefined
  return (
    <View class={`w-full flex-row items-center gap-1 ${props.class ?? ''}`} onLayout={(e) => room.set(e.bounds.size.width)}>
      <If when={visible().length > 0}>{rail}</If>
      <If when={hidden().length > 0}>
        <DropdownMenu
          testID={menuId()}
          align="end"
          items={() => hidden().map((item) => ({ label: item.label, detail: shownBadge(item.badge)?.label, onSelect: () => press(item.value) }))}
          trigger={(open) => (
            <IconButton testID={props.testID ? `${props.testID}-more` : undefined} icon="more" size="sm"
              label={moreName(props.overflowLabel!, hidden())} dot={hidden().some((item) => shownBadge(item.badge))} expanded={open()} tooltip={open() ? null : undefined}
              viewRef={(node) => { more = node }} />
          )}
        />
      </If>
    </View>
  )
}
