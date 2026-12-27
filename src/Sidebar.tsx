import { Text, View, cleanup, context, createMotion, effect, keymap, reduceMotion, signal, untracked, windowSize } from 'nsh'
import { Button as BaseButton, Collapsible } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { controlHeight } from './controlMetrics'
import { Icon, filledIcon } from './Icon'
import { BadgeOverlay } from './Badge'
import { RAIL_ICON, SidebarRail } from './sidebarRail'
import { Chevron, SPRING, underlayFade, POINTER } from './motion'
import { DURATION, EASE } from './motionTokens'
import { GrowMenu, GrowMenuFooter, GrowMenuTrigger } from './GrowMenu'
import type { GrowMenuEntry } from './GrowMenu'
import type { ColorToken, IconName } from './Icon'
import { textTooltip } from './HelpTip'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { present, slot } from './slot'
import { SeparatedText } from './SeparatorDot'
import type { PartedText } from '../text'

/** 卡内导航栏的宽：224（ADR 0027，参照 Panelo dashboard-pages-7；Panelo 的应用类模板侧栏都是固定宽） */
export const SIDEBAR_WIDTH = 224
/**
 * 图标栏（rail）的宽 64：一列 36 见方的图标钮居中（两侧各 14）、图标 20、间距 4，上下内边距 10；不带名字，名字在悬停提示里（弹在右侧，离 8）。
 * 2026-12-15 用户：32 钮、16 图标比 macOS 新潮应用（Slack、Linear、Arc 的图标栏 36–40、图标 18–20）小一号，整栏显得拘谨；栏宽不变，红绿灯与内容左缘不动
 * 比 Panelo dashboard-pages-16 的 56 宽 8：macOS 26 的红绿灯共宽约 60（x 12 起，右缘约 71），红绿灯整组要落在图标栏这一列的正上方，
 * 内容卡里页面内容的左缘 64 + 16 = 80 也离红绿灯够远（2026-12-02 真窗口实测；顶栏不再放页面标题，ADR 0030）
 */
export const SIDEBAR_RAIL_WIDTH = 64
/** 卡内导航栏收起后的宽 48：一列 32 的图标钮，两侧各 8（与展开时项的左缩进同一个数，收起时图标不挪位；Panelo sidebars-1 收起是 52） */
export const SIDEBAR_COLLAPSED_WIDTH = 48
/** 整栏收起（collapsedAs="hidden"）的宽度动画走完要的时间，留了余量 */
const HIDE_SETTLE_MS = 400
/** 图标栏一格：36 见方、图标 20，图标在格里居中，左内缩 (36 − 20) / 2 = 8，与 32 格的 16 图标同一个内缩 */
const RAIL_CELL = 36

export type SidebarProps = {
  /**
   * 图标栏：宽 64 的一列图标直接坐在窗口底色上，没有展开态——名字在悬停提示里（弹在图标右侧）。
   * 应用的全局导航用它（ADR 0029，Panelo dashboard-pages-16）；里面的项、组、坐席入口给 `collapsed`
   */
  rail?: boolean
  /** 卡内导航栏的宽（不是图标栏时），默认 224 */
  width?: number
  /**
   * 卡内导航栏收成一列图标（宽 48，Panelo sidebars-1）：里面的组与项同样给 `collapsed`，名字淡出、悬停提示里给名字。
   * 收起 / 展开由调用方在改状态前 `animateLayout('spatial')`，侧栏右边的内容跟着让位；导航内容固定为展开宽、不随宽度重排
   */
  collapsed?: boolean
  /**
   * 收起成什么样：icons 是 48 宽的一列图标；hidden 整栏收到 0 宽，Tab 和读屏都进不去，适合全是文字行的二级导航。
   * hidden 时里面的组与项不要给 `collapsed`，展开后滚动位置、分组开合都还在；打开它的按钮放在栏外
   * @default 'icons'
   */
  collapsedAs?: 'icons' | 'hidden'
  /** 卡内导航栏顶部的一段（标题、搜索），由调用方给 */
  header?: JSX.Element
  testID?: string
  children?: JSX.Element
}

/**
 * 每个 Sidebar 实例的方向键分组：里面的 SidebarItem 没给 navGroup 时用它。原先默认都叫 'sidebar'，
 * 同一窗口里有两个侧栏时（画廊示例、将来的设置页）↓ 会从一个侧栏的末项跳进另一个侧栏（2026-11-27 组件交互复评）
 */
const SidebarNavGroup = context<string | undefined>(undefined)
let sidebarSeq = 0

/**
 * 侧栏，两种（ADR 0029）：
 * - `rail`：应用的图标栏，窗口底色上一列图标，没有展开态；
 * - 默认：内容卡里的二级导航栏（Panelo dashboard-pages-16 卡内那一栏），不画卡、不留边，定宽，由调用方在它右边画一条结构线。
 * ADR 0028 的浮起侧栏卡（展开 224 / 收起 48、拖右缘调宽、收起时让位给红绿灯）随 ADR 0029 作废，2026-12-02 删掉
 */
export function Sidebar(props: SidebarProps) {
  const navGroup = `sidebar-${++sidebarSeq}`
  const rail = () => props.rail === true
  // 有没有 header 决定第一项留不留顶距：判断与渲染用同一份（slot.ts）
  const header = slot(() => props.header)
  const hidden = () => props.collapsed === true && props.collapsedAs === 'hidden' && !rail()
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
    return props.collapsed ? SIDEBAR_COLLAPSED_WIDTH : props.width ?? SIDEBAR_WIDTH
  }
  return (
    <SidebarNavGroup.Provider value={navGroup}>
      <View
        testID={props.testID}
        class="relative h-full"
        classList={{ 'overflow-hidden': !rail(), invisible: gone() }}
        accessibilityElementsHidden={hidden()}
        style={{ width: width(), pointerEvents: hidden() ? 'none' : 'auto' }}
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
            <SidebarRail.Provider value={rail()}>{props.children}</SidebarRail.Provider>
          </View>
        </View>
      </View>
    </SidebarNavGroup.Provider>
  )
}

