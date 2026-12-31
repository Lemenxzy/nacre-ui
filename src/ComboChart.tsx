import { Canvas, View, cleanup, computed, effect, signal, untracked } from 'nsh'
import type { AnimatedNode, CanvasRenderingContext2D } from 'nsh'
import { joinText, uiText } from '../text'
import { useWindowKeymap } from './Activity'
import { ChartTooltip, DockedReadout } from './ChartReadout'
import type { FocusHandlers } from './ChartReadout'
import { SurfaceToneContext, useSurfaceFill } from './cardSurface'
import { CHART_WASH, LEGEND_LINE, chartGrid, chartInk, chartLine, chartSlop, createDrawIn, fillSurface, segments } from './chartKit'
import type { ChartSeries, ChartTone } from './chartKit'
import { diffOf, sumOf, xTicks } from './chartLayout'
import { TRACK, along, createAlpha, createAlphas, createCursor, createMorph } from './chartMotion'
import { createSeriesColors } from './chartPalette'
import { AxisTag, ChartNote, SeriesLegend, SlotLabels, ValueLabels, XAxisLabels, YAxisLabels, legendHeight } from './chartParts'
import type { SeriesLegendItem } from './chartParts'
import { DOCK_GAP, dockHeight, planTip, tableCell, tipRoom } from './chartTip'
import type { TipCell, TipRow } from './chartTip'
import { PAD, misses, planCombo, planSlotLabels, planValueLabels, refitCombo } from './comboGeometry'
import type { ComboInput, ComboPlan, ComboSide } from './comboGeometry'
import { themedRadius } from './controlMetrics'
import { EmptyState } from './EmptyState'
import { useEscapeFirst } from './escapeFirst'
import { FOCUS_HOST, FOCUS_OUTLINE_PART } from './motion'
import { DURATION, TRANSITION } from './motionTokens'
import { TOUCH } from './textSize'
import { createChartTouch } from './touch/chartTouch'

export type ComboSeries = {
  /** 稳定的键：显隐、颜色、换数据时的变形都按它认 */
  key: string
  /** 名称，写在图例和读数里，读屏也说 */
  label: string
  /** 与 labels 一一对应；null 是这一格没有数据：线在这里断开，读数写「暂无数据」 */
  values: readonly (number | null)[]
  /** 画成柱、折线还是面积。柱从 0 起 */
  mark: 'bar' | 'line' | 'area'
  /**
   * 读哪根纵轴
   * @default 'left'
   */
  axis?: ComboSide
  /** 语义色。颜色都不给时：只有一个系列用品牌色，多个按默认系列色依次取 */
  tone?: ChartTone
  /** 并列的几个用第几个系列色；给了就不看 tone */
  series?: ChartSeries
  /** 报表作者选的任意颜色，优先于 tone、series */
  color?: string
  /** 同期的值，与 labels 一一对应：读数里写出多了还是少了多少，名称由 compareLabel 给 */
  compare?: readonly (number | null)[]
  /** 涨了是好事还是坏事，决定读数里涨跌的颜色；默认中性 */
  rise?: 'good' | 'bad'
}

export type ComboAxis = {
  /** 单位，写进图例和读数：「个」「秒」「%」 */
  unit?: string
  /** 固定的上限，有界的百分比给 100；默认按数据取整。下限是 0，数据里有负数时往下延伸到放得下。给 0 是只看亏损；双轴的另一侧有正数时例外，为了 0 对齐，这一侧 0 以上也留出高度 */
  max?: number
  /** 数值怎么写，刻度、读数、图上的数值都用它；给了就不再自动加单位 */
  format?: (value: number) => string
  /** 只管刻度怎么写（「1k」），读数和图上的数值不变；不给就同 format */
  tick?: (value: number) => string
}

export type ComboReference = {
  /** 稳定的键 */
  key: string
  /** 名称，和数值一起写在线右边的牌子上 */
  label: string
  /** 线画在哪个数值，单位同它那根轴 */
  value: number
  /**
   * 读哪根纵轴
   * @default 'left'
   */
  axis?: ComboSide
  /** 数据应当在线上方（满意度）还是下方（等待时长）；没达标的点画环、柱换警示色 */
  goal: 'above' | 'below'
  /** 只管某一个系列；默认管这根轴上的全部系列 */
  series?: string
  /**
   * 线的颜色
   * @default 'neutral'
   */
  tone?: ChartTone
  /** 没达标的一侧铺一层很淡的底 */
  zone?: boolean
  /** 线旁边牌子上的字；不给或给空字符串就写名称和数值，双轴又只有一条线时只写数值 */
  tag?: string
}

