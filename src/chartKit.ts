import { OffscreenCanvas, createAnimatedValue, reduceMotion, token } from 'nsh'
import type { AnimatedValue, CanvasRenderingContext2D, Tokens } from 'nsh'
import { controlGap, densityStep } from './controlMetrics'
import { estimateTextWidth } from './HelpTip'
import { DRAW_IN } from './motion'
import { surfaceLayers } from './cardSurface'
import type { SurfaceTone } from './cardSurface'
import { withAlpha } from './surface'
import { uiText } from '../text'
import { TOUCH } from './textSize'

/**
 * 图上的语义色：要强调的那条（那一段）用 `brand`，陪衬用 `neutral`，达标、警示、出错用 `success`、`warning`、`destructive`。
 * `brand-soft` 是旧写法，改用 `soft`；`chart-1` 到 `chart-5` 是旧写法，改用 `series`。旧写法仍可用、效果相同
 */
export type ChartTone = 'brand' | 'neutral' | 'success' | 'warning' | 'destructive' | 'brand-soft' | 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5'
/** 并列的几类、几条线按次序用的系列色，对应主题里的 `chart-1` 到 `chart-5` */
export type ChartSeries = 1 | 2 | 3 | 4 | 5

/** 一段、一条线、一行的颜色：语义色和系列色二选一，soft 再淡一档。`soft`、`muted` 是 BarList、RatioBar 的旧写法 */
export type ChartPaint = { tone?: ChartTone | 'soft' | 'muted'; series?: ChartSeries; soft?: boolean }
type Hue = 'brand' | 'neutral' | 'success' | 'warning' | 'destructive' | ChartSeries

const OLD_TONES: Partial<Record<string, { hue: Hue; soft?: boolean }>> = {
  'brand-soft': { hue: 'brand', soft: true },
  soft: { hue: 'brand', soft: true },
  muted: { hue: 'neutral', soft: true },
  'chart-1': { hue: 1 },
  'chart-2': { hue: 2 },
  'chart-3': { hue: 3 },
  'chart-4': { hue: 4 },
  'chart-5': { hue: 5 },
}

/** 定下是哪个颜色：给了系列色就不看语义色，旧写法换成新的，都没给用 fallback */
export function chartHue(paint: ChartPaint, fallback: Hue = 'brand'): { hue: Hue; soft: boolean } {
  if (paint.series !== undefined) return { hue: paint.series, soft: paint.soft === true }
  const old = OLD_TONES[paint.tone ?? '']
  return { hue: old?.hue ?? (paint.tone as Hue | undefined) ?? fallback, soft: old?.soft === true || paint.soft === true }
}

// brand 用图表专用的 chart-brand：多数皮肤里它就是品牌色，品牌色太亮、对浅底不到 3∶1 的皮肤（琥珀）在那里换深一档；success 用深一档的 -strong（组件标准 4.11）
const TOKEN: Record<Hue, keyof Tokens> = {
  brand: 'chart-brand',
  neutral: 'chart-neutral',
  success: 'success-strong',
  warning: 'warning',
  destructive: 'destructive',
  1: 'chart-1',
  2: 'chart-2',
  3: 'chart-3',
  4: 'chart-4',
  5: 'chart-5',
}

// 图形的留白和线宽随主题密度微调。数据、比例及宿主指定的绘图区尺寸不参与缩放。
export const chartGap = () => Math.max(2, controlGap('sm'))
/** 图上能点的一行（图例、读数表、清单、横条）至少接住这么高，算上点击区（组件标准 2.2） */
export const CHART_HIT = TOUCH ? 44 : 24
/** 能点的一行比 CHART_HIT 矮时，上下各多接住多少 */
export const chartSlop = (height: number) => {
  const more = Math.max(0, (CHART_HIT - height) / 2)
  return { top: more, bottom: more }
}
/** 图例换行时的间距。有能点的项时行距留够，上下两行的点击区不重叠 */
export const legendSpacing = (pressable = false) => ({ columnGap: chartGap() + 10, rowGap: Math.max(pressable ? CHART_HIT - LEGEND_LINE : 2, chartGap() - 2) })
export const chartStroke = () => Math.max(1, 2 + densityStep() / 4)

/** 淡一档的浓度：同一方向上次一级的那档（五分制的「满意」）。底下 FILL 里的 /40 同一个数 */
const SOFT_ALPHA = 0.4

/**
 * 一块一块的面在画布上的颜色（环形图的段），和 `chartDot` 同一套。旁边都写着名字和数值，陪衬的灰可以淡。
 * 在 Canvas 的 draw 里取：换主题、深浅色时 draw 会重跑
 */
export function chartFill(paint: ChartPaint): string {
  const { hue, soft } = chartHue(paint)
  if (!soft) return token(TOKEN[hue]) as string
  return hue === 'neutral' ? withAlpha(token('foreground') as string, 0.08) : withAlpha(token(TOKEN[hue]) as string, SOFT_ALPHA)
}
/** 单独的一条线、一个环在画布上的颜色：旁边不一定有字，陪衬的灰也要对底 ≥ 3∶1，用 `control-border` */
export function chartLine(paint: ChartPaint): string {
  const { hue, soft } = chartHue(paint)
  return hue === 'neutral' && !soft ? (token('control-border') as string) : chartFill(paint)
}