export type SidebarGroupProps = {
  title?: string
  /** 给了图标：组标题画成和侧栏项一样的一行（图标 + 名字 + 箭头），子页（SidebarItem nested）挂在图标竖中线上的虚线导轨下（Panelo dashboard-pages-12）；不给是 12 号的分组小标题 */
  icon?: IconName
  /** 侧栏收成图标栏：不显示组标题，组内项照常显示 */
  collapsed?: boolean
  /** 这一组靠侧栏底部（图标栏下面那组：电话、通知、设置、坐席头像），上面空出来的高度留给它之前的组 */
  end?: boolean
  /** 当前项的选中底在组内的项之间滑（默认）；false：直接落位，没有任何过渡（切页频繁的导航，或不是并列导航页的一组） */
  slide?: boolean
  /** 组标题可点开合（网页版导航面板的分支） */
  collapsible?: boolean
  /** 受控开合；不给就用内部状态，默认展开 */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** 开合按钮的无障碍名与 tooltip，由调用方给文案（库不碰 i18n） */
  expandLabel?: string
  collapseLabel?: string
  testID?: string
  children?: JSX.Element
}

export type SidebarSeparatorProps = { testID?: string }

/**
 * 组内的分隔线：图标栏里是居中的 12 宽短线（Panelo dashboard-pages-16 图标栏的 h-px w-3），上下各 4；
 * 展开的侧栏里是一条与行同宽的结构线，左右缩进与行的圆角底对齐
 */
export function SidebarSeparator(props: SidebarSeparatorProps) {
  const rail = SidebarRail()
  // 纯装饰：NSH 没有 separator 角色，读屏跳过（accessibilityElementsHidden）
  return <View testID={props.testID} accessibilityElementsHidden class="h-px my-1" classList={{ 'self-center w-3 bg-segmented-separator': rail, 'mx-2 self-stretch bg-border': !rail }} />
}

