import { CHART_LINE, chartTextWidth, segments } from './chartKit'
import { band, diffOf, evenTicks, niceTicks, placeLabels, point, signedTicks, spreadY, sumOf, tickSteps, upward } from './chartLayout'
import type { LabelSide, LabelWant, Need, PlacedLabel, Rect, Scale, Segment } from './chartLayout'
import { bridge } from './chartMotion'
import type { MorphLeg, MorphShape } from './chartMotion'

/** 组合图的坐标：只算数，不碰界面。关掉的系列也有坐标，显隐时才能从旧形状变到新形状 */

export type ComboSide = 'left' | 'right'
type SeriesInput = { key: string; mark: 'bar' | 'line' | 'area'; axis: ComboSide; values: readonly (number | null)[]; visible: boolean }
/** text 是图上数值的写法，tick 是刻度的写法，不给就和数值一样 */
type AxisInput = { max?: number; text: (value: number) => string; tick?: (value: number) => string }
/** series 不给就管这根轴上的全部系列 */
export type ReferenceInput = { key: string; value: number; axis: ComboSide; goal: 'above' | 'below'; series?: string; tag: string }

export type ComboInput = {
  count: number
  series: SeriesInput[]
  stacked: boolean
  left: AxisInput
  right?: AxisInput
  references: ReferenceInput[]
  valueLabels: 'key' | 'all' | 'none'
  /** 一根轴写几个刻度，0 也算；不给就按高度定 */
  tickCount?: number
  /** 断口上写的字 */
  gapText: string
  /** 图区（含轴字）的宽高 */
  box: { w: number; h: number }
}

/** 上边留 22：贴着轴顶的点（100%）上方也放得下一行数值；下边是横轴的字 */
export const PAD = { top: 22, bottom: 24 }
export const BAR = { max: 40, gap: 2, seam: 1, outer: 0.12, inner: { single: 0.32, grouped: 0.28, stacked: 0.36 } }
export const TAG_HEIGHT = 18
/** 有负数时绘图区下面再留一行，和上边一样高：柱底贴着最低的刻度时，数值也写得下 */
const FOOT = PAD.top

/** 先直接比，越过了再看是不是只差算出来的尾差：绝大多数点到第一步就够了 */
export const misses = (r: { value: number; goal: 'above' | 'below' }, v: number) => (r.goal === 'above' ? v < r.value : v > r.value) && diffOf(v, r.value) !== 0

/** 坐标是谁的：每个系列、每条参考线占从 at 起的 size 个；empty 是一个数都没有的线 */
export type ComboMeta = { count: number; parts: { id: string; at: number; size: number; empty: boolean }[] }

/**
 * 换数据时每个坐标的起点：按键找到自己的旧坐标，就用此刻的位置，系列换了顺序、增减了也不会接到别人的线上。
 * 新加的柱从底部长出来；新加的线、原来一个数都没有的线没画过，直接放在新位置（再淡入），
 * 否则会从 0 升上来，像真的涨过。格数变了对不上，给 null 重新长
 */
export function refitCombo(now: number[], from: ComboMeta, next: MorphShape<ComboMeta>): MorphLeg<ComboMeta> | null {
  if (from.count !== next.meta.count) return null
  const base = next.base ?? next.to
  const start = next.meta.parts.flatMap(({ id, at, size }) => {
    const old = from.parts.find((part) => part.id === id && !part.empty)
    return old ? now.slice(old.at, old.at + size) : base.slice(at, at + size)
  })
  return { from: start, to: next.to, meta: next.meta }
}

/** 参考线管不管这个系列 */
const governs = (r: ReferenceInput, s: { key: string; axis: ComboSide }) => r.axis === s.axis && (r.series === undefined || r.series === s.key)