/** 线下淡底的浓度 */
export const CHART_WASH = 0.12

/** 网格线、底轨等图上的中性色 */
export const chartInk = (name: keyof Tokens): string => token(name) as string
/** 用图所在的面填满当前路径：空心点的里面、末尾点的外圈（组件标准 5.6）。要描边、画矩形时传 paint */
export function fillSurface(cx: CanvasRenderingContext2D, surface: SurfaceTone, paint: () => void = () => cx.fill()): void {
  for (const name of surfaceLayers(surface)) {
    cx.fillStyle = cx.strokeStyle = chartInk(name)
    paint()
  }
}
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
/** 横排图例一项的高：一行字，上下各留 2 */
export const LEGEND_LINE = CHART_LINE + 4

/** 小号字（TEXT_SIZE.small）的宽：桌面和标注同号，手机大两号 */
export const smallTextWidth = (text: string, weight: 400 | 500 = 400) => chartTextWidth(text, weight) * (TOUCH ? 7 / 6 : 1)

/** 条的末端圆角：很短时收到露出长度的一半，不和底轨那头的圆角相交；相交了，短条会夹成两头尖的梭形 */
export const barTipRadius = (shown: number, radius: number): number => Math.max(0, Math.min(radius, shown / 2))

/** 面的底色类：前一个实色，后一个淡一档 */
const FILL: Record<Hue, readonly [string, string]> = {
  brand: ['bg-chart-brand', 'bg-chart-brand/40'],
  neutral: ['bg-chart-neutral', 'bg-foreground/8'],
  success: ['bg-success-strong', 'bg-success-strong/40'],
  warning: ['bg-warning', 'bg-warning/40'],
  destructive: ['bg-destructive', 'bg-destructive/40'],
  1: ['bg-chart-1', 'bg-chart-1/40'],
  2: ['bg-chart-2', 'bg-chart-2/40'],
  3: ['bg-chart-3', 'bg-chart-3/40'],
  4: ['bg-chart-4', 'bg-chart-4/40'],
  5: ['bg-chart-5', 'bg-chart-5/40'],
}

/** 横条、分段条和图例圆点的底色类，和 `chartFill` 同一套颜色 */
export function chartFillClass(paint: ChartPaint, fallback?: Hue): string {
  const { hue, soft } = chartHue(paint, fallback)
  return FILL[hue][soft ? 1 : 0]
}
/** 折线图图例圆点的底色类，和 `chartLine` 同一套颜色 */
export function chartLineClass(paint: ChartPaint): string {
  const { hue, soft } = chartHue(paint)
  return hue === 'neutral' && !soft ? 'bg-control-border' : FILL[hue][soft ? 1 : 0]
}

/** 指着一格、一行、一段时，其余的淡到这一档。只淡图形，字照旧（组件标准 4.1） */
export const CHART_DIM = 0.4
export const CHART_DIM_CLASS = 'opacity-40'

/** 整张图的读屏名：「名称：第一格；第二格」，标点跟库文案的语言走；一格都没有时说「没有数据」 */
export function chartSummary(name: string, parts: readonly string[]): string {
  return parts.length === 0 ? uiText('ui.chart.empty', [name]) : uiText('ui.chart.summary', [name, parts.join(uiText('ui.chart.semicolon'))])
}

/** 横轴相邻两个标签之间至少留的空。标准 6.7 要 4，留 8 才不会读成一个词 */
const LABEL_GAP = 8
/** 隔格只取这几个数，整点好读 */
const NICE_STEPS = [1, 2, 3, 4, 6, 8, 12]

/**
 * 横轴写哪几格的标签、各写在哪，折线图和柱图共用。标签居中压在自己那一格下，首尾两个放不下就往里收到图的边；
 * 写不下时按 1 / 2 / 3 / 4 / 6 / 8 / 12 隔格，首尾收进来的那一段也算进步长。当前格总写，离它不到一个步长的让位，
 * 仍撞上时普通的让给首格、末格和当前格
 */
