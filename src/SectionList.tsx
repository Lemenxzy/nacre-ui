import { List, Text, View, cleanup, computed, effect, signal, untracked } from 'nsh'
import type { JSX, ListRef, Signal, ViewRef } from 'nsh'
import { useActive, useWindowKeymap } from './Activity'
import { SurfaceToneContext, surfaceFill } from './cardSurface'
import { Divider } from './Divider'
import { createFocusGroup } from './focusGroup'
import { focusedField } from './focusMemory'
import { followRow } from './followRow'
import { ListRow } from './ListRow'
import { useOverlayWindow } from './overlayWindow'
import { RowSelectedContext } from './rowState'
import { useCovered } from './menu'
import { ReorderArea, ReorderHandle, ReorderRow } from './RowReorder'
import type { RowReorder } from './RowReorder'
import { useScrollbar } from './scrollbar'
import { TRANSITION } from './motionTokens'
import { stuckShadow } from './surface'
import { TEXT_SIZE, TOUCH } from './textSize'
import { present, slot } from './slot'
import { keyOf } from './table/rowIdentity'

/** 一行要显示的东西；height 不给就用列表的 rowHeight（preview 布局按内容撑高） */
export type SectionListRow = {
  /** 读屏名；不给时读屏念行内文字 */
  accessibilityLabel?: string
  /** 行首头像、方向徽记；可以是条件渲染，没渲染出东西时不占位 */
  leading?: JSX.Element
  /** 行内容：在 renderRow 里现建（不要复用建好的元素），Highlight 才读得到这一行的选中态 */
  content: JSX.Element
  /** 这一行自己的高；不给用列表的 `rowHeight` */
  height?: number
  /** 行尾的独立操作（ListRow actions）：默认悬停或行内有焦点时浮在内容上。焦点在这一行时，Tab 先到它们，再走出列表 */
  actions?: JSX.Element
  /** 最后一行信息（跟进人、标签）：行尾操作排在它右侧，不盖上面的时间和正文。只用于按内容撑高的行 */
  footer?: JSX.Element
  /**
   * 行尾操作何时显现，同 ListRow：`always` 一直显示，内容给它让出宽度
   * @default 'hover'
   */
  revealActions?: 'hover' | 'always'
  /** 悬停整行时的提示（ListRow tooltip），如完整时间 */
  tooltip?: string
  /** 行的 testID；不给就是 `${列表 testID}-row-${index}` */
  testID?: string
}

/** 外部要用的几个动作：F6 落点、换了结果回到顶部 */
export type SectionListHandle = {
  /** 滚到这一行（贴着它的组头一起露出来） */
  reveal: (index: number) => void
  /** 把焦点给这一行（下一拍，等格子建好） */
  focus: (index: number) => void
  /** 直接跳回最顶上，不带动画 */
  scrollToTop: () => void
}

