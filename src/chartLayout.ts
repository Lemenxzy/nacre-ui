import { CHART_LINE, chartTextWidth } from './chartKit'

/** 图上的刻度、比例尺和文字避让。只算数，不碰界面 */

/** 图形之间的留白：文字离图形 6，离绘图区边 2，标签之间 4 */
const GAP = { label: 6, edge: 2, between: 4 }

/**
 * 相加，去掉算出来的尾差：19.99 × 100 − 1998.99 是 0.01，(1 − 95 / 100) × 100 − 5 是 0，不给 -0。图、读数、同期和目标都用它，才不会一处说达标、一处说没达标。
 *
 * 每笔都不取整，加完才取一次：先取整的话，一笔钱分成十几份，零头会凑出一分来。加的时候把每步丢掉的尾数另外记着（Neumaier 求和），几个数怎么排都一样。
 * 最后留几位小数看最大那个数：小于 10 时留 12 位，整数部分每多一位就少留一位，最少留到分。保证对的范围是金额到万亿、精确到分，比例精确到 0.01%，更细的差不保证精度
 */
export function sumOf(values: readonly number[]): number {
  let [total, lost, most] = [0, 0, 0]
  for (const v of values) {
    const next = total + v
    lost += Math.abs(total) >= Math.abs(v) ? total - next + v : v - next + total
    total = next
    most = Math.max(most, Math.abs(v))
  }
  if (!Number.isFinite(total)) return total
  let digits = 12
  for (let top = 10; most >= top && digits > 2; top *= 10) digits--
  return Number((total + lost).toFixed(digits)) + 0
}
/** a 比 b 多多少，一样是 0 */
export const diffOf = (a: number, b: number) => sumOf([a, -b])

export type Band = { start: number; step: number; width: number; center: (i: number) => number }
/** 每格一段的比例尺（d3 band）：paddingInner、paddingOuter 都是步长的比例，整体居中。和 `nsh/base/plot` 的算法一致，指针命中才对得上 */
export function band(n: number, size: number, paddingInner: number, paddingOuter = 0): Band {
  const step = size / Math.max(1, n - paddingInner + paddingOuter * 2)
  const start = (size - step * (n - paddingInner)) / 2
  const width = step * (1 - paddingInner)
  return { start, step, width, center: (i) => start + i * step + width / 2 }
}
/** 第一格在左边、最后一格在右边 */
export const point = (n: number, size: number) => (i: number) => (n <= 1 ? size / 2 : (i / (n - 1)) * size)
/** 从 min 到 top 的纵轴：值越大越靠上 */
export const upward = ({ min, top }: Scale, size: number) => (v: number) => size * (1 - (v - min) / (top - min || 1))

/** 一根纵轴的范围和刻度。没有负数时 min 是 0 */
export type Scale = { min: number; top: number; ticks: number[] }

/** 刻度档位比 1 / 2 / 5 密一些：上限不会一下跳一大档，把柱压矮 */
const NICE = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]
/** 不小于 raw 的一格，是好读的数；个数类（integer）没有小数刻度 */
function niceStep(raw: number, integer: boolean): number {
  // 一个数都没有的轴分成 1 一格
  const least = raw || 1
  const exp = Math.pow(10, Math.floor(Math.log10(least)))
  const candidates = [...NICE.map((k) => k * exp), ...NICE.map((k) => k * exp * 10)].map((v) => Number(v.toPrecision(6)))
  return candidates.find((v) => v >= least * (1 - 1e-9) && (!integer || Number.isInteger(v))) ?? Math.ceil(least)
}
/** 0 以上 up 格，以下 down 格 */
const stepTicks = (step: number, up: number, down = 0): Scale => {
  const ticks = Array.from({ length: up + down + 1 }, (_, k) => Number((step * (k - down)).toPrecision(10)))
  return { min: ticks[0], top: ticks[up + down], ticks }
}
/** 把 0 到上限分成 steps 格 */
export const niceTicks = (max: number, steps: number, integer: boolean) => stepTicks(niceStep(max / steps, integer), steps)
/** 上限定死时平均分 */
export const evenTicks = (top: number, steps: number) => stepTicks(top / steps, steps)