/** 一组侧栏项：组标题 12 medium；可折叠时标题是按钮，带 chevron 与 expanded 状态；侧栏收起时不显示组标题 */
export function SidebarGroup(props: SidebarGroupProps) {
  const rail = SidebarRail()
  const scope = { key: Symbol('sidebar-group'), slide: props.slide !== false }
  const inner = signal(props.defaultOpen ?? true)
  const isOpen = () => props.open ?? inner()
  const toggle = () => {
    const next = !isOpen()
    if (props.open === undefined) inner.set(next)
    props.onOpenChange?.(next)
  }
  const label = () => (isOpen() ? props.collapseLabel : props.expandLabel) ?? props.title ?? ''
  const hovered = signal(false)
  const sectionToggle = () => (
            <View
              role="button"
              testID={props.testID ? `${props.testID}-toggle` : undefined}
              accessibilityLabel={label()}
              accessibilityState={{ expanded: isOpen() }}
              tooltip={textTooltip(label())}
              focusable={props.collapsed === true ? false : undefined}
              onPress={toggle}
              class={`h-(--control-h-md) px-2 rounded-(--r-detail-lg) flex-row items-center gap-1 ${TRANSITION.color} hover:bg-chrome-hover active:bg-chrome-press focus-visible:ring-[1.5px] focus-visible:ring-inset focus-visible:ring-sidebar-ring ${POINTER}`}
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
    <SelectionScope.Provider value={scope}>
    <Collapsible
      testID={props.testID}
      class={`${TOUCH || props.collapsed === true ? 'gap-1' : 'gap-px'} ${props.end ? 'mt-auto' : ''}`}
      open={props.collapsed === true || !props.collapsible || isOpen()}
      reveal
      revealSpring={SPRING.glide}
      // 两态同一个间距：收起 / 展开时图标纵向不动
      content={
        <If when={props.icon && props.collapsed !== true} else={<View class={TOUCH || props.collapsed === true ? 'gap-1' : 'gap-px'} classList={{ 'items-center': rail }}>{props.children}</View>}>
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
          accessibilityElementsHidden={props.collapsed === true}
          style={{ height: props.collapsed ? 0 : controlHeight('md'), marginBottom: props.collapsed ? -4 : 0, ...underlayFade(props.collapsed === true), pointerEvents: props.collapsed ? 'none' : 'auto' }}
        >
          <If
            when={props.collapsible}
            else={<Text style={{ height: controlHeight('md', 32), lineHeight: controlHeight('md', 32) }} class={`px-2 ${TEXT_SIZE.small} font-medium text-muted-foreground`}>{props.title}</Text>}
          >
            <If when={props.icon} else={sectionToggle()}>
              {(icon) => (
                <View
                  role="button"
                  testID={props.testID ? `${props.testID}-toggle` : undefined}
                  accessibilityLabel={props.title}
                  accessibilityState={{ expanded: isOpen() }}
                  focusable={props.collapsed === true ? false : undefined}
                  onPress={toggle}
                  onMouseEnter={() => hovered.set(true)}
                  onMouseLeave={() => hovered.set(false)}
                  class={`h-(--control-h-md) ${TOUCH ? 'pl-3' : 'pl-2'} pr-2 rounded-(--r-detail-lg) flex-row items-center gap-2 ${TRANSITION.color} hover:bg-chrome-hover active:bg-chrome-press focus-visible:ring-[1.5px] focus-visible:ring-inset focus-visible:ring-sidebar-ring ${POINTER}`}
                >
                  <Icon name={icon()} size={TOUCH ? 18 : 16} color="muted-foreground" />
                  {/* 文字颜色直接换，不过渡：Text 颜色过渡的第一帧要 5–36ms（FINDINGS 142） */}
                  <Text class={`flex-1 truncate ${TEXT_SIZE.body}`} classList={{ 'text-foreground': hovered(), 'text-text-secondary': !hovered() }}>
                    {props.title}
                  </Text>
                  <Chevron open={isOpen()} size={12} color="muted-foreground" />
                </View>
              )}
            </If>
          </If>
        </View>
      </If>
    </Collapsible>
    </SelectionScope.Provider>
  )
}

export type SidebarItemProps = {
  /** 不给就是纯文字行：文字与不带图标的组标题左缘对齐（二级导航里没有图标的叶子） */
  icon?: IconName
  label: string
  /** 纯文字行在侧栏收成一列图标时显示的一两个字，默认取 label 的第一个字；完整名字在悬停提示里 */
  shortLabel?: string
  /** 当前项（导航里正在看的这一页）：中性底 + 500 字重，读屏报 current=page。不参与选中的项（弹层触发器）不传 */
  selected?: boolean
  /**
   * 已弃用，改用 selected（component-standard §1：当前项一律叫 selected，不用 active）；两者都给时以 selected 为准。
   * @deprecated 用 `selected`
   */
  active?: boolean
  /** 作为弹层触发器时的展开态：按下底常亮，读屏报 expanded；不是当前页，不要同时给 selected */
  expanded?: boolean
  collapsed?: boolean
  /** 读屏名；不给时用 label */
  accessibilityLabel?: string
  /** 行尾的计数、在线点或外链标记；收起时叠在图标右上角。图标标记读屏读不到，含义要一起写进 accessibilityLabel */
  trailing?: JSX.Element
  /** sm / default / lg：桌面 28 / 32 / 48，手机 44 / 48 / 56
   * @default 'default'
   */
  size?: 'sm' | 'default' | 'lg'
  onPress?: () => void
  /**
   * ↑↓ 走到这一项时直接打开它（onPress），像 Finder 侧栏；不给时只移动焦点，回车才打开。
   * 打开要拉数据的导航（会话页、看板）别开：按住方向键扫过会连发请求
   */
  arrowActivates?: boolean
  /** 双栏浏览：焦点在这一项时按 →，进入它对应的正文；没给时不接管 → */
  onEnterContent?: () => void
  /**
   * 整组只算一个 Tab 停点：焦点在任一项上时 Tab 交给 next、Shift+Tab 交给 previous，不再逐项走完。
   * NSH 没有 tabIndex=-1（FINDINGS 76），各项仍可聚焦，这里在键盘层面做成 roving 的效果。
   */
  tabOut?: { next?: () => void; previous?: () => void }
  /** 方向键在哪一组项之间走（同一个侧栏的项给同一个名字），默认 `sidebar` */
  navGroup?: string
  /** 挂在 SidebarGroup（给了 icon 的可折叠组）下面的子页：不画图标，左侧导轨上挂一个圆点，当前页实心（Panelo dashboard-pages-12） */
  nested?: boolean
  /** 拿到这一项的按钮（焦点区域的入口：F6 进侧栏时落在当前页那一项） */
  buttonRef?: (node: ViewRef) => void
  testID?: string
}

/**
 * 当前项的选中底：一个选中底在项之间滑到新的当前项（NSH Design Guides「One selection, sliding」：画一个选中底滑过去，
 * 不是每项各自亮灭），240ms ease-in-out 的定时动画、不过冲。选中底画在各项自己里面、跟着行一起滚；新的一项从上一项此刻所在处滑过来，
 * 位置差用 measure() 的页面坐标量（已含滚动偏移）。2026-12-02 用户定回滑动；当初滑动「抖」的两个原因已经去掉：
 * 切页的重帧（Activity 保活、后台页面的每秒时钟暂停），以及按下的底与滑过来的底同时出现（图标栏的项按下不换底色，只缩图标）
 */
type SelectionLayer = {
  node: () => ViewRef | null
  offset: () => Promise<number>
  leftAt: number
  isShown: () => boolean
  /** 交接完成：藏起本项的选中底（连同本项还替它占着位置的上一项） */
  hide: () => void
}
const SELECTED = new Map<string | symbol, SelectionLayer>()
/** 选中底只在同一个 SidebarGroup 里滑：跨组（图标栏上面的导航与下面的通知、设置）直接落位，不跨过中间的空白；组可以整组不滑（slide={false}） */
const SelectionScope = context<{ key: symbol; slide: boolean } | null>(null)
/** 上一项离开当前项多久之内算「同一次切换」：只从刚刚还是当前项的那一项滑过来，久远的旧当前项不作起点 */
const SLIDE_HANDOFF_MS = 120
/** 离开当前项后没有接班的项来收走选中底时，最迟这么久自己藏起（接班的项在量位置途中被卸载这类意外） */
const HANDOFF_GIVE_UP_MS = 400

type NavEntry = { ref: () => ViewRef | null; open?: () => void; activates: () => boolean }
/** 各组挂着的侧栏项：焦点落在某一项时 ↑↓ / Home / End 在同组之间走 */
const NAV = new Map<string, Set<NavEntry>>()

/**
 * 同组的项按屏幕上的竖直位置排序（折叠分组里、被搜索过滤掉的项已卸载，不在表里）。
 * 量一次就缓存：侧栏项的先后不随滚动、换页变；有项挂上或卸下（搜索、折叠分组）时作废重量。
 * 每按一次都重量 40 多项会卡（网页上 measure 是异步的）
 */
const ORDER = new Map<string, NavEntry[]>()
async function navOrder(group: string): Promise<NavEntry[]> {
  const cached = ORDER.get(group)
  if (cached) return cached
  const entries = [...(NAV.get(group) ?? [])]
  const measured = await Promise.all(entries.map(async (entry) => ({ entry, box: await entry.ref()?.measure() })))
  const order = measured
    .filter((m): m is { entry: NavEntry; box: NonNullable<typeof m.box> } => !!m.box && m.box.bounds.size.height > 0)
    .sort((a, b) => a.box.pagePosition.y - b.box.pagePosition.y)
    .map((m) => m.entry)
  ORDER.set(group, order)
  return order
}

/** 按住方向键扫过时，焦点立刻跟着走，打开（切页）等停下 120ms 后只做一次：每一步都重建整页会卡 */
const OPEN_SETTLE_MS = 120
const openTimers = new Map<string, ReturnType<typeof setTimeout>>()

async function navStep(group: string, from: NavEntry, pick: (index: number, count: number) => number): Promise<void> {
  const order = await navOrder(group)
  if (order.length === 0) return
  const next = order[Math.max(0, Math.min(order.length - 1, pick(order.indexOf(from), order.length)))]
  if (!next || next === from) return
  const ref = next.ref()
  ref?.focus()
  ref?.reveal({ vertical: 'nearest', animated: false })
  if (!next.activates()) return
  clearTimeout(openTimers.get(group))
  openTimers.set(
    group,
    setTimeout(() => {
      openTimers.delete(group)
      next.open?.()
    }, OPEN_SETTLE_MS),
  )
}

/**
 * 侧栏项：侧栏浮在窗口材质上，hover `chrome-hover`、当前项 `chrome-press`（tokens.md §1.5，偏离 reui 的 sidebar-accent 实底），
 * 当前项不改字重（component-standard.md §6，字重变化会让宽度跳动），图标与文字用 `brand-text-chrome`（tokens.md §1.3）；当前项不挂 hover（NSH hover 替换底色，会变浅）。收起后只剩 36 见方图标 + tooltip。
 * 行 36（比 reui 32 松一档，跟看板 φ 留白同一密度），图标 18、文字 13 与正文同号：导航不比内容大（layout.md §1）
 */
export function SidebarItem(props: SidebarItemProps) {
  // 角标（trailing）在 SidebarItemBody 里只建一次，收起时挪到图标角：叠角与否经 BadgeOverlay 跟着 collapsed 走，不重建
  return (
    <BadgeOverlay.Provider value={() => props.collapsed === true}>
      <SidebarItemBody item={props} />
    </BadgeOverlay.Provider>
  )
}

function SidebarItemBody(wrapper: { item: SidebarItemProps }) {
  const props = wrapper.item
  /** 当前项：selected 优先，兼容已弃用的 active；undefined 表示这一项不参与选中 */
  const current = () => props.selected ?? props.active
  const rail = SidebarRail()
  const trailing = slot(() => props.trailing)
  /** 图标栏里的格固定 36（图标 20，栏宽 64 定死，不随密度）；卡内导航栏的行跟密度，收起仍是 32 */
  const railCell = rail && !TOUCH
  // 导轨宽度由侧栏布局决定。行高与选中底一起跟随密度。
  const height = () => {
    if (railCell && props.collapsed) return RAIL_CELL
    if (props.size === 'sm') return TOUCH ? Math.max(44, controlHeight('md')) : controlHeight('sm')
    if (props.size === 'lg') return controlHeight('lg') + (TOUCH ? 6 : 12)
    return controlHeight('md') + (TOUCH ? 4 : 0)
  }
  const cell = TOUCH ? 'w-11' : railCell ? 'w-9' : 'w-8'
  const collapsedWidth = TOUCH ? 44 : railCell ? RAIL_CELL : 32
  // 36pt 的可点击区域不变，选中与悬停只画在居中的 32pt 表面上。
  const tile = () => railCell && props.collapsed === true
  const hoverable = () => current() !== true && props.expanded !== true
  const hovered = signal(false)
  const nested = () => props.nested === true && props.collapsed !== true
  /** 没有图标、也不挂在导轨下：文字从行的左内缩开始 */
  const plain = () => props.icon === undefined && !nested()
  const shortLabel = () => props.shortLabel ?? [...props.label][0] ?? ''
  /** 展开时量到的整行宽：收起后行收成 36，文字层按它保持原宽，原地淡出不重排 */
  const fullWidth = signal(0)
  // 键盘：焦点在这一项上时 ↑↓ 走到上 / 下一项（到头停住，不回绕），Home / End 到首尾；焦点离开侧栏就交还方向键
  let button: ViewRef | null = null
  const entry: NavEntry = { ref: () => button, open: () => props.onPress?.(), activates: () => props.arrowActivates === true }
  const sidebarGroup = SidebarNavGroup()
  const group = () => props.navGroup ?? sidebarGroup ?? 'sidebar'
  let registered = ''
  const register = () => {
    const name = group()
    if (registered === name) return
    NAV.get(registered)?.delete(entry)
    ORDER.delete(registered)
    registered = name
    if (!NAV.has(name)) NAV.set(name, new Set())
    NAV.get(name)!.add(entry)
    ORDER.delete(name)
  }
  register()
  let unbind: (() => void) | null = null
  const release = () => {
    unbind?.()
    unbind = null
  }
  cleanup(() => {
    release()
    NAV.get(registered)?.delete(entry)
    ORDER.delete(registered)
  })
  /** 图标栏里按下时图标缩小一点（0.9）；减少动态效果时不缩。当前页不放大 */
  const iconMotion = () => rail && !reduceMotion()
  // 选中底：位移与显隐都走 motion。首次进入、减少动态效果时直接落位
  let layer: ViewRef | null = null
  const scope = SelectionScope()
  const selectionKey = () => scope?.key ?? group()
  const selection = createMotion({ initial: { translateY: 0, opacity: untracked(() => current() === true) ? 1 : 0 } })
  /** 这一项此刻是不是当前项的选中底（含正在量位置、正在滑的时候；AnimatedValue 读不到当前值，自己记） */
  let shown = untracked(() => current() === true)
  /** 离开当前项、选中底还亮着，等接班的项量完位置、亮出自己的选中底时再一起藏（量位置是异步的，先藏会空一两帧，读成闪） */
  let pendingHide = false
  /** 本项接班时替它占着位置的上一项：本项亮出选中底时收走它 */
  let held: SelectionLayer | undefined
  const mine: SelectionLayer = {
    node: () => layer,
    offset: async () => (await selection.translateY.stop()).value,
    leftAt: 0,
    isShown: () => shown,
    hide: () => {
      pendingHide = false
      selection.opacity.set(0)
      const prev = held
      held = undefined
      prev?.hide()
    },
  }
  const takeOver = (previous: SelectionLayer | undefined) => {
    const prev = held
    held = undefined
    prev?.hide()
    if (previous && previous !== mine) previous.hide()
  }
  effect(() => {
    const active = current() === true
    untracked(() => {
      const name = selectionKey()
      if (!active) {
        // 不删 SELECTED 里的自己：下一项变成当前时要从这里量起点（同一轮里本项往往先收到 active=false）
        if (shown) mine.leftAt = Date.now()
        shown = false
        // 选中底先留着：同一轮里接班的项会把 SELECTED 换成它自己，等它亮出选中底时收走本项；没人接班（当前项去了别的组）就在本轮结束时藏起
        pendingHide = true
        queueMicrotask(() => { if (pendingHide && SELECTED.get(name) === mine) mine.hide() })
        setTimeout(() => { if (pendingHide && current() !== true) mine.hide() }, HANDOFF_GIVE_UP_MS)
        return
      }
      pendingHide = false
      const previous = SELECTED.get(name)
      SELECTED.set(name, mine)
      // 只从刚刚还是当前项的那一项滑过来（同一次切换）：它此刻还显示着（新项先收到「是当前项」、旧项还没收到「不是了」），
      // 或刚离开不到 120ms；上一项早就不是当前项了（当前项先跑到了别的组）就直接落位。快速来回点时从它滑到一半的位置接着滑
      const handoff = previous !== undefined && previous !== mine && (previous.isShown() || Date.now() - previous.leftAt <= SLIDE_HANDOFF_MS)
      // 一变成当前项就算显示着：量位置是异步的，量完之前又被切走，也要记下离开的时刻，下一项才知道从这里滑（2026-12-02 用户：快速来回点偶现不滑）
      shown = true
      if (!handoff || scope?.slide === false || reduceMotion()) {
        selection.translateY.set(0)
        selection.opacity.set(1)
        takeOver(previous)
        shown = true
        return
      }
      // 先藏着量位置（量完才显示，避免先在终点闪一帧），再从上一项此刻所在处滑过来
      selection.opacity.set(0)
      // 上一项的选中底留到这边量完、亮出来的同一刻再藏，中间不空帧；再被切走时由下一项连它一起收走
      held = previous
      void (async () => {
        const [from, to, carried] = await Promise.all([previous.node()?.measure(), layer?.measure(), previous.offset()])
        if (SELECTED.get(name) !== mine) return
        const start = from && to ? from.pagePosition.y + carried - to.pagePosition.y : 0
        selection.translateY.set(Math.abs(start) < 2000 ? start : 0)
        selection.opacity.set(1)
        takeOver(undefined)
        shown = true
        void selection.translateY.timing(0, { duration: DURATION.base, easing: [...EASE.between] as [number, number, number, number] })
      })()
    })
  })
  cleanup(() => { if (SELECTED.get(untracked(selectionKey)) === mine) SELECTED.delete(untracked(selectionKey)) })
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
      class="relative"
      style={{ height: height() }}
      classList={{ [cell]: props.collapsed === true }}
      onLayout={(e) => {
        if (!props.collapsed) fullWidth.set(e.bounds.size.width)
      }}
      // 焦点进出这一项时挂 / 摘方向键导航（nsh/base 的 Button 不收 onFocus / onBlur，监听放在外层）
      onFocusIn={bindArrows}
      onFocusOut={release}
    >
      {/* 选中底（滑动的那一层）在按钮下面，宽高跟按钮一致 */}
      <View
        ref={(node) => (layer = node)}
        testID={props.testID ? `${props.testID}-selection` : undefined}
        class="absolute bg-chrome-press"
        classList={{
          'inset-0.5 rounded-(--r-detail-md)': tile(),
          'left-0 top-0 bottom-0 rounded-(--r-detail-lg)': !tile(),
          [cell]: !tile() && props.collapsed === true,
          'right-0': props.collapsed !== true,
        }}
        style={{ pointerEvents: 'none', ...selection.style }}
      />
      {/* 按下目标用 NSH 官方的 Button（nsh/base）：按下、键盘焦点、读屏角色由它负责，外观照旧由类名给 */}
      <BaseButton
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel ?? props.label}
        // 当前页用 aria-current（读屏读「当前页」）
        accessibilityState={{ current: current() === true ? 'page' : undefined, expanded: props.expanded }}
        tooltip={textTooltip(props.collapsed ? props.label : undefined, 'right')}
        ref={(node: ViewRef) => {
          button = node
          props.buttonRef?.(node)
        }}
        // 作为 Popover 触发器时不给 onPress：按钮自己接了按下，外层触发器就收不到。
        // 点了之后把焦点留在这一项上：接着按 ↑↓ 就能在侧栏里走
        onPress={
          props.onPress
            ? () => {
                props.onPress?.()
                button?.focus()
              }
            : undefined
        }
        // 选中底在下面那层滑动（见 SELECTED），按钮自身只给悬停与按下
        // 桌面图标栏的图形左缩进 = 按钮 2 + 内层 6，与二级导航的 8 相同。
        onMouseEnter={() => hovered.set(true)}
        onMouseLeave={() => hovered.set(false)}
        class={`group h-full ${tile() ? 'px-0.5' : TOUCH ? 'pl-3 pr-2' : 'px-2'} rounded-(--r-detail-lg) flex-row items-center ${current() === true || tile() ? '' : TRANSITION.color} focus-visible:ring-[1.5px] focus-visible:ring-inset focus-visible:ring-sidebar-ring ${POINTER}`}
        // 行本身不缩放（导航行，motion.tsx PRESS）；图标栏里只有图标缩放，见下
        classList={{
          // 图标栏在内层画悬停底，划过后立即清除。其余项只在非当前时渐变，避免与滑动选中底叠色。
          // 弹层打开时保留按下底，不再响应悬停。
          'hover:bg-chrome-hover': !tile() && hoverable(),
          // 参与选中的导航项按下不换底色：选中底马上滑过来，按下的底和它同时出现读成抖动（图标栏同理，只缩图标）。
          // 不参与选中的项（弹层触发器这类，没有 active）照旧按下换底
          'active:bg-chrome-press': current() === undefined && !rail,
          // 弹层触发器（通知铃铛）展开时：按下底常亮，和当前页的滑动选中底分开（展开的弹层不是「当前页」）
          'bg-chrome-press': !tile() && props.expanded === true && current() !== true,
          [cell]: props.collapsed === true,
          'w-full': props.collapsed !== true,
        }}
      >
        {/* 图标栏的当前页用 selection-indicator 和实心版图形，悬停提到前景色。展开行的图标保持 muted，子页用导轨圆点。 */}
        <View
          classList={{
            'opacity-0': nested(),
            'w-8 h-8 items-center justify-center rounded-(--r-detail-md)': tile(),
            'group-hover:bg-chrome-hover': tile() && hoverable(),
            'bg-chrome-press': tile() && props.expanded === true && current() !== true,
          }}
        >
          {/* 图标栏的图标只在按下时缩到 0.9，150ms 无过冲；当前页与悬停不放大（sidebars-1）。只缩图标，角标不跟着缩。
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
                <If when={props.collapsed}>
                  {/* 和图标占同一个位置、同一套颜色；负外边距让两个字也居中，不把格子撑开 */}
                  <View class={`${TOUCH ? 'w-4.5' : 'w-4'} h-4 items-center justify-center`}>
                    <Text testID={props.testID ? `${props.testID}-short` : undefined} class={`-mx-2 text-center ${TEXT_SIZE.small} font-medium`} classList={{ 'text-foreground': current() === true || hovered() || props.expanded === true, 'text-text-secondary': !(current() === true || hovered() || props.expanded === true) }}>
                      {shortLabel()}
                    </Text>
                  </View>
                </If>
              }
            >
              {(icon) => (
                <Icon
                  name={tile() && current() === true ? filledIcon(icon()) : icon()}
                  size={TOUCH ? 18 : tile() ? RAIL_ICON : props.collapsed ? 17 : 16}
                  color={props.collapsed ? (current() ? 'selection-indicator' : hovered() || props.expanded === true ? 'foreground' : 'text-secondary') : 'muted-foreground'}
                />
              )}
            </If>
          </View>
          <If when={props.collapsed && present(trailing())}>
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
          <View class="w-1 h-1 rounded-full" classList={{ 'bg-foreground': current() === true, 'bg-foreground/25': current() !== true }} /* ui-detail-allow foreground-fill: 侧栏当前项整体改为 Panelo 的中性表达（中性底 + 500 字重 + 前景黑点），ADR 0027 取代 design-system §4.3 的侧栏品牌青 */ />
        </View>
      </If>
      <View
        testID={props.testID ? `${props.testID}-label` : undefined}
        class={`absolute ${nested() ? 'left-2.5' : plain() ? 'left-2' : TOUCH ? 'left-11' : railCell ? 'left-9' : 'left-8'} top-0 bottom-0 pr-2 flex-row items-center gap-2`}
        classList={{ 'right-0': props.collapsed !== true }}
        style={{ ...underlayFade(props.collapsed === true), pointerEvents: 'none', width: props.collapsed && fullWidth() > collapsedWidth ? fullWidth() - collapsedWidth : undefined }}
      >
        {/* 未选中是次一级字色、悬停提到前景色；当前页前景色 + 500（Panelo：foreground/75 → foreground，当前 font-medium） */}
        {/* 文字颜色直接换，不过渡：Text 颜色过渡的第一帧要 5–36ms（FINDINGS 142） */}
        <Text class={`flex-1 truncate ${TEXT_SIZE.body}`} classList={{ 'text-foreground': current() === true || hovered(), 'text-text-secondary': current() !== true && !hovered(), 'font-medium': current() === true }}>
          {props.label}
        </Text>
        <If when={!props.collapsed}>{trailing() as JSX.Element}</If>
      </View>
    </View>
  )
}

