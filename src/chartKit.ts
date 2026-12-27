import { OffscreenCanvas, createAnimatedValue, reduceMotion, token } from 'nsh'
import type { AnimatedValue, Tokens } from 'nsh'
import { controlGap, densityStep } from './controlMetrics'
import { estimateTextWidth } from './HelpTip'
import { DRAW_IN } from './motion'
import { withAlpha } from './surface'
import { TOUCH } from './textSize'

/**
 * 图表的颜色只走主题 token：要强调的那条（那一段）用品牌色，其余中性；多条并列时按 chart-1…5 排，
 * 状态（达标、警示、出错）走功能色。不传就是品牌色
 */
export type ChartTone = 'brand' | 'brand-soft' | 'neutral' | 'success' | 'warning' | 'destructive' | 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5'

const TOKEN: Record<ChartTone, keyof Tokens> = {
  brand: 'brand',
  'brand-soft': 'brand',
  neutral: 'chart-neutral',
  success: 'success',
  warning: 'warning',
  destructive: 'destructive',
  'chart-1': 'chart-1',
  'chart-2': 'chart-2',
  'chart-3': 'chart-3',
  'chart-4': 'chart-4',
  'chart-5': 'chart-5',
}

// 图形的留白和线宽随主题密度微调。数据、比例及宿主指定的绘图区尺寸不参与缩放。
export const chartGap = () => Math.max(2, controlGap('sm'))
export const legendSpacing = () => ({ columnGap: chartGap() + 10, rowGap: Math.max(2, chartGap() - 2) })
export const chartStroke = () => Math.max(1, 2 + densityStep() / 4)

/** 在 Canvas 的 draw 里取颜色（换主题、深浅色时 draw 会重跑） */
export const chartColor = (tone: ChartTone | undefined): string => {
  const color = token(TOKEN[tone ?? 'brand']) as string
  return tone === 'brand-soft' ? withAlpha(color, SOFT_ALPHA) : color
}

/** brand-soft：同方向次一级（五分制的「满意」），品牌色 40%，和 BarList 的 soft 同一档 */
const SOFT_ALPHA = 0.4

/** 线下淡底的浓度 */
export const CHART_WASH = 0.12

/** 网格线、底轨等图上的中性色 */
export const chartInk = (name: keyof Tokens): string => token(name) as string
/** 网格线：和底轨同一档。`border` 在深色卡片上只有 1.06:1，看不见 */
export const chartGrid = (): string => chartInk('chart-track')

let ruler: ReturnType<OffscreenCanvas['getContext']> | null = null
const widths = new Map<string, number>()
/** 图上小字（caption，等宽数字）的实际宽度，加粗的数值给 weight；量不到时按字数估 */
export function chartTextWidth(text: string, weight: 400 | 500 = 400): number {
  // 等宽数字：每一位按 0 的宽度量
  const digits = text.replace(/\d/g, '0')
  const key = `${weight} ${digits}`
  const known = widths.get(key)
  if (known !== undefined) return known
  let width = 0
  try {
    ruler ??= new OffscreenCanvas(4, 4).getContext('2d')
    ruler.font = `${weight} ${CAPTION}px system-ui`
    width = ruler.measureText(digits).width
  } catch {
    // 量不到：下面按字数估
  }
  if (!(width > 0)) width = estimateTextWidth(digits, CAPTION * 1.1)
  widths.set(key, width)
  return width
}
/** caption 字号，两端都是 12；图上的字行高 16 */
const CAPTION = 12
export const CHART_LINE = 16

/** 小号字（TEXT_SIZE.small）的宽：桌面和标注同号，手机大两号 */
export const smallTextWidth = (text: string, weight: 400 | 500 = 400) => chartTextWidth(text, weight) * (TOUCH ? 7 / 6 : 1)

/** 图例、读数前的小圆点用的 Tailwind 底色类 */
export const CHART_DOT: Record<ChartTone, string> = {
  brand: 'bg-brand',
  'brand-soft': 'bg-brand/40',
  neutral: 'bg-chart-neutral',
  success: 'bg-success',
  warning: 'bg-warning',
  destructive: 'bg-destructive',
  'chart-1': 'bg-chart-1',
  'chart-2': 'bg-chart-2',
  'chart-3': 'bg-chart-3',
  'chart-4': 'bg-chart-4',
  'chart-5': 'bg-chart-5',
}

