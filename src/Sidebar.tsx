import { Text, View, cleanup, context, effect, keymap, reduceMotion, signal, untracked, windowSize } from 'nsh'
import { Button as BaseButton, Collapsible } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { controlHeight } from './controlMetrics'
import { Icon, filledIcon } from './Icon'
import { BadgeOnSelected, BadgeOverlay } from './Badge'
import { createFocusGroup } from './focusGroup'
import type { FocusGroup } from './focusGroup'
import { RAIL_ICON, SidebarRail } from './sidebarRail'
import { StateLayerContext, SurfaceToneContext } from './cardSurface'
import type { StateLayer } from './cardSurface'
import { Chevron, FOCUS_HOST, FOCUS_OUTLINE_PART, FOCUS_OUTLINE_SIDEBAR, SPRING, underlayFade, POINTER } from './motion'
import { GrowMenu, GrowMenuFooter, GrowMenuTrigger } from './GrowMenu'
import type { GrowMenuEntry } from './GrowMenu'
import type { ColorToken, IconName } from './Icon'
import { textTooltip } from './HelpTip'
import { fullText } from './fullText'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { present, slot } from './slot'
import { SeparatedText } from './SeparatorDot'
import { joinText, textParts, type PartedText } from '../text'

/** 卡内导航栏的宽：224，固定宽（ADR 0027） */
export const SIDEBAR_WIDTH = 224
/**
 * 图标栏（rail）的宽 64：一列 36 见方的图标钮居中（两侧各 14）、图标 20、间距 4，上下内边距 10；不带名字，名字在悬停提示里（弹在右侧，离 8）。
 * 2026-12-15 用户：32 钮、16 图标比 macOS 新潮应用（Slack、Linear、Arc 的图标栏 36–40、图标 18–20）小一号，整栏显得拘谨；栏宽不变，红绿灯与内容左缘不动
 * 取 64 而不是 56：macOS 26 的红绿灯共宽约 60（x 12 起，右缘约 71），红绿灯整组要落在图标栏这一列的正上方，
 * 内容卡里页面内容的左缘 64 + 16 = 80 也离红绿灯够远（2026-12-02 真窗口实测；顶栏不再放页面标题，ADR 0030）
 */
export const SIDEBAR_RAIL_WIDTH = 64
/** 卡内导航栏收起后的宽 48：一列 32 的图标钮，两侧各 8（与展开时项的左缩进同一个数，收起时图标不挪位） */
export const SIDEBAR_COLLAPSED_WIDTH = 48
/** 整栏收起（`variant="hidden"`）的宽度动画走完要的时间，留了余量 */
const HIDE_SETTLE_MS = 400
/** 图标栏一格：36 见方、图标 20，图标在格里居中，左内缩 (36 − 20) / 2 = 8，与 32 格的 16 图标同一个内缩 */
const RAIL_CELL = 36

/**
 * - `default`：内容卡里的导航栏，宽 224，图标加名字
 * - `collapsed`：同一栏收成一列图标，宽 48，名字放进悬停提示
 * - `hidden`：整栏收到 0 宽，Tab 和读屏都进不去，适合全是文字行的二级导航；再打开时滚动位置、分组开合都还在。打开它的按钮放在栏外
 * - `rail`：应用的全局图标栏，宽 64，直接坐在窗口底色上，没有展开的样子
 */
export type SidebarVariant = 'default' | 'collapsed' | 'hidden' | 'rail'

/** 组、项、入口自己的样子：不给就跟着外面的 `Sidebar` */
export type SidebarPartVariant = 'default' | 'collapsed'

const SidebarLayout = context<() => SidebarVariant>(() => 'default')

type PartLayout = { variant?: SidebarPartVariant; collapsed?: boolean }
/** 这一件是不是只剩图标：自己的 `variant`、旧的 `collapsed`、外面的侧栏，先到先得 */
function createCollapsed(props: PartLayout): () => boolean {
  const layout = SidebarLayout()
  return () => (props.variant ? props.variant === 'collapsed' : props.collapsed ?? layout() !== 'default')
}

export type SidebarProps = {
  /**
   * 侧栏的样子，里面的组、项、账号入口都跟着变。
   * `default`、`collapsed`、`hidden` 可以来回换，换之前先调 `animateLayout('spatial')`，右边的内容会跟着让位；`rail` 定了就不再换
   * @default 'default'
   */
  variant?: SidebarVariant
  /** @deprecated 用 `variant="rail"`；两个都给时以 `variant` 为准 */
  rail?: boolean
  /** @deprecated 用 `variant="collapsed"`；两个都给时以 `variant` 为准 */
  collapsed?: boolean
  /** @deprecated 整栏收起用 `variant="hidden"`；只在给了 `collapsed` 时有用 */
  collapsedAs?: 'icons' | 'hidden'
  /**
   * 展开时的宽。图标栏和收起时宽度固定，不看它
   * @default 224
   */
  width?: number
  /** 顶部的一段（标题、搜索）。不给时第一项离顶 8 */
  header?: JSX.Element
  /** 根节点的布局类 */
  class?: string
  /** 根节点的 testID；里面定宽的内容层是 `${testID}-card` */
  testID?: string
  /** `SidebarGroup`、`SidebarItem`，最底下放 `SidebarAccount` */
  children?: JSX.Element
}

/**
 * 每个 Sidebar 实例的方向键分组：里面的 SidebarItem 没给 navGroup 时用它。原先默认都叫 'sidebar'，
 * 同一窗口里有两个侧栏时（画廊示例、将来的设置页）↓ 会从一个侧栏的末项跳进另一个侧栏（2026-11-27 组件交互复评）
 */
const SidebarNavGroup = context<string | undefined>(undefined)
let sidebarSeq = 0

/**
 * 侧栏（ADR 0029）。应用的全局导航用 `variant="rail"` 的图标栏；内容卡里的二级导航用默认的一栏：不画卡、不留边，
 * 由调用方在它右边画一条结构线。导航项合起来只占一个 Tab 停靠点，组内用 ↑↓。侧栏要放进定高的容器里，自己不撑高
 */
