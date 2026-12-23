import { createAnimatedValue, Easing, effect, reduceMotion, signal, untracked } from 'nsh'
import type { AnimatedNode, AnimatedValue, CanvasNumber, CanvasRenderingContext2D } from 'nsh'
import { CHART_WASH, monotoneControls, segments } from './chartKit'
import { controlRadius } from './controlMetrics'
import { DRAW_IN, SPRING } from './motion'
import { DURATION, EASE } from './motionTokens'

/**
 * 图表的变形与光标。每一帧都由平台在界面线程上算，JS 只在开始那一下说「从哪到哪」（120fps 门槛），
 * 图形全部按 0–1 的比例存，画的时候才换成像素，拖窗口不影响正在播的动画。
 */

type Curve = [number, number, number, number]
type Timing = { duration: number; easing: Curve }
/** 换数据：从一个形状移到另一个形状，两头慢中间快 */
export const MORPH: Timing = { duration: DURATION.layoutBudget, easing: [...EASE.between] }

const samples = new Map<Curve, number[]>()
/** 曲线在进度 p（0–1）处的值：打断时推算「现在画到哪了」，不用等界面线程回话 */
function ease(easing: Curve, p: number): number {
  const curve = samples.get(easing) ?? Easing.sample(easing, 121)
  samples.set(easing, curve)
  const x = Math.min(1, Math.max(0, p)) * 120
  const i = Math.floor(x)
  return i >= 120 ? 1 : curve[i] + (curve[i + 1] - curve[i]) * (x - i)
}

export type MorphShape<M> = {
  /** 图形的全部坐标，顺序固定 */
  to: number[]
  /** 这组坐标各是谁的（系列的键、格数）；换了数据时 refit 据此把旧坐标对到新位置 */
  meta: M
  /** 坐标的主人和排法的标识：它变了就要重新对位，哪怕数恰好一样 */
  id: string
  /** 第一次出现时的起点；不给就直接到位（由调用方另外揭示） */
  base?: number[]
}
/** 一段变形的起点和终点；终点里可以多出正在收掉的图形 */
export type MorphLeg<M> = { from: number[]; to: number[]; meta: M }

/** 光标在图上横向走的量程：左端 0，右端 1000。弹簧按它走，和图有多宽、有几格都无关 */
export const TRACK = 1000
/** 光标走到哪就取哪里的值：stops 是各停靠点在量程上的位置，停靠点之间走直线 */
export function along(at: AnimatedNode, stops: number[], values: number[]): AnimatedNode {
  const alone = stops.length < 2
  return at.interpolate({ inputRange: alone ? [0, TRACK] : stops, outputRange: alone ? [values[0] ?? 0, values[0] ?? 0] : values })
}

/**
 * 一组坐标的变形：每次变化都从「此刻屏幕上的位置」走到新位置，连着换几次也不跳。
 * 每次用一个新的进度值：旧画面继续读旧进度，新画面和新进度同一帧生效，不会闪回起点。数没变时不重画
 */
export function createMorph<M>(shape: () => MorphShape<M>, refit: (now: number[], from: M, next: MorphShape<M>) => MorphLeg<M>) {
  type Run = MorphLeg<M> & { goal: number[]; id: string; t: AnimatedValue; at: number; timing: Timing }
  const run = signal<Run | null>(null)
  const now = (r: Run) => {
    const p = ease(r.timing.easing, (Date.now() - r.at) / r.timing.duration)
    return r.to.map((z, i) => r.from[i] + (z - r.from[i]) * p)
  }
  const near = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-4)
  effect(() => {
    const next = shape()
    untracked(() => {
      const prev = run()
      if (prev && prev.id === next.id && near(prev.goal, next.to)) {
        // 小到看不出来的变化不另起动画，但终点要写进去：几次小变化累起来、或者刚好归零，都不能停在旧位置
        const leg = refit(prev.from, prev.meta, next)
        if (next.to.every((v, i) => v === prev.goal[i])) prev.meta = leg.meta
        else run.set({ ...prev, ...leg, goal: next.to })
        return
      }
      const leg = prev ? refit(now(prev), prev.meta, next) : { from: next.base ?? next.to, to: next.to, meta: next.meta }
      const still = reduceMotion() || near(leg.from, leg.to)
      const timing: Timing = prev ? MORPH : DRAW_IN
      const t = createAnimatedValue(still ? 1 : 0)
      // 不播的把起点记成 0，推算「现在」时就是终点
      run.set({ ...(still ? { from: next.to, to: next.to, meta: next.meta } : leg), goal: next.to, id: next.id, t, at: still ? 0 : Date.now(), timing })
      if (!still) t.timing(1, timing).catch(() => {})
    })
  })
  return {
    /** 正在画的是哪些图形，和坐标一一对应 */
    meta: () => run()?.meta,
    /** 第 i 个坐标换成像素后的值：在动就是动画节点，不动就是数 */
    at: (i: number, pixel: (ratio: number) => number): CanvasNumber => {
      const r = run()
      if (!r) return 0
      const a = pixel(r.from[i])
      const b = pixel(r.to[i])
      return a === b ? b : r.t.interpolate({ inputRange: [0, 1], outputRange: [a, b] })
    },
    /** 跟着光标走的一个坐标。read 从整组坐标里取各停靠点的像素值；图形在动时取的是这一帧画出来的位置 */
    follow: (cursor: AnimatedNode, stops: number[], read: (coords: number[]) => number[]): AnimatedNode => {
      const r = run()
      const to = along(cursor, stops, r ? read(r.to) : stops.map(() => 0))
      if (!r || r.from === r.to) return to
      const from = along(cursor, stops, read(r.from))
      return from.add(to.sub(from).mul(r.t))
    },
  }
}

