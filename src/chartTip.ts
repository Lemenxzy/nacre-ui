import { uiText } from '../text'
import { CHART_HIT, CHART_LINE, chartTextWidth } from './chartKit'

/** 读数的排版：量字、定宽高、定位置，决定浮在图上还是固定在图下方。只算数，不碰界面 */

export type ChartShape = 'bar' | 'line' | 'dash' | 'ring'

export type TipRow = {
  key: string
  name: string
  color: string
  shape: ChartShape
  value: string
  /** 这一格没有数据：value 是说明文字，可以占到空着的对比那一列 */
  missing?: boolean
  /** 比参照多了还是少了：三角和数字，好坏决定颜色 */
  delta?: { text: string; to: 'up' | 'down' | 'flat'; tone: 'good' | 'bad' | 'neutral' }
  /** 这一行底下的一句说明（和目标差多少） */
  note?: { text: string; tone: 'bad' | 'neutral' }
  /** 顶替图例时：这个系列是不是关着 */
  off?: boolean
  /** 这一行是合计 */
  sum?: boolean
}
/** aside 写在标题行右边：涨跌是和谁比 */
export type TipCell = { title: string; aside?: string; rows: TipRow[]; sum?: TipRow }

/** 表里合计写在标题那一行的右边，不和系列挤在一栏里 */
export const tableCell = (cell: TipCell): TipCell => ({ ...cell, rows: cell.rows.filter((r) => !r.sum), sum: cell.rows.find((r) => r.sum) })

export const deltaText = (d: NonNullable<TipRow['delta']>) => (d.to === 'flat' ? uiText('ui.chart.flat') : `${d.to === 'up' ? '▲' : '▼'} ${d.text}`)

/** name：名称至少留 6 个汉字宽，再窄就认不出是哪条 */
export const TIP = { padX: 10, padY: 8, gap: 6, swatch: 12, col: 8, name: 72, border: 1 }
export const TIP_FRAME = { w: (TIP.padX + TIP.border) * 2, h: (TIP.padY + TIP.border) * 2 }
/** 名称前面色标占的宽 */
export const TIP_INDENT = TIP.swatch + TIP.col
/** 框离图形 10；可以伸出图 12（卡片的内边距），窄图也放得下，也不会出卡片 */
const TIP_AWAY = 10
const BLEED = 12
/** 读数放到图下方时，图（连同轴字）至少还要这么高 */
const PLOT_MIN = 120
/** 图和下方读数之间 */
export const DOCK_GAP = 8

/** 一格图形的左右边界 */
export type TipAnchor = { left: number; right: number }
export type TipSide = 'left' | 'right'
/** 整张图多宽，两侧各有多宽是刻度和参考线的牌子 */
export type TipBounds = { w: number; left: number; right: number }

/**
 * 框最宽能有多宽：每一格取较宽的一侧，再取各格里最窄的，这样任何一格都至少有一侧放得下。
 * max 可以盖到轴上的字，clear 不盖
 */
export function tipRoom(anchors: TipAnchor[], { w, left, right }: TipBounds): { max: number; clear: number } {
  if (!w) return { max: Infinity, clear: Infinity }
  const least = (l: number, r: number) => Math.floor(Math.min(...anchors.map((a) => Math.max(r - a.right, a.left - l))) - TIP_AWAY)
  return { max: least(-BLEED, w + BLEED), clear: least(left, w - right) }
}

/** 换边至少要少盖住这么多轴上的字：两边都会盖住一点时，来回扫不会左右跳 */
const TURN = 16

/** 贴在当前格的哪一侧：放得下、又少盖住轴上的字的一侧；差不多就留在原来那侧。刚出现时右边优先 */
export function tipPlace(a: TipAnchor, tip: number, { w, left, right }: TipBounds, side: TipSide | null): { side: TipSide; x: number } {
  const x = { right: a.right + TIP_AWAY, left: a.left - TIP_AWAY - tip }
  const covered = {
    right: x.right + tip > w + BLEED ? Infinity : Math.max(0, x.right + tip - (w - right)),
    left: x.left < -BLEED ? Infinity : Math.max(0, left - x.left),
  }
  const keep = side ?? 'right'
  const other = keep === 'right' ? 'left' : 'right'
  const turn = covered[other] < covered[keep] && (side === null || covered[other] === 0 || covered[keep] - covered[other] >= TURN)
  const pick = turn ? other : keep
  return { side: pick, x: x[pick] }
}