export function Sidebar(props: SidebarProps) {
  const navGroup = `sidebar-${++sidebarSeq}`
  const variant = (): SidebarVariant => props.variant ?? (props.rail ? 'rail' : !props.collapsed ? 'default' : props.collapsedAs === 'hidden' ? 'hidden' : 'collapsed')
  const rail = () => variant() === 'rail'
  // 有没有 header 决定第一项留不留顶距：判断与渲染用同一份（slot.ts）
  const header = slot(() => props.header)
  const hidden = () => variant() === 'hidden'
  /** 整栏藏起时，里面的组与项照展开的样子留着：收窄的过程里字不先变成图标，再打开时滚动位置和分组开合都还在 */
  const layout = () => (hidden() ? 'default' : variant())
  /** 宽度收完才真正藏起内容：一开始就藏，收窄的过程里是一块空白 */
  const gone = signal(untracked(hidden))
  effect(() => {
    if (!hidden()) return gone.set(false)
    const timer = setTimeout(() => gone.set(true), HIDE_SETTLE_MS)
    return () => clearTimeout(timer)
  })
  const width = () => {
    if (rail()) return SIDEBAR_RAIL_WIDTH
    if (hidden()) return 0
    return variant() === 'collapsed' ? SIDEBAR_COLLAPSED_WIDTH : props.width ?? SIDEBAR_WIDTH
  }
  // 图标栏直接在窗口的壳上；卡内的导航栏不画底，跟着外面那块面
  const outside = SurfaceToneContext()
  return (
    <SidebarNavGroup.Provider value={navGroup}>
      <SidebarLayout.Provider value={layout}>
      <View
        testID={props.testID}
        class={`relative h-full ${props.class ?? ''}`}
        classList={{ 'overflow-hidden': !rail(), invisible: gone() }}
        accessibilityElementsHidden={hidden()}
        style={{ width: width(), pointerEvents: hidden() ? 'none' : undefined }}
      >
        {/* 收起时内容层仍按展开宽排（绝对定位），宽度动画里只裁切、不重排；图标栏没有收起态，照常铺满 */}
        <View
          testID={props.testID ? `${props.testID}-card` : undefined}
          class="overflow-hidden"
          classList={{ 'flex-1': rail(), 'absolute left-0 top-0 bottom-0': !rail() }}
          style={rail() ? undefined : { width: props.width ?? SIDEBAR_WIDTH }}
        >
          {header() as JSX.Element}
          {/* 没有 header 时第一项不贴顶：上下留同样的 8 */}
          <View class="flex-1 min-h-0" classList={{ 'px-2 pb-2 gap-2': !rail(), 'py-2.5 gap-1': rail(), 'pt-2': !present(header()) && !rail() }}>
            <SidebarRail.Provider value={rail()}><SurfaceToneContext.Provider value={rail() ? 'chrome' : outside}>{props.children}</SurfaceToneContext.Provider></SidebarRail.Provider>
          </View>
        </View>
      </View>
      </SidebarLayout.Provider>
    </SidebarNavGroup.Provider>
  )
}

export type SidebarGroupProps = {
  /** 组标题。收成图标时不显示 */
  title?: string
  /** 给了图标，组标题画成和导航项一样的一行，子页（`SidebarItem` 的 `nested`）挂在它下面的点线导轨上；不给是 12 号的分组小标题 */
  icon?: IconName
  /** 不给就跟着外面的 `Sidebar`。`collapsed` 不显示组标题，组内项照常显示 */
  variant?: SidebarPartVariant
  /** @deprecated 用 `variant="collapsed"`，或者不写、跟着外面的 `Sidebar` */
  collapsed?: boolean
  /** 这一组靠侧栏底部（通知、设置、账号），上面空出来的高度留给它之前的组 */
  end?: boolean
  /**
   * 已弃用，传不传都一样：换页时选中底都直接换到新的一项，不滑也不淡入淡出
   * @deprecated 不用传
   */
  slide?: boolean
  /** 组标题可以点开、收起。标题自己单独占一个 Tab 停靠点 */
  collapsible?: boolean
  /** 受控的开合，和 `onOpenChange` 一起用；不给就自己记 */
  open?: boolean
  /**
   * 不受控时一开始是不是展开
   * @default true
   */
  defaultOpen?: boolean
  /** 点组标题时报新的开合 */
  onOpenChange?: (open: boolean) => void
  /** 收着时组标题按钮的读屏名和提示（「展开个人设置」）；不给用 `title` */
  expandLabel?: string
  /** 开着时组标题按钮的读屏名和提示（「收起个人设置」）；不给用 `title` */
  collapseLabel?: string
  /** 根节点的布局类 */
  class?: string
  /** 根节点的 testID；可开合的组标题是 `${testID}-toggle` */
  testID?: string
  /** `SidebarItem`、`SidebarSeparator` 和状态入口 */
  children?: JSX.Element
}

export type SidebarSeparatorProps = {
  /** 布局类 */
  class?: string
  /** testID */
  testID?: string
}

/**
 * 组内的分隔线：图标栏里是居中的 12 宽短线，上下各 4；
 * 展开的侧栏里是一条与行同宽的结构线，左右缩进与行的圆角底对齐
 */
export function SidebarSeparator(props: SidebarSeparatorProps) {
  const rail = SidebarRail()
  // 纯装饰：NSH 没有 separator 角色，读屏跳过（accessibilityElementsHidden）
  return <View testID={props.testID} accessibilityElementsHidden class={`h-px my-1 ${props.class ?? ''}`} classList={{ 'self-center w-3 bg-segmented-separator': rail, 'mx-2 self-stretch bg-border': !rail }} />
}

/** 一组侧栏项：组标题 12 medium；可折叠时标题是按钮，带 chevron 与 expanded 状态；侧栏收起时不显示组标题 */
export function SidebarGroup(props: SidebarGroupProps) {
  const fullTitle = fullText(() => props.title)
  const rail = SidebarRail()
  const collapsed = createCollapsed(props)
  const inner = signal(props.defaultOpen ?? true)
  const isOpen = () => props.open ?? inner()
  const toggle = () => {
    const next = !isOpen()
    if (props.open === undefined) inner.set(next)
    props.onOpenChange?.(next)
  }
  const label = () => (isOpen() ? props.collapseLabel : props.expandLabel) ?? props.title ?? ''
  const hovered = signal(false)
  let toggleNode: ViewRef | null = null
  addStop(() => toggleNode, () => props.collapsible === true && !collapsed())
  const sectionToggle = () => (
            <View
              role="button"
              ref={(node) => (toggleNode = node)}
              testID={props.testID ? `${props.testID}-toggle` : undefined}
              accessibilityLabel={label()}
              accessibilityState={{ expanded: isOpen() }}
              tooltip={textTooltip(label())}
              focusable={collapsed() ? false : undefined}
              onPress={toggle}
              class={`h-(--control-h-md) px-2 rounded-(--r-detail-lg) flex-row items-center gap-1 ${TRANSITION.color} hover:bg-chrome-hover active:bg-chrome-press ${FOCUS_OUTLINE_SIDEBAR} ${POINTER}`}
            >
              <Text class={`flex-1 truncate ${TEXT_SIZE.small} font-medium text-muted-foreground`}>{props.title}</Text>
              {/* 18 宽的槽 = 一位数角标的宽：chevron 与上下各行的计数角标落在同一条竖直中线上 */}
              <View class="w-4.5 items-center">
                <Icon name={isOpen() ? 'chevron-down' : 'chevron-right'} size={12} color="muted-foreground" />
              </View>
            </View>
  )
  return (
    // 折叠走 Collapsible reveal（原生裁切高度的弹簧），原来是硬切
    <Collapsible
      testID={props.testID}
      class={`${TOUCH || collapsed() ? 'gap-1' : 'gap-px'} ${props.end ? 'mt-auto' : ''} ${props.class ?? ''}`}
      open={collapsed() || !props.collapsible || isOpen()}
      reveal
      revealSpring={SPRING.glide}
      // 两态同一个间距：收起 / 展开时图标纵向不动
      content={
        <If when={props.icon && !collapsed()} else={<View class={TOUCH || collapsed() ? 'gap-1' : 'gap-px'} classList={{ 'items-center': rail }}>{props.children}</View>}>
          {/* 导轨：1pt 点线（要给 w-px，w-0 时边框不画），x = 父行图标的竖中线（行左内缩 8 + 半个 16 图标）；子页整体左缩 28 */}
          <View class="relative my-0.5 pl-7 gap-px">
            <View class="absolute top-1 bottom-1 left-4 w-px border-l border-dotted border-foreground/20" style={{ pointerEvents: 'none' }} />
            {props.children}
          </View>
        </If>
      }
    >
      {/* 组标题不随收起卸载：高度跟着同一个布局动画收到 0，文字先于变窄淡出、展开等宽度让出来再淡入（underlayFade）。
          原先收起那一刻直接卸载，下面的图标瞬间上跳 32；展开时在窄栏里瞬间出现、被裁成半截（2026-11-27 用户审查，component-standard §15 D8）。
          收起后对读屏隐藏、不进 Tab；gap-1 用负外边距抵掉，图标与原先收起时同一位置 */}
      <If when={props.title}>
        <View
          class="overflow-hidden"
          accessibilityElementsHidden={collapsed()}
          style={{ height: collapsed() ? 0 : controlHeight('md'), marginBottom: collapsed() ? -4 : 0, ...underlayFade(collapsed()), pointerEvents: collapsed() ? 'none' : undefined }}
        >
          <If
            when={props.collapsible}
            else={<Text style={{ height: controlHeight('md', 32), lineHeight: controlHeight('md', 32) }} class={`px-2 ${TEXT_SIZE.small} font-medium text-muted-foreground truncate`} tooltip={fullTitle.tip()} onTextLayout={fullTitle.onTextLayout}>{props.title}</Text>}
          >
            <If when={props.icon} else={sectionToggle()}>
              {(icon) => (
                <View
                  role="button"
                  ref={(node) => (toggleNode = node)}
                  testID={props.testID ? `${props.testID}-toggle` : undefined}
                  accessibilityLabel={props.title}
                  accessibilityState={{ expanded: isOpen() }}
                  tooltip={fullTitle.tip()}
                  focusable={collapsed() ? false : undefined}
                  onPress={toggle}
                  onMouseEnter={() => hovered.set(true)}
                  onMouseLeave={() => hovered.set(false)}
                  class={`h-(--control-h-md) ${TOUCH ? 'pl-3' : 'pl-2'} pr-2 rounded-(--r-detail-lg) flex-row items-center gap-2 ${TRANSITION.color} hover:bg-chrome-hover active:bg-chrome-press ${FOCUS_OUTLINE_SIDEBAR} ${POINTER}`}
                >
                  <Icon name={icon()} size={TOUCH ? 18 : 16} color="muted-foreground" />
                  {/* 文字颜色直接换，不过渡：Text 颜色过渡的第一帧要 5–36ms（FINDINGS 142） */}
                  <Text class={`flex-1 truncate ${TEXT_SIZE.body}`} onTextLayout={fullTitle.onTextLayout} classList={{ 'text-foreground': hovered(), 'text-text-secondary': !hovered() }}>
                    {props.title}
                  </Text>
                  <Chevron expanded={isOpen()} size={12} color="muted-foreground" />
                </View>
              )}
            </If>
          </If>
        </View>
      </If>
    </Collapsible>
  )
}

