import { View, batch, cleanup, computed, createAnimatedValue, effect, reduceMotion, signal, untracked } from 'nsh'
import type { AnimatedValue, GestureResponderEvent, JSX, ScrollEvent, ViewRef } from 'nsh'
import { WindowFocusContext, useActive, useWindowKeymap } from './Activity'
import { textTooltip } from './HelpTip'
import { Icon } from './Icon'
import { SPRING, springTo } from './motion'
import { TRANSITION } from './motionTokens'
import { RowReorderContext } from './rowState'
import { TOUCH } from './textSize'
import { joinText } from '../text'

export type RowReorderOptions = {
  /** 每一行的身份，按当前顺序。从按下抓手到松手，有增减、换了顺序或换成另一条就取消这一次；只改行里的字不算 */
  ids: () => readonly string[]
  /** 现在能不能排。按住以后变成 false 也取消 */
  enabled: () => boolean
  /** 不能排的原因：代替 `label` 写在抓手的提示和读屏名里 */
  reason?: () => string | undefined
  /** 抓手的提示：「拖动调整顺序」。读屏名在后面接上 `preview` 给的行名 */
  label: () => string
  /** 行名：接在抓手的读屏名后面，每行的抓手听得出是哪一行 */
  preview: (index: number) => string
  /**
   * 抓手离行左缘多远，默认 8，和没有抓手时的内容左缘对齐。能按住的范围是 24 × 24，从这里往右；图标贴着它的左缘，行的内容从图标右边 8 开始。
   * 行的左边有别的抓取区（分栏把手）时，用它让开
   */
  handle?: { left: number }
  /** 松手落在新位置，行滑到那里以后调用一次；`to` 是移走这一行之后的下标。换位要在这次调用里当场生效，晚一拍行会先跳回原位 */
  onMove: (from: number, to: number) => void
  /** 开始拖动：一般用来选中这一行，落下后看得出它在哪 */
  onStart?: (index: number) => void
}

type Row = { index: () => number; node: ViewRef }
/** 从按下到松手的这一次：按的是第几行、那时整份的顺序。`front` 是按下以后这块区域和窗口到过前台 */
type Press = { from: number; ids: string; startY: number; front: boolean }
type Rect = { index: number; top: number; bottom: number; left: number; right: number }
type Box = { x: number; y: number; width: number; height: number }
/** 量到的一份位置：外框、画出来的各行，量完时列表报的是滚到哪 */
type Shot = { box: Box; rects: Rect[]; offset: number }
/** 让位：第 `from` 行拖到第 `slot` 行前面，中间的行各挪 `pitch`。`still` 是列表已经换好位，直接归零 */
type Gap = { from: number; slot: number | null; pitch: number; still?: boolean }
type Scroller = { scrollTo: (options: { y?: number; animated?: boolean }) => void }

export type RowReorder = {
  /** 正按着拖的行 */
  dragging: () => number | null
  /** 这一行正浮着：拖着，或松手后还没滑到位 */
  lifted: (index: number) => boolean
  /** 自己画行间分隔线的列表用：这一行上面现在要不要线。浮着的行、让位后排到最前面的行不要 */
  divided: (index: number) => boolean
  /** 挂到滚动容器的 scrollRef 上，拖到上下边缘时由它滚动；SectionList 自己挂 */
  scrollRef: (node: Scroller) => void
  /** 挂到同一个滚动容器的 onScroll 上：滚到哪、滚到底没有、滚动后每一行在哪，都靠它报。不挂就不会自动滚动；SectionList 自己挂 */
  onScroll: (e: ScrollEvent) => void
  /** 挂到同一个滚动容器的 scrollValue 上：列表滚动时，浮着的行停在指针下面不抖；SectionList 自己挂 */
  scrollValue: AnimatedValue
  /** 给 ReorderArea、ReorderRow、ReorderHandle 用 */
  parts: ReturnType<typeof createParts>
}

