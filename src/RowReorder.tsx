import { Text, View, batch, cleanup, computed, createAnimatedValue, effect, reduceMotion, signal, untracked } from 'nsh'
import type { GestureResponderEvent, JSX, ScrollEvent, ViewRef } from 'nsh'
import { WindowFocusContext, useActive, useWindowKeymap } from './Activity'
import { textTooltip } from './HelpTip'
import { Icon } from './Icon'
import { SPRING } from './motion'
import { TRANSITION } from './motionTokens'
import { FLOAT_CLASS, floatStyle } from './surface'
import { TEXT_SIZE, TOUCH } from './textSize'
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
  /** 行名：写在跟手小卡上，也接在抓手的读屏名后面，每行的抓手听得出是哪一行 */
  preview: (index: number) => string
  /**
   * 抓手的图标（占宽 8）离行左缘或右缘多远。默认贴左缘；左缘有别的抓取区，或行首有序号时，挪到内容的空当里。
   * 能按住的范围是 24 × 24，图标两边各多出 8，不越过行边；这一块盖在行上，按它不会打开这一行，和旁边的按钮至少隔 8
   */
  handle?: { left: number } | { right: number }
  /** 松手落在新位置才调用；`to` 是移走这一行之后的下标 */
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
type Scroller = { scrollTo: (options: { y?: number; animated?: boolean }) => void }

export type RowReorder = {
  /** 正在拖的行 */
  dragging: () => number | null
  /** 这一行正被拖着：原位置的内容变淡 */
  lifted: (index: number) => boolean
  /** 挂到滚动容器的 scrollRef 上，拖到上下边缘时由它滚动；SectionList 自己挂 */
  scrollRef: (node: Scroller) => void
  /** 挂到同一个滚动容器的 onScroll 上：滚到哪、滚到底没有、滚动后每一行在哪，都靠它报。不挂就不会自动滚动；SectionList 自己挂 */
  onScroll: (e: ScrollEvent) => void
  /** 给 ReorderArea、ReorderHandle 用 */
  parts: ReturnType<typeof createParts>
}