/**
 * 图第一次量到尺寸时「画出来」：0 → 1 的进度，Canvas 读它裁出已画的部分（折线从左往右描、圆环顺时针长出）。
 * 进度是原生动画值，描线时 draw 不重跑（120fps 门槛）；之后换数据直接重画、不再描一遍；减少动态效果时直接画完
 */
export { DRAW_IN }

export function createDrawIn(): { progress: AnimatedValue; start: () => void } {
  const progress = createAnimatedValue(reduceMotion() ? 1 : 0)
  let started = false
  return {
    progress,
    start: () => {
      if (started) return
      started = true
      if (reduceMotion()) progress.set(1)
      else void progress.timing(1, DRAW_IN)
    },
  }
}

/** 纵轴的「好看」上限：1 / 2 / 2.5 / 5 / 10 × 10ⁿ 里不小于 max 的最小值，刻度落在整数上 */
export function niceMax(max: number): number {
  if (!(max > 0)) return 1
  const exp = Math.pow(10, Math.floor(Math.log10(max)))
  const f = max / exp
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10
  return nice * exp
}

/**
 * 折线图纵轴的上限（刻度是 0、一半、上限三根）：取 niceMax；全是整数的序列（会话数、消息数）中间那根也要是整数，
 * 没有「0.5 个会话」：跳过 2.5 × 10ⁿ 这一档（21–25 取 50，不取 26），剩下中间不是整数的 1 与 5 再取到偶数（1 → 2，5 → 6）
 */
export function axisTop(values: readonly number[]): number {
  const nice = niceMax(Math.max(0, ...values))
  if (!values.every(Number.isInteger)) return nice
  if (Number.isInteger(nice / 2)) return nice
  // 25（2.5 × 10）跳到下一档 50；1、5 取到偶数 2、6
  const lead = nice / Math.pow(10, Math.floor(Math.log10(nice)))
  return lead === 2.5 ? niceMax(nice * 1.01) : Math.ceil(nice / 2) * 2
}

export type Point = { x: number; y: number }

/**
 * 单调三次曲线（Fritsch–Carlson）：过每个点、两点之间不越过它们（不会画出比实际更高的峰或低于 0 的谷），
 * 返回每段的两个控制点，给 bezierCurveTo
 */
export function monotoneControls(points: readonly Point[]): { c1: Point; c2: Point }[] {
  const n = points.length
  if (n < 2) return []
  const dx: number[] = []
  const slope: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx.push(points[i + 1].x - points[i].x)
    slope.push(dx[i] === 0 ? 0 : (points[i + 1].y - points[i].y) / dx[i])
  }
  const m: number[] = [slope[0]]
  for (let i = 1; i < n - 1; i++) m.push(slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2)
  m.push(slope[n - 2])
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      m[i] = 0
      m[i + 1] = 0
      continue
    }
    const a = m[i] / slope[i]
    const b = m[i + 1] / slope[i]
    const h = a * a + b * b
    if (h > 9) {
      const t = 3 / Math.sqrt(h)
      m[i] = t * a * slope[i]
      m[i + 1] = t * b * slope[i]
    }
  }
  return points.slice(0, -1).map((p, i) => {
    const q = points[i + 1]
    const third = dx[i] / 3
    return { c1: { x: p.x + third, y: p.y + m[i] * third }, c2: { x: q.x - third, y: q.y - m[i + 1] * third } }
  })
}

/** 把一列可能为空的值切成连续的段（缺数据处断开，不连成 0） */
export function segments(values: readonly (number | null | undefined)[]): { index: number; value: number }[][] {
  const out: { index: number; value: number }[][] = []
  let run: { index: number; value: number }[] = []
  values.forEach((value, index) => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      if (run.length) out.push(run)
      run = []
    } else run.push({ index, value })
  })
  if (run.length) out.push(run)
  return out
}