/** 按下后移动超过它才算拖动，只点一下抓手什么也不发生 */
const START = 3
const EDGE = 48
const MAX_STEP = 14
/** 拖着的时候，指针出了列表上下边这么远还接着自动滚动。只管滚动：出了列表就没有落点，松手不换位 */
const SCROLL_REACH = 32
/** 抓手图标占的宽 */
const GRIP = 8
/** 图标到行内容 */
const GRIP_GAP = 8
/** 能按住的范围，边长（组件标准 2.2） */
const HIT = 24
const DEFAULT_LEFT = 8

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const near = (a: number, b: number) => Math.abs(a - b) < 1
/** 两次之间滚了多少。外框动了、行之间的距离变了是 null；没有一行两次都画着是 NaN */
function scrolledBy(before: Shot, after: Shot) {
  if ((['x', 'y', 'width', 'height'] as const).some((side) => !near(before.box[side], after.box[side]))) return null
  const shifts = after.rects.flatMap((rect) => {
    const same = before.rects.find((row) => row.index === rect.index)
    return same ? [same.top - rect.top, same.bottom - rect.bottom] : []
  })
  if (shifts.length === 0) return NaN
  return shifts.every((shift) => near(shift, shifts[0]!)) ? shifts[0]! : null
}

function createParts(options: RowReorderOptions) {
  const rows = new Set<Row>()
  let area: ViewRef | undefined
  let scroller: Scroller | undefined
  let scrolled = { y: 0, max: Infinity }
  let armed: Row | null = null
  let press: Press | null = null
  let point = { x: 0, y: 0 }
  let shot: Shot = { box: { x: 0, y: 0, width: 0, height: 0 }, rects: [], offset: 0 }
  let measuring = false
  let stale = false
  /** 松手前报过几次变化（滚动、大小），`counted` 是 `shot` 算进了几次 */
  let changes = 0
  let counted = 0
  /** 已经松手：`at` 是松手那一刻的位置，落点按它算；`late` 是松手前报过的变化还没量到，`offset` 是那时滚到哪 */
  let drop: { at: Shot; late: boolean; offset: number } | null = null
  let frame = 0
  /** 自动滚动最后要滚到的位置 */
  let scrollingTo = NaN

  /** 正在拖第几行 */
  const drag = signal<number | null>(null)
  /** 落在第几行前面；null 是不换位置 */
  const slot = signal<number | null>(null)
  /** 正按着第几行的抓手，拖没拖动都算 */
  const held = signal<number | null>(null)
  const ids = computed(() => options.ids())
  const identity = computed(() => ids().join('\n'))
  /** 浮着的行，从拖起来到滑到位。记 id：滑回去的途中列表可能变了 */
  const floating = signal<string | null>(null)
  const gap = signal<Gap | null>(null)
  const floatingIndex = computed(() => {
    const at = floating() === null ? -1 : ids().indexOf(floating()!)
    return at < 0 ? null : at
  })
  /** 浮着的行在列表没滚动时的位置 */
  let rest: number | null = null
  /** 按下那一点离行顶多远 */
  let grab: number | null = null
  /** 浮着的行多高，让位和落点都按它算 */
  let tall = 0
  /** 松手以后行正滑向哪：`to` 是滑到就换过去的位置，null 是滑回原位 */
  let landing: { from: number; to: number | null; ids: string } | null = null
  const scrollValue = createAnimatedValue(0)
  const carried = createAnimatedValue(0)
  /** 滚动量在原生那边同一帧抵消，自动滚动时行不抖 */
  const offset = carried.add(scrollValue)

  const inside = (reach = 0) => {
    const { box } = shot
    return point.x >= box.x && point.x <= box.x + box.width && point.y >= box.y - reach && point.y <= box.y + box.height + reach
  }

  /** 浮着的行现在的顶边：跟着指针，不出列表的头尾 */
  const floatTop = () => {
    const { box, rects } = shot
    const top = clamp(point.y, box.y, box.y + box.height) - (grab ?? 0)
    return clamp(top, rects[0]!.top, rects[rects.length - 1]!.bottom - tall)
  }
  /**
   * 浮着的行现在落在第几行前面，null 是不换位置。它的前沿越过一行的中线就算过了那一行：往上看顶边，往下看底边。
   * 不按指针算：抓手在行顶，往下拖高的行时指针还没到，下一行已经整个盖住了
   */
  const target = () => {
    const from = untracked(drag)
    const { rects } = shot
    if (from === null || rects.length === 0 || !inside()) return null
    const top = floatTop()
    const middle = (rect: Rect) => (rect.top + rect.bottom) / 2
    const above = rects.find((rect) => rect.index < from && top < middle(rect))
    const below = rects.findLast((rect) => rect.index > from && top + tall > middle(rect))
    return above ? above.index : below ? below.index + 1 : null
  }
  const rectOf = (index: number) => shot.rects.find((rect) => rect.index === index)
  /** 拖走这一行，后面的行要补多少：行高加行距 */
  const pitchOf = (from: number) => {
    const [own, next, previous] = [rectOf(from), rectOf(from + 1), rectOf(from - 1)]
    if (!own) return untracked(gap)?.pitch ?? 0
    return next ? next.top - own.top : own.bottom - (previous?.bottom ?? own.top)
  }
  const carry = () => {
    if (rest !== null && rectOf(untracked(drag)!)) carried.set(floatTop() - rest)
  }
  const locate = () => {
    const from = untracked(drag)
    if (from === null) return
    carry()
    const next = { from, slot: target(), pitch: pitchOf(from) }
    const previous = untracked(gap)
    batch(() => {
      slot.set(next.slot)
      if (previous?.from !== from || previous.slot !== next.slot || !near(previous.pitch, next.pitch)) gap.set(next)
    })
  }
  /** 第几行因为让位要挪多少 */
  const shiftOf = (index: number, now: Gap | null) => {
    if (!now || now.slot === null) return 0
    if (index > now.from && index < now.slot) return -now.pitch
    return index < now.from && index >= now.slot ? now.pitch : 0
  }

  /** 量外框和画出来的行。量的途中又有变化就量完再补一次 */
  const measure = async () => {
    if (measuring) {
      stale = true
      return
    }
    measuring = true
    const seen = changes
    const dropped = drop !== null
    const mounted = [...rows]
    // 前后各读一次滚动量：一样，这一份位置才对得上它
    const scroll = () => (dropped ? null : scrollValue.getValue().catch(() => null))
    const [before, [outer, ...found], after] = await Promise.all([scroll(), Promise.all([area, ...mounted.map((row) => row.node)].map((node) => node?.measure().catch(() => null) ?? null)), scroll()])
    measuring = false
    const again = stale
    stale = false
    if (!press) return
    shot = {
      box: outer ? { ...outer.pagePosition, ...outer.bounds.size } : shot.box,
      rects: found
        .flatMap((at, i) => (at ? [{ index: untracked(mounted[i]!.index), top: at.pagePosition.y, bottom: at.pagePosition.y + at.bounds.size.height, left: at.pagePosition.x, right: at.pagePosition.x + at.bounds.size.width }] : []))
        .sort((a, b) => a.index - b.index),
      offset: scrolled.y,
    }
    counted = seen
    const own = rectOf(press.from)
    if (own) {
      grab ??= press.startY - own.top
      tall = own.bottom - own.top
      if (rest === null || (before !== null && before === after)) rest = own.top + (before ?? scrolled.y)
    }
    if (drop) return settle(drop, dropped, !!outer && found.every((at, i) => at || !rows.has(mounted[i]!)))
    locate()
    if (again) void measure()
  }

  /**
   * 松手以后量完一次。落点按松手那一刻的位置算，以列表报上来的为准；松手以后开始量的（`dropped`）只用来核对，分不清先后的不换：
   * - 量不到：不换
   * - 松手前报过的变化才量到：正好滚了报过的那么多，就按它算；对不上，松手以后可能又变了，落点和松手时画的线一样才算
   * - 之后只差滚动：是松手以后滚的，落点不变；别的变化，指针下面还是同一处才换
   */
  const settle = (now: NonNullable<typeof drop>, dropped: boolean, complete: boolean) => {
    if (dropped && !complete) return finish(false)
    const by = scrolledBy(now.at, shot)
    const sameTarget = target() === untracked(slot)
    if (now.late) {
      if (!complete || counted !== changes) return void measure()
      if (!sameTarget && (by === null || !near(by, now.offset - now.at.offset))) return finish(false)
      locate()
      drop = { ...now, at: shot, late: false }
    } else if (dropped) return finish(by !== null || sameTarget)
    void measure()
  }

  /** 按住以后滚了、大小变了：重新量。自己滚的、刚画出来的行不算变化，松手以后的不管 */
  const changed = (own = false) => {
    if (!press || drop) return
    if (!own) changes++
    void measure()
  }

  const speed = () => {
    if (!inside(SCROLL_REACH)) return 0
    const { box } = shot
    const up = box.y + EDGE - point.y
    const down = point.y - (box.y + box.height - EDGE)
    const depth = Math.max(up, down)
    return depth <= 0 ? 0 : Math.sign(up - down) * -Math.min(1, depth / EDGE) * MAX_STEP
  }
  const autoScroll = () => {
    frame = 0
    const step = untracked(drag) === null ? 0 : speed()
    const y = Math.max(0, Math.min(scrolled.max, scrolled.y + step))
    if (step === 0 || y === scrolled.y || !scroller) return
    // 位置只认 onScroll 报的：自己往上加，列表滚不动时会越加越偏
    scrollingTo = y
    scroller.scrollTo({ y, animated: false })
    frame = requestAnimationFrame(autoScroll)
  }

  /** 还是按下时的那一份，也还能排 */
  const same = (now: Press) => untracked(identity) === now.ids && untracked(options.enabled)

  const active = useActive()

  /** 行滑到位了：这时才换位。让位的位移和列表的新顺序同一批生效，行看着没动 */
  const complete = () => {
    const now = landing
    if (!now) return
    landing = null
    const moved = now.to !== null && untracked(identity) === now.ids && untracked(options.enabled)
    batch(() => {
      floating.set(null)
      gap.set(moved ? { from: now.from, slot: null, pitch: 0, still: true } : null)
      if (moved) options.onMove(now.from, now.to!)
    })
  }
  const finish = (commit: boolean) => {
    const from = untracked(drag)
    const at = untracked(slot)
    const moved = commit && press !== null && at !== null && same(press)
    const pressed = press?.ids ?? ''
    press = null
    drop = null
    held.set(null)
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    if (from === null) return
    const own = rectOf(from)
    const end = !moved ? own?.top : at > from ? own && rectOf(at - 1) && rectOf(at - 1)!.bottom - (own.bottom - own.top) : rectOf(at)?.top
    const now = { from, to: !moved ? null : at > from ? at - 1 : at, ids: pressed }
    landing = now
    batch(() => {
      drag.set(null)
      slot.set(null)
      if (!moved) gap.set(null)
    })
    if (end === undefined || rest === null || untracked(reduceMotion) || !untracked(active)) return complete()
    const done = () => {
      if (landing === now) complete()
    }
    carried.spring(end - rest, SPRING.crispFast).then(done, done)
  }

  const begin = () => {
    if (!press) return
    if (!same(press)) return finish(false)
    const { from } = press
    batch(() => {
      drag.set(from)
      // 先把位置放好再浮起来，第一帧不跳
      carry()
      floating.set(untracked(ids)[from] ?? null)
      options.onStart?.(from)
    })
  }

  const focused = WindowFocusContext()
  // 从按下起就看着，不等拖起来：按住不动时换了记录，再拖走的就是另一条
  effect(() => {
    if (held() === null || !press) return
    const shown = active() && focused()
    if (shown) press.front = true
    // 点一下没激活的窗口就开始拖，按下时窗口还没报得焦：到过前台再离开才算
    const left = !shown && (press.front || drag() !== null)
    if (identity() !== press.ids || !options.enabled() || left) untracked(() => finish(false))
  })
  // 松手后页面切走，滑动停了等不到结束：当场换位
  effect(() => {
    if (floating() !== null && !active()) untracked(complete)
  })
  const keys = useWindowKeymap()
  effect(() => {
    if (drag() === null) return
    return keys.bind('escape', () => finish(false), { overFocused: true })
  })
  cleanup(() => {
    press = null
    landing = null
    if (frame) cancelAnimationFrame(frame)
  })

  return {
    options,
    ids,
    drag,
    held,
    floatingIndex,
    gap,
    shiftOf,
    offset,
    scrollValue,
    setArea: (node: ViewRef) => (area = node),
    setScroller: (node: Scroller) => (scroller = node),
    scrolled: (e: ScrollEvent) => {
      scrolled.max = Math.max(0, e.contentSize.height - e.size.height)
      scrolled.y = e.offset.y
      changed(frame !== 0 || near(e.offset.y, scrollingTo))
    },
    /** 外框或某一行的大小变了（旁边展开、窗口变窄）：落点线跟着新的位置走。`first` 是这一行刚画出来 */
    resized: (first = false) => changed(first),
    register: (row: Row) => {
      rows.add(row)
      return () => rows.delete(row)
    },
    arm: (row: Row) => (armed = row),
    /** 抓手只登记，指针由外层容器接：虚拟列表自动滚动时会回收被拖的那一行，抓手没了拖动也不断 */
    claim: () => {
      const row = armed
      armed = null
      if (!row) return false
      // 上一次松手还没量完就又按下：上一次作废。已经在滑的当场到位
      if (press) finish(false)
      complete()
      if (!untracked(options.enabled)) return false
      const from = untracked(row.index)
      press = { from, ids: untracked(identity), startY: 0, front: false }
      scrollingTo = NaN
      rest = null
      grab = null
      held.set(from)
      return true
    },
    grant: (e: GestureResponderEvent) => {
      if (!press) return
      point = { x: e.pageX, y: e.pageY }
      press.startY = e.pageY
      shot = { ...shot, rects: [] }
      changed()
    },
    move: (e: GestureResponderEvent) => {
      if (!press || drop) return
      point = { x: e.pageX, y: e.pageY }
      if (untracked(drag) === null) {
        if (Math.abs(point.y - press.startY) < START || shot.rects.length === 0) return
        begin()
        if (!press) return
      }
      locate()
      if (!frame && speed() !== 0) frame = requestAnimationFrame(autoScroll)
      // 整个列表被推走时大小没变，没有事件报，跟着指针量
      void measure()
    },
    /** 松手的位置可能和最后一次移动不同：停下滚动，按松手这一点落 */
    release: (e: GestureResponderEvent) => {
      if (!press || drop) return
      if (untracked(drag) === null) return finish(false)
      point = { x: e.pageX, y: e.pageY }
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      locate()
      drop = { at: shot, late: counted !== changes, offset: scrolled.y }
      void measure()
    },
    finish,
  }
}

