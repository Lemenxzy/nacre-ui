/** AI 图标的形状：七个点在几种队形之间换。坐标、半径以画布边长为 1，透明度按颜色拆开，加起来是这个点的总透明度 */
export const AI_MARK_STATES = ['rest', 'think', 'search', 'write', 'done', 'fail'] as const
export type AiMarkState = (typeof AI_MARK_STATES)[number]

export type Dot = {
  x: number
  y: number
  radius: number
  /** color 色的透明度 */
  neutral: number
  /** ai-dot 色的透明度 */
  dot: number
  /** ai 色的透明度 */
  ai: number
}

type Point = [number, number]
/** x、y、半径（以画布中心为原点、约半边长为 1），透明度，ai 色占的比例 */
type Raw = [number, number, number, number, number]

const TURN = Math.PI * 2
const REACH = 0.47
/** think 每 1.05 秒换一次队形，其中 0.75 秒在动；明暗 4.2 秒、中心点 2.1 秒一轮，12 步后全部回到起点 */
const STEP = 1.05
const MOVE = 0.75
const THINK_STEPS = 12
/** 余温的时间常数、点亮要用的时间，毫秒 */
const COOLING = 420
const KINDLE = 60

/** 播一遍的毫秒数：think、search、write 是一轮，done、fail 只播一次 */
export const AI_MARK_DURATION: Record<AiMarkState, number> = {
  rest: 0,
  think: STEP * THINK_STEPS * 1000,
  search: (TURN / 2.4) * 1000,
  write: 2400,
  done: 700,
  fail: 700,
}

/** 不播动画时停在哪一刻：write 取最后一个字刚写出的时候，done、fail 取终点 */
export const AI_MARK_STILL: Record<AiMarkState, number> = { rest: 0, think: 0, search: 0, write: 0.663, done: 1, fail: 1 }

const clamp = (x: number, low: number, high: number) => Math.min(high, Math.max(low, x))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const mixPoint = (a: Point, b: Point, k: number): Point => [mix(a[0], b[0], k), mix(a[1], b[1], k)]
const bump = (distance: number, width: number) => Math.exp((-distance * distance) / width)
/** 离 0 最近的等价位置，一轮长 span */
const wrap = (x: number, span: number) => x - span * Math.round(x / span)
/** 一轮长 span 毫秒、在 litAt 点亮的点此刻的余温：点亮时是 1，之后按指数冷却 */
const warmth = (now: number, litAt: number, span: number) => {
  const age = (((now - litAt) % span) + span) % span
  return Math.max(Math.exp(-age / COOLING), 1 - (span - age) / KINDLE)
}
/** 余温高时是 ai 色，冷到三成以下全是 ai-dot 色 */
const leadOf = (heat: number) => clamp((heat - 0.3) / 0.6, 0, 1)
/** 余温降到一半前保持最亮，之后变暗 */
const lightOf = (heat: number) => Math.min(1, heat * 2)
const inOut = (at: number) => {
  const x = clamp(at, 0, 1)
  return x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2
}
/** 带一点回弹 */
const spring = (at: number) => (at >= 1 ? 1 : at <= 0 ? 0 : 1 - Math.exp(-6.5 * at) * Math.cos(8.5 * at))

const ring = (count: number, radius: number): Point[] => Array.from({ length: count }, (_, i) => {
  const angle = (i / count - 0.25) * TURN
  return [Math.cos(angle) * radius, Math.sin(angle) * radius]
})
const rotate = ([x, y]: Point, angle: number): Point => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)]

const HEX: Point[] = [[0, 0], ...ring(6, 0.66)]
const TRIANGLE: Point[] = [[0, 0], ...ring(3, 0.84).flatMap((corner, i, corners) => [corner, mixPoint(corner, corners[(i + 1) % 3], 0.5)])]
const LINES: Point[] = [[-0.66, 0.62], [-0.66, -0.6], [0, -0.6], [0.66, -0.6], [-0.66, 0], [0, 0], [0.66, 0]]
const CHECK: Point[] = [[-0.22, 0.42], [-0.74, -0.06], [-0.48, 0.18], [0.04, 0.12], [0.3, -0.18], [0.54, -0.46], [0.76, -0.72]]
const CROSS: Point[] = [[0, 0], [-0.58, -0.58], [0.58, -0.58], [0.58, 0.58], [-0.58, 0.58], [0, 0], [0, 0]]