export type SidebarItemProps = {
  /** 图标。图标栏里的当前页优先用实心版。不给就是纯文字行：字与不带图标的组标题左缘对齐，用在没有图标的二级导航里 */
  icon?: IconName
  /** 名字。收成图标后放进悬停提示 */
  label: string
  /** 纯文字行在侧栏收成一列图标时显示的一两个字；不给取 `label` 的第一个字。完整名字在悬停提示里 */
  shortLabel?: string
  /** 正在看的这一页：铺中性底，读屏念「当前页」。只当弹层触发器的项不传 */
  selected?: boolean
  /** @deprecated 用 `selected`；两个都给时以 `selected` 为准 */
  active?: boolean
  /** 当弹层触发器时，弹层开着没有：开着时按下的底一直亮着，读屏念展开。它不是当前页，不要同时给 `selected` */
  expanded?: boolean
  /** 不给就跟着外面的 `Sidebar`。`collapsed` 只剩图标 */
  variant?: SidebarPartVariant
  /** @deprecated 用 `variant="collapsed"`，或者不写、跟着外面的 `Sidebar` */
  collapsed?: boolean
  /** 读屏名，行尾还有别的字时把它一起写上（「昵称，个人资料」）；不给用 `label` */
  accessibilityLabel?: string
  /** 行尾的计数、小字或外链标记；收成图标时叠在图标右上角，计数变成圆点。标记读屏读不到，含义要一起写进 `accessibilityLabel` */
  trailing?: JSX.Element
  /**
   * 行高：sm 28、md 32、lg 48，手机 44、48、56。图标栏里固定 36。`default` 是 md 的旧名
   * @default 'md'
   */
  size?: 'sm' | 'md' | 'lg' | 'default'
  /** 按下打开这一页。放进 `Popover` 当触发器时，在这里改它的 `open`，鼠标和回车都从这里走 */
  onPress?: () => void
  /**
   * ↑↓ 走到这一项就打开它，像访达的侧栏；不给时只移动焦点，回车才打开。
   * 打开要拉数据的页面别开：按住方向键扫过会连发请求
   */
  arrowActivates?: boolean
  /** 焦点在这一项时按 → 进入它对应的正文；不给就不接管 → */
  onEnterContent?: () => void
  /** 指定 Tab、Shift+Tab 从这一组出去后落到哪；不给时按画面顺序走到下一个、上一个控件 */
  tabOut?: { next?: () => void; previous?: () => void }
  /** ↑↓ 在哪些项之间走：名字相同的算一组，也只占一个 Tab 停靠点。默认同一个 `Sidebar` 里的都算一组 */
  navGroup?: string
  /** 挂在带图标的可折叠组下面的子页：不画图标，左边导轨上一个圆点，当前页实心 */
  nested?: boolean
  /** 拿到这一项的按钮，用代码把焦点送过来时用 */
  buttonRef?: (node: ViewRef) => void
  /** 根节点的布局类 */
  class?: string
  /** 按钮的 testID；选中底是 `${testID}-selection`，名字那层是 `${testID}-label` */
  testID?: string
}

type NavEntry = {
  ref: () => ViewRef | null
  open?: () => void
  activates?: () => boolean
  /** 是不是正在看的这一页 */
  selected?: () => boolean
}
/** 名字相同的导航项：方向键在里面走，合起来只占一个 Tab 停靠点 */
type NavGroup = { entries: Set<NavEntry>; order: NavEntry[] | null; focus: FocusGroup<NavEntry> }
const NAV = new Map<string, NavGroup>()

function navGroup(name: string): NavGroup {
  let group = NAV.get(name)
  if (!group) NAV.set(name, (group = { entries: new Set(), order: null, focus: createFocusGroup<NavEntry>() }))
  return group
}

/** 组件体里调用：把这一项登记进它的组，跟着组件卸载 */
function joinNav(name: () => string, entry: NavEntry): () => NavGroup {
  let joined: NavGroup | undefined
  const leave = () => {
    if (!joined) return
    joined.entries.delete(entry)
    joined.order = null
    joined.focus.leave(entry)
  }
  const group = () => {
    const next = navGroup(name())
    if (next === joined) return next
    leave()
    joined = next
    next.entries.add(entry)
    next.order = null
    return next
  }
  group()
  cleanup(leave)
  return group
}

/**
 * 组里的控件按屏幕上的竖直位置排（折叠的分组、被搜索过滤掉的项已卸载，不在表里）。
 * 量一次就缓存：先后不随滚动、换页变；有项挂上或卸下（搜索、折叠分组）时作废重量。
 * 每按一次都重量 40 多项会卡（网页上 measure 是异步的）
 */