/**
 * 组件体里调用：行的先后有意义的列表，用抓手拖动换位置。整行跟着指针走，别的行让出落点。只管拖动和落点，换位、保存、失败还原由调用方在 onMove 里做。
 * 列表外面包 ReorderArea，每行包 ReorderRow，再给 ListRow 的 handle 放 ReorderHandle；SectionList 直接收 reorder
 */
export function createRowReorder(options: RowReorderOptions): RowReorder {
  const parts = createParts(options)
  const lifted = (index: number) => parts.floatingIndex() === index
  const divided = (index: number) => !lifted(index) && index + Math.sign(parts.shiftOf(index, parts.gap())) > 0
  return { dragging: () => parts.drag(), lifted, divided, scrollRef: parts.setScroller, onScroll: parts.scrolled, scrollValue: parts.scrollValue, parts }
}

export type ReorderAreaProps = {
  /** createRowReorder 返回的那一份，和里面的抓手用同一个 */
  reorder: RowReorder
  /** 测试用的标识，挂在外层 */
  testID?: string
  /** 外层的布局类，如 `flex-1 min-h-0` */
  class?: string
  /** 滚动容器，里面是能拖的行 */
  children?: JSX.Element
}

/** 包在滚动容器外面：接住拖动的指针 */
export function ReorderArea(props: ReorderAreaProps) {
  const { parts } = props.reorder
  return (
    <View
      testID={props.testID}
      ref={parts.setArea}
      onLayout={() => parts.resized()}
      class={`relative overflow-hidden ${props.class ?? ''}`}
      onStartShouldSetResponder={() => parts.claim()}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => {
        parts.grant(e)
        return true
      }}
      onResponderMove={parts.move}
      onResponderRelease={parts.release}
      onResponderTerminate={() => parts.finish(false)}
    >
      {props.children}
      <If when={parts.drag() !== null}>
        <View accessibilityElementsHidden class="absolute inset-0" style={{ cursor: 'grabbing' }} />
      </If>
    </View>
  )
}