/** 缺值处不画线，但坐标要有个去处：放在两侧有值点的连线上。按 0 放的话，补上数据时线会从底部升上来，像跌过一次 */
export function bridge(values: readonly (number | null)[]): number[] {
  const known = values.flatMap((v, i) => (v === null ? [] : [i]))
  return values.map((v, i) => {
    if (v !== null) return v
    const next = known.find((k) => k > i)
    const prev = known.findLast((k) => k < i)
    if (prev === undefined || next === undefined) return values[prev ?? next ?? -1] ?? 0
    return values[prev]! + ((values[next]! - values[prev]!) * (i - prev)) / (next - prev)
  })
}

/** 每个点 3 个数：自己的高度、到它的控制点、从它出去的控制点 */
export const LINE_STRIDE = 3

/** 几条线的坐标各是谁的。known 是哪些格有数：一个数都没有的线没画过，缺数据的格也没有自己的高度 */
export type LineMeta = { keys: string[]; labels: readonly string[]; known: boolean[][] }

export function lineShape(lines: readonly { key: string; heights: readonly (number | null)[] }[], labels: readonly string[], smooth: boolean): MorphShape<LineMeta> {
  const known = lines.map((l) => l.heights.map((v) => v !== null))
  return {
    to: lines.flatMap((l) => lineCoords(l.heights, smooth)),
    meta: { keys: lines.map((l) => l.key), labels, known },
    id: JSON.stringify([labels.length, lines.map((l, i) => [l.key, known[i].map(Number).join('')])]),
  }
}

/** 在旧线上按横向位置取高度；p 是旧线的格（可以是小数） */
function sample(at: (i: number) => number, count: number, p: number): number {
  const x = Math.min(count - 1, Math.max(0, p))
  const i = Math.floor(x)
  return i >= count - 1 ? at(count - 1) : at(i) + (at(i + 1) - at(i)) * (x - i)
}

/**
 * 换数据时折线的起点：同一条线按横向位置取旧线的高度，格数变了（今日 ↔ 近 7 天）也从旧形状变过去。
 * 只剩一格时没有形状可比，按标签找原来的那一格；新加的线、原来没有数的线、找不到的那一格都直接到位
 */
export function refitLines(now: number[], from: LineMeta, next: MorphShape<LineMeta>): MorphLeg<LineMeta> {
  const { keys, labels } = next.meta
  const count = labels.length
  const was = from.labels.length
  const start = keys.flatMap((key, si) => {
    const old = from.keys.indexOf(key)
    const target = next.to.slice(si * count * LINE_STRIDE, (si + 1) * count * LINE_STRIDE)
    if (old < 0 || !from.known[old].includes(true)) return target
    const base = old * was * LINE_STRIDE
    if (was === count) return now.slice(base, base + count * LINE_STRIDE)
    const height = (i: number) => now[base + i * LINE_STRIDE]
    if (count === 1) {
      const i = from.labels.indexOf(labels[0])
      return i >= 0 && from.known[old][i] ? target.map(() => height(i)) : target
    }
    const scale = (was - 1) / (count - 1)
    return Array.from({ length: count }, (_, i) => [0, -1 / 3, 1 / 3].map((d) => sample(height, was, (i + d) * scale))).flat()
  })
  return { from: start, to: next.to, meta: next.meta }
}

/** 一段曲线再分几小段给光标走；格子很密时一格只有几个像素，走直线就够 */
const curveSteps = (count: number) => (count > 60 ? 1 : 4)
/** 光标沿着线走时的停靠点：横向位置，和曲线在那里的高度（一条线的坐标从 base 开始） */
export function curveStops(count: number): number[] {
  const steps = curveSteps(count)
  return count < 2 ? [TRACK / 2] : Array.from({ length: (count - 1) * steps + 1 }, (_, k) => (TRACK * k) / ((count - 1) * steps))
}
export function curveHeights(coords: number[], base: number, count: number): number[] {
  const steps = curveSteps(count)
  const at = (i: number, part: 0 | 1 | 2) => coords[(base + i) * LINE_STRIDE + part] ?? 0
  return curveStops(count).map((_, k) => {
    const i = Math.floor(k / steps)
    const t = (k % steps) / steps
    if (t === 0) return at(i, 0)
    const u = 1 - t
    return u * u * u * at(i, 0) + 3 * u * u * t * at(i, 2) + 3 * u * t * t * at(i + 1, 1) + t * t * t * at(i + 1, 0)
  })
}