/** 一根轴上的数要占的范围，lo ≤ 0 ≤ hi；max 是定死的上限 */
export type Need = { lo: number; hi: number; integer: boolean; max?: number }
/** 数据占了多少，按占得最少的那根轴算 */
const filled = (needs: Need[], scales: Scale[]) => Math.min(...scales.map((s, i) => ((needs[i].max ?? needs[i].hi) - needs[i].lo) / (s.top - s.min)))
/** 两头都放得下，差不到千分之一像素的不算；上限定死时，上面只到上限 */
const covers = (s: Scale, { lo, hi, max = hi }: Need) => Math.max(s.min - lo, max - s.top) <= (s.top - s.min) * 1e-6
/** 放得下的分法里数据占得最满的，一样满的取排在前面的 */
const fullest = (needs: Need[], plans: Scale[][]) =>
  plans.filter((plan) => plan.every((s, i) => covers(s, needs[i]))).reduce<Scale[] | null>((a, b) => (a && filled(needs, b) <= filled(needs, a) + 1e-9 ? a : b), null)
/** 一格里放得下一行字、还留点空 */
const CELL = 24

/**
 * 有负数时的刻度：每根轴在 0 以上、以下都分一样多格，两根轴的 0 才在同一条线上，网格线也只有一套。
 * 几种分法里挑数据占得最满的，分出来不好读的（100 分三格）不用。定死的上限不动：这样往下放不下时改用 deepTicks
 */
export function signedTicks(given: Need[], steps: number, height: number): Scale[] {
  // 上限定在 0（只看亏损）：0 以上不分格
  const needs = given.map((n) => (n.max !== undefined && n.max <= 0 ? { ...n, hi: 0, max: undefined } : n))
  const divide = (up: number, down: number): Scale[][] => {
    const scales = needs.flatMap(({ lo, hi, integer, max }) => {
      if (max === undefined) return [stepTicks(niceStep(Math.max(up ? hi / up : 0, -lo / down), integer), up, down)]
      const step = Number((max / up).toPrecision(10))
      return up === 1 || readable(step) ? [stepTicks(step, up, down)] : []
    })
    return scales.length === needs.length ? [scales] : []
  }
  const above = needs.some((n) => n.hi > 0 || n.max !== undefined)
  // 多分一格也行，只要一格还放得下一行字
  const totals = [steps, steps - 1, steps + 1].filter((n) => n >= 2 && (n <= steps || height / n >= CELL))
  const plans = totals.flatMap((total) => Array.from({ length: total - (above ? 1 : 0) }, (_, k) => divide(total - k - 1, k + 1)).flat())
  return fullest(needs, plans) ?? deepTicks(needs, steps, height)
}
/** 整数，或者最多两位有效数字 */
const readable = (v: number) => Number.isInteger(v) || v === Number(v.toPrecision(2))

/**
 * 负数比定死的上限大好几倍（上限 10、最低 -100）：0 以上只有一格，顶上就是上限；0 以下另按好读的数分格，不跟着上限的格子走。
 * 0 以上那一格窄得放不下一行字时，上限那条刻度不写，比例照旧
 */
function deepTicks(needs: Need[], steps: number, height: number): Scale[] {
  const depth = (n: Need) => (n.max === undefined ? 0 : -n.lo / n.max)
  // 往下伸得最深的那根轴说了算，另一根按同样的比例往下伸，0 才对得齐
  const lead = needs.reduce((a, b) => (depth(b) > depth(a) ? b : a))
  /** 0 以下分 down 格，每格是上限的 gap 倍 */
  const divide = (gap: number, down: number, tidy: boolean): Scale[][] => {
    const unit = height / (1 + gap * down)
    if (down > 1 && unit * gap < CELL) return []
    const scales = needs.flatMap(({ lo, hi, integer, max }) => {
      const top = max ?? niceStep(Math.max(hi, -lo / (gap * down)), integer)
      const step = Number((gap * top).toPrecision(10))
      if (tidy && lo < 0 && !(integer ? Number.isInteger(step) : readable(step))) return []
      const below = stepTicks(step, 0, down)
      return [{ min: below.min, top, ticks: unit >= CHART_LINE ? [...below.ticks, top] : below.ticks }]
    })
    return scales.length === needs.length ? [scales] : []
  }
  const plans = (tidy: boolean) =>
    Array.from({ length: steps }, (_, k) => steps - k).flatMap((down) =>
      divide(tidy ? niceStep(-lead.lo / down, lead.integer) / lead.max! : niceStep(depth(lead) / down, true), down, tidy))
  // 两根轴没有都好读的分法时，每格取上限的整数倍；分一格总是放得下的，除非有无穷大
  const rough = plans(false)
  return fullest(needs, plans(true)) ?? fullest(needs, rough) ?? rough[rough.length - 1]
}
/** 图多高分几格：每格至少 36，2 到 5 格 */
export const tickSteps = (height: number) => Math.max(2, Math.min(5, Math.floor(height / 36)))