/** 账号菜单的最小宽度：侧栏收起或拖得很窄时也放得下状态摘要一行 */
export const SIDEBAR_ACCOUNT_MENU_MIN_WIDTH = 240

export type SidebarAccountProps = {
  /** 头像（含状态点）：卡内侧栏与菜单底行 24，图标栏（rail）的触发钮里 28；`inMenu` 为真时画在菜单底行，状态点不要再挂 testID（同一时刻会有两份） */
  avatar: (inMenu: boolean) => JSX.Element
  name: string
  /** 名字下一行：状态与时长（几段时传数组，段间画分隔圆点），或连接中断的提示 */
  status: PartedText
  statusTone?: 'muted' | 'warning'
  collapsed: boolean
  /** 侧栏展开宽：展开时账号菜单与侧栏同宽 */
  width: number
  /** 放在图标栏（Sidebar rail）里：菜单的落点按图标栏的几何算（左内边 12、下内边 12） */
  rail?: boolean
  /** 账号菜单开着 */
  open: boolean
  onPress: () => void
  onClose: () => void
  items: readonly GrowMenuEntry[]
  /** 读屏名（「账号操作」），触发行与菜单底行共用 */
  accessibilityLabel: string
  /** 收起成 36 圆钮时的悬停提示；展开时不显示（名字就在旁边） */
  tooltip?: string
  testID?: string
  menuTestID?: string
  /** 菜单底行 */
  closeTestID?: string
  /** 状态那一行文字 */
  statusTestID?: string
}