/** core、radius 是中心点和外圈点的半径，breath 是中心点呼吸的幅度 */
type Formation = { points: Point[]; radius: number; core: number; breath: number }
const OPEN: Formation[] = [{ points: HEX, radius: 0.19, core: 0.25, breath: 0.2 }, { points: TRIANGLE, radius: 0.18, core: 0.25, breath: 0.2 }]
const FORMATIONS: Formation[] = [...OPEN, { points: [[0, 0], ...ring(6, 0.36)], radius: 0.21, core: 0.25, breath: 0 }]
/** 小图标聚拢时少收一点、点小一点，七个点才不糊在一起 */
const SMALL_FORMATIONS: Formation[] = [...OPEN, { points: [[0, 0], ...ring(6, 0.442)], radius: 0.143, core: 0.164, breath: 0 }]

/** search 的中心点扫过某一列的两个时刻，占一轮的比例 */
const passes = (x: number) => {
  const at = Math.asin(x / 0.95) / TURN
  return [at, 0.5 - at]
}

const SHAPES: Record<AiMarkState, (phase: number, small: boolean) => Raw[]> = {
  rest: () => HEX.map(([x, y], i) => [x, y, i ? 0.19 : 0.27, i ? 0.55 : 1, 0]),
  think(phase, small) {
    const formations = small ? SMALL_FORMATIONS : FORMATIONS
    const at = phase * THINK_STEPS
    const step = Math.floor(at)
    const k = inOut(((at - step) * STEP) / MOVE)
    const a = formations[step % 3]
    const b = formations[(step + 1) % 3]
    // 离上一次聚拢到位过了多少毫秒；每 3 步聚拢一次
    const gathered = (((at - 1) * STEP - MOVE + 0.05) * 1000 + THINK_STEPS * STEP * 1000) % (3 * STEP * 1000)
    const flash = gathered < 200 ? 0.15 * Math.sin((gathered / 200) * Math.PI) : 0
    const spread = warmth(gathered, 180, 3 * STEP * 1000)
    return a.points.map((point, i) => {
      const [x, y] = rotate(mixPoint(point, b.points[i], k), ((step + k) * TURN) / 6)
      if (!i) return [x, y, mix(a.core, b.core, k) * (1 + mix(a.breath, b.breath, k) * Math.sin(phase * TURN * 6) + flash), 1, 1]
      return [x, y, mix(a.radius, b.radius, k), 0.55 + Math.max(0.4 * bump(wrap(phase * 18 + i - 3, 6), 1.6), 0.45 * spread), 0]
    })
  },
  search(phase) {
    const span = AI_MARK_DURATION.search
    const scan = Math.sin(phase * TURN) * 0.95
    return HEX.map(([x, y], i) => {
      if (!i) return [scan * 0.74, 0, 0.25, 1, 1]
      const heat = Math.max(...passes(x).map((at) => warmth(phase * span, at * span, span)))
      return [x, y, 0.14 + 0.13 * heat, 0.35 + 0.65 * lightOf(heat), leadOf(heat)]
    })
  },
  write(phase) {
    const span = AI_MARK_DURATION.write
    const beat = span / 9.5
    const now = phase * span
    return LINES.map(([x, y], i) => {
      const order = i ? i - 1 : 6
      const shown = spring((now / beat - order) / 1.6) * (1 - inOut((now / beat - 8.3) / 1.1))
      const heat = warmth(now, order * beat, span)
      return [x, y, 0.08 + (0.11 + 0.05 * heat) * shown, Math.min(1, 0.25 + (0.4 + 0.35 * lightOf(heat)) * shown), leadOf(heat)]
    })
  },
  done: (phase) => CHECK.map((point, i) => [...mixPoint(HEX[i], point, spring(phase)), 0.19, 1, 1]),
  fail: (phase) => CROSS.map((point, i) => [...mixPoint(HEX[i], point, spring(phase)), 0.18, 0.9, 0]),
}

/** state 播到 phase（0 到 1）时七个点的样子；20pt 及以下放大一档，小图标才看得清 */
export function pose(state: AiMarkState, phase: number, size: number): Dot[] {
  const small = size <= 20
  const [spread, grow] = small ? [1.04, 1.22] : [1, 1]
  const neutral = state === 'rest' || state === 'fail'
  return SHAPES[state](phase, small).map(([x, y, r, alpha, lead]) => {
    const radius = r * REACH * grow
    const inside = (at: number) => clamp(0.5 + at * REACH * spread, radius, 1 - radius)
    return { x: inside(x), y: inside(y), radius, neutral: neutral ? alpha : 0, dot: neutral ? 0 : alpha * (1 - lead), ai: neutral ? 0 : alpha * lead }
  })
}

/** 从 from 走到 to 的第 k（0 到 1）处 */
export function blend(from: Dot[], to: Dot[], k: number): Dot[] {
  return from.map((a, i) => {
    const b = to[i]
    return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), radius: mix(a.radius, b.radius, k), neutral: mix(a.neutral, b.neutral, k), dot: mix(a.dot, b.dot, k), ai: mix(a.ai, b.ai, k) }
  })
}