/** 说明折几行：折行时每行末尾最多空出一个汉字 */
function noteLines(text: string, width: number): number {
  const line = width - TIP_INDENT
  const need = Math.ceil(chartTextWidth(text))
  return need <= line ? 1 : Math.ceil(need / Math.max(1, line - 12))
}

/** 几栏排开时一栏几行 */
export const tipRows = (cell: TipCell, cols: number): TipRow[][] => {
  const per = Math.max(1, Math.ceil(cell.rows.length / cols))
  return Array.from({ length: cols }, (_, k) => cell.rows.slice(k * per, (k + 1) * per))
}

export type TipPlan = {
  /** float 浮在图里；dock 固定在图下方；table 也在图下方，并且顶替图例：名称、数值、开关写在一处，省下一份地方；none 不写 */
  mode: 'float' | 'dock' | 'table' | 'none'
  /** 内容的宽，不含框的内边距和描边 */
  w: number
  /** 系列多时分几栏，每栏多宽 */
  cols: number
  colW: number
  /** 全部格里最高的内容 */
  h: number
  /** 图下方最多给它多高：再高就在里面滚动，给图留出地方 */
  max: number
  value: number
  /** 对比那一列多宽，0 是没有对比 */
  delta: number
  /** 写不写每行底下的说明 */
  notes: boolean
}

/** 两行之间留多少：顶替图例的表每行都能点，行距留到点击区不重叠 */
export const tipGap = (mode: TipPlan['mode']) => (mode === 'table' ? CHART_HIT - CHART_LINE : TIP.gap)

/** 一格的内容多高：标题一行，下面取最高的一栏 */
export const tipHeight = (cell: TipCell, plan: Pick<TipPlan, 'mode' | 'cols' | 'colW' | 'notes'>) =>
  CHART_LINE + Math.max(0, ...tipRows(cell, plan.cols).map((rows) => rows.reduce((s, r) => s + tipGap(plan.mode) + CHART_LINE + (plan.notes && r.note ? 2 + noteLines(r.note.text, plan.colW) * CHART_LINE : 0), 0)))

/** 两栏之间 */
export const COL_GAP = 20
/** 浮在图里最多几栏：再多就把图盖住大半 */
const FLOAT_COLS = 2
/** 系列再多，浮框和图例都装不下，直接用表 */
const FLOAT_ROWS = 14

/** 全部格里最长的文字各有多宽 */
function measure(cells: TipCell[]) {
  const rows = cells.flatMap((c) => c.rows)
  const widest = (texts: string[], weight: 400 | 500 = 400) => Math.ceil(Math.max(0, ...texts.map((t) => chartTextWidth(t, weight))))
  const compared = rows.some((r) => r.delta)
  const aside = compared ? widest(cells.flatMap((c) => (c.aside ? [c.aside] : []))) : 0
  const heading = widest(cells.map((c) => c.title), 500) + 1 + (aside ? TIP.col * 2 + aside + 1 : 0)
  const name = widest(rows.map((r) => r.name)) + 1
  /** 「暂无数据」占用空着的对比列，不把数值那一列撑宽 */
  const spans = (r: TipRow) => compared && r.missing === true
  const value = widest(rows.flatMap((r) => (spans(r) ? [] : [r.value])), 500) + 1
  const delta = compared ? widest(rows.flatMap((r) => (r.delta ? [deltaText(r.delta)] : []))) + 1 : 0
  const note = widest(rows.flatMap((r) => (r.note ? [r.note.text] : [])))
  const absent = widest(rows.flatMap((r) => (spans(r) ? [r.value] : []))) + 1
  const line = (nameW: number, gap: number) => TIP_INDENT + nameW + gap + Math.max(value + (compared ? TIP.col + delta : 0), absent)
  /** 一栏至少多宽；名称写全要多宽；名称和数值再离开一点，看着才不挤 */
  const least = line(Math.min(name, TIP.name), TIP.col)
  const tight = line(name, TIP.col)
  const full = line(name, TIP.col * 2)
  const make = (mode: TipPlan['mode'], cols: number, colW: number, notes: boolean): TipPlan => {
    const shape = { mode, cols, colW, notes }
    return { ...shape, w: colW * cols + COL_GAP * (cols - 1), h: Math.max(0, ...cells.map((c) => tipHeight(c, shape))), max: Infinity, value, delta }
  }
  const wide = Math.max(full, heading, note ? TIP_INDENT + note + 1 : 0, 124)
  return { make, heading, least, tight, full, wide }
}