export type SectionListProps<T extends object> = {
  /** 全部数据，按显示顺序。追加下一批时保留原来的对象，已经画出来的行不重画 */
  items: readonly T[]
  /**
   * 一条记录的标识：换了数据以后，当前行凭它找到原来那条，焦点也留在那一行。
   * 不给时用记录的 id 字段；没有 id 字段的要给，否则后台一刷新就没有当前行了
   */
  rowKey?: (item: T) => string | number
  /** 一项画成一行；滚到附近才调用 */
  renderRow: (item: T, index: number) => SectionListRow
  /** 相邻两项值不同就插一个吸顶组头（按天分组：今天 / 昨天 / 12 月 14 日 周日）；不给就不分组 */
  section?: (item: T) => string | undefined
  /**
   * `fixed` 是等高行，左右内缩 8；`preview` 是按内容撑高的预览行（ListPreview），左右内缩 12、画行间分隔线
   * @default 'fixed'
   */
  layout?: 'fixed' | 'preview'
  /** 行间分隔线（组头与首行之间也有一条）；上下任一行悬停、选中或是键盘当前行时隐去。preview 默认画，fixed 默认不画 */
  dividers?: boolean
  /**
   * 行本体高；上下各留 2 的行间隔。preview 布局只用它估算滚动位置
   * @default 72
   */
  rowHeight?: number
  /** 键盘光标（↑↓ 移动的那一行），可与表格视图共用一份；opened 变了光标也跟过去。`keyScope` 是 focus 时，焦点离开列表就不画它的淡底，位置还记着 */
  active?: Signal<number | null>
  /** 正打开（右栏正显示）的那一行：selected 底；非空时 ↑↓ 换行也换打开的那条 */
  opened?: number | null
  /** 勾选模式：给了就用它决定 selected，不再看 opened，右键菜单也不出 */
  checked?: (item: T, index: number) => boolean
  /** 单击、⏎（enter 为 true），以及 opened 非空时 ↑↓ 换行 */
  onOpen?: (item: T, index: number, enter: boolean) => void
  /** 右键或 Shift+F10，`at` 是弹菜单的位置（窗口坐标）；勾选模式下不出 */
  onContextMenu?: (item: T, index: number, at: { x: number; y: number }) => void
  /** 滚到底附近，或键盘光标、打开的行走到离末尾 20 行以内时（hasMore 为 true）调用 */
  onLoadMore?: () => void
  /** 后面还有没有；没有就不再调 `onLoadMore` */
  hasMore?: boolean
  /** ↑ 已在第一行还往上按：上面有搜索框的，在这里把焦点交还给它 */
  onMovePastStart?: () => void
  /** ↓ 已在最后一行还往下按：不自动追加、靠「加载更多」翻页的列表在这里取下一页，回来后把 opened 换到新页第一条 */
  onMovePastEnd?: () => void
  /** 列表末尾跟着滚动的内容：「加载更多」、加载下一页的骨架、失败重试 */
  footer?: JSX.Element
  /** 列表收起看不见：不跟着 opened 滚动；展开时滚到打开的那条 */
  hidden?: boolean
  /**
   * false 时不接 ↑↓ ⏎ Home End（例如被抽屉盖住）；弹出菜单、窗口不在前台时也不接
   * @default true
   */
  keyboard?: boolean
  /**
   * ↑↓ ⏎ Home End 在哪儿生效。`focus`：焦点在列表的行上才接，同页放几个列表互不抢键；
   * `page`：整页只要不在编辑文字就接，给一页只有这一个主列表、右栏是它的详情的场景（记录页、邮件）
   * @default 'focus'
   */
  keyScope?: 'focus' | 'page'
  /**
   * 已弃用，传不传都一样：按下底和选中底是同一个颜色，换行时不会闪（同 `ListRow`）
   * @deprecated 不用传
   */
  selectOnPress?: boolean
  /** 拿到几个动作：滚到某一行、把焦点给某一行、回到顶部 */
  handle?: (handle: SectionListHandle) => void
  /** 行首出抓手，拖动换位置（createRowReorder）。换位时行不重建：renderRow 收到的 index 是建行时的，会变的内容（序号）自己按项查当前位置。只用于 preview 布局、不分组的列表；抓手是 `${testID}-handle-${index}` */
  reorder?: RowReorder
  /** 行 `${testID}-row-${index}`、组头 `${testID}-section-${label}`、正吸顶的组头 `${testID}-pinned-section`、行上方的分隔线 `${testID}-divider-${index}`、滚动区 `${testID}-scroll` */
  testID?: string
  /** 滚动区的布局类 */
  class?: string
}

type SectionItem = { kind: 'section'; label: string; key: string }
type RowItem<T> = { kind: 'row'; item: T; readonly index: number; key?: string }
type Item<T> = SectionItem | RowItem<T>

const DEFAULT_ROW_HEIGHT = 72
const ROW_GAP = 4
// 上 12、下 6：文字中心仍在顶边下 20，与右栏首行、详情信息行对齐；连行外的 2，组头文字到本组首行 8
const SECTION_HEIGHT = 34
// 预览行补到组头文字那条线（24）：行外 12 + ListRow 复合行横向内边（桌面 8、触控 10）+ 这一段
const PREVIEW_PAD = TOUCH ? 2 : 4
// 有头像时正文左补：ListRow 头像与正文间距 10，补 2 到 12
const LEAD_GAP_PAD = 2
/** 离最后一行还剩几行就追加，同表格 */
const LOAD_MORE_THRESHOLD = 20
/** 吸顶位置放到永远滚不到的地方：格子留在原位，只借吸顶格子画在最上面这一点。列表的格子不认 zIndex */
const NEVER_STICK = -1_000_000
/** 触控板松手、回弹停下时偏移可能留零点几：这么多以内算组头还在原位 */
const TOP_SLACK = 1