/**
 * 侧栏卡底部的账号入口（ADR 0028）：收起时是 32 见方的圆头像钮，展开时是 40 高的整行（头像 + 名字 + 状态）；按下只换底色、不缩放。
 * 头像 24，中心与导航图标同一条竖线（行内 16），两态头像不动：按钮从整行收成圆钮，名字与状态原地淡出。
 * 按下从这一行原地向上长出账号菜单（GrowMenu），面板底行与触发行同位同内容（头像、名字坐标都对齐）；收起后焦点交还给触发钮。
 * 面板左右各比触发行外扩 5，给底行焦点留空间。
 */
export function SidebarAccount(props: SidebarAccountProps) {
  let trigger: ViewRef | undefined
  /** 这次是键盘（Enter / Space）打开的：菜单打开后焦点落到第一行 */
  const byKeyboard = signal(false)
  const warning = () => props.statusTone === 'warning'
  return (
    <View class="h-10 justify-center">
      <View
        role="button"
        testID={props.testID}
        ref={(node) => (trigger = node)}
        accessibilityLabel={props.accessibilityLabel}
        accessibilityState={{ expanded: props.open }}
        tooltip={textTooltip(props.collapsed ? props.tooltip : undefined, 'right')}
        onPress={(e) => {
          byKeyboard.set(e.clickCount === 0)
          props.onPress()
        }}
        // 键盘焦点环画在行内（inset）：和导航行同一种环；外环会被侧栏卡的裁切与相邻行切掉，只剩四个角（2026-12-01 用户审查）
        class={`flex-row items-center pl-1 ${TRANSITION.state} hover:bg-chrome-hover active:bg-chrome-press focus-visible:ring-[1.5px] focus-visible:ring-inset focus-visible:ring-sidebar-ring ${POINTER}`}
        classList={{
          // 弹出账号菜单的触发器：按下只换底色，收起成圆钮也不缩放（motion.tsx PRESS）
          [TOUCH ? 'w-11 h-11 rounded-full justify-center' : props.rail ? 'w-9 h-9 rounded-full' : 'w-8 h-8 rounded-full']: props.collapsed,
          'w-full h-10 rounded-lg': !props.collapsed,
        }}
      >
        {props.avatar(false)}
      </View>
      <View
        class="absolute left-9 right-0 top-0 bottom-0 pr-2 justify-center"
        style={{ ...underlayFade(props.collapsed), pointerEvents: 'none' }}
      >
        <Text class={`truncate ${TEXT_SIZE.body} font-medium text-sidebar-foreground`}>{props.name}</Text>
        <SeparatedText testID={props.statusTestID} class={`truncate ${TEXT_SIZE.small} tabular-nums`} classList={{ 'text-warning-text': warning(), 'text-muted-foreground': !warning() }} parts={props.status} />
      </View>
      {/* 窗口坐标：触发行在 x 16（卡留边 8 + 卡内边 8）、底边离窗口底 16；面板左沿 11 + 边 1 + 底行内边 8 = 头像 x 20，面板底 11 + 边 1 + 底行半高 24 = 触发行中线 36 */}
      <GrowMenu
        testID={props.menuTestID}
        returnFocus={() => trigger}
        focusFirst={byKeyboard()}
        open={props.open}
        onClose={() => props.onClose()}
        items={props.items}
        // 图标栏（宽 64，项居中）：36 圆钮在 x 14、28 头像在 x 18（中心 32）、行中线离窗口底 30（下内边 10 + 半行 20）
        // → 面板左 11、底 5：面板边 1 + 底行内边 8 + 24 头像半宽 12 = 中心 32，菜单底行的头像与触发钮同心
        left={props.rail ? 11 : 11}
        bottom={props.rail ? 5 : 11}
        width={props.collapsed ? SIDEBAR_ACCOUNT_MENU_MIN_WIDTH : Math.max(props.width - 6, SIDEBAR_ACCOUNT_MENU_MIN_WIDTH)}
        footer={
          <GrowMenuFooter
            testID={props.closeTestID}
            accessibilityLabel={props.accessibilityLabel}
            leading={props.avatar(true)}
            title={props.name}
            subtitle={props.status}
            subtitleTone={props.statusTone}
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

type CompactStatusProps = {
  label: string
  icon: IconName
  expanded: boolean
  /** 接通时图标用成功色，振铃时同时淡染背景。inverse 适用于强调入口。 */
  tone?: 'default' | 'inverse' | 'connected' | 'ringing'
  overlay?: JSX.Element
  viewRef?: (node: ViewRef) => void
  testID?: string
}

/** 收起侧栏的 32pt 状态入口，图标左内缩 8pt（与 SidebarItem 同几何，ADR 0027）；交由 Popover 控制开合。 */
function CompactStatusEntry(props: CompactStatusProps) {
  const neutralSurface = () => props.tone !== 'inverse' && props.tone !== 'ringing'
  // 按下目标用 NSH 官方的 Button；它是 Popover 的触发器，自己不处理按下
  return <BaseButton testID={props.testID} ref={(node: ViewRef) => props.viewRef?.(node)} accessibilityLabel={props.label}
    accessibilityState={{ expanded: props.expanded }} tooltip={textTooltip(props.expanded ? undefined : props.label, 'right')}
    class={`${TOUCH ? 'w-11 h-11 justify-center' : 'w-8 h-8 pl-2 pr-2'} rounded-lg flex-row items-center ${TRANSITION.color} focus-visible:ring-[1.5px] focus-visible:ring-inset focus-visible:ring-sidebar-ring ${POINTER}`}
    classList={{ 'bg-primary': props.tone === 'inverse', 'bg-success/15': props.tone === 'ringing', 'hover:bg-chrome-hover active:bg-chrome-press': neutralSurface() && !props.expanded, 'bg-chrome-press': neutralSurface() && props.expanded }}>
    <Icon name={props.icon} size={TOUCH ? 18 : 16} color={props.tone === 'inverse' ? 'primary-foreground' : props.tone === 'connected' || props.tone === 'ringing' ? 'success-text' : props.expanded ? 'foreground' : 'muted-foreground'} />
    <View class="absolute right-0 bottom-0" style={{ pointerEvents: 'none' }}>{props.overlay}</View>
  </BaseButton>
}

export type SidebarStatusEntryMenu = {
  open: boolean
  onClose: () => void
  items: readonly GrowMenuEntry[]
  testID?: string
  /** 菜单底行（与入口同位同内容，按下收起） */
  closeTestID?: string
}

type PhoneRowProps = {
  /** 读屏名，带上当前状态（「电话，香港热线，在线」，用 joinText 连）；收起时也是悬停提示 */
  label: string
  /** 展开时行里的可见标题（「电话」） */
  title: string
  icon: IconName
  /** 侧栏收成图标栏：只剩 32 见方的图标 + 状态点 */
  collapsed: boolean
  /** 它打开的浮层开着（菜单以外的浮层，如收起时的通话条）；菜单开合由 `menu.open` 报 */
  expanded?: boolean
  /** 行尾状态（展开时显示、不可点）：状态文字、计时。`inMenu` 为真时画在菜单底行，不要再挂 testID */
  trailing?: (inMenu: boolean) => JSX.Element
  /** 行尾常驻操作（IconButton xs）：在按钮之外，不嵌套可点控件；只在展开时显示，菜单开着时被面板盖住 */
  action?: JSX.Element
  /** 收起时代替图标的内容（通话计时），居中放在 32 见方里 */
  leading?: JSX.Element
  /** 图标右下角的状态点（同头像状态点，PresenceDot ring）。`inMenu` 为真时画在菜单底行 */
  overlay?: (inMenu: boolean) => JSX.Element
  onPress?: () => void
  viewRef?: (node: ViewRef) => void
  /** 按下原地长出的菜单（GrowMenu，同 SidebarAccount）：底行压在这一行上，同位同内容 */
  menu?: SidebarStatusEntryMenu
  testID?: string
}

/** 状态行的图标位：18 图标，状态点压在右下角（同头像状态点） */
/** large：图标栏里的 20 图标（36 格） */
function StatusGlyph(props: { icon: IconName; color: ColorToken; overlay?: JSX.Element; large?: boolean }) {
  return (
    <View class={TOUCH ? 'w-4.5 h-4.5' : props.large ? 'w-5 h-5' : 'w-4 h-4'}>
      <Icon name={props.icon} size={TOUCH ? 18 : props.large ? RAIL_ICON : 16} color={props.color} />
      <View class="absolute -right-1 -bottom-1" style={{ pointerEvents: 'none' }}>{props.overlay}</View>
    </View>
  )
}

/**
 * 侧栏里的状态入口（电话）：外观同 SidebarItem——展开时 32 高一行（图标 + 标题 + 行尾状态，行尾可再挂一个常驻操作），
 * 收起时 32 见方图标、右下角叠状态点。给了 `menu` 就像 SidebarAccount 一样按下从这一行原地长出 GrowMenu，
 * 面板的底行压在这一行上（边框 1，所以左、下各退 1）；不给 `menu` 时由 `onPress` 或外面的 Popover 管开合。
 */
function PhoneRow(props: PhoneRowProps) {
  const rail = SidebarRail()
  let button: ViewRef | undefined
  // 先判断有没有再放的插槽：判断与渲染用同一份（slot.ts）；leading 只在收起时替换图标，展开时不读，免得建出看不见的子树
  const leading = slot(() => (props.collapsed ? props.leading : undefined))
  const action = slot(() => props.action)
  const railCell = rail && !TOUCH
  const cellWidth = TOUCH ? 44 : railCell ? RAIL_CELL : 32
  const cell = TOUCH ? 'w-11' : railCell ? 'w-9' : 'w-8'
  const glyphInset = TOUCH ? 13 : 8
  const fullWidth = signal(0)
  const actionWidth = signal(0)
  const open = () => props.menu?.open === true || props.expanded === true
  const place = signal({ left: 0, bottom: 0, width: 0 })
  const placed = signal(false)
  /** 这次是键盘（Enter / Space）打开的：菜单打开后焦点落到第一行 */
  const menuByKeyboard = signal(false)
  const menuVisible = () => props.menu?.open === true && placed()
  effect(() => {
    if (props.menu?.open !== true) return placed.set(false)
    const collapsed = props.collapsed
    untracked(() =>
      button?.measure().then((frame) => {
        if (!frame) return
        const width = collapsed ? SIDEBAR_ACCOUNT_MENU_MIN_WIDTH : Math.max(frame.bounds.size.width, SIDEBAR_ACCOUNT_MENU_MIN_WIDTH)
        place.set({
          left: frame.pagePosition.x - 1,
          bottom: windowSize().height - frame.pagePosition.y - frame.bounds.size.height - 1,
          width: width + 2,
        })
        placed.set(true)
      }, () => {}),
    )
  })
  const iconColor = (): ColorToken => (open() ? 'foreground' : 'muted-foreground')
  return (
    <View
      class={TOUCH ? 'h-11 relative' : railCell && props.collapsed ? 'h-9 relative' : 'h-8 relative'}
      classList={{ [cell]: props.collapsed }}
      onLayout={(e) => {
        if (!props.collapsed) fullWidth.set(e.bounds.size.width)
      }}
    >
      <View
        role="button"
        testID={props.testID}
        ref={(node) => {
          button = node
          props.viewRef?.(node)
        }}
        accessibilityLabel={props.label}
        accessibilityState={{ expanded: open() }}
        tooltip={textTooltip(props.collapsed && !open() ? props.label : undefined, props.collapsed ? 'right' : 'bottom')}
        onPress={props.onPress ? (e) => {
          menuByKeyboard.set(e.clickCount === 0)
          props.onPress?.()
        } : undefined}
        class={`h-full rounded-lg flex-row items-center ${TRANSITION.color} focus-visible:ring-[1.5px] focus-visible:ring-inset focus-visible:ring-sidebar-ring ${POINTER}`}
        classList={{
          // 面板和入口的圆角不同，菜单定位后隐藏原入口，原几何仍供归焦与定位。
          invisible: menuVisible(),
          [cell]: props.collapsed,
          'w-full': !props.collapsed,
          // scale-allow: 图标在行里居中的左内缩：桌面 (32 − 16) / 2 = 8，手机 (44 − 18) / 2
          [TOUCH ? 'pl-[13px] pr-2' : 'pl-2 pr-2']: !(props.collapsed && present(leading())),
          'justify-center': props.collapsed && leading() !== undefined,
          'bg-chrome-press': open(),
          'hover:bg-chrome-hover active:bg-chrome-press': !open(),
        }}
      >
        <If when={props.collapsed && present(leading())} else={<StatusGlyph icon={props.icon} color={iconColor()} overlay={props.overlay?.(false)} large={railCell && props.collapsed} />}>
          {leading() as JSX.Element}
        </If>
      </View>
      <View
        class={`absolute ${TOUCH ? 'left-11' : railCell ? 'left-9' : 'left-8'} top-0 bottom-0 pr-2 flex-row items-center gap-2`}
        classList={{ 'right-0': !props.collapsed, invisible: menuVisible() }}
        style={{ ...underlayFade(props.collapsed), pointerEvents: 'none', width: props.collapsed && fullWidth() > cellWidth ? fullWidth() - cellWidth : undefined }}
      >
        <Text class={`shrink-0 ${TEXT_SIZE.body} text-text-secondary`}>{props.title}</Text>
        <View class="flex-1 min-w-0 flex-row items-center justify-end">{props.trailing?.(false)}</View>
        {/* 行尾操作真占了宽才让位：没有渲染内容时 0 宽的占位也会吃掉一个 gap，行尾文字就对不齐 */}
        <If when={present(action()) && actionWidth() > 0}>
          <View style={{ width: actionWidth() }} />
        </If>
      </View>
      <If when={present(action()) && !props.collapsed && !menuVisible()}>
        <View class="absolute right-1.5 top-0 bottom-0 justify-center" onLayout={(e) => actionWidth.set(e.bounds.size.width)}>
          {action() as JSX.Element}
        </View>
      </If>
      <If when={props.menu !== undefined}>
        <GrowMenu
          testID={props.menu?.testID}
          returnFocus={() => button}
          focusFirst={menuByKeyboard()}
          open={menuVisible()}
          onClose={() => props.menu?.onClose()}
          items={props.menu?.items ?? []}
          left={place().left}
          bottom={place().bottom}
          width={place().width}
          footer={
            <GrowMenuTrigger
              testID={props.menu?.closeTestID}
              label={props.label}
              expanded
              footer
              // 图标栏里收起的入口是 36 格、20 图标：底行同高同图标，打开时盖在原位不跳
              size={railCell && props.collapsed ? 'lg' : 'md'}
              inset={glyphInset}
              onPress={() => props.menu?.onClose()}
            >
              <StatusGlyph icon={props.icon} color="foreground" overlay={props.overlay?.(true)} large={railCell && props.collapsed} />
              {/* scale-allow: 状态图标与文字的 1pt 光学校正 */}
              <View class="flex-1 min-w-0 pl-[1px] flex-row items-center gap-2" style={{ pointerEvents: 'none' }}>
                <Text class={`shrink-0 ${TEXT_SIZE.body} text-text-secondary`}>{props.title}</Text>
                <View class="flex-1 min-w-0 flex-row items-center justify-end">{props.trailing?.(true)}</View>
              </View>
            </GrowMenuTrigger>
          }
        />
      </If>
    </View>
  )
}

export type SidebarStatusEntryProps = CompactStatusProps | PhoneRowProps

export function SidebarStatusEntry(props: SidebarStatusEntryProps) {
  if ('collapsed' in props) return PhoneRow(props)
  return CompactStatusEntry(props)
}