export function axisLabels(axis: {
  count: number
  /** 图区的宽 */
  width: number
  /** 第 i 格的中线 */
  center: (i: number) => number
  /** 第 i 个标签的宽 */
  size: (i: number) => number
  current?: number
}): { left: (i: number) => number; shown: ReadonlySet<number> } {
  const { count, width, center, size } = axis
  const left = (i: number) => Math.max(0, Math.min(width - size(i), center(i) - size(i) / 2))
  if (count <= 1 || width <= 0) return { left, shown: new Set(count > 0 ? [0] : []) }
  const all = Array.from({ length: count }, (_, i) => i)
  const widest = Math.max(...all.map(size))
  const shift = Math.max(0, widest / 2 - center(0), center(count - 1) + widest / 2 - width)
  const pitch = (center(count - 1) - center(0)) / (count - 1)
  const need = Math.ceil((widest + LABEL_GAP + shift) / Math.max(1, pitch))
  const step = NICE_STEPS.find((s) => s >= need) ?? need
  const current = axis.current !== undefined && axis.current >= 0 && axis.current < count ? axis.current : null
  const pinned = (i: number) => i === 0 || i === current
  const kept: number[] = []
  for (const i of all) {
    if (i !== current && (i % step !== 0 || (current !== null && Math.abs(i - current) < step))) continue
    const hit = () => kept.length > 0 && left(i) < left(kept[kept.length - 1]) + size(kept[kept.length - 1]) + LABEL_GAP
    while (hit() && (i === count - 1 || pinned(i)) && !pinned(kept[kept.length - 1])) kept.pop()
    if (!hit()) kept.push(i)
  }
  return { left, shown: new Set(kept) }
}

/** 自己画图时的颜色类：前一个实色，后一个淡一档，和 `chartFill`、`chartLine` 同一套颜色 */
type Pair = readonly [string, string]
/** 节点、柱、扇区、面积 */
const SHAPE: Record<Hue, Pair> = {
  brand: ['fill-chart-brand', 'fill-chart-brand/40'],
  neutral: ['fill-chart-neutral', 'fill-foreground/8'],
  success: ['fill-success-strong', 'fill-success-strong/40'],
  warning: ['fill-warning', 'fill-warning/40'],
  destructive: ['fill-destructive', 'fill-destructive/40'],
  1: ['fill-chart-1', 'fill-chart-1/40'],
  2: ['fill-chart-2', 'fill-chart-2/40'],
  3: ['fill-chart-3', 'fill-chart-3/40'],
  4: ['fill-chart-4', 'fill-chart-4/40'],
  5: ['fill-chart-5', 'fill-chart-5/40'],
}

/** 连线：叠在一起也分得开，又不抢节点；各套皮肤深浅色里和卡片的对比最低 1.2:1（浅色下淡一档的 neutral），其余 1.23:1 以上。neutral 本身半透明，再淡就看不见，改用前景色 */
const LINK: Record<Hue, Pair> = {
  brand: ['fill-chart-brand/25', 'fill-chart-brand/20'],
  neutral: ['fill-foreground/10', 'fill-foreground/9'],
  success: ['fill-success-strong/25', 'fill-success-strong/20'],
  warning: ['fill-warning/25', 'fill-warning/20'],
  destructive: ['fill-destructive/25', 'fill-destructive/20'],
  1: ['fill-chart-1/25', 'fill-chart-1/20'],
  2: ['fill-chart-2/25', 'fill-chart-2/20'],
  3: ['fill-chart-3/25', 'fill-chart-3/20'],
  4: ['fill-chart-4/25', 'fill-chart-4/20'],
  5: ['fill-chart-5/25', 'fill-chart-5/20'],
}

/** 细线：旁边不一定有字，陪衬的灰也要对底 ≥ 3:1，用 `control-border` */
const LINE: Record<Hue, Pair> = {
  brand: ['stroke-chart-brand', 'stroke-chart-brand/40'],
  neutral: ['stroke-control-border', 'stroke-foreground/8'],
  success: ['stroke-success-strong', 'stroke-success-strong/40'],
  warning: ['stroke-warning', 'stroke-warning/40'],
  destructive: ['stroke-destructive', 'stroke-destructive/40'],
  1: ['stroke-chart-1', 'stroke-chart-1/40'],
  2: ['stroke-chart-2', 'stroke-chart-2/40'],
  3: ['stroke-chart-3', 'stroke-chart-3/40'],
  4: ['stroke-chart-4', 'stroke-chart-4/40'],
  5: ['stroke-chart-5', 'stroke-chart-5/40'],
}

/** 上色的是哪一种：`fill` 节点、柱、扇区，`link` 桑基图里两个节点之间的带子，`line` 折线 */
export type ChartPart = 'fill' | 'link' | 'line'

/**
 * 直接用 `nsh/base/plot` 画图时的颜色：给它的 `class`、`nodeClass`、`linkClass`、`sliceClass`。和库里的图同一套颜色，浅色、深色和换主题都跟着变。
 * 只有语义色时写 `chartClass('success')`；按次序的系列色、淡一档写 `chartClass({ series: 2 })`、`chartClass({ tone: 'brand', soft: true })`
 *
 *   <Sankey nodeClass={(node) => chartClass(node.tone)} linkClass={(link) => chartClass(nodes[link.source].tone, 'link')} … />
 */
export function chartClass(paint: ChartTone | { tone?: ChartTone; series?: ChartSeries; soft?: boolean } = 'brand', part: ChartPart = 'fill'): string {
  const { hue, soft } = chartHue(typeof paint === 'string' ? { tone: paint } : paint)
  return (part === 'link' ? LINK : part === 'line' ? LINE : SHAPE)[hue][soft ? 1 : 0]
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