/**
 * 带吸顶组头的竖排列表（虚拟滚动）：记录、邮件、审批这类按天分组、可键盘浏览、滚到底追加的列表。
 * 组头吸住时下沿投浅影，停在原位画分隔线，两者交叉淡化；预览行之间也画分隔线，行有底色（悬停、选中、键盘当前行）时两侧隐去；上一组末行到组头文字 16、组头文字到本组首行 8。
 * 键盘：整个列表只占一个 Tab 停靠点，停在光标、打开的那一行，都没有就停在看得见的第一行；里面用 ↑↓、Home、End 移动光标
 * （行有焦点时焦点跟着走），⏎ 打开；opened 非空时直接换打开的那条。
 */
export function SectionList<T extends object>(props: SectionListProps<T>) {
  // 外面给的光标可能换一份（换数据源），每次都现读
  // 自己管光标时从打开的那条起步：一进来按 ↓ 就是下一条
  const own = signal<number | null>(untracked(() => (props.opened != null && props.opened >= 0 ? props.opened : null)))
  const cursor = () => props.active ?? own
  const keyAt = (index: number | null | undefined) => {
    const item = index == null ? undefined : untracked(() => props.items)[index]
    return item && keyOf(item, props.rowKey)
  }
  followRow(() => props.items, cursor, (item) => keyOf(item, props.rowKey))
  const id = () => props.testID ?? 'section-list'
  const preview = () => props.layout === 'preview'
  const rowHeight = () => props.rowHeight ?? DEFAULT_ROW_HEIGHT
  // 吸顶的组头要垫实底盖住下面滚过的行：用列表所在的面（窗口底、抽屉与浮层的 popover、卡片），不写死窗口底
  const surface = SurfaceToneContext()

  // 能排序的列表按项认行：换位只挪格子、改序号，行不重建
  const places = computed(() => (props.reorder ? new Map(props.items.map((item, index) => [item, index])) : undefined))
  let serial = 0
  const movable = (item: T, index: number): RowItem<T> => {
    let last = index
    return { kind: 'row', item, key: `m:${serial++}`, get index() { return (last = places()?.get(item) ?? last) } }
  }
  // 同一项、同一位置复用同一个条目：格子里的内容按条目身份重建，追加下一批时已显示的行不重画
  const cache = new WeakMap<T, RowItem<T>>()
  const items = computed<Item<T>[]>(() => {
    const out: Item<T>[] = []
    let last: string | undefined
    props.items.forEach((item, index) => {
      const label = props.section?.(item)
      if (label !== undefined && label !== last) out.push({ kind: 'section', label, key: `s:${index}:${label}` })
      last = label
      let entry = cache.get(item)
      if (!entry || untracked(() => entry!.index) !== index) {
        entry = props.reorder ? movable(item, index) : { kind: 'row', item, index }
        cache.set(item, entry)
      }
      out.push(entry)
    })
    return out
  })
  const sticky = computed(() => items().flatMap((item, i) => (item.kind === 'section' ? [i] : [])))

  let list: ListRef | null = null
  // 正钉在顶上的组头：视口起点落在它的组里、且已滚过组头原位时才算，停在原位不算。
  // 一次只量一个；量的途中又滚了就量完再补一次。
  // 回到最顶上按事件自带的位置当场复位：onScrollEnd 早于最后一次位置上报，这时去量会拿到上一帧的位置，投影就留在那儿了
  const pinned = signal<number | null>(null)
  let measuring = false
  let again = false
  let atTop = true
  const trackPinned = (e: { offset: { y: number } }) => {
    atTop = e.offset.y <= TOP_SLACK
    if (atTop) pinned.set(null)
    else measurePinned()
  }
  const measurePinned = () => {
    if (!list || atTop) return
    if (measuring) {
      again = true
      return
    }
    measuring = true
    const done = () => {
      measuring = false
      if (again) {
        again = false
        measurePinned()
      }
    }
    list.measureScrollPosition().then((at) => {
      const head = at ? untracked(sticky).filter((i) => i <= at.index).pop() : undefined
      if (!atTop) pinned.set(at && head !== undefined && (head !== at.index || at.offset > TOP_SLACK) ? head : null)
      done()
    }, done)
  }

  const visible = { first: 0, last: -1 }
  const rowRefs = new Map<Item<T>, ViewRef>()
  const rowFocused = signal(false)
  // 有焦点的那一行；它被回收（滚出、换结果）时收不到 blur，跟着清掉，免得默认作用域还在接键
  let focusedRow: ViewRef | null = null
  /** 整个列表一个 Tab 停靠点：焦点在一行（或它行尾的操作）上时，Tab 停不到别的行 */
  const stops = createFocusGroup<RowItem<T>>()
  const positionOf = (index: number) => untracked(items).findIndex((item) => item.kind === 'row' && item.index === index)

  const reveal = (index: number) => {
    const at = positionOf(index)
    if (at < 0 || !list) return
    const before = untracked(items)[at - 1]
    if (at <= visible.first) list.scrollToIndex({ index: at > 0 && before?.kind === 'section' ? at - 1 : at, animated: false, viewPosition: 0 })
    else if (at >= visible.last) list.scrollToIndex({ index: at, animated: false, viewPosition: 1 })
  }
  const refAt = (index: number) => rowRefs.get(untracked(items)[positionOf(index)]!)
  const focus = (index: number) => setTimeout(() => refAt(index)?.focus(), 0)
  props.handle?.({ reveal, focus, scrollToTop: () => list?.scrollToOffset({ offset: 0, animated: false }) })
  const window = useOverlayWindow()
  /** 换数据把带着焦点的那一行重建了：等新的行挂好，焦点还给当前行。人已经在输入框里打字、上面盖着浮层就不抢 */
  const refocus = () => setTimeout(() => {
    const at = untracked(() => cursor()())
    if (at === null || focusedField(window) || untracked(covered)) return
    if (!refAt(at)) reveal(at)
    focus(at)
  }, 0)

  const open = (index: number, enter = false) => {
    const item = untracked(() => props.items)[index]
    if (item !== undefined) props.onOpen?.(item, index, enter)
  }

  // 点了别的行、要等确认（未保存的改动）才真换过来：换过来再给焦点，取消就留在原处。等的是那一条，不是那个位置
  let pendingFocus: unknown
  effect(() => {
    const opened = props.opened
    if (opened == null || pendingFocus === undefined || keyAt(opened) !== pendingFocus) return
    pendingFocus = undefined
    untracked(() => focus(opened))
  })
  // 旁边翻到别的记录（详情里的「下一条」）时，键盘光标跟到打开的那条，↑↓ 从正在看的这条接着走；列表看得见就滚过去。
  // 只跟变化，挂载时不动：换了结果、列表重建时 opened 可能还是旧下标。
  // 后台刷新后打开的还是那一条、只是换了位置，不算翻到别的：不滚，免得正在看别处的人被拉回来
  let lastOpened = untracked(() => props.opened)
  let openedKey = keyAt(lastOpened)
  effect(() => {
    const index = props.opened
    if (index === lastOpened) return
    const before = openedKey
    lastOpened = index
    openedKey = keyAt(index)
    if (index == null || index < 0 || (openedKey !== undefined && openedKey === before)) return
    untracked(() => {
      cursor().set(index)
      if (!props.hidden) reveal(index)
    })
  })
  // 收起那一刻光标落回打开的那条（看不见列表，↑↓ 只能从正在看的这条接着走，再展开也从它起）；重新展开时滚到它。
  // 只跟收起、展开的变化，挂载时不动
  let wasHidden = untracked(() => !!props.hidden)
  effect(() => {
    const hidden = !!props.hidden
    if (hidden === wasHidden) return
    wasHidden = hidden
    const opened = untracked(() => (props.checked ? null : props.opened))
    if (opened == null || opened < 0) return
    untracked(() => (hidden ? cursor().set(opened) : reveal(opened)))
  })
  // 键盘从哪一行起算：平时是光标（点过、Tab 到、↑↓ 走到的那行）；列表收起看不见时是打开的那条，
  // 别从看不见的旧光标接着走。勾选模式下与打开的那条无关
  const start = () => {
    const opened = props.checked ? null : props.opened
    return props.hidden && opened != null && opened >= 0 ? opened : cursor()()
  }

  /** 看得见的第一行 */
  const firstVisible = () => {
    const row = untracked(items).slice(visible.first).find((item) => item.kind === 'row')
    return row?.kind === 'row' ? row.index : 0
  }
  /** Tab 从外面落到了头一行或末一行：转到该停的那一行 */
  const land = (index: number) => {
    const at = untracked(start)
    const target = at !== null && at >= 0 && at < untracked(() => props.items.length) ? at : firstVisible()
    if (target === index) return
    reveal(target)
    focus(target)
  }

  const go = (next: number, current: number | null) => {
    cursor().set(next)
    reveal(next)
    if (untracked(rowFocused)) focus(next)
    if (untracked(() => (props.opened ?? -1) >= 0) && next !== current) open(next)
  }
  const jump = (to: 'first' | 'last') => {
    const count = untracked(() => props.items.length)
    if (count) go(to === 'first' ? 0 : count - 1, untracked(start))
  }
  const move = (delta: number) => {
    const count = untracked(() => props.items.length)
    // 一条都没有（这一页全被筛掉）但后面还有：↓ 同样交给 onMovePastEnd 去取
    if (!count) {
      if (delta > 0) props.onMovePastEnd?.()
      return
    }
    const current = untracked(start)
    if (delta > 0 && current !== null && current >= count - 1) {
      props.onMovePastEnd?.()
      return
    }
    if (delta < 0 && current === 0 && untracked(() => props.onMovePastStart) !== undefined) {
      props.onMovePastStart?.()
      return
    }
    go(current === null ? 0 : Math.max(0, Math.min(count - 1, current + delta)), current)
  }

  // 键盘光标、打开的行（详情里的「下一条」）走到末尾附近也追加：List 自己只看滚动位置
  effect(() => {
    const count = props.items.length
    const at = Math.max(cursor()() ?? -1, props.opened ?? -1)
    if (count > 0 && at >= 0 && at >= count - LOAD_MORE_THRESHOLD && props.hasMore) untracked(() => props.onLoadMore?.())
  })

  const windowActive = useActive()
  const covered = useCovered()
  const scrollbar = useScrollbar()
  const keys = useWindowKeymap()
  effect(() => {
    if (props.keyboard === false || covered() || !windowActive()) return
    if (props.keyScope !== 'page' && !rowFocused()) return
    const arrows = keys.bind({ up: () => move(-1), down: () => move(1), home: () => jump('first'), end: () => jump('last') }, { when: 'notEditing' })
    // ⏎ 只在行上优先于原生 onPress；焦点在工具栏时仍然按下按钮
    const enter = keys.bind('enter', () => {
      const index = untracked(start)
      if (index !== null) open(index, true)
    }, { when: 'notEditing', forFocus: rowFocused() })
    return () => {
      arrows()
      enter()
    }
  })

  // 日期、正文从同一条线开始：预览行外留 12（避开滚动条），ListRow 自适应时自带横向 8、纵向 10，补到四边 12。
  // 有 leading（头像、方向徽记）时补的那段给头像：头像左缘同组头文字在 24，头像到正文 12（PREVIEW_PAD、LEAD_GAP_PAD）
  const textInset = () => (preview() ? 'px-6' : 'px-4')
  const dividerInset = () => (preview() ? 'left-6 right-6' : 'left-4 right-4')
  const divided = () => props.dividers ?? preview()
  const sectionView = (item: SectionItem, position: () => number) => {
    const stuck = () => pinned() === position()
    const first = () => {
      const next = items()[position() + 1]
      return next?.kind === 'row' ? next : undefined
    }
    return (
      <View class="relative">
        <View testID={stuck() ? `${id()}-pinned-section` : undefined} class={`absolute inset-0 ${TRANSITION.fade}`} classList={{ 'opacity-0': !stuck() }} style={{ boxShadow: stuckShadow() }} />
        <View testID={`${id()}-section-${item.label}`} role="header" accessibilityLevel={3} class={`${textInset()} pt-3`} style={{ height: SECTION_HEIGHT, ...surfaceFill(surface) }}>
          <Text class={`${TEXT_SIZE.small} font-medium text-muted-foreground tabular-nums`}>{item.label}</Text>
        </View>
        {/* 线跟着组头，不归首行：归首行时一滚就被组头盖住，投影还没出来，中间断一拍 */}
        <If when={divided()}>
          <View testID={`${id()}-divider-${first()?.index}`} class={`absolute bottom-0 ${dividerInset()} ${TRANSITION.fade}`} classList={{ 'opacity-0': stuck() || filled(first()) }}><Divider /></View>
        </If>
      </View>
    )
  }
  const selected = (row: Item<T> | undefined) =>
    row?.kind === 'row' && (props.checked ? props.checked(row.item, row.index) : props.opened === row.index)
  const hovered = signal<RowItem<T> | null>(null)
  /** 光标那一行的淡底：方向键只在焦点在行上时管用的列表，焦点走了就不画，免得和悬停分不清 */
  const marked = (index: number) => cursor()() === index && (props.keyScope === 'page' || rowFocused())
  const filled = (row: Item<T> | undefined) => row?.kind === 'row' && (selected(row) || hovered() === row || marked(row.index))
  const rowView = (row: RowItem<T>, position: () => number) => {
    const view = props.renderRow(row.item, untracked(() => row.index))
    // leading 可能是条件渲染（<If> 返回取值函数，本身恒为真）：取到底再判断有没有，判断与渲染用同一份
    const lead = slot(() => view.leading)
    const hasLead = () => present(lead())
    const foot = slot(() => view.footer)
    const hasFoot = () => preview() && present(foot())
    const contentLeft = () => (hasLead() ? LEAD_GAP_PAD : props.reorder ? 0 : PREVIEW_PAD)
    // 线放在行间隙里，不改变滚动位置
    const previous = () => items()[position() - 1]
    // 组里最后一行下面留 4：连组头上面的 12，组与组之间 16
    const endsGroup = () => items()[position() + 1]?.kind === 'section'
    let node: ViewRef | undefined
    cleanup(() => {
      if (node && rowRefs.get(row) === node) rowRefs.delete(row)
      if (node && focusedRow === node) {
        focusedRow = null
        rowFocused.set(false)
      }
      // 滚出去回收的不算，那一行的数据没变
      if (untracked(stops.current) === row && untracked(() => props.items[row.index]) !== row.item) refocus()
      stops.leave(row)
      if (untracked(hovered) === row) hovered.set(null)
    })
    const body = () => (
      <View
        class="relative py-0.5"
        classList={{ 'px-3': preview(), 'px-2': !preview(), 'pb-1': endsGroup() }}
        onFocusIn={() => {
          if (stops.enter(row)) land(row.index)
        }}
        onFocusOut={() => stops.leave(row)}
      >
        <If when={divided() && previous()?.kind === 'row'}>
          <View testID={`${id()}-divider-${row.index}`} class={`absolute top-0 ${dividerInset()} ${TRANSITION.fade}`} classList={{ 'opacity-0': filled(row) || filled(previous()) || props.reorder?.divided(row.index) === false }}><Divider /></View>
        </If>
        <ListRow
          testID={view.testID ?? `${id()}-row-${row.index}`}
          tooltip={view.tooltip}
          viewRef={(ref) => {
            node = ref
            stops.attach(row, ref)
            rowRefs.set(row, ref)
          }}
          focusable={stops.focusable(row) ?? true}
          accessibilityLabel={view.accessibilityLabel}
          height={view.height ?? (preview() ? undefined : rowHeight())}
          selected={selected(row)}
          current={marked(row.index) && props.opened !== row.index}
          onHoverChange={(over) => {
            if (over) hovered.set(row)
            else if (untracked(hovered) === row) hovered.set(null)
          }}
          onPress={() => {
            cursor().set(row.index)
            pendingFocus = undefined
            open(row.index)
            // 点击后焦点可能还在别的控件上（分段、搜索框），方向键要从这一行接着走：焦点给它。
            // 换条要先确认时（异步），还开着别的那条就先不动焦点，真换过来再给
            if (props.opened == null || props.opened === row.index) node?.focus()
            else pendingFocus = keyOf(row.item, props.rowKey)
          }}
          onContextMenu={(e) => {
            if (props.checked || !props.onContextMenu) return
            // 已打开了一条时右键不挪光标（同 Finder、Mail）：菜单关掉后方向键仍从打开的那条走
            if (props.opened == null || props.opened < 0) cursor().set(row.index)
            props.onContextMenu(row.item, row.index, e.pagePosition)
          }}
          onFocus={() => {
            focusedRow = node ?? null
            rowFocused.set(true)
            cursor().set(row.index)
          }}
          onBlur={() => {
            if (focusedRow === node) focusedRow = null
            rowFocused.set(false)
          }}
          leading={preview() && hasLead() ? <View style={{ paddingLeft: PREVIEW_PAD }}>{lead() as JSX.Element}</View> : (lead() as JSX.Element)}
          actions={view.actions === undefined ? undefined : (
            // 焦点在别的行上时，藏着的操作不留在 Tab 序列里
            <View class="flex-row items-center gap-1" classList={{ invisible: view.revealActions !== 'always' && stops.focusable(row) === false && hovered() !== row }}>{view.actions}</View>
          )}
          handle={props.reorder ? <ReorderHandle reorder={props.reorder} index={row.index} testID={`${id()}-handle-${row.index}`} class="top-3" /> : undefined}
          revealActions={view.revealActions}
          footer={hasFoot() ? <View class="flex-1 min-w-0 flex-row items-center" style={{ paddingLeft: contentLeft(), paddingRight: PREVIEW_PAD }}>{foot() as JSX.Element}</View> : undefined}
          content={preview() ? <View classList={{ 'py-0.5': !hasFoot(), 'pt-0.5': hasFoot() }} style={{ paddingLeft: contentLeft(), paddingRight: PREVIEW_PAD }}>{view.content}</View> : view.content}
        />
      </View>
    )
    const { reorder } = props
    return reorder ? <ReorderRow reorder={reorder} index={row.index}>{body()}</ReorderRow> : body()
  }

  const floating = () => {
    const at = props.reorder?.parts.floatingIndex()
    return at == null ? undefined : [at]
  }
  // 有焦点的行滚多远都不回收：拖着的行在自动滚动时一直在
  effect(() => {
    const at = props.reorder?.dragging()
    if (at == null) return
    untracked(() => {
      cursor().set(at)
      refAt(at)?.focus()
    })
  })

  const view = () => (
    <List
      ref={(node) => {
        list = node
        props.reorder?.scrollRef(node)
      }}
      testID={`${id()}-scroll`}
      smoothWheel
      scrollbar={scrollbar}
      each={items()}
      keyExtractor={(item) => (item.kind === 'section' ? item.key : (item.key ?? `r:${item.index}`))}
      estimatedItemSize={rowHeight() + ROW_GAP}
      scrollValue={props.reorder?.scrollValue}
      stickyHeaderIndices={floating() ?? sticky()}
      stickyHeaderOffset={props.reorder ? NEVER_STICK : undefined}
      footer={props.footer}
      contentClass="pb-2"
      class={`flex-1 ${props.class ?? ''}`}
      onLoadMore={() => {
        if (props.hasMore) props.onLoadMore?.()
      }}
      onScroll={(e) => {
        trackPinned(e)
        props.reorder?.onScroll(e)
      }}
      // 节流会吞掉停下前的最后一下（惯性、回弹收尾），停下时按最终位置再判断一次组头是否钉住
      onScrollEnd={trackPinned}
      scrollEventThrottle={32}
      onViewableItemsChange={(info) => {
        const indices = info.viewableItems.map((token) => token.index)
        visible.first = indices.length ? Math.min(...indices) : 0
        visible.last = indices.length ? Math.max(...indices) : -1
      }}
    >
      {(item, position) => (
        <View>
          <Each of={[item()]}>
            {(current) => (
              <>
                <If when={current().kind === 'section' ? (current() as SectionItem) : undefined}>{(section) => sectionView(section(), position)}</If>
                <If when={current().kind === 'row' ? (current() as RowItem<T>) : undefined}>{(row) => (
                  // renderRow 在 rowView 里调，行内容在 ListRow 之外就建好了：选中态从这里往下传
                  <RowSelectedContext.Provider value={() => selected(row())}>{rowView(row(), position)}</RowSelectedContext.Provider>
                )}</If>
              </>
            )}
          </Each>
        </View>
      )}
    </List>
  )
  const reorder = untracked(() => props.reorder)
  return reorder ? <ReorderArea testID={`${id()}-reorder`} reorder={reorder} class="flex-1 min-h-0">{view()}</ReorderArea> : view()
}