export type ComboChartProps = {
  /** 横轴每一格的标签 */
  labels: readonly string[]
  /** 各个系列，图例、读数、并排的柱都按这个顺序 */
  series: readonly ComboSeries[]
  /** 左边的纵轴，柱都读它：单位、上限、数值写法 */
  left?: ComboAxis
  /** 第二根纵轴：只在逐格对照两种单位时用，柱读左轴、折线读右轴 */
  right?: ComboAxis
  /** 参考线：目标、上限。没达标的数据跟着标出来 */
  references?: readonly ComboReference[]
  /** 柱堆成一摞：只用于同单位、可以相加的系列。正数从 0 往上叠，负数从 0 往下叠，合计是相抵后的数 */
  stacked?: boolean
  /**
   * 图上常驻的数值：key 只标最高、最低和最新（柱只在有负数时标最低）；all 每个都标，挤不下的自动不写；none 不标
   * @default 'key'
   */
  valueLabels?: 'key' | 'all' | 'none'
  /**
   * 没指着图时看的是哪一格（「现在」、播放到的那一格）：底色停在这里，横轴上的字加粗，key 只写这一格的数值，挤不下的不写，图下方的读数也写它。
   * 指着别的格时先看那一格，移开后回来。越界就当没给
   */
  current?: number
  /**
   * 读数放哪：auto 放得下就跟着指针，手机或放不下时固定在图下方；dock 总在图下方；none 不写，由页面按 onActiveChange 自己写。读屏都念得到
   * @default 'auto'
   */
  readout?: 'auto' | 'dock' | 'none'
  /** 纵轴写几个刻度，0 也算（5 就是 0、50、100、150、200），两根轴一样多；有负数时是大约，图矮得放不下时少写几个。不给就按高度取 3–6 个 */
  tickCount?: number
  /** 读数的标题，例如「12:00–13:00」；默认同横轴标签 */
  slotLabel?: (index: number) => string
  /** compare 是哪一期：「上周同期」 */
  compareLabel?: string
  /** 图例，默认有多个系列、双轴或参考线时显示。点一下显示或隐藏一个系列，刻度按还在的重算 */
  legend?: boolean
  /** 图的名称，只给读屏 */
  accessibilityLabel: string
  /** 正在看的格变了。指针移出后回到方向键选的那一格，没有就是 null。手机点同一格或图外收起时回传 null */
  onActiveChange?: (index: number | null) => void
  /** 布局类（高度、flex），默认 flex-1。图例、图和窄图的读数都在这个高度里，建议不低于 220 */
  class?: string
  /** 根节点的测试标识 */
  testID?: string
}

/** 图例和图之间：图例最后一行往下伸的点击区也留在这里面 */
const GAP = Math.max(8, chartSlop(LEGEND_LINE).bottom)
/** 画布比绘图区四周多出这么多：贴边的点和线头不被裁掉半个 */
const EDGE = 6
/** 悬停点连同描边的直径 */
const DOT = 10
/** 数据线、参考线、网格 */
const STROKE = { data: 2, ref: 1, grid: 1 }
/** 没达标的一侧铺的底 */
const ZONE = 0.06
/** 几条参考线用不同的虚线，不只靠颜色分 */
const DASH = [[6, 2], [4, 4], [2, 3]]
/** 没达标的一摞，外沿那道警示色多高 */
const CAP = 3
/** 有正有负的一摞，标合计的那道线：粗细，上下各一圈所在的底，两头比柱宽出多少 */
const NET = { size: 2, halo: 1, over: 3 }
/** 有负数时 0 那条线比网格重一档 */
const ZERO = 0.4

/** 不写 -0 */
const number = (value: number) => (Math.round(value * 100) / 100 || 0).toLocaleString()
const shortText = (axis: ComboAxis | undefined, value: number) => axis?.format?.(value) ?? (axis?.unit === '%' ? `${number(value)}%` : number(value))
const valueText = (axis: ComboAxis | undefined, value: number) =>
  axis?.format?.(value) ?? (axis?.unit === '%' ? `${number(value)}%` : axis?.unit ? `${number(value)} ${axis.unit}` : number(value))
/** 两个百分比之差是百分点，不是百分比 */
const gapText = (axis: ComboAxis | undefined, value: number) => (axis?.unit === '%' && !axis.format ? uiText('ui.chart.points', { value: number(value) }) : valueText(axis, value))

/**
 * 组合图：并排柱、堆叠柱、折线、面积，以及柱线双轴。首次画出来，换数据、开关图例时从此刻的形状变到新形状（原生动画）。
 * 有负数时往 0 以下画，双轴的 0 对齐。指针、左右方向键和读屏逐格看全部可见系列的值、单位和同期对比；读数不盖住正在看的格，也不伸出卡片：
 * 图窄时固定到图下方，系列多时和图例合成一张表。
 * 单个指标的小图用 LineChart、ColumnChart；要双轴、参考线、数值标签、开关系列时用它
 */