/** 一根轴要放下的范围：all 按全部系列算，否则只算开着的 */
function axisNeed(input: ComboInput, side: ComboSide, all: boolean): Need {
  const on = input.series.filter((s) => s.axis === side && (all || s.visible))
  const bars = on.filter((s) => s.mark === 'bar')
  const values = on.flatMap((s) => s.values.map((v) => v ?? 0))
  const integer = values.every(Number.isInteger)
  // 一摞正的往上、负的往下，两头各要放得下
  if (input.stacked && bars.length)
    for (let i = 0; i < input.count; i++) for (const sign of [1, -1]) values.push(sign * bars.reduce((t, s) => t + Math.max(0, sign * (s.values[i] ?? 0)), 0))
  // 管着的系列都关掉时，参考线不在图上，不为它留高
  values.push(...input.references.filter((r) => on.some((s) => governs(r, s))).map((r) => r.value))
  const lo = Math.min(0, ...values)
  const hi = Math.max(0, ...values)
  // 双轴：柱让出上面约四成给另一条轴的线，常见取值下两组数据各占一层
  const shared = bars.length > 0 && input.series.some((s) => s.axis !== side && s.mark !== 'bar' && (all || s.visible))
  return { lo, hi: (hi || (lo ? 0 : 1)) / (shared ? 0.62 : 1), integer, max: (side === 'left' ? input.left : input.right)?.max }
}

type AxisScale = Scale & { signed: boolean }
/** 两根轴的刻度。都没有负数时各算各的，从 0 起；有一根有负数，两根就按同样的格数分，0 对齐 */
function axisScales(input: ComboInput, steps: number, height: number, all: boolean): { left: AxisScale; right: AxisScale | null } {
  const needs = (input.right ? (['left', 'right'] as const) : (['left'] as const)).map((side) => axisNeed(input, side, all))
  const signed = needs.some((n) => n.lo < 0)
  const scales = signed ? signedTicks(needs, steps, height) : needs.map((n) => (n.max === undefined ? niceTicks(n.hi, steps, n.integer) : evenTicks(n.max, steps)))
  const [left, right = null] = scales.map((s, i) => ({ ...s, signed: needs[i].lo < 0 }))
  return { left, right }
}

export type ComboPlan = ReturnType<typeof planCombo>