async function navOrder(group: NavGroup): Promise<NavEntry[]> {
  if (group.order) return group.order
  const measured = await Promise.all([...group.entries].map(async (entry) => ({ entry, box: await entry.ref()?.measure() })))
  const order = measured
    .filter((m): m is { entry: NavEntry; box: NonNullable<typeof m.box> } => !!m.box && m.box.bounds.size.height > 0)
    .sort((a, b) => a.box.pagePosition.y - b.box.pagePosition.y)
    .map((m) => m.entry)
  group.order = order
  return order
}

/** 夹在导航项中间、自己占一个 Tab 停靠点的控件：可开合的组标题、状态入口、账号入口 */
type SidebarStop = { ref: () => ViewRef | null | undefined; shown: () => boolean }
const STOPS = new Set<SidebarStop>()
/** 组件体里调用 */
function addStop(ref: SidebarStop['ref'], shown: SidebarStop['shown'] = () => true): void {
  const stop = { ref, shown }
  STOPS.add(stop)
  cleanup(() => STOPS.delete(stop))
}

/** 从外面按 Tab 进来，落到正在看的那一页上；中间隔着别的停靠点时不越过去，留在进来的那一项 */
async function landOnCurrent(group: NavGroup, from: NavEntry, direction: 'forward' | 'back'): Promise<void> {
  const order = await navOrder(group)
  const here = order.indexOf(from)
  const page = order.findIndex((entry) => untracked(() => entry.selected?.() === true))
  if (page < 0 || (direction === 'forward' ? page <= here : page >= here)) return
  const target = order[page]!.ref()
  const stops = [...STOPS].filter((stop) => untracked(stop.shown))
  const [start, end, ...others] = await Promise.all([from.ref(), target, ...stops.map((stop) => stop.ref())].map((node) => node?.measure()))
  // 量位置的工夫里焦点又走了
  if (!start || !end || untracked(group.focus.current) !== from) return
  const [top, bottom] = [start.pagePosition.y, end.pagePosition.y].sort((a, b) => a - b) as [number, number]
  // 同一列里、竖着夹在这两项之间
  const between = others.some((box) => box && box.pagePosition.y > top && box.pagePosition.y < bottom && Math.abs(box.pagePosition.x - start.pagePosition.x) < start.bounds.size.width)
  if (between) return
  target?.focus()
  target?.reveal({ vertical: 'nearest', animated: false })
}

/** 按住方向键扫过时，焦点立刻跟着走，打开（切页）等停下 120ms 后只做一次：每一步都重建整页会卡 */
const OPEN_SETTLE_MS = 120
const openTimers = new Map<string, ReturnType<typeof setTimeout>>()

async function navStep(name: string, from: NavEntry, pick: (index: number, count: number) => number): Promise<void> {
  const order = await navOrder(navGroup(name))
  if (order.length === 0) return
  const next = order[Math.max(0, Math.min(order.length - 1, pick(order.indexOf(from), order.length)))]
  if (!next || next === from) return
  const ref = next.ref()
  ref?.focus()
  ref?.reveal({ vertical: 'nearest', animated: false })
  if (!next.activates?.()) return
  clearTimeout(openTimers.get(name))
  openTimers.set(
    name,
    setTimeout(() => {
      openTimers.delete(name)
      next.open?.()
    }, OPEN_SETTLE_MS),
  )
}

/**
 * 导航项。平时没有底，悬停 `chrome-hover`、按下和当前页 `chrome-press`；当前页只靠底和字色区分，字重不变。
 * 收成图标后名字在悬停提示里，行尾的计数变成图标角上的圆点
 */
export function SidebarItem(props: SidebarItemProps) {
  const collapsed = createCollapsed(props)
  const filled = () => (props.selected ?? props.active) === true || props.expanded === true
  // 收起时叠在图标角上的点，外面那一圈照着这一行的底画（组件标准 5.6）。桌面图标栏的点在图形外面，不隔底，用不上
  const layer: StateLayer = {
    surface: SurfaceToneContext(),
    class: TRANSITION.color,
    classList: () => ({ 'bg-chrome-press': filled(), 'group-hover/side-item:bg-chrome-hover group-active/side-item:bg-chrome-press': !filled() }),
  }
  // 角标（trailing）在 SidebarItemBody 里只建一次，收起时挪到图标角：叠角与否跟着 collapsed 走，不重建
  return (
    <BadgeOverlay.Provider value={collapsed}>
      <BadgeOnSelected.Provider value={filled}>
        <StateLayerContext.Provider value={layer}>
          <SidebarItemBody item={props} />
        </StateLayerContext.Provider>
      </BadgeOnSelected.Provider>
    </BadgeOverlay.Provider>
  )
}