/** 截到放得下为止，末尾加省略号 */
export function clipText(text: string, width: number): string {
  if (chartTextWidth(text) <= width) return text
  const chars = [...text]
  while (chars.length > 1 && chartTextWidth(`${chars.join('')}…`) > width) chars.pop()
  return `${chars.join('')}…`
}

export type XTick = { /** 第几格 */ i: number; x: number; text: string; now?: boolean }
/**
 * 横轴文字：居中在格子下，只在超出 lo–hi 时收进来，按收进后的真实位置算相邻至少隔 12；隔格取 1 / 2 / 3 / 4 / 6 / 8 / 12 / 24。
 * now 是固定的当前那一格（今天、本月）：加粗、总写出来，挤到的邻居让开。指针指着哪格不从这里走，那只换颜色（组件标准 6.3）
 */
export function xTicks(labels: readonly string[], center: (i: number) => number, lo: number, hi: number, now?: number): XTick[] {
  const n = labels.length
  // 一个标签比整条轴还宽时截断，全文在读数里
  const texts = labels.map((t) => clipText(t, hi - lo))
  const box = (i: number) => {
    const w = chartTextWidth(texts[i], i === now ? 500 : 400)
    const x = Math.max(lo, Math.min(hi - w, center(i) - w / 2))
    return { x, r: x + w }
  }
  const clear = (a: number, b: number) => box(Math.max(a, b)).x - box(Math.min(a, b)).r >= 12
  const at = (list: number[]): XTick[] => {
    if (now === undefined) return list.map((i) => ({ i, x: box(i).x, text: texts[i] }))
    const kept = [...list.filter((i) => i !== now && clear(i, now)), now].sort((a, b) => a - b)
    return kept.map((i) => ({ i, x: box(i).x, text: texts[i], now: i === now }))
  }
  if (!n) return []
  for (const step of [1, 2, 3, 4, 6, 8, 12, 24]) {
    const out: number[] = []
    for (let i = 0; i < n; i += step) out.push(i)
    if (out.every((i, k) => k === 0 || box(i).x - box(out[k - 1]).r >= 12)) return at(out)
  }
  return box(0).r <= hi ? at([0]) : []
}

export type Rect = { x: number; y: number; w: number; h: number }
const overlap = (a: Rect, b: Rect, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad
export type Segment = { x1: number; y1: number; x2: number; y2: number }

/** 线段和矩形是否相交（Liang–Barsky） */
export function crosses(s: Segment, r: Rect, pad = 0): boolean {
  const x0 = r.x - pad, x1 = r.x + r.w + pad, y0 = r.y - pad, y1 = r.y + r.h + pad
  let t0 = 0, t1 = 1
  const dx = s.x2 - s.x1, dy = s.y2 - s.y1
  const p = [-dx, dx, -dy, dy]
  const q = [s.x1 - x0, x1 - s.x1, s.y1 - y0, y1 - s.y1]
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false
    } else {
      const t = q[i] / p[i]
      if (p[i] < 0) t0 = Math.max(t0, t)
      else t1 = Math.min(t1, t)
      if (t0 > t1) return false
    }
  }
  return true
}

export type LabelSide = 'top' | 'bottom' | 'right' | 'left' | 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
export type LabelWant = {
  key: string
  text: string
  /** 锚点（数据点、柱顶） */
  x: number
  y: number
  /** 先试哪几个位置 */
  prefer?: LabelSide[]
  /** 说明文字（无数据），不是数值 */
  muted?: boolean
  /** 自己的标记（柱、点）：不算障碍 */
  own?: Rect
  /** 只试 prefer 里的位置（柱的数值只能在柱顶外） */
  strict?: boolean
}
export type PlacedLabel = LabelWant & Rect & { backdrop?: boolean }

const SIDES: LabelSide[] = ['top', 'bottom', 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'left', 'right']