export function planCombo(input: ComboInput) {
  const { count, series, references } = input
  // 按全部系列认有没有负数：开关图例时绘图区不变高变矮
  const foot = input.valueLabels !== 'none' && series.some((s) => s.values.some((v) => v !== null && v < 0)) ? FOOT : 0
  const h = Math.max(0, input.box.h - PAD.top - PAD.bottom - foot)
  const base = tickSteps(h || 160)
  // 0–100 分三格会出 33.3：上限定死的轴只用 2 / 4 / 5 格
  const auto = base === 3 && (input.left.max !== undefined || input.right?.max !== undefined) ? 4 : base
  // 一格不能比刻度字矮，再多就叠在一起
  const most = Math.max(1, Math.min(20, Math.floor((h || 160) / CHART_LINE)))
  const steps = input.tickCount === undefined ? auto : Math.max(1, Math.min(most, Math.round(input.tickCount) - 1)) || auto
  const { left, right } = axisScales(input, steps, h, false)
  const whole = axisScales(input, steps, h, true)
  /** 写出来的刻度：没有负数的轴跟着另一根轴往下延伸时，0 以下不写 */
  const written = (scale: AxisScale | null) => scale?.ticks.filter((t) => t >= 0 || scale.signed) ?? []
  const tickText = (axis: AxisInput, value: number) => (axis.tick ?? axis.text)(value)
  /** 参考线的牌子：双轴时贴在自己那根轴一侧，单轴时在右边空着的一侧，不盖刻度 */
  const tagSide = (r: ReferenceInput): ComboSide => (right ? r.axis : 'right')
  // 左右留白按「全部系列都在」时的刻度定：开关图例时绘图区不变宽变窄
  const gutter = (side: ComboSide) => {
    const axis = side === 'left' ? input.left : input.right
    const ticks = [left, right, whole.left, whole.right].flatMap((s) => (s === left || s === whole.left) === (side === 'left') ? written(s) : [])
    const text = axis ? Math.ceil(Math.max(0, ...ticks.map((t) => chartTextWidth(tickText(axis, t))))) : 0
    const tag = Math.ceil(Math.max(0, ...references.filter((r) => tagSide(r) === side).map((r) => chartTextWidth(r.tag, 500) + 10)))
    return Math.max(text, tag) + 8
  }
  const gutterL = gutter('left')
  const gutterR = gutter('right')
  const w = Math.max(0, input.box.w - gutterL - gutterR)
  const ready = w > 0 && h > 0
  // 按外框尺寸认「在拖窗口」：轴字变宽也会让绘图区变窄，那是换数据，仍要变形
  const frame = `${input.box.w}x${input.box.h}x${count}`

  const yLeft = upward(left, h)
  const yRight = right ? upward(right, h) : yLeft
  const y = (side: ComboSide) => (side === 'right' ? yRight : yLeft)
  const clampY = (v: number) => Math.min(h, Math.max(0, v))
  /** 0 在哪：两根轴在同一条线上。没有负数时就是底边 */
  const zero = clampY(yLeft(0))

  const bars = series.filter((s) => s.mark === 'bar')
  const lines = series.filter((s) => s.mark !== 'bar')
  const banded = bars.length > 0
  const inner = input.stacked ? BAR.inner.stacked : bars.length > 1 ? BAR.inner.grouped : BAR.inner.single
  const slot = band(count, w, inner, BAR.outer)
  const cx = (i: number) => (banded ? slot.center(i) : point(count, w)(i))
  /** 离 x 最近的一格 */
  const near = (x: number) => {
    const pitch = cx(1) - cx(0)
    return count > 1 && pitch > 0 ? Math.min(count - 1, Math.max(0, Math.round((x - cx(0)) / pitch))) : 0
  }

  // ——— 柱：每根 x, y, w, h ———
  const to: number[] = []
  const from: number[] = []
  const widthOf = (columns: number) => Math.min(slot.width, columns * BAR.max + (columns - 1) * BAR.gap)
  const columns = input.stacked ? 1 : Math.max(1, bars.filter((s) => s.visible).length)
  const groupW = widthOf(columns)
  // 柱很多时缝跟着变细，柱至少是缝的两倍宽；缝不变的话会把柱挤没
  const gap = Math.min(BAR.gap, groupW / (columns * 3 - 1))
  const barW = (groupW - (columns - 1) * gap) / columns
  /** 全部系列都在时一组有多宽：读数放哪按它定，开关图例时不换地方 */
  const fullW = widthOf(input.stacked ? 1 : Math.max(1, bars.length))
  /** 堆叠：正的从 0 往上叠、负的往下叠，各叠到多少；合计是两头相抵后的数 */
  const piles = { up: new Array<number>(count).fill(0), down: new Array<number>(count).fill(0) }
  /**
   * 一摞从 0 往外的每条分界。两头照实画，才对得上刻度；中间的落在整数上，1 的缝在 1 倍屏上才是清楚的一条。
   * 旁边有一段矮得缝都要变细时照实画，取整会把它舍没了
   */
  const cutsOf = (i: number, sign: 1 | -1) => {
    const cuts = [zero]
    let sum = 0
    for (const s of bars) {
      const v = s.visible ? s.values[i] ?? 0 : 0
      if (v * sign > 0) cuts.push(clampY(y(s.axis)(sum += v)))
    }
    const tall = (k: number) => Math.abs(cuts[k] - cuts[k - 1]) >= BAR.seam * 6 + 1
    return cuts.map((cut, k) => (k > 0 && k < cuts.length - 1 && tall(k) && tall(k + 1) ? Math.round(cut) : cut))
  }
  const cuts = input.stacked ? Array.from({ length: count }, (_, i) => ({ up: cutsOf(i, 1), down: cutsOf(i, -1) })) : []
  /** 每一摞已经叠了几段 */
  const stackedSoFar = { up: new Array<number>(count).fill(0), down: new Array<number>(count).fill(0) }
  let column = 0
  const barRects: { key: string; i: number; rect: Rect }[] = []
  for (const s of bars) {
    for (let i = 0; i < count; i++) {
      const x0 = cx(i) - groupW / 2
      let rect: Rect
      if (input.stacked) {
        const own = s.values[i] ?? 0
        const side = own < 0 ? 'down' : 'up'
        const v = s.visible ? own : 0
        const at = stackedSoFar[side][i]
        const near = cuts[i][side][at]
        const far = v === 0 ? near : cuts[i][side][at + 1]
        // 段很矮时缝跟着变细，不然几十段叠起来只看得见缝。缝留在靠 0 的那头，一摞的外沿才对得上刻度
        const seam = at > 0 && v !== 0 ? Math.min(BAR.seam, Math.abs(near - far) / 6) : 0
        rect = { x: x0, y: own < 0 ? near + seam : far, w: barW, h: Math.max(0, Math.abs(near - far) - seam) }
        piles[side][i] += v
        if (v !== 0) stackedSoFar[side][i]++
      } else {
        // 关掉的系列收成零宽，旁边的柱顺势补上
        const end = clampY(y(s.axis)(s.values[i] ?? 0))
        rect = { x: x0 + column * (barW + gap), y: Math.min(end, zero), w: s.visible ? barW : 0, h: Math.abs(zero - end) }
      }
      if (s.visible) barRects.push({ key: s.key, i, rect })
      to.push(rect.x, rect.y, rect.w, rect.h)
      from.push(rect.x, zero, rect.w, 0)
    }
    if (s.visible) column++
  }
  /** 某一格几个系列相抵后的数，和读数里的合计是同一种算法 */
  const net = (list: SeriesInput[], i: number) => sumOf(list.flatMap((s) => s.values[i] ?? []))
  const totals = piles.up.map((_, i) => net(bars.filter((s) => s.visible), i))
  /** 有正有负的那几摞：合计不在柱的外沿上，另画一道线标出来。anyMixed 按全部系列算，图例不会跳动 */
  const mixed = input.stacked ? totals.flatMap((_, i) => (piles.up[i] > 0 && piles.down[i] < 0 ? [i] : [])) : []
  const anyMixed = input.stacked && totals.some((_, i) => [1, -1].every((sign) => bars.some((s) => sign * (s.values[i] ?? 0) > 0)))
  // ——— 线：每点一个 y；参考线：每条一个 y ———
  const lineAt = to.length
  for (const s of lines) {
    const ys = bridge(s.values).map((v) => clampY(y(s.axis)(v)))
    to.push(...ys)
    from.push(...ys)
  }
  const refAt = to.length
  const refY = references.map((r) => clampY(y(r.axis)(r.value)))
  to.push(...refY)
  from.push(...refY)
  // ——— 0 那条线；堆叠时每一摞的合计 ———
  const zeroAt = to.length
  const netY = input.stacked && bars.length ? totals.map((v) => clampY(y(bars[0].axis)(v))) : []
  to.push(zero, ...netY)
  from.push(zero, ...netY.map(() => zero))
  const parts = [
    ...bars.map((s, i) => ({ id: `bar ${s.key}`, at: i * count * 4, size: count * 4, empty: false })),
    ...lines.map((s, i) => ({ id: `line ${s.key}`, at: lineAt + i * count, size: count, empty: s.values.every((v) => v === null) })),
    ...references.map((r, i) => ({ id: `ref ${r.key}`, at: refAt + i, size: 1, empty: false })),
    { id: 'zero', at: zeroAt, size: 1, empty: false },
    ...(netY.length ? [{ id: 'net', at: zeroAt + 1, size: count, empty: false }] : []),
  ]
  const shape: MorphShape<ComboMeta> | null = ready ? { to, base: from, frame, id: JSON.stringify(parts.map((part) => part.id)), meta: { count, parts } } : null

  // ——— 参考线的牌子：同一侧挨得近的竖向排开 ———
  const targets = (r: ReferenceInput) => series.filter((s) => governs(r, s))
  const tagYs = new Map((['left', 'right'] as const).flatMap((side) => {
    const group = references.flatMap((r, k) => (tagSide(r) === side ? [{ key: r.key, y: refY[k], h: TAG_HEIGHT }] : []))
    return spreadY(group, -TAG_HEIGHT / 2, h + TAG_HEIGHT / 2).map((at, k): [string, number] => [group[k].key, at])
  }))
  const tags = references.map((r) => ({ key: r.key, side: tagSide(r), y: tagYs.get(r.key)!, on: targets(r).some((s) => s.visible) }))
  const axisOn = (side: ComboSide) => series.some((s) => s.axis === side && s.visible)
  // 被牌子挤到的刻度不写
  const clear = (side: ComboSide, at: number) => tags.every((t) => !t.on || t.side !== side || Math.abs(t.y + TAG_HEIGHT / 2 - at) >= (TAG_HEIGHT + CHART_LINE) / 2)
  const axisTicks = (side: ComboSide) => {
    const scale = side === 'left' ? left : right
    const axis = side === 'left' ? input.left : input.right
    if (!ready || !scale || !axis || !axisOn(side)) return []
    return written(scale).map((t) => ({ y: y(side)(t), text: tickText(axis, t) })).filter((t) => clear(side, t.y))
  }

  // ——— 没达标：折线上画环，柱换颜色 ———
  /** 管着这个系列的参考线里最严的一条：几条都越过时只圈越过它的点，圈多了就没有重点 */
  const strictest = (s: { key: string; axis: ComboSide }) =>
    references
      .filter((r) => governs(r, s))
      .reduce<ReferenceInput | null>((a, r) => (!a ? r : (r.goal === 'below' ? r.value > a.value : r.value < a.value) ? r : a), null)
  /** 柱自己的颜色说明是哪个系列，所以只有参考线管的就是这一个系列时才换色 */
  const alone = (r: ReferenceInput) => r.series !== undefined || targets(r).filter((s) => s.mark === 'bar').length === 1
  const badBars = new Set<string>()
  if (!input.stacked)
    for (const s of bars) {
      const limit = strictest(s)
      if (limit && alone(limit)) s.values.forEach((v, i) => v !== null && misses(limit, v) && badBars.add(`${s.key} ${i}`))
    }
  /** 堆叠比的是合计：没达标的那一摞在外沿压一道警示色 */
  const badTotals: number[] = []
  const floor =
    input.stacked && bars.length
      ? references.filter((r) => r.axis === bars[0].axis && r.series === undefined).reduce<ReferenceInput | null>((a, r) => (!a ? r : (r.goal === 'below' ? r.value > a.value : r.value < a.value) ? r : a), null)
      : null
  if (floor) totals.forEach((v, i) => bars.some((s) => s.visible && s.values[i] !== null) && misses(floor, v) && badTotals.push(i))
  /** 图例里要解释的没达标：哪条参考线、画成柱还是环、此刻图上有没有。关掉的系列也算进来，图例不会跳动 */
  const missed: { key: string; mark: 'bar' | 'ring'; on: boolean }[] = []
  const miss = (key: string, mark: 'bar' | 'ring', on: boolean) => {
    const known = missed.find((m) => m.key === key && m.mark === mark)
    if (known) known.on ||= on
    else missed.push({ key, mark, on })
  }
  if (input.stacked) {
    const all = totals.map((_, i) => net(bars, i))
    if (floor && (badTotals.length || all.some((v, i) => bars.some((s) => s.values[i] !== null) && misses(floor, v)))) miss(floor.key, 'bar', badTotals.length > 0)
  } else for (const s of bars) if (s.values.some((_, i) => badBars.has(`${s.key} ${i}`))) miss(strictest(s)!.key, 'bar', s.visible)
  /** 第 si 条线第 i 点上的标记：ring 没达标，dot 断口或孤点 */
  const dots: { si: number; i: number; kind: 'ring' | 'dot' }[] = []
  lines.forEach((s, si) => {
    const limit = strictest(s)
    const runs = segments(s.values)
    const ends = new Set(runs.flatMap((run, k) => [...(k > 0 || run.length === 1 ? [run[0].index] : []), ...(k < runs.length - 1 || run.length === 1 ? [run[run.length - 1].index] : [])]))
    s.values.forEach((v, i) => {
      if (v === null) return
      if (limit && misses(limit, v)) {
        dots.push({ si, i, kind: 'ring' })
        miss(limit.key, 'ring', s.visible)
      } else if (ends.has(i)) dots.push({ si, i, kind: 'dot' })
    })
  })

  return {
    ready, w, h, foot, frame, gutterL, gutterR, left, right, y, cx, near, banded, step: slot.step, groupW, fullW, barW,
    bars, lines, barRects, lineAt, refAt, zeroAt, netAt: zeroAt + 1, shape, tags, dots, badBars, badTotals, missed, totals, piles, mixed, anyMixed,
    signed: left.signed || right?.signed === true,
    leftTicks: axisTicks('left'), rightTicks: axisTicks('right'),
  }
}