function SidebarItemBody(wrapper: { item: SidebarItemProps }) {
  const props = wrapper.item
  const collapsed = createCollapsed(props)
  const fullLabel = fullText(() => props.label)
  /** 当前项：selected 优先，兼容已弃用的 active；undefined 表示这一项不参与选中 */
  const current = () => props.selected ?? props.active
  const rail = SidebarRail()
  const trailing = slot(() => props.trailing)
  /** 图标栏里的格固定 36（图标 20，栏宽 64 定死，不随密度）；卡内导航栏的行跟密度，收起仍是 32 */
  const railCell = rail && !TOUCH
  // 导轨宽度由侧栏布局决定。行高与选中底一起跟随密度。
  const height = () => {
    if (railCell && collapsed()) return RAIL_CELL
    if (props.size === 'sm') return TOUCH ? Math.max(44, controlHeight('md')) : controlHeight('sm')
    if (props.size === 'lg') return controlHeight('lg') + (TOUCH ? 6 : 12)
    return controlHeight('md') + (TOUCH ? 4 : 0)
  }
  const cell = TOUCH ? 'w-11' : railCell ? 'w-9' : 'w-8'
  const collapsedWidth = TOUCH ? 44 : railCell ? RAIL_CELL : 32
  // 36pt 的可点击区域不变，选中与悬停只画在居中的 32pt 表面上。
  const tile = () => railCell && collapsed()
  const hoverable = () => current() !== true && props.expanded !== true
  const hovered = signal(false)
  /** 图标和字提到前景色：当前页、悬停、弹层开着 */
  const lit = () => current() === true || hovered() || props.expanded === true
  const nested = () => props.nested === true && !collapsed()
  /** 没有图标、也不挂在导轨下：文字从行的左内缩开始 */
  const plain = () => props.icon === undefined && !nested()
  const shortLabel = () => props.shortLabel ?? [...props.label][0] ?? ''
  /** 展开时量到的整行宽：收起后行收成 36，文字层按它保持原宽，原地淡出不重排 */
  const fullWidth = signal(0)
  // 键盘：焦点在这一项上时 ↑↓ 走到上 / 下一项（到头停住，不回绕），Home / End 到首尾；焦点离开侧栏就交还方向键
  let button: ViewRef | null = null
  const entry: NavEntry = { ref: () => button, open: () => props.onPress?.(), activates: () => props.arrowActivates === true, selected: () => current() === true }
  const sidebarGroup = SidebarNavGroup()
  const group = () => props.navGroup ?? sidebarGroup ?? 'sidebar'
  const nav = joinNav(group, entry)
  let unbind: (() => void) | null = null
  const release = () => {
    unbind?.()
    unbind = null
  }
  cleanup(release)
  /** 图标栏里按下时图标缩小一点（0.9）；减少动态效果时不缩。当前页不放大 */
  const iconMotion = () => rail && !reduceMotion()
  const bindArrows = () => {
    release()
    const go = (pick: (index: number, count: number) => number) => () => void navStep(group(), entry, pick)
    unbind = keymap.bind({
      up: go((i) => i - 1), down: go((i) => i + 1), home: go(() => 0), end: go((_, n) => n - 1),
      ...(props.tabOut?.next ? { tab: () => props.tabOut?.next?.() } : {}),
      ...(props.tabOut?.previous ? { 'shift+tab': () => props.tabOut?.previous?.() } : {}),
      ...(props.onEnterContent ? { right: () => {
        clearTimeout(openTimers.get(group()))
        openTimers.delete(group())
        props.onEnterContent?.()
      } } : {}),
    })
  }
  return (
    // 收起时行和按钮一起收成 32 见方（图标 x 不动，中心 24 = 图标栏 48 的正中）：行是弹层触发器时，弹层才贴着图标而不是贴着展开宽的右缘。
    // 文字层留在原地淡出、由滑过来的内容卡盖住
    <View
      class={`relative ${props.class ?? ''}`}
      style={{ height: height() }}
      classList={{ [cell]: collapsed() }}
      onLayout={(e) => {
        if (!collapsed()) fullWidth.set(e.bounds.size.width)
      }}
      // 焦点进出这一项时挂 / 摘方向键导航（nsh/base 的 Button 不收 onFocus / onBlur，监听放在外层）
      onFocusIn={() => {
        bindArrows()
        const from = nav().focus.enter(entry)
        if (from) void landOnCurrent(nav(), entry, from)
      }}
      onFocusOut={() => {
        release()
        nav().focus.leave(entry)
      }}
    >
      {/* 选中底在按钮下面，宽高跟按钮一致。换页时直接换，不滑也不淡：各家的侧栏都这样，一天要点很多次 */}
      <View
        testID={props.testID ? `${props.testID}-selection` : undefined}
        class="absolute bg-chrome-press"
        classList={{
          'inset-0.5 rounded-(--r-detail-md)': tile(),
          'left-0 top-0 bottom-0 rounded-(--r-detail-lg)': !tile(),
          [cell]: !tile() && collapsed(),
          'right-0': !collapsed(),
          'opacity-0': current() !== true,
        }}
        style={{ pointerEvents: 'none' }}
      />
      {/* 按下目标用 NSH 官方的 Button（nsh/base）：按下、键盘焦点、读屏角色由它负责，外观照旧由类名给 */}
      <BaseButton
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel ?? props.label}
        // 当前页用 aria-current（读屏读「当前页」）
        accessibilityState={{ current: current() === true ? 'page' : undefined, expanded: props.expanded }}
        // 收起时只剩图标，给名字；展开着只在名字放不下时给
        tooltip={textTooltip(collapsed() || fullLabel.truncated() ? props.label : undefined, 'right')}
        focusable={nav().focus.focusable(entry)}
        ref={(node: ViewRef) => {
          button = node
          nav().focus.attach(entry, node)
          props.buttonRef?.(node)
        }}
        // 点了之后把焦点留在这一项上：接着按 ↑↓ 就能在侧栏里走
        onPress={
          props.onPress
            ? () => {
                props.onPress?.()
                button?.focus()
              }
            : undefined
        }
        // 选中底是下面那一层，按钮自身只给悬停与按下
        // 桌面图标栏的图形左缩进 = 按钮 2 + 内层 6，与二级导航的 8 相同。
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
        class={`group group/side-item h-full ${tile() ? 'px-0.5' : TOUCH ? 'pl-3 pr-2' : 'px-2'} rounded-(--r-detail-lg) flex-row items-center ${tile() || current() === true ? '' : TRANSITION.color} ${FOCUS_OUTLINE_SIDEBAR} ${POINTER}`}
        // 行本身不缩放（导航行，motion.tsx PRESS）；图标栏里只有图标缩放，见下
        classList={{
          // 图标栏在内层画悬停底，划过后立即清除。变成当前页时底色立刻换，不和选中底叠成更深的一块。
          // 弹层打开时保留按下底，不再响应悬停。
          'hover:bg-chrome-hover': !tile() && hoverable(),
          'active:bg-chrome-press': !tile() && hoverable(),
          // 弹层触发器（通知铃铛）展开时：按下底常亮，和当前页的选中底分开（展开的弹层不是「当前页」）
          'bg-chrome-press': !tile() && props.expanded === true && current() !== true,
          [cell]: collapsed(),
          'w-full': !collapsed(),
        }}
      >
        {/* 图标栏的当前页用 selection-indicator 和实心版图形，悬停提到前景色。展开行的图标保持 muted，子页用导轨圆点。 */}
        <View
          classList={{
            'opacity-0': nested(),
            'w-8 h-8 items-center justify-center rounded-(--r-detail-md)': tile(),
            'group-hover:bg-chrome-hover group-active:bg-chrome-press': tile() && hoverable(),
            'bg-chrome-press': tile() && props.expanded === true && current() !== true,
          }}
        >
          {/* 图标栏的图标只在按下时缩到 0.9，150ms 无过冲；当前页与悬停不放大。只缩图标，角标不跟着缩。
              减少动态效果时不缩放。展开的行与图标栏外的收起行不缩 */}
          <View
            class={rail ? TRANSITION.state : ''}
            classList={{
              'group-active:scale-90': iconMotion(),
            }}
            style={rail ? { transitionProperty: 'transform' } : undefined}
          >
            <If
              when={props.icon}
              else={
                <If when={collapsed()}>
                  {/* 和图标占同一个位置、同一套颜色；负外边距让两个字也居中，不把格子撑开 */}
                  <View class={`${TOUCH ? 'w-4.5' : 'w-4'} h-4 items-center justify-center`}>
                    <Text testID={props.testID ? `${props.testID}-short` : undefined} class={`-mx-2 text-center ${TEXT_SIZE.small} font-medium`} classList={{ 'text-foreground': lit(), 'text-text-secondary': !lit() }}>
                      {shortLabel()}
                    </Text>
                  </View>
                </If>
              }
            >
              {(icon) => (
                <Icon
                  name={tile() && current() === true ? filledIcon(icon()) : icon()}
                  size={TOUCH ? 18 : tile() ? RAIL_ICON : 16}
                  color={collapsed() && current() ? 'selection-indicator' : lit() ? 'foreground' : 'text-secondary'}
                />
              )}
            </If>
          </View>
          <If when={collapsed() && present(trailing())}>
            {/* 桌面图标栏的点离 36pt 按钮上、右边各 5pt，避开气泡和信封的轮廓。 */}
            <View class={`absolute flex-row justify-end ${tile() ? 'top-0.75 right-0.75' : '-top-0.5 -right-0.5'}`} style={{ pointerEvents: 'none' }}>
              {trailing() as JSX.Element}
            </View>
          </If>
        </View>
      </BaseButton>
      <If when={nested()}>
        {/* 导轨上的圆点：中心对准父组图标的竖中线（组内左缩 28，圆点在行左外 14） */}
        <View class="absolute -left-3.5 top-0 bottom-0 justify-center" style={{ pointerEvents: 'none' }}>
          <View class="w-1 h-1 rounded-full" classList={{ 'bg-foreground': current() === true, 'bg-foreground/25': current() !== true }} /* ui-detail-allow foreground-fill: 侧栏当前项是中性的（中性底 + 前景黑点），ADR 0027 取代 design-system §4.3 的侧栏品牌青 */ />
        </View>
      </If>
      <View
        testID={props.testID ? `${props.testID}-label` : undefined}
        class={`absolute ${nested() ? 'left-2.5' : plain() ? 'left-2' : TOUCH ? 'left-11' : railCell ? 'left-9' : 'left-8'} top-0 bottom-0 pr-2 flex-row items-center gap-2`}
        classList={{ 'right-0': !collapsed() }}
        style={{ ...underlayFade(collapsed()), pointerEvents: 'none', width: collapsed() && fullWidth() > collapsedWidth ? fullWidth() - collapsedWidth : undefined }}
      >
        {/* 文字颜色直接换，不过渡：Text 颜色过渡的第一帧要 5–36ms（FINDINGS 142） */}
        <Text class={`flex-1 truncate ${TEXT_SIZE.body}`} onTextLayout={fullLabel.onTextLayout} classList={{ 'text-foreground': lit(), 'text-text-secondary': !lit() }}>
          {props.label}
        </Text>
        <If when={!collapsed()}>{trailing() as JSX.Element}</If>
      </View>
    </View>
  )
}