/**
 * 按优先级逐个放标签：不出绘图区、不压任何图形和已放的标签，几个位置都不行就不放。返回放下的
 * （做法同 ECharts labelLayout、Swift Charts overflowResolution）
 */
export function placeLabels(wants: LabelWant[], obstacles: { rects: Rect[]; segments: Segment[]; grid: number[]; references: number[] }, bounds: Rect): PlacedLabel[] {
  const placed: PlacedLabel[] = []
  // 参考线两侧留 8，网格是一条高 1 的实线，上下各让 2。只有网格能用底色遮。
  const refs = obstacles.references.map((y) => ({ top: Math.floor(y - 8), bottom: Math.ceil(y + 8) }))
  const bands = [...refs, ...obstacles.grid.map((y) => ({ top: y - 2, bottom: y + 3 }))]
  for (const want of wants) {
    const w = chartTextWidth(want.text, want.muted ? 400 : 500)
    const h = CHART_LINE
    const g = GAP.label
    const above = want.y - g - h
    const below = want.y + g
    const at: Record<LabelSide, { x: number; y: number }> = {
      top: { x: want.x - w / 2, y: above },
      bottom: { x: want.x - w / 2, y: below },
      right: { x: want.x + g, y: want.y - h / 2 },
      left: { x: want.x - g - w, y: want.y - h / 2 },
      'top-right': { x: want.x + g / 2, y: above },
      'top-left': { x: want.x - g / 2 - w, y: above },
      'bottom-right': { x: want.x + g / 2, y: below },
      'bottom-left': { x: want.x - g / 2 - w, y: below },
    }
    const order = want.strict ? (want.prefer ?? ['top']) : [...(want.prefer ?? []), ...SIDES.filter((s) => !want.prefer?.includes(s))]
    // 线上点的数值不挪到参考线的另一边：没达标的写到线上面，看着像达标了。柱的数值只写在柱外端，断口的说明没有数，不管这一条
    const across = (r: Rect) => !want.strict && !want.muted && obstacles.references.some((y) => (want.y - y) * (r.y + r.h / 2 - y) < 0)
    const fits = (r: Rect) => {
      if (across(r)) return false
      if (r.x < bounds.x + GAP.edge || r.y < bounds.y || r.x + r.w > bounds.x + bounds.w - GAP.edge || r.y + r.h > bounds.y + bounds.h) return false
      if (obstacles.rects.some((o) => o !== want.own && overlap(r, o, 1))) return false
      if (obstacles.segments.some((s) => crosses(s, r, 2))) return false
      return !placed.some((p) => overlap(r, p, GAP.between))
    }
    // 按原来的方向向外挪，最多再挪一行，以免把数值看成别的点的。垫底的位置留到所有方向都试过以后再用。
    let best: PlacedLabel | undefined
    for (const side of order) {
      const { x, y } = at[side]
      const dir = side.startsWith('top') ? -1 : side.startsWith('bottom') ? 1 : 0
      const clear = (lines: typeof bands) => {
        let next = y
        for (;;) {
          const line = lines.find((l) => next < l.bottom && next + h > l.top)
          if (!line) return { x, y: next, w, h }
          if (!dir) return
          next = dir < 0 ? line.top - h : line.bottom
          if (Math.abs(next - y) > h) return
        }
      }
      const free = clear(bands)
      if (free && fits(free)) {
        best = { ...want, ...free }
        break
      }
      if (!best) {
        const backed = clear(refs)
        if (backed && fits(backed)) best = { ...want, ...backed, backdrop: true }
      }
    }
    if (best) placed.push(best)
  }
  return placed
}

/** 竖向排开（环形外侧标签、挨得近的参考线牌子）：按期望中心排好，先往下推开重叠的，再从底往上收回出界的 */
export function spreadY(items: { y: number; h: number }[], top: number, bottom: number, gap = 2): number[] {
  const order = items.map((it, i) => ({ ...it, i })).sort((a, b) => a.y - b.y)
  const ys: number[] = new Array(items.length)
  let cursor = top
  for (const it of order) {
    ys[it.i] = Math.max(it.y - it.h / 2, cursor)
    cursor = ys[it.i] + it.h + gap
  }
  let limit = bottom
  for (let k = order.length - 1; k >= 0; k--) {
    const it = order[k]
    ys[it.i] = Math.min(ys[it.i], limit - it.h)
    limit = ys[it.i] - gap
  }
  return ys
}