/** 按下后移动超过它才算拖动，只点一下抓手什么也不发生 */
const START = 3
const EDGE = 48
const MAX_STEP = 14
/** 拖着的时候，指针出了列表上下边这么远还接着自动滚动。只管滚动：出了列表就没有落点，松手不换位 */
const SCROLL_REACH = 32
const CARD_HEIGHT = 32
/** 抓手图标占的宽，不超过行里最小的左内缩 */
const GRIP = 8
/** 能按住的范围，边长（组件标准 2.2） */
const HIT = 24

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
  const line = signal<{ y: number; left: number; width: number } | null>(null)
  const card = signal<{ text: string; left: number; settling: boolean } | null>(null)
  const cardY = createAnimatedValue(0)
  const identity = computed(() => options.ids().join('\n'))

  const cardTop = () => Math.max(0, Math.min(shot.box.height - CARD_HEIGHT, point.y - shot.box.y - CARD_HEIGHT / 2))
  const inside = (reach = 0) => {
    const { box } = shot
    return point.x >= box.x && point.x <= box.x + box.width && point.y >= box.y - reach && point.y <= box.y + box.height + reach
  }

  /** 指针现在落在第几行前面，null 是不换位置 */
  const target = () => {
    const from = untracked(drag)
    const { rects } = shot
    if (from === null || rects.length === 0 || !inside()) return null
    const at = rects.find((rect) => point.y < (rect.top + rect.bottom) / 2)?.index ?? rects[rects.length - 1]!.index + 1
    return at === from || at === from + 1 ? null : at
  }
  const locate = () => {
    if (untracked(drag) === null) return
    const at = target()
    const { box, rects } = shot
    const last = rects[rects.length - 1]
    const y = Math.round((rects.find((rect) => rect.index === at)?.top ?? last?.bottom ?? 0) - box.y)
    const next = at === null || !last ? null : { y, left: last.left - box.x + GRIP, width: last.right - last.left - GRIP - 8 }
    const previous = untracked(line)
    batch(() => {
      slot.set(at)
      if (!next || previous?.y !== next.y || previous.left !== next.left || previous.width !== next.width) line.set(next)
    })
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
    const [outer, ...found] = await Promise.all([area, ...mounted.map((row) => row.node)].map((node) => node?.measure().catch(() => null) ?? null))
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

  const finish = (commit: boolean) => {
    const from = untracked(drag)
    const target = untracked(slot)
    const landing = untracked(line)
    const valid = commit && press !== null && same(press)
    press = null
    drop = null
    held.set(null)
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    if (from === null) return
    const move = valid && target !== null
    const origin = shot.rects.find((rect) => rect.index === from)
    const rest = move ? landing?.y : origin && origin.top - shot.box.y
    batch(() => {
      drag.set(null)
      slot.set(null)
      line.set(null)
      const shown = untracked(card)
      if (!shown || rest === undefined || untracked(reduceMotion)) card.set(null)
      else {
        const settling = { ...shown, settling: true }
        card.set(settling)
        const done = () => {
          if (untracked(card) === settling) card.set(null)
        }
        cardY.spring(rest, SPRING.crispFast).then(done, done)
      }
      if (move) options.onMove(from, target > from ? target - 1 : target)
    })
  }

  const begin = () => {
    if (!press) return
    if (!same(press)) return finish(false)
    const { from } = press
    const at = shot.rects.find((rect) => rect.index === from)
    batch(() => {
      drag.set(from)
      card.set({ text: untracked(() => options.preview(from)), left: (at?.left ?? shot.box.x) - shot.box.x + GRIP, settling: false })
      options.onStart?.(from)
    })
  }

  const active = useActive()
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
  const keys = useWindowKeymap()
  effect(() => {
    if (drag() === null) return
    return keys.bind('escape', () => finish(false), { overFocused: true })
  })
  cleanup(() => {
    press = null
    if (frame) cancelAnimationFrame(frame)
  })

  return {
    options,
    drag,
    held,
    line,
    card,
    cardY,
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
      if (!row || !untracked(options.enabled)) return false
      // 上一次松手还没量完就又按下：上一次作废
      if (press) finish(false)
      const from = untracked(row.index)
      press = { from, ids: untracked(identity), startY: 0, front: false }
      scrollingTo = NaN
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
      cardY.set(cardTop())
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
 * 组件体里调用：行的先后有意义的列表，用抓手拖动换位置。只管拖动和落点，换位、保存、失败还原由调用方在 onMove 里做。
 * 列表外面包 ReorderArea，每行给 ListRow 的 handle 放 ReorderHandle；SectionList 直接收 reorder
 */
export function createRowReorder(options: RowReorderOptions): RowReorder {
  const parts = createParts(options)
  const dragging = () => parts.drag()
  return { dragging, lifted: (index) => dragging() === index, scrollRef: parts.setScroller, onScroll: parts.scrolled, parts }
}

export type ReorderAreaProps = {
  /** createRowReorder 返回的那一份，和里面的抓手用同一个 */
  reorder: RowReorder
  /** 跟手小卡是 `${testID}-card`，落点线是 `${testID}-line` */
  testID?: string
  /** 外层的布局类，如 `flex-1 min-h-0` */
  class?: string
  /** 滚动容器，里面是能拖的行 */
  children?: JSX.Element
}

/** 包在滚动容器外面：接住拖动的指针，画跟手小卡和落点线 */
export function ReorderArea(props: ReorderAreaProps) {
  const { parts } = props.reorder
  const id = (part: string) => `${props.testID ?? 'reorder'}-${part}`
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
      <If when={parts.line() !== null}>
        <View
          testID={id('line')}
          accessibilityElementsHidden
          class="absolute h-0.5 rounded-full bg-brand-strong"
          style={{ top: (parts.line()?.y ?? 0) - 1, left: parts.line()?.left ?? 0, width: parts.line()?.width ?? 0, pointerEvents: 'none' }}
        />
      </If>
      <If when={parts.card() !== null}>
        <View
          testID={id('card')}
          accessibilityElementsHidden
          class={`absolute top-0 flex-row items-center px-3 ${FLOAT_CLASS} ${TRANSITION.fade}`}
          classList={{ 'opacity-0': parts.card()?.settling === true }}
          style={{ ...floatStyle(), height: CARD_HEIGHT, left: parts.card()?.left ?? 0, maxWidth: 360, pointerEvents: 'none', transform: [{ translateY: parts.cardY }] }}
        >
          <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{parts.card()?.text ?? ''}</Text>
        </View>
      </If>
    </View>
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
 * 排序抓手，放进 ListRow 的 handle。浮在行上、不占宽度，内容不挪位；只有一行时不出。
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
  const at = options.handle ?? { left: 0 }
  const side = 'left' in at ? 'left' : 'right'
  const offset = 'left' in at ? at.left : at.right
  // 图标两边各多出一截能按住的地方；图标贴着行边时全往行里长，不伸到行外被裁掉
  const spare = Math.max(0, Math.min(offset, (HIT - GRIP) / 2))
  return (
    <If when={!TOUCH && options.ids().length > 1}>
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
          accessibilityLabel={joinText([label(), options.ids()[props.index] === undefined ? '' : options.preview(props.index)])}
          accessibilityState={{ disabled: !enabled() }}
          tooltip={parts.drag() === null ? textTooltip(label()) : undefined}
          onStartShouldSetResponder={() => {
            parts.arm(row)
            return false
          }}
          class={`absolute justify-center ${side === 'left' ? 'items-start' : 'items-end'} ${TRANSITION.fade} ${enabled() ? 'opacity-80 group-hover:opacity-100' : 'opacity-40'} ${props.class ?? ''}`}
          style={{ [side]: offset - spare, [side === 'left' ? 'paddingLeft' : 'paddingRight']: spare, width: HIT, height: HIT, cursor: enabled() ? 'grab' : 'default' }}
        >
          <View class="items-center" style={{ width: GRIP }}>
            <Icon name="grip" size={14} color={parts.held() === props.index ? 'foreground' : 'muted-foreground'} />
          </View>
        </View>
      </View>
    </If>
  )
}