/** 从侧栏里长出来的菜单至少这么宽：侧栏收起时也放得下状态摘要一行 */
export const SIDEBAR_ACCOUNT_MENU_MIN_WIDTH = 240

type Frame = { x: number; y: number; width: number; height: number }
type MenuPlace = { left: number; bottom: number; width: number }

/** 菜单打开时量一次触发行，菜单放在 `place` 算出来的地方；量完才放出菜单，第一帧就在位 */
function createMenuPlace(open: () => boolean, trigger: () => ViewRef | undefined, place: (row: Frame) => MenuPlace) {
  const at = signal<MenuPlace>({ left: 0, bottom: 0, width: 0 })
  const placed = signal(false)
  effect(() => {
    placed.set(false)
    if (!open()) return
    untracked(() => trigger()?.measure().then((frame) => {
      if (!frame || !untracked(open)) return
      at.set(place({ x: frame.pagePosition.x, y: frame.pagePosition.y, width: frame.bounds.size.width, height: frame.bounds.size.height }))
      placed.set(true)
    }, () => {}))
  })
  return { at, shown: () => open() && placed() }
}

export type SidebarAccountProps = {
  /** 头像，带状态点。`inMenu` 为真时画在菜单底行：用 24 的头像，不再挂 testID（两份会同时在） */
  avatar: (inMenu: boolean) => JSX.Element
  /** 名字 */
  name: string
  /** 名字下面一行：状态与时长，几段时传数组，段间画分隔圆点；连接断了写原因 */
  status: PartedText
  /**
   * 那一行的语气，`warning` 是连接中断这类要留意的。`muted` 是 neutral 的旧名
   * @default 'neutral'
   */
  statusTone?: 'neutral' | 'warning' | 'muted'
  /** 不给就跟着外面的 `Sidebar`。`collapsed` 收成一颗圆头像 */
  variant?: SidebarPartVariant
  /** @deprecated 用 `variant="collapsed"`，或者不写、跟着外面的 `Sidebar` */
  collapsed?: boolean
  /** @deprecated 不用给：菜单的宽按这一行量 */
  width?: number
  /** @deprecated 不用给：跟着外面的 `Sidebar` */
  rail?: boolean
  /** 账号菜单开着没有 */
  open: boolean
  /** 按下这一行：打开菜单 */
  onPress: () => void
  /** 收起菜单：选了一项、点外面、按 Esc、点底行 */
  onClose: () => void
  /** 菜单的内容，写法同 `GrowMenu` 的 `items` */
  items: readonly GrowMenuEntry[]
  /** 读屏名，要带上看得见的名字（「林嘉怡，账号操作」）；这一行和菜单底行共用 */
  accessibilityLabel: string
  /** 收成圆头像时的悬停提示；展开着不显示，名字就在旁边 */
  tooltip?: string
  /** 根节点的布局类 */
  class?: string
  /** 触发行的 testID */
  testID?: string
  /** 菜单面板的 testID */
  menuTestID?: string
  /** 菜单底行的 testID */
  closeTestID?: string
  /** 状态那一行字的 testID */
  statusTestID?: string
}

/**
 * 侧栏最底下的账号入口（ADR 0028）：展开时是 40 高的整行（头像、名字、状态），收起时是一颗圆头像，图标栏里 36、别处 32。
 * 两种样子头像不动，中心和导航图标在同一条竖线上。按下从这一行原地长出账号菜单，菜单底行的头像、名字压在原来的位置上；
 * 收起后焦点回到这一行。它自己单独占一个 Tab 停靠点
 */
export function SidebarAccount(props: SidebarAccountProps) {
  const collapsed = createCollapsed(props)
  const inRail = SidebarRail()
  const rail = () => props.rail ?? inRail
  // 名字和状态那层不接指针，放不下时全文挂在触发行上
  const fullName = fullText(() => props.name)
  const statusClipped = signal(false)
  let trigger: ViewRef | undefined
  addStop(() => trigger)
  /** 这次是键盘（Enter / Space）打开的：菜单打开后焦点落到第一行 */
  const byKeyboard = signal(false)
  const warning = () => props.statusTone === 'warning'
  const menu = createMenuPlace(() => props.open, () => trigger, (row) => ({
    // 底行头像的中心离面板左缘 21（边 1 + 内缩 6 + 28 的头像格的一半），底行的中线离面板下缘 25（边 1 + 48 的一半）
    left: row.x + (collapsed() ? row.width / 2 : 16) - 21,
    bottom: windowSize().height - row.y - row.height / 2 - 25,
    // 展开时左右各比这一行多 5：底行的焦点底和这一行同宽
    width: Math.max(collapsed() ? 0 : row.width + 10, SIDEBAR_ACCOUNT_MENU_MIN_WIDTH),
  }))
  return (
    <View class={`h-10 justify-center ${props.class ?? ''}`}>
      <View
        role="button"
        testID={props.testID}
        ref={(node) => (trigger = node)}
        accessibilityLabel={props.accessibilityLabel}
        accessibilityState={{ expanded: props.open }}
        tooltip={textTooltip(collapsed() ? props.tooltip : fullName.truncated() || statusClipped() ? joinText([props.name, ...textParts(props.status)]) : undefined, 'right')}
        onPress={(e) => {
          byKeyboard.set(e.clickCount === 0)
          props.onPress()
        }}
        // 键盘焦点环画在行内（inset）：和导航行同一种环；外环会被侧栏卡的裁切与相邻行切掉，只剩四个角（2026-12-01 用户审查）
        class={`flex-row items-center pl-1 ${TRANSITION.state} ${FOCUS_OUTLINE_SIDEBAR} ${POINTER}`}
        classList={{
          [TOUCH ? 'w-11 h-11 rounded-full justify-center' : rail() ? 'w-9 h-9 rounded-full' : 'w-8 h-8 rounded-full']: collapsed(),
          'w-full h-10 rounded-lg': !collapsed(),
          'hover:bg-chrome-hover active:bg-chrome-press': !props.open,
          'bg-chrome-press': props.open,
        }}
      >
        {props.avatar(false)}
      </View>
      <View
        class="absolute left-9 right-0 top-0 bottom-0 pr-2 justify-center"
        style={{ ...underlayFade(collapsed()), pointerEvents: 'none' }}
      >
        <Text class={`truncate ${TEXT_SIZE.body} font-medium text-sidebar-foreground`} onTextLayout={fullName.onTextLayout}>{props.name}</Text>
        <SeparatedText testID={props.statusTestID} class={`truncate ${TEXT_SIZE.small} tabular-nums`} classList={{ 'text-warning-text': warning(), 'text-muted-foreground': !warning() }} onTruncate={(clipped) => statusClipped.set(clipped)} parts={props.status} />
      </View>
      <GrowMenu
        testID={props.menuTestID}
        returnFocus={() => trigger}
        focusFirst={byKeyboard()}
        open={menu.shown()}
        onClose={() => props.onClose()}
        items={props.items}
        left={menu.at().left}
        bottom={menu.at().bottom}
        width={menu.at().width}
        footer={
          <GrowMenuFooter
            testID={props.closeTestID}
            accessibilityLabel={props.accessibilityLabel}
            leading={props.avatar(true)}
            title={props.name}
            subtitle={props.status}
            subtitleTone={warning() ? 'warning' : 'neutral'}
            onPress={() => {
              props.onClose()
              trigger?.focus()
            }}
          />
        }
      />
    </View>
  )
}