export function ComboChart(props: ComboChartProps) {
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  const surface = SurfaceToneContext()
  // 调用方常把 .map(…) 和对象直接写在属性上，每读一次就重算一遍；这里只算一次
  const names = computed(() => props.labels)
  const leftAxis = computed(() => props.left)
  const rightAxis = computed(() => props.right)
  const references = computed(() => props.references ?? [])
  const count = () => names().length
  const sideOf = (axis: ComboSide | undefined): ComboSide => (axis === 'right' && rightAxis() ? 'right' : 'left')
  const axisOf = (axis: ComboSide | undefined) => (sideOf(axis) === 'right' ? rightAxis() : leftAxis())
  const valueAt = (values: readonly (number | null)[] | undefined, i: number) => {
    const v = values?.[i]
    return typeof v === 'number' && Number.isFinite(v) ? v : null
  }
  const stacked = () => props.stacked ?? false
  const series = computed(() =>
    props.series.map((s) => {
      const points = names().map((_, i) => valueAt(s.values, i))
      // sinks：总的是负数，堆叠时画在 0 以下
      return { ...s, side: sideOf(s.axis), points, sinks: sumOf(points.flatMap((v) => v ?? [])) < 0 }
    }),
  )
  type Series = ReturnType<typeof series>[number]

  /** 用图例关掉的。数据里暂时没有的也留着，回来时还是关的 */
  const switched = signal<ReadonlySet<string>>(new Set())
  /** 现在藏着的。开着的都从数据里撤走时，剩下的全部显示，图不会空着 */
  const hidden = computed((): ReadonlySet<string> => {
    const off = series().filter((s) => switched().has(s.key))
    return new Set(off.length < series().length ? off.map((s) => s.key) : [])
  })
  const visible = (key: string) => !hidden().has(key)
  const shown = () => series().filter((s) => visible(s.key))
  const toggle = (key: string) => {
    const off = new Set(hidden())
    if (!off.delete(key)) off.add(key)
    // 最后一个关不掉，也不动之前关了哪些
    if (off.size === series().length) return
    const absent = [...switched()].filter((k) => !series().some((s) => s.key === k))
    switched.set(new Set([...absent, ...off]))
  }

  /** 整块（连同图例）和图区的宽高 */
  const root = signal({ w: 0, h: 0 })
  const body = signal({ w: 0, h: 0 })
  const known = (s: Series) => s.points.some((v) => v !== null)
  const hasData = computed(() => series().some(known))
  /** 开着的系列里有没有数：有数的都关掉了，也不画一张只有轴的空图 */
  const hasShown = computed(() => shown().some(known))

  // ——— 正在看哪一格：图、读数、读屏都用它 ———
  /** 指针在图区里的位置；移出、改用方向键后横坐标为 null */
  const pointerX = signal<number | null>(null)
  const pointerY = signal<number | null>(null)
  /** 方向键、读屏或手指选的那一格 */
  const picked = signal<number | null>(null)
  /** 指针优先，按它此刻的位置算，停着不动时换了数据也对得上；它移开后回到方向键选的那一格，焦点还在就留着 */
  const current = computed(() => {
    if (!count() || !hasShown()) return null
    const [x, i] = [pointerX(), picked()]
    return x !== null ? p().near(x - p().gutterL) : i === null ? null : Math.min(i, count() - 1)
  })
  const reading = computed(() => current() !== null)
  const leave = () => {
    pointerX.set(null)
    pointerY.set(null)
  }
  const clear = () => {
    leave()
    picked.set(null)
  }
  // 图撤下去时听不到指针移出和失焦，自己清掉；否则图回来时读数凭空出现
  effect(() => {
    if (!hasShown()) untracked(clear)
  })
  /** 从正在看的那一格走，不管它是指针还是方向键选的；还没看着哪一格时，往右从头、往左从尾 */
  const step = (to: 'left' | 'right' | 'home' | 'end') => {
    const [i, last] = [look(), count() - 1]
    if (last < 0 || !hasShown()) return
    const next = { left: i === null ? last : Math.max(0, i - 1), right: i === null ? 0 : Math.min(last, i + 1), home: 0, end: last }[to]
    pointerX.set(null)
    picked.set(next)
  }
  /** 图区和表格的行共用：焦点停在上面时才接方向键，走开就还回去 */
  const stepKeys = () => {
    const keys = useWindowKeymap()
    const focused = signal(false)
    effect(() => (focused() ? keys.bind({ left: () => step('left'), right: () => step('right'), home: () => step('home'), end: () => step('end') }, { when: 'notEditing', repeat: true }) : undefined))
    useEscapeFirst(() => focused() && reading(), clear)
    // 有焦点时被撤走听不到失焦
    cleanup(() => {
      if (untracked(focused)) picked.set(null)
    })
    return { onFocus: () => focused.set(true), onBlur: () => focused.set(false) }
  }
  let told: number | null = null
  effect(() => {
    const i = current()
    if (i === told) return
    told = i
    untracked(() => props.onActiveChange?.(i))
  })

  const tagText = (r: ComboReference) => {
    if (r.tag) return r.tag
    const value = shortText(axisOf(r.axis), r.value)
    return rightAxis() && references().length === 1 ? value : `${r.label} ${value}`
  }
  const inputFor = (w: number, h: number): ComboInput => ({
    count: count(),
    series: series().map((s) => ({ key: s.key, mark: s.mark, axis: s.side, values: s.points, visible: visible(s.key) })),
    stacked: stacked(),
    left: { max: leftAxis()?.max, text: (v) => shortText(leftAxis(), v), tick: leftAxis()?.tick },
    right: rightAxis() && { max: rightAxis()?.max, text: (v) => shortText(rightAxis(), v), tick: rightAxis()?.tick },
    references: references().map((r) => ({ key: r.key, value: r.value, axis: sideOf(r.axis), goal: r.goal, series: r.series, tag: tagText(r) })),
    valueLabels: props.valueLabels ?? 'key',
    tickCount: props.tickCount,
    gapText: uiText('ui.chart.gap'),
    box: { w, h },
  })

  // ——— 动效 ———
  const colorFor = createSeriesColors(series)
  // 指定了语义色的线走 chartLine：陪衬的灰线旁边不一定有字，也要对底 ≥ 3∶1（组件标准 4.11）
  const drawn = (s: Series) => (s.mark !== 'bar' && !s.color && (s.tone !== undefined || s.series !== undefined) ? chartLine(s) : colorFor(s.key))
  const colors = computed(() => new Map(series().map((s) => [s.key, drawn(s)])))
  const colorOf = (key: string) => colors().get(key) ?? chartInk('chart-neutral')
  const refColor = (r: ComboReference) => (r.tone && r.tone !== 'neutral' ? chartLine({ tone: r.tone }) : chartInk('muted-foreground'))

  // ——— 读数 ———
  const sharing = (s: Series) => series().filter((x) => x.side === s.side).length > 1
  const governing = (s: Series) => references().filter((r) => sideOf(r.axis) === s.side && (r.series === undefined || r.series === s.key))
  const gapNote = (r: ComboReference, side: ComboSide, v: number) => {
    const gap = diffOf(v, r.value)
    if (gap === 0) return uiText('ui.chart.on_line', { label: r.label })
    return uiText(gap < 0 ? 'ui.chart.under_by' : 'ui.chart.over_by', { label: r.label, value: gapText(axisOf(side), Math.abs(gap)) })
  }
  /** 离目标差多少。几个系列共用一条线时，只说没达标的；堆叠的柱由合计那一行说 */
  const noteOf = (s: Series, v: number | null): TipRow['note'] => {
    if (v === null) return undefined
    const strict = [...governing(s)].filter((r) => r.series !== undefined || !(stacked() && s.mark === 'bar')).sort((a, b) => (a.goal === 'below' ? b.value - a.value : a.value - b.value))
    const over = strict.find((r) => misses(r, v))
    if (over) return { text: gapNote(over, s.side, v), tone: 'bad' }
    const own = strict.filter((r) => r.series !== undefined || !sharing(s))
    const near = own[own.length - 1]
    if (!near) return undefined
    return { text: gapNote(near, s.side, v), tone: 'neutral' }
  }
  const missName = (r: ComboReference) => uiText(r.goal === 'above' ? 'ui.chart.under' : 'ui.chart.over', { label: r.label })
  /** 一格的读数：list 逐个写出来，合计只算 counted */
  const rowsAt = (i: number, list: Series[], counted = list): TipRow[] => {
    const deltaOf = (axis: ComboSide, v: number | null, before: number | null, rise?: 'good' | 'bad'): TipRow['delta'] => {
      if (v === null || before === null) return undefined
      const change = diffOf(v, before)
      return {
        text: gapText(axisOf(axis), Math.abs(change)),
        to: change > 0 ? 'up' : change < 0 ? 'down' : 'flat',
        tone: !rise || change === 0 ? 'neutral' : change > 0 === (rise === 'good') ? 'good' : 'bad',
      }
    }
    const rows = list.map((s): TipRow => {
      const v = s.points[i] ?? null
      return {
        key: s.key,
        name: s.label,
        // 用到才取：排版只看字，换主题、改颜色时不用重新量字
        get color() {
          return colorOf(s.key)
        },
        shape: s.mark === 'bar' ? 'bar' : 'line',
        value: v === null ? uiText('ui.common.no_data') : valueText(axisOf(s.axis), v),
        missing: v === null,
        delta: deltaOf(s.side, v, valueAt(s.compare, i), s.rise),
        note: noteOf(s, v),
      }
    })
    // 合计只在堆叠时有意义：并排的柱未必能相加
    if (!stacked()) return rows
    if (list.filter((s) => s.mark === 'bar').length < 2) return rows
    const bars = counted.filter((s) => s.mark === 'bar')
    const side = list.find((s) => s.mark === 'bar')!.side
    const known = bars.map((s) => s.points[i] ?? null).filter((v): v is number => v !== null)
    const sum = sumOf(known)
    // 每个系列都有同期的值才比合计：缺一个就不是同一笔账
    const before = bars.map((s) => valueAt(s.compare, i))
    const past = before.every((v): v is number => v !== null) ? sumOf(before) : null
    const limit = references().find((r) => r.series === undefined && sideOf(r.axis) === side && misses(r, sum))
    const total: TipRow = {
      key: 'total',
      sum: true,
      name: uiText('ui.chart.total'),
      color: 'transparent',
      shape: 'bar',
      value: known.length ? valueText(axisOf(side), sum) : uiText('ui.common.no_data'),
      missing: !known.length,
      delta: known.length && known.length === bars.length ? deltaOf(side, sum, past) : undefined,
      note: known.length && limit ? { text: gapNote(limit, side, sum), tone: 'bad' } : undefined,
    }
    // 行的上下和图上一摞的上下一致：往上叠的倒着排，往下叠的接在后面。按整个系列认，扫过去时行不换位
    const piled = (sinks: boolean) => rows.filter((_, k) => list[k].mark === 'bar' && list[k].sinks === sinks)
    return [total, ...piled(false).reverse(), ...piled(true), ...rows.filter((r) => r.shape !== 'bar')]
  }
  const titleOf = (i: number) => (i < count() ? (props.slotLabel?.(i) ?? names()[i]) : '')
  const cellOf = (i: number, rows: TipRow[]): TipCell => ({
    title: titleOf(i),
    // 这一格没有同期可比（第一格）就不写和谁比
    aside: props.compareLabel && rows.some((r) => r.delta) ? uiText('ui.chart.versus', { label: props.compareLabel }) : undefined,
    rows,
  })
  const cellAt = (i: number) => {
    if (tip().mode !== 'table') return cellOf(i, rowsAt(i, shown()))
    // 顶替图例：关掉的也列着，才点得回来
    return tableCell(cellOf(i, rowsAt(i, series(), shown()).map((r) => ({ ...r, off: !visible(r.key) }))))
  }
  const spoken = () => {
    const i = look()
    if (i === null) return ''
    const versus = props.compareLabel ?? uiText('ui.chart.compare')
    const change = (d: NonNullable<TipRow['delta']>) =>
      uiText(d.to === 'flat' ? 'ui.chart.same_as' : d.to === 'up' ? 'ui.chart.more_than' : 'ui.chart.less_than', { label: versus, value: d.text })
    const rows = rowsAt(i, shown()).map((r) => joinText([`${r.name} ${r.value}`, r.delta && change(r.delta), r.note?.text]))
    return [titleOf(i), ...rows].join(uiText('ui.chart.semicolon'))
  }
  /** 当前格图形的左右边界：读数贴在它外面 */
  const anchorOf = (g: ReturnType<typeof planCombo>, i: number, group: number) => {
    const half = g.banded ? Math.max(group / 2, 5) : 6
    const x = g.gutterL + g.cx(i)
    return { left: x - half, right: x + half }
  }
  // ——— 图例 ———
  const toggles = () => series().length > 1
  const showLegend = () => props.legend ?? (toggles() || rightAxis() !== undefined || references().length > 0)
  const seriesItems = (): SeriesLegendItem[] =>
    series().map((s) => {
      const unit = joinText([axisOf(s.axis)?.unit, uiText(s.side === 'right' ? 'ui.chart.right_axis' : 'ui.chart.left_axis')])
      return { key: s.key, name: rightAxis() ? uiText('ui.chart.with_note', { label: s.label, note: unit }) : s.label, get color() { return colorOf(s.key) }, shape: s.mark === 'bar' ? 'bar' : 'line', toggle: toggles(), off: !visible(s.key) }
    })
  /** 参考线和没达标的标记。管着的系列关掉后它们不在图上，跟着变淡 */
  const markItems = (g: ComboPlan): SeriesLegendItem[] => [
    ...(g.anyMixed ? [{ key: 'net-total', name: uiText('ui.chart.total'), get color() { return chartInk('foreground') }, shape: 'line' as const, off: !g.mixed.length }] : []),
    ...references().map((r) => ({
      key: `reference-${r.key}`,
      name: `${r.label} ${r.goal === 'below' ? '≤' : '≥'} ${valueText(axisOf(r.axis), r.value)}`,
      get color() { return refColor(r) },
      shape: 'dash' as const,
      off: !g.tags.find((t) => t.key === r.key)?.on,
    })),
    ...g.missed.flatMap((m) => {
      const r = references().find((x) => x.key === m.key)
      return r ? [{ key: `missed-${m.mark}-${m.key}`, name: missName(r), get color() { return chartInk('destructive') }, shape: m.mark, off: !m.on }] : []
    }),
  ]
  const legend = () => (showLegend() ? [...(tip().mode === 'table' ? [] : seriesItems()), ...markItems(p())] : [])

  // ——— 读数放哪 ———
  // 按整块的尺寸和算出来的图例高定，不看排好之后的图区：那个高度又取决于读数放哪，会互相等
  const heights = computed(() => {
    const left = (items: SeriesLegendItem[]) => Math.max(0, root().h - (items.length ? legendHeight(items, root().w) + GAP : 0))
    // 牌子和标记只看数据，和高度无关，先按整块排一遍取出来
    const marks = showLegend() ? markItems(planCombo(inputFor(root().w, root().h))) : []
    return { full: left(showLegend() ? [...seriesItems(), ...marks] : []), tall: left(marks) }
  })
  const whole = computed(() => planCombo(inputFor(root().w, heights().full)))
  const boundsOf = (g: ComboPlan) => ({ w: g.gutterL + g.w + g.gutterR, left: g.gutterL, right: g.gutterR })
  // 宽高和位置按「全部系列都在」定：开关图例时读数不变宽，也不会从图上换到图下
  const tip = computed(() => {
    const slots = names().map((_, i) => i)
    const g = whole()
    const room = tipRoom(slots.map((i) => anchorOf(g, i, g.fullW)), root().w ? boundsOf(g) : { w: 0, left: 0, right: 0 })
    const mode = TOUCH && props.readout !== 'none' ? 'dock' : props.readout
    return planTip(slots.map((i) => cellOf(i, rowsAt(i, series()))), room, { w: root().w, h: heights().full }, heights().tall, mode)
  })

  const docked = () => tip().mode === 'dock' || tip().mode === 'table'
  const box = computed(() => ({ w: body().w, h: Math.max(0, body().h - (docked() ? dockHeight(tip()) + DOCK_GAP : 0)) }))
  const input = computed(() => inputFor(box().w, box().h))
  const p = computed(() => (box().w === root().w && box().h === heights().full ? whole() : planCombo(input())))
  /** 调用方给的当前那一格；没给、越界都是 null */
  const rest = computed(() => {
    const i = props.current
    return i !== undefined && Number.isInteger(i) && i >= 0 && i < count() ? i : null
  })
  /** 图上标着哪一格：没指着时是调用方给的那一格 */
  const look = computed(() => current() ?? (hasShown() && p().ready ? rest() : null))
  /** 图上的光标（底色、线上的点、图下方的读数），和跟着指针的读数框：停在 current 那一格时框不出来 */
  const cursor = createCursor(look)
  const pointing = createCursor(current)
  /** 有当前那一格时只写正在看的格，否则标最高、最低和最新 */
  const single = () => rest() !== null && props.valueLabels !== 'all'
  const labels = computed(() => (single() ? [] : planValueLabels(input(), p(), rest() ?? undefined)))
  const slotLabels = computed(() => (single() ? planSlotLabels(input(), p(), look() ?? -1) : []))
  const covered = () => tip().mode === 'float' && reading()
  const frame = () => (p().ready ? p().frame : '')
  // 首尾的字可以伸到两侧轴字下面，间距才匀
  const xLabels = computed(() => (p().ready ? xTicks(names(), p().cx, -p().gutterL, p().w + p().gutterR, rest() ?? undefined) : []))

  const morph = createMorph(() => p().shape, refitCombo)
  const drawIn = createDrawIn()
  effect(() => {
    if (p().ready && hasShown()) untracked(drawIn.start)
  })
  const barAlpha = createAlphas(() => p().bars.map((s) => [s.key, s.visible ? 1 : 0]))
  const lineAlpha = createAlphas(() => p().lines.map((s) => [s.key, s.visible && s.values.some((v) => v !== null) ? 1 : 0]), { fadeIn: true })
  const refAlpha = createAlphas(() => p().tags.map((t) => [t.key, t.on ? 1 : 0]), { fadeIn: true })
  const zeroAlpha = createAlpha(() => p().signed)
  const netAlpha = createAlphas(() => (p().anyMixed ? names().map((_, i) => [String(i), p().mixed.includes(i) ? 1 : 0] as const) : []), { fadeIn: true })
  const slot = () => Math.min(cursor.shown(), count() - 1)

  // ——— 画 ———
  const draw = (c: CanvasRenderingContext2D) => {
    const g = p()
    if (!g.ready || !morph.ready()) return
    const { w, h } = g
    const n = count()
    // 柱子很窄时圆角收到半个柱宽
    const radius = Math.min(themedRadius(4), g.barW / 2)
    const alert = chartInk('destructive')
    /** 朝上的柱圆顶，朝下的圆底 */
    const ends = (sign: number) => (sign < 0 ? [0, 0, radius, radius] : [radius, radius, 0, 0])
    c.translate(EDGE, EDGE)
    c.fillStyle = chartGrid()
    for (const t of g.left.ticks) c.fillRect(0, Math.min(h - STROKE.grid, Math.round(g.y('left')(t))), w, STROKE.grid)
    references().forEach((r, k) => {
      if (!r.zone) return
      const y = morph.at(g.refAt + k)
      c.globalAlpha = refAlpha(r.key).mul(ZONE)
      c.fillStyle = r.tone && r.tone !== 'neutral' ? refColor(r) : alert
      if (r.goal === 'below') c.fillRect(0, 0, w, y)
      else c.fillRect(0, y, w, typeof y === 'number' ? h - y : (y as AnimatedNode).mul(-1).add(h))
    })
    g.bars.forEach((s, si) => {
      c.globalAlpha = barAlpha(s.key)
      for (const missed of [false, true]) {
        const cells = Array.from({ length: n }, (_, i) => i).filter((i) => g.badBars.has(`${s.key} ${i}`) === missed)
        if (!cells.length) continue
        c.fillStyle = missed ? alert : colorOf(s.key)
        c.beginPath()
        for (const i of cells) {
          const k = (si * n + i) * 4
          // 只圆离 0 最远的那头；堆叠时只圆最外面那段
          const sign = Math.sign(s.values[i] ?? 0)
          const outer = !stacked() || !g.bars.slice(si + 1).some((u) => u.visible && Math.sign(u.values[i] ?? 0) === sign)
          c.roundRect(morph.at(k), morph.at(k + 1), morph.at(k + 2), morph.at(k + 3), outer ? ends(sign) : 0)
        }
        c.fill()
      }
    })
    if (g.badTotals.length) {
      c.globalAlpha = 1
      c.fillStyle = alert
      c.beginPath()
      for (const i of g.badTotals) {
        // 压在合计那一头：合计是正的压顶上，是负的压底下
        const sign = g.totals[i] < 0 ? -1 : 1
        const si = g.bars.findLastIndex((s) => s.visible && sign * (s.values[i] ?? 0) > 0)
        if (si < 0) continue
        const k = (si * n + i) * 4
        const y = sign > 0 ? morph.at(k + 1) : morph.mix((coords) => coords[k + 1] + coords[k + 3] - CAP)
        c.roundRect(morph.at(k), y, morph.at(k + 2), CAP, ends(sign))
      }
      c.fill()
    }
    // 0 那条线压在柱上：上下两截的分界
    c.globalAlpha = zeroAlpha.mul(ZERO)
    c.fillStyle = chartInk('muted-foreground')
    c.fillRect(0, morph.at(g.zeroAt, (v) => v - STROKE.grid / 2), w, STROKE.grid)
    references().forEach((r, k) => {
      const y = morph.at(g.refAt + k)
      c.globalAlpha = refAlpha(r.key)
      c.strokeStyle = refColor(r)
      c.lineWidth = STROKE.ref
      c.setLineDash(DASH[k % DASH.length])
      c.beginPath()
      c.moveTo(0, y)
      c.lineTo(w, y)
      c.stroke()
    })
    c.setLineDash([])
    // 有正有负的一摞，外沿不是合计：在合计处画一道
    if (g.anyMixed)
      for (let i = 0; i < n; i++) {
        c.globalAlpha = netAlpha(String(i))
        for (const halo of [NET.halo, 0]) {
          const [wide, tall] = [g.barW + (NET.over + halo) * 2, NET.size + halo * 2]
          const bar = () => c.fillRect(g.cx(i) - wide / 2, morph.at(g.netAt + i, (v) => v - tall / 2), wide, tall)
          if (halo) {
            fillSurface(c, surface, bar)
            continue
          }
          c.fillStyle = chartInk('foreground')
          bar()
        }
      }
    if (!g.lines.length) return
    // 线和点从左到右画出来：裁剪框的宽度是动画值
    c.save()
    c.beginPath()
    c.rect(-EDGE, -EDGE, drawIn.progress.mul(w + EDGE * 2), h + EDGE * 2)
    c.clip()
    const at = (si: number, i: number) => morph.at(g.lineAt + si * n + i)
    g.lines.forEach((s, si) => {
      const color = colorOf(s.key)
      const runs = segments(s.values).filter((run) => run.length > 1)
      if (s.mark === 'area') {
        c.globalAlpha = lineAlpha(s.key).mul(CHART_WASH)
        c.fillStyle = color
        for (const run of runs) {
          c.beginPath()
          c.moveTo(g.cx(run[0].index), morph.at(g.zeroAt))
          for (const q of run) c.lineTo(g.cx(q.index), at(si, q.index))
          c.lineTo(g.cx(run[run.length - 1].index), morph.at(g.zeroAt))
          c.closePath()
          c.fill()
        }
      }
      c.globalAlpha = lineAlpha(s.key)
      c.strokeStyle = color
      c.lineWidth = STROKE.data
      c.lineJoin = 'round'
      c.lineCap = 'round'
      c.beginPath()
      for (const run of runs) run.forEach((q, k) => (k === 0 ? c.moveTo(g.cx(q.index), at(si, q.index)) : c.lineTo(g.cx(q.index), at(si, q.index))))
      c.stroke()
    })
    for (const d of g.dots) {
      const ring = d.kind === 'ring'
      c.globalAlpha = lineAlpha(g.lines[d.si].key)
      c.beginPath()
      c.arc(g.cx(d.i), at(d.si, d.i), ring ? 3 : 3.25, 0, Math.PI * 2)
      if (!ring) {
        c.fillStyle = colorOf(g.lines[d.si].key)
        c.fill()
        continue
      }
      fillSurface(c, surface)
      c.strokeStyle = alert
      c.lineWidth = 1.5
      c.stroke()
    }
    c.restore()
  }

  // ——— 光标：有柱时是一列淡底，只有线时是一根细线；每条线上一个点 ———
  const bandW = () => (p().banded ? Math.min(p().step, p().groupW + 12) : 1)
  // 光标在图上走到哪（0–1000）。底条和圆点都从它和这一帧的线算出来：滑动时圆点贴着线走，换数据时跟着线变
  const spot = cursor.track(() => (p().ready && count() ? (TRACK * p().cx(slot())) / p().w : 0))
  const stops = computed(() => (p().ready ? names().map((_, i) => (TRACK * p().cx(i)) / p().w) : []))
  const slide = (x: (i: number) => number) => along(spot, stops(), stops().map((_, i) => x(i)))
  const bandX = () => slide((i) => Math.round((p().gutterL + p().cx(i) - bandW() / 2) * 2) / 2)
  /** 没达标的点：光标停上去仍是红圈 */
  const rings = computed(() => new Set(p().dots.flatMap((d) => (d.kind === 'ring' ? [`${d.si} ${d.i}`] : []))))
  const dotX = () => slide((i) => p().gutterL + p().cx(i) - DOT / 2)
  const dotY = (si: number) => morph.follow(spot, stops(), (coords) => stops().map((_, i) => PAD.top + (coords[p().lineAt + si * count() + i] ?? 0) - DOT / 2))

  return (
    <View testID={props.testID} class={props.class ?? 'flex-1'} style={{ gap: GAP }} onLayout={(e) => root.set({ w: e.bounds.size.width, h: e.bounds.size.height })}>
      <If when={hasData() && legend().length > 0}>{() => <SeriesLegend testID={id('legend')} items={legend()} onToggle={toggle} />}</If>
      <View class="flex-1" onLayout={(e) => body.set({ w: e.bounds.size.width, h: e.bounds.size.height })} onMouseLeave={TOUCH ? undefined : leave} onFocusOut={() => picked.set(null)}>
        <If
          when={hasShown()}
          else={
            <View class="absolute inset-0" style={{ bottom: hasData() ? body().h - box().h : 0 }}>
              <ChartNote><EmptyState size="sm" testID={id('empty')} title={uiText('ui.common.no_data')} /></ChartNote>
            </View>
          }
        >
          {() => (
            <>
              <View
                class="absolute left-0"
                classList={{ 'bg-chart-track rounded-(--r-detail-sm)': p().banded, 'bg-muted-foreground/40': !p().banded }}
                style={{ top: PAD.top, width: bandW(), height: p().h, opacity: cursor.opacity, transform: [{ translateX: bandX() }], pointerEvents: 'none' }}
              />
              <Canvas
                accessible={false}
                class="absolute"
                style={{ left: p().gutterL - EDGE, top: PAD.top - EDGE, width: p().w + EDGE * 2, height: p().h + EDGE * 2, pointerEvents: 'none' }}
                draw={draw}
              />
              <YAxisLabels side="left" top={PAD.top} gutter={() => p().gutterL} ticks={() => p().leftTicks} />
              <YAxisLabels side="right" top={PAD.top} gutter={() => p().gutterR} ticks={() => p().rightTicks} />
              <XAxisLabels left={() => p().gutterL} top={() => PAD.top + p().h + p().foot + 6} ticks={xLabels} lit={look} />
              <Each of={p().ready ? references() : []} key={(r) => r.key}>
                {(r, k) => {
                  const tag = () => p().tags[k()]
                  const left = () => tag()?.side === 'left'
                  return (
                    <View class={`absolute inset-y-0 ${TRANSITION.fade}`} style={{ width: left() ? p().gutterL : p().gutterR, opacity: tag()?.on ? 1 : 0, pointerEvents: 'none', ...(left() ? { left: 0 } : { right: 0 }) }}>
                      <AxisTag testID={id(`tag-${r().key}`)} side={left() ? 'left' : 'right'} y={() => PAD.top + (tag()?.y ?? 0)} text={tagText(r())} color={r().tone && r().tone !== 'neutral' ? refColor(r()) : undefined} />
                    </View>
                  )
                }}
              </Each>
              <View class="absolute" style={{ left: p().gutterL, top: PAD.top, width: p().w, height: p().h, pointerEvents: 'none' }}>
                <If when={single()} else={<ValueLabels testID={props.testID} labels={labels} hidden={covered} frame={frame} />}>
                  {() => <SlotLabels testID={props.testID} labels={slotLabels} hidden={covered} frame={frame} />}
                </If>
              </View>
              <Each of={p().lines} key={(s) => s.key}>
                {(s, si) => (
                  <CursorDot
                    testID={id(`dot-${s().key}`)}
                    color={() => colorOf(s().key)}
                    opacity={cursor.opacity}
                    x={dotX}
                    y={() => dotY(si())}
                    missed={() => rings().has(`${si()} ${slot()}`)}
                    on={() => s().visible && count() > 0 && (s().values[slot()] ?? null) !== null}
                  />
                )}
              </Each>
              <PlotArea
                testID={id('plot')}
                style={{ left: p().gutterL, top: PAD.top, width: p().w, height: p().h }}
                ring={{ top: -PAD.top, bottom: -p().foot }}
                label={uiText('ui.chart.describe', { label: props.accessibilityLabel, series: joinText(series().map((s) => s.label)) })}
                value={spoken()}
                keys={stepKeys}
                onStep={step}
                current={current}
                near={(x) => p().near(x)}
                select={picked.set}
                onPoint={(x, y) => {
                  pointerX.set(p().gutterL + x)
                  pointerY.set(PAD.top + y)
                }}
                // 读数在图下方时，指针可以从图移过去接着看，出了整块才算移开
                onLeave={() => {
                  if (!docked()) leave()
                }}
              />
            </>
          )}
        </If>
        <If when={hasData()}>
          {() => (
            <>
              <DockedReadout testID={id('readout')} legendID={id('legend')} plan={tip} cursor={cursor} count={count} cell={cellAt} onToggle={showLegend() && toggles() ? toggle : undefined} rowKeys={stepKeys} />
              <ChartTooltip testID={id('tooltip')} plan={tip} cursor={pointing} count={count} cell={cellAt} anchor={(i) => anchorOf(p(), i, p().groupW)} pointerY={pointerY} bounds={() => ({ ...boundsOf(p()), h: box().h })} />
            </>
          )}
        </If>
      </View>
    </View>
  )
}