/** 障碍物：柱、线、参考线、点。常驻数值都绕开它们。只有折线时，at 那一格画的是一根竖线，也要绕开 */
function obstacles(input: ComboInput, p: ComboPlan, at?: number) {
  const { count } = input
  const rects: Rect[] = []
  const strokes: Segment[] = []
  const lines = p.lines.filter((s) => s.visible)
  const bars = p.bars.filter((s) => s.visible)
  const text = (v: number, side: ComboSide) => (side === 'right' && input.right ? input.right : input.left).text(v)

  const barOwn = new Map<string, Rect>()
  if (input.stacked && bars.length)
    for (let i = 0; i < count; i++) {
      const [top, bottom] = [p.piles.up[i], p.piles.down[i]].map((v) => Math.min(p.h, Math.max(0, p.y(bars[0].axis)(v))))
      const r = { x: p.cx(i) - p.barW / 2, y: top, w: p.barW, h: bottom - top }
      rects.push(r)
      barOwn.set(`total:${i}`, r)
    }
  else
    for (const r of p.barRects) {
      rects.push(r.rect)
      barOwn.set(`${r.key} ${r.i}`, r.rect)
    }
  for (const s of lines)
    for (const run of segments(s.values))
      for (let k = 1; k < run.length; k++) strokes.push({ x1: p.cx(run[k - 1].index), y1: p.y(s.axis)(run[k - 1].value), x2: p.cx(run[k].index), y2: p.y(s.axis)(run[k].value) })
  if (at !== undefined && !p.banded) strokes.push({ x1: p.cx(at), y1: 0, x2: p.cx(at), y2: p.h })
  // 跟画布一样按左轴全部刻度画 1 点的线，轴字让给牌子的刻度也算。参考线画在轴的范围内。
  const grid = p.left.ticks.map((t) => Math.min(p.h - 1, Math.round(p.y('left')(t))))
  const references = input.references.flatMap((r, k) => p.tags[k].on ? [Math.max(0, Math.min(p.h, p.y(r.axis)(r.value)))] : [])
  const dotOwn = new Map<string, Rect>()
  for (const d of p.dots) {
    const s = p.lines[d.si]
    if (!s.visible) continue
    const r = { x: p.cx(d.i) - 4, y: p.y(s.axis)(s.values[d.i]!) - 4, w: 8, h: 8 }
    rects.push(r)
    dotOwn.set(`${s.key} ${d.i}`, r)
  }
  return { blocks: { rects, segments: strokes, grid, references }, lines, bars, barOwn, dotOwn, text }
}