export type SidebarStatusEntryMenu = {
  /** 菜单开着没有 */
  open: boolean
  /** 收起菜单：选了一项、点外面、按 Esc、点底行 */
  onClose: () => void
  /** 菜单的内容，写法同 `GrowMenu` 的 `items` */
  items: readonly GrowMenuEntry[]
  /** 菜单面板的 testID */
  testID?: string
  /** 菜单底行的 testID；底行和入口同位同内容，按下收起 */
  closeTestID?: string
}

export type SidebarStatusEntryProps = {
  /** 看得见的名字（「电话」）。只剩图标时不显示 */
  label: string
  /** 读屏名，带上当前状态（「电话，香港热线，在线」，用 `joinText` 连）；只剩图标时也是悬停提示。不给用 `label` */
  accessibilityLabel?: string
  /** @deprecated 名字用 `label`，读屏名用 `accessibilityLabel`；给了 `title` 时它是看得见的名字，`label` 当读屏名 */
  title?: string
  /** 行首的图标 */
  icon: IconName
  /**
   * 不给就跟着外面的 `Sidebar`。后三种都只剩图标：
   * `collapsed` 是收起的样子；`ringing` 有来电，铺成功色的淡底；`solid` 要人马上处理，铺主色实底
   * @default 'default'
   */
  variant?: 'default' | 'collapsed' | 'ringing' | 'solid'
  /** @deprecated 用 `variant="collapsed"`，或者不写、跟着外面的 `Sidebar` */
  collapsed?: boolean
  /**
   * 图标的颜色，`success` 是通话已接通。旧值 `default` 同 neutral、`connected` 同 success，`inverse`、`ringing` 同 `variant` 的 solid、ringing
   * @default 'neutral'
   */
  tone?: 'neutral' | 'success' | 'default' | 'connected' | 'ringing' | 'inverse'
  /** 它打开的浮层开着没有（菜单以外的，例如收起时的通话条）；菜单的开合由 `menu.open` 报 */
  expanded?: boolean
  /** 按不动：整行变淡，读屏报不可用；原因写在 `trailing` 里 */
  disabled?: boolean
  /** 行尾的状态文字或计时，只在展开时显示，不能点。`inMenu` 为真时画在菜单底行，不要再挂 testID */
  trailing?: (inMenu: boolean) => JSX.Element
  /** 行尾常驻的一个操作（`IconButton` 的 xs），自己单独接指针和焦点；只在展开时显示，菜单开着时被盖住 */
  action?: JSX.Element
  /** @deprecated 收起时放图标加状态点，计时写进 `accessibilityLabel`。还在用时，放不进格子就退回图标 */
  leading?: JSX.Element
  /** 图标右下角的状态点，用 `PresenceDot` 的 `variant="overlay" size="sm"`。`inMenu` 为真时画在菜单底行，不要再挂 testID */
  overlay?: JSX.Element | ((inMenu: boolean) => JSX.Element)
  /** 按下入口。放进 `Popover` 当触发器时，在这里改它的 `open`，鼠标和回车都从这里走 */
  onPress?: () => void
  /** 按下从这一行原地长出的菜单 */
  menu?: SidebarStatusEntryMenu
  /** 拿到入口的按钮：给别的浮层当锚点，或用代码把焦点送过来 */
  viewRef?: (node: ViewRef) => void
  /** 根节点的布局类 */
  class?: string
  /** 入口按钮的 testID；那一块底是 `${testID}-surface` */
  testID?: string
}

/** 图标和右下角的状态点。点往外挪 5：8 的点连 1.5 的圈只压住耳机的 6%，还挨着图标 */
function StatusGlyph(props: { icon: IconName; color: ColorToken; overlay?: JSX.Element; rail: boolean }) {
  return (
    <View class={TOUCH ? 'w-4.5 h-4.5' : props.rail ? 'w-5 h-5' : 'w-4 h-4'}>
      <Icon name={props.icon} size={TOUCH ? 18 : props.rail ? RAIL_ICON : 16} color={props.color} />
      <View class="absolute -right-1.25 -bottom-1.25" style={{ pointerEvents: 'none' }}>{props.overlay}</View>
    </View>
  )
}

/**
 * 侧栏里带状态的入口（电话）：和导航项同形，展开时 32 高一行，行尾是状态文字和一个常驻操作；收起时只剩图标，右下角叠状态点。
 * 给了 `menu` 就像 `SidebarAccount` 一样从这一行原地长出菜单，菜单底行压在这一行上。它自己单独占一个 Tab 停靠点
 */