export type ReorderRowProps = {
  /** createRowReorder 返回的那一份，和外层的 ReorderArea 用同一个 */
  reorder: RowReorder
  /** 这一行现在排第几，从 0 起；换位以后要跟着变 */
  index: number
  /** 外层的布局类 */
  class?: string
  /** 一行：ListRow，和画在行间的分隔线 */
  children?: JSX.Element
}

/**
 * 一行的外层：拖着它时整行跟着指针走，拖别的行时让位。只改位移，不增删节点、不重新排版。
 * 要直接放在列表容器里，和别的行是兄弟：浮着的行靠它盖在别的行上面
 */
export function ReorderRow(props: ReorderRowProps) {
  const { parts } = props.reorder
  const lifted = () => props.reorder.lifted(props.index)
  let last = untracked(() => parts.shiftOf(props.index, parts.gap()))
  const shift = createAnimatedValue(last)
  effect(() => {
    const now = parts.gap()
    const next = parts.shiftOf(props.index, now)
    if (next === last && !now?.still) return
    last = next
    if (now?.still) shift.set(next)
    else springTo(shift, next)
  })
  const lane = () => (!TOUCH && parts.ids().length > 1 ? (parts.options.handle?.left ?? DEFAULT_LEFT) + GRIP + GRIP_GAP : 0)
  return (
    <RowReorderContext.Provider value={{ lifted, lane }}>
      <View class={props.class} style={{ zIndex: lifted() ? 1 : 0, transform: [{ translateY: lifted() ? parts.offset : shift }] }}>
        {props.children}
      </View>
    </RowReorderContext.Provider>
  )
}