/** 接指针、方向键和读屏的那一层，盖在绘图区上 */
function PlotArea(props: {
  testID?: string
  style: { left: number; top: number; width: number; height: number }
  /** 焦点环往外让开多少：顶上、底下写着数值的那一条也圈进去，环不从数字中间穿过 */
  ring: { top: number; bottom: number }
  label: string
  value: string
  keys: () => FocusHandlers
  onStep: (to: 'left' | 'right') => void
  current: () => number | null
  near: (x: number) => number
  select: (i: number | null) => void
  onPoint: (x: number, y: number) => void
  onLeave: () => void
}) {
  const keys = props.keys()
  const touch = createChartTouch({ current: props.current, near: props.near, select: props.select })
  return (
    <View
      testID={props.testID}
      class={`absolute ${FOCUS_HOST}`}
      style={props.style}
      accessible
      role="image"
      focusable
      accessibilityLabel={props.label}
      accessibilityValue={{ text: props.value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => props.onStep(e.actionName === 'increment' ? 'right' : 'left')}
      {...touch.handlers}
      onMouseMove={TOUCH ? undefined : (e) => props.onPoint(e.position.x, e.position.y)}
      onMouseLeave={TOUCH ? undefined : props.onLeave}
      onFocus={keys.onFocus}
      onBlur={keys.onBlur}
    >
      <View class={`absolute inset-x-0 rounded-(--r-detail-sm) ${FOCUS_OUTLINE_PART}`} style={{ ...props.ring, pointerEvents: 'none' }} />
      <touch.Outside />
    </View>
  )
}

/** 一条线上的悬停点：跟着光标和这条线走，没达标的格画成红圈，这一格缺数据或系列关掉时淡掉 */
function CursorDot(props: { testID?: string; color: () => string; opacity: AnimatedNode; x: () => AnimatedNode; y: () => AnimatedNode; on: () => boolean; missed: () => boolean }) {
  const on = createAlpha(() => props.on(), DURATION.micro)
  const surfaceFill = useSurfaceFill()
  /** 平时留一圈底，红圈画满 */
  const size = () => (props.missed() ? DOT : DOT - 4)
  return (
    <View
      class="absolute left-0 top-0 rounded-full items-center justify-center"
      style={{ ...surfaceFill(), width: DOT, height: DOT, opacity: props.opacity.mul(on), transform: [{ translateX: props.x() }, { translateY: props.y() }], pointerEvents: 'none' }}
    >
      <View
        testID={props.testID}
        class={`rounded-full border-destructive ${TRANSITION.color}`}
        style={{ width: size(), height: size(), borderWidth: props.missed() ? 2 : 0, backgroundColor: props.missed() ? undefined : props.color() }}
      />
    </View>
  )
}