/** 弹簧滑到位（临界阻尼，不回弹）；打断时从当前位置带着速度接着走 */
function glide(value: AnimatedValue, to: number, animate: boolean) {
  if (animate && !untracked(reduceMotion)) value.spring(to, SPRING.crispFast).catch(() => {})
  else value.set(to)
}

function fade(value: AnimatedValue, to: number) {
  if (untracked(reduceMotion)) value.set(to)
  else value.timing(to, { duration: DURATION.fast, easing: [...EASE.enter] }).catch(() => {})
}

/**
 * 悬停光标：刚移进来直接落在那一格（不从别处飞来），在图里移动时滑到下一格；
 * 移出后留在原地淡掉，内容不清空，淡出途中不塌
 */
export function createCursor(index: () => number | null) {
  const shown = signal(0)
  const active = signal(false)
  const opacity = createAnimatedValue(0)
  effect(() => {
    const i = index()
    untracked(() => {
      if (i !== null) shown.set(i)
      if (active() !== (i !== null)) fade(opacity, i === null ? 0 : 1)
      active.set(i !== null)
    })
  })
  /** 光标自己的位置：换格才滑，数据变了不动 */
  const track = (position: (i: number) => number): AnimatedValue => {
    const value = createAnimatedValue(0)
    let last: number | null = null
    effect(() => {
      const on = active()
      const to = position(shown())
      if (on && to !== last) glide(value, to, last !== null)
      last = on ? to : null
    })
    return value
  }
  /** 跟着光标淡入淡出的一个开关 */
  const toggle = (on: (i: number) => boolean): AnimatedValue => {
    const value = createAnimatedValue(untracked(() => on(shown())) ? 1 : 0)
    let last: boolean | undefined
    effect(() => {
      const next = on(shown())
      if (last !== next) fade(value, next ? 1 : 0)
      last = next
    })
    return value
  }
  return { shown, active, opacity, track, toggle }
}

/** 一条线的坐标（0–1）：每个点的高度和两侧的控制点。不平滑时控制点就在直线上，两种线用同一种画法 */
export function lineCoords(values: readonly (number | null)[], smooth: boolean): number[] {
  const out = bridge(values).flatMap((v) => [v, v, v])
  for (const run of segments(values)) {
    const points = run.map((p) => ({ x: p.index, y: p.value }))
    const controls = smooth && points.length > 2
      ? monotoneControls(points)
      : points.slice(1).map((q, i) => ({ c1: { y: points[i].y + (q.y - points[i].y) / 3 }, c2: { y: q.y - (q.y - points[i].y) / 3 } }))
    controls.forEach((c, i) => {
      out[run[i].index * LINE_STRIDE + 2] = c.c1.y
      out[run[i + 1].index * LINE_STRIDE + 1] = c.c2.y
    })
  }
  return out
}

/**
 * 画一条线：连续的一段一笔，缺数据处断开；只有一个点的段画成实心点。
 * at(i, part) 给坐标：0 是点，1 是到它的控制点，2 是从它出去的控制点
 */
export function drawLine(cx: CanvasRenderingContext2D, line: {
  values: readonly (number | null)[]
  at: (i: number, part: 0 | 1 | 2) => CanvasNumber
  x: (i: number) => number
  color: string
  width: number
  /** 线下淡底铺到的底边；不铺给 null */
  base: number | null
  /** 断口两端画实心小点：看得出是缺数据，不是线画坏了 */
  gapDots?: boolean
}) {
  const { at, x, width } = line
  const runs = segments(line.values).map((run) => ({ from: run[0].index, to: run[run.length - 1].index }))
  const dot = (i: number) => {
    cx.beginPath()
    cx.arc(x(i), at(i, 0), width + 0.5, 0, Math.PI * 2)
    cx.fill()
  }
  cx.lineWidth = width
  cx.lineJoin = 'round'
  cx.lineCap = controlRadius('sm') > 0 ? 'round' : 'butt'
  cx.strokeStyle = line.color
  cx.fillStyle = line.color
  runs.forEach((run, k) => {
    if (run.from === run.to) return dot(run.from)
    const trace = () => {
      cx.beginPath()
      cx.moveTo(x(run.from), at(run.from, 0))
      for (let i = run.from + 1; i <= run.to; i++) {
        const third = (x(i) - x(i - 1)) / 3
        cx.bezierCurveTo(x(i - 1) + third, at(i - 1, 2), x(i) - third, at(i, 1), x(i), at(i, 0))
      }
    }
    if (line.base !== null) {
      trace()
      cx.lineTo(x(run.to), line.base)
      cx.lineTo(x(run.from), line.base)
      cx.closePath()
      cx.globalAlpha = CHART_WASH
      cx.fill()
      cx.globalAlpha = 1
    }
    trace()
    cx.stroke()
    if (!line.gapDots) return
    if (k > 0) dot(run.from)
    if (k < runs.length - 1) dot(run.to)
  })
}