export type ReorderHandleProps = {
  /** createRowReorder 返回的那一份，和外层的 ReorderArea 用同一个 */
  reorder: RowReorder
  /** 这一行现在排第几，从 0 起；换位以后要跟着变 */
  index: number
  /** 抓手离行顶的距离，和首行文字对齐，如 `top-2`；抓手高 24。横向位置在 createRowReorder 的 handle */
  class?: string
  /** 测试用的标识，挂在抓手上 */
  testID?: string
}

/**
 * 排序抓手，放进 ListRow 的 handle，在行的最左边，行的内容排在它右边；只有一行时不出，内容也不让位。
 * 不进 Tab 序列：键盘和读屏用行上的移动命令，每行多一个停靠点只会拖慢 Tab
 */
export function ReorderHandle(props: ReorderHandleProps) {
  const { parts } = props.reorder
  const { options } = parts
  let release: (() => void) | undefined
  let laidOut = false
  const row = { index: () => props.index } as Row
  cleanup(() => release?.())
  const enabled = () => options.enabled()
  const label = () => (enabled() ? options.label() : options.reason?.() || options.label())
  return (
    <If when={!TOUCH && parts.ids().length > 1}>
      <View
        ref={(node) => {
          release?.()
          row.node = node
          release = parts.register(row)
        }}
        onLayout={() => {
          parts.resized(!laidOut)
          laidOut = true
        }}
        class="absolute inset-0"
        style={{ pointerEvents: 'box-none' }}
      >
        <View
          testID={props.testID}
          accessible
          role="button"
          focusable={false}
          accessibilityLabel={joinText([label(), parts.ids()[props.index] === undefined ? '' : options.preview(props.index)])}
          accessibilityState={{ disabled: !enabled() }}
          tooltip={parts.drag() === null ? textTooltip(label()) : undefined}
          onStartShouldSetResponder={() => {
            parts.arm(row)
            return false
          }}
          class={`absolute justify-center items-start ${TRANSITION.fade} ${enabled() ? 'opacity-80 group-hover:opacity-100' : 'opacity-40'} ${props.class ?? ''}`}
          style={{ left: options.handle?.left ?? DEFAULT_LEFT, width: HIT, height: HIT, cursor: enabled() ? 'grab' : 'default' }}
        >
          <View class="items-center" style={{ width: GRIP }}>
            <Icon name="grip" size={14} color={parts.held() === props.index ? 'foreground' : 'muted-foreground'} />
          </View>
        </View>
      </View>
    </If>
  )
}