/**
 * 按全部数据里最长的文字先定好宽高，扫过去时不会忽宽忽窄。
 * 标题要一行放下，名称至少留 6 个汉字，数值、单位和对比要写全：放不下就换地方，不丢内容，也不伸出卡片。
 * 先试浮在图里（一栏，不够高时两栏）；再试放到图下方、占满宽：一栏带说明、一栏、再多分几栏；
 * 图被挤得太矮，就把图例也并进来（table）。
 * box 是有图例时图区的宽高，tall 是图例只剩参考线时的高。want 给 dock 就不试浮框，给 none 就不写
 */
export function planTip(cells: TipCell[], room: { max: number; clear: number }, box: { w: number; h: number }, tall = box.h, want: 'auto' | 'dock' | 'none' = 'auto'): TipPlan {
  if (want === 'none') return measure([]).make('none', 1, 0, false)
  const most = Math.max(0, ...cells.map((c) => c.rows.length))
  const own = measure(cells)
  const { make, heading, least, tight, full, wide } = own
  if (!box.w) return make(want === 'dock' ? 'dock' : 'float', 1, wide, true)

  const inner = room.max - TIP_FRAME.w
  // 收紧一点、说明折行就能不盖住刻度时，宁可收紧
  const fitted = Math.min(inner, wide, Math.max(tight, heading, room.clear - TIP_FRAME.w))
  if (want === 'auto' && most <= FLOAT_ROWS && Math.max(least, heading) <= inner) {
    const floats = [make('float', 1, fitted, true), ...Array.from({ length: FLOAT_COLS - 1 }, (_, k) => make('float', k + 2, Math.max(full, Math.ceil((heading - COL_GAP * (k + 1)) / (k + 2))), false))]
    const found = floats.find((p) => p.w <= inner && p.h + TIP_FRAME.h <= box.h)
    if (found) return found
  }
  const across = box.w - TIP.padX * 2
  const colW = (cols: number) => Math.floor((across - COL_GAP * (cols - 1)) / cols)
  const split = (mode: 'dock' | 'table', by: ReturnType<typeof measure>) =>
    Array.from({ length: Math.max(1, most) }, (_, k) => k + 1).filter((cols) => cols === 1 || by.least <= colW(cols)).map((cols) => by.make(mode, cols, colW(cols), false))
  const left = (p: TipPlan, h: number) => h - dockHeight(p) - DOCK_GAP
  if (most <= FLOAT_ROWS) {
    const found = [make('dock', 1, across, true), ...split('dock', own)].find((p) => left(p, box.h) >= PLOT_MIN)
    if (found) return found
  }
  const tables = split('table', measure(cells.map(tableCell)))
  // 图至少占一半高；分到最多栏还不行，就让表自己滚动
  const found = tables.find((p) => left(p, tall) >= Math.max(PLOT_MIN, tall / 2)) ?? tables[tables.length - 1]
  return { ...found, max: Math.max(CHART_LINE * 3, tall - PLOT_MIN - DOCK_GAP - TIP.padY * 2) }
}

/** 图下方那块读数的高 */
export const dockHeight = (plan: TipPlan) => Math.min(plan.h, plan.max) + TIP.padY * 2