export function SidebarStatusEntry(props: SidebarStatusEntryProps) {
  const layout = SidebarLayout()
  const variant = () => {
    if (props.variant) return props.variant
    if (props.tone === 'inverse') return 'solid'
    if (props.tone === 'ringing') return 'ringing'
    return (props.collapsed ?? layout() !== 'default') ? 'collapsed' : 'default'
  }
  const collapsed = () => variant() !== 'default'
  const railCell = SidebarRail() && !TOUCH
  /** 图标栏里能按的是 36，看得见的底是居中的 32，和导航项一样 */
  const tile = () => railCell && collapsed()
  const name = () => props.title ?? props.label
  const spokenName = () => props.accessibilityLabel ?? props.label
  let button: ViewRef | undefined
  addStop(() => button)
  const hovered = signal(false)
  // 只在收起时读 leading：展开着不建看不见的子树
  const leading = slot(() => (collapsed() ? props.leading : undefined))
  const leadingWidth = signal(0)
  const action = slot(() => props.action)
  const overlay = (inMenu: boolean) => {
    const dot: unknown = props.overlay
    return (typeof dot === 'function' ? (dot as (inMenu: boolean) => JSX.Element)(inMenu) : dot) as JSX.Element
  }
  const cellWidth = TOUCH ? 44 : railCell ? RAIL_CELL : 32
  const cell = TOUCH ? 'w-11' : railCell ? 'w-9' : 'w-8'
  const wordsLeft = TOUCH ? 'left-11' : railCell ? 'left-9' : 'left-8'
  const leadingFits = () => present(leading()) && leadingWidth() <= cellWidth
  const fullWidth = signal(0)
  const actionWidth = signal(0)
  const open = () => props.menu?.open === true || props.expanded === true
  const plain = () => variant() === 'default' || variant() === 'collapsed'
  /** 悬停、按下要有反应：没打开、也没禁用 */
  const live = () => !open() && props.disabled !== true
  /** 这次是键盘（Enter / Space）打开的：菜单打开后焦点落到第一行 */
  const byKeyboard = signal(false)
  const menu = createMenuPlace(() => props.menu?.open === true, () => button, (row) => ({
    // 面板有 1pt 的边，底行要压在这一行上，四边各退 1
    left: row.x - 1,
    bottom: windowSize().height - row.y - row.height - 1,
    width: Math.max(collapsed() ? 0 : row.width, SIDEBAR_ACCOUNT_MENU_MIN_WIDTH) + 2,
  }))
  const iconColor = (): ColorToken => {
    if (variant() === 'solid') return 'primary-foreground'
    if (variant() === 'ringing' || props.tone === 'success' || props.tone === 'connected') return 'success-text'
    return open() || hovered() ? 'foreground' : 'text-secondary'
  }
  /** 名字和行尾的状态。入口和菜单底行画同一份，打开时字不挪位 */
  const words = (inMenu: boolean) => (
    <View
      class={`absolute ${wordsLeft} top-0 bottom-0 pr-2 flex-row items-center gap-2`}
      classList={{ 'right-0': inMenu === collapsed(), invisible: !inMenu && menu.shown() }}
      style={{ ...(inMenu ? {} : underlayFade(collapsed())), pointerEvents: 'none', width: inMenu === collapsed() || fullWidth() <= cellWidth ? undefined : fullWidth() - cellWidth }}
    >
      <Text class={`shrink-0 ${TEXT_SIZE.body}`} classList={{ 'text-foreground': open() || hovered(), 'text-text-secondary': !open() && !hovered() }}>{name()}</Text>
      <View class="flex-1 min-w-0 items-end justify-center">{props.trailing?.(inMenu)}</View>
      {/* 行尾操作真占了宽才让位：没有内容时 0 宽的占位也会吃掉一个间距，行尾文字就对不齐 */}
      <If when={!collapsed() && present(action()) && actionWidth() > 0}>
        <View style={{ width: actionWidth() }} />
      </If>
    </View>
  )
  return (
    <View
      class={`${TOUCH ? 'h-11' : tile() ? 'h-9' : 'h-8'} relative ${props.class ?? ''}`}
      classList={{ [cell]: collapsed(), 'opacity-40': props.disabled === true }}
      onLayout={(e) => {
        if (!collapsed()) fullWidth.set(e.bounds.size.width)
      }}
    >
      <View
        role="button"
        testID={props.testID}
        ref={(node) => {
          button = node
          props.viewRef?.(node)
        }}
        accessibilityLabel={spokenName()}
        disabled={props.disabled}
        accessibilityState={{ expanded: open(), disabled: props.disabled }}
        tooltip={textTooltip(collapsed() && !open() ? spokenName() : undefined, 'right')}
        // 没给 onPress 也没给菜单时不接按下，鼠标的按下照旧传给外面的 Popover
        focusable
        onPress={
          props.onPress || props.menu
            ? (e) => {
                byKeyboard.set(e.clickCount === 0)
                props.onPress?.()
              }
            : undefined
        }
        onMouseEnter={() => hovered.set(props.disabled !== true)}
        onMouseLeave={() => hovered.set(false)}
        class={`group h-full rounded-(--r-detail-lg) flex-row items-center ${variant() === 'solid' ? FOCUS_HOST : FOCUS_OUTLINE_SIDEBAR} ${POINTER}`}
        classList={{
          // 面板和入口的圆角不同，菜单放出来后藏起入口；它还占着位置，用来归还焦点和定位
          invisible: menu.shown(),
          [cell]: collapsed(),
          'w-full': !collapsed(),
          // scale-allow: 图标在格里居中的左内缩：桌面 (32 − 16) / 2 = 8，手机 (44 − 18) / 2
          [TOUCH ? 'pl-[13px]' : 'pl-2']: !leadingFits(),
          'justify-center': leadingFits(),
        }}
      >
        <View
          testID={props.testID ? `${props.testID}-surface` : undefined}
          class={`absolute ${tile() ? 'inset-0.5 rounded-(--r-detail-md)' : 'inset-0 rounded-(--r-detail-lg)'} ${TRANSITION.color} ${variant() === 'solid' ? FOCUS_OUTLINE_PART : ''}`}
          classList={{
            'group-hover:bg-chrome-hover group-active:bg-chrome-press': plain() && live(),
            'bg-chrome-press': plain() && open(),
            'bg-success/15': variant() === 'ringing' && !open(),
            'group-hover:bg-success/24 group-active:bg-success/32': variant() === 'ringing' && live(),
            'bg-success/32': variant() === 'ringing' && open(),
            'bg-primary': variant() === 'solid' && !open(),
            'group-hover:bg-primary-hover group-active:bg-primary-pressed': variant() === 'solid' && live(),
            'bg-primary-pressed': variant() === 'solid' && open(),
          }}
          style={{ pointerEvents: 'none' }}
        />
        <If when={!leadingFits()}><StatusGlyph icon={props.icon} color={iconColor()} overlay={overlay(false)} rail={tile()} /></If>
        <If when={present(leading())}>
          {/* 先量宽：放不进格子的不显示，换成图标 */}
          <View classList={{ absolute: !leadingFits(), invisible: !leadingFits() }} onLayout={(e) => leadingWidth.set(e.bounds.size.width)}>
            {leading() as JSX.Element}
          </View>
        </If>
      </View>
      {words(false)}
      <If when={present(action()) && !collapsed() && !menu.shown()}>
        <View class="absolute right-1.5 top-0 bottom-0 justify-center" onLayout={(e) => actionWidth.set(e.bounds.size.width)}>
          {action() as JSX.Element}
        </View>
      </If>
      <If when={props.menu !== undefined}>
        <GrowMenu
          testID={props.menu?.testID}
          returnFocus={() => button}
          focusFirst={byKeyboard()}
          open={menu.shown()}
          onClose={() => props.menu?.onClose()}
          items={props.menu?.items ?? []}
          left={menu.at().left}
          bottom={menu.at().bottom}
          width={menu.at().width}
          footer={
            <GrowMenuTrigger
              testID={props.menu?.closeTestID}
              accessibilityLabel={spokenName()}
              expanded
              variant="footer"
              // 图标栏里收起的入口是 36 格、20 图标：底行同高同图标，打开时盖在原位不跳
              size={tile() ? 'lg' : 'md'}
              inset={TOUCH ? 13 : 8}
              onPress={() => props.menu?.onClose()}
            >
              <StatusGlyph icon={props.icon} color="foreground" overlay={overlay(true)} rail={tile()} />
              {words(true)}
            </GrowMenuTrigger>
          }
        />
      </If>
    </View>
  )
}