/** 写在柱的外端：正数在柱顶上面，负数在柱底下面 */
const outerEnd = (own: Rect, v: number) => ({
  x: own.x + own.w / 2,
  y: v < 0 ? own.y + own.h : own.y,
  prefer: (v < 0 ? ['bottom', 'bottom-right', 'bottom-left'] : ['top', 'top-right', 'top-left']) as LabelSide[],
  strict: true,
  own,
})

/** 只写一格的数值：每条线一个，每根柱一个，堆叠的写合计。没达标的点写在离开参考线的那一侧；放不下就不写，读数里都有 */
export function planSlotLabels(input: ComboInput, p: ComboPlan, i: number): PlacedLabel[] {
  if (!p.ready || input.valueLabels === 'none' || i < 0 || i >= input.count) return []
  const { blocks, lines, bars, barOwn, dotOwn, text } = obstacles(input, p, i)
  const wants: LabelWant[] = []
  // 只有折线时，居中会被竖线穿过，先试同一侧的右边和左边
  const beside = (side: 'top' | 'bottom'): LabelSide[] => (p.banded ? [] : [`${side}-right`, `${side}-left`, 'right', 'left'])
  for (const s of lines) {
    const v = s.values[i]
    if (v === null) continue
    const low = input.references.some((r) => governs(r, s) && r.goal === 'above' && misses(r, v))
    wants.push({ key: `now ${s.key}`, text: text(v, s.axis), x: p.cx(i), y: p.y(s.axis)(v), prefer: low ? ['bottom', ...beside('bottom'), 'top'] : ['top', ...beside('top'), 'bottom'], own: dotOwn.get(`${s.key} ${i}`) })
  }
  if (input.stacked) {
    if (bars.some((s) => s.values[i] !== null)) wants.push({ key: 'now:total', text: text(p.totals[i], bars[0].axis), ...outerEnd(barOwn.get(`total:${i}`)!, p.totals[i]) })
  } else for (const s of bars) if (s.values[i] !== null) wants.push({ key: `now ${s.key}`, text: text(s.values[i], s.axis), ...outerEnd(barOwn.get(`${s.key} ${i}`)!, s.values[i]) })
  return placeLabels(wants, blocks, { x: 0, y: -PAD.top, w: p.w, h: PAD.top + p.h + p.foot })
}

/**
 * 常驻数值。key 只标关键值，整张图最多 4 个：线标最新、最低、最高（多条线标全图最高和各自最新），柱标全图最高的一根，有负数时再标最低的一根。
 * 数值相同的不重复标；没达标的点只画环不写数，除非它正好是关键值。at 是停着光标的那一格，数值绕开那里的竖线
 */
export function planValueLabels(input: ComboInput, p: ComboPlan, at?: number): PlacedLabel[] {
  const { count } = input
  if (!p.ready || input.valueLabels === 'none' || !count) return []
  const all = input.valueLabels === 'all'
  const { blocks, lines, bars, barOwn, dotOwn, text } = obstacles(input, p, at)

  const wants: LabelWant[] = []
  const seen = new Set<string>()
  type Dot = { s: SeriesInput; i: number; v: number }
  const mark = ({ s, i, v }: Dot, prefer: LabelSide[], once = true) => {
    const same = `${s.key} ${v}`
    if (once && seen.has(same)) return
    seen.add(same)
    wants.push({ key: `${s.key} ${i}`, text: text(v, s.axis), x: p.cx(i), y: p.y(s.axis)(v), prefer, own: dotOwn.get(`${s.key} ${i}`) })
  }
  const pointsOf = (s: SeriesInput): Dot[] => s.values.flatMap((v, i) => (v === null ? [] : [{ s, i, v }]))
  const every = lines.flatMap(pointsOf)
  if (all) for (const q of every) mark(q, ['top', 'bottom'], false)
  else if (every.length) {
    const high = every.reduce((a, q) => (q.v > a.v ? q : a))
    const low = every.reduce((a, q) => (q.v < a.v ? q : a))
    const latest = lines.flatMap((s) => pointsOf(s).slice(-1))
    if (lines.length === 1) {
      mark(latest[0], latest[0].i === low.i ? ['bottom', 'left', 'top'] : ['top', 'top-left', 'left', 'bottom'])
      mark(low, ['bottom', 'right', 'left'])
      mark(high, ['top', 'top-right', 'top-left', 'right'])
    } else {
      mark(high, ['top'])
      for (const q of latest) mark(q, ['top', 'bottom'])
    }
  }
  const barEnd = (key: string, side: ComboSide, v: number) => wants.push({ key, text: text(v, side), ...outerEnd(barOwn.get(key)!, v) })
  /** 最高的一根；有负数时加上最低的一根 */
  const extremes = <T,>(list: T[], v: (item: T) => number): T[] => {
    if (!list.length) return []
    const high = list.reduce((a, item) => (v(item) > v(a) ? item : a))
    const low = list.reduce((a, item) => (v(item) < v(a) ? item : a))
    return v(low) < 0 && low !== high ? [high, low] : [high]
  }
  if (input.stacked && bars.length) {
    const side = bars[0].axis
    const shown = Array.from({ length: count }, (_, i) => i).filter((i) => bars.some((s) => s.values[i] !== null))
    for (const i of all ? shown : extremes(shown, (i) => p.totals[i])) barEnd(`total:${i}`, side, p.totals[i])
  } else if (bars.length) {
    const cells = p.barRects.flatMap((r) => {
      const s = p.bars.find((b) => b.key === r.key)!
      const v = s.values[r.i]
      return v === null ? [] : [{ ...r, v, axis: s.axis }]
    })
    for (const c of all ? cells : extremes(cells, (c) => c.v)) barEnd(`${c.key} ${c.i}`, c.axis, c.v)
  }
  const picked = all ? wants : wants.slice(0, 4)
  // 断口的说明排最后：放不下就只留断口两端的点，读数里照样写「暂无数据」
  for (const s of lines) {
    const runs = segments(s.values)
    for (let k = 1; k < runs.length; k++) {
      const a = runs[k - 1][runs[k - 1].length - 1]
      const z = runs[k][0]
      picked.push({ key: `${s.key} gap ${z.index}`, text: input.gapText, x: (p.cx(a.index) + p.cx(z.index)) / 2, y: (p.y(s.axis)(a.value) + p.y(s.axis)(z.value)) / 2, prefer: ['bottom', 'top'], muted: true })
    }
  }
  return placeLabels(picked, blocks, { x: 0, y: -PAD.top, w: p.w, h: PAD.top + p.h + p.foot })
}
