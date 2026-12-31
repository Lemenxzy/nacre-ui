import { Canvas, Text, View, computed, effect, signal, untracked } from 'nsh'
import type { Accessor, AnimatedNode } from 'nsh'
import { TEXT_SIZE, TOUCH } from './textSize'
import { createChartSelection } from './touch/chartTouch'
import { AxisLabels } from './ChartAxis'
import { axisTop, chartGap, chartGrid, chartLine, chartLineClass, chartStroke, chartSummary, chartTextWidth, createDrawIn, fillSurface, legendSpacing } from './chartKit'
import type { ChartPaint, ChartSeries, ChartTone } from './chartKit'
import { SurfaceToneContext, surfaceFill } from './cardSurface'
import { LINE_STRIDE, TRACK, along, createCursor, createMorph, curveHeights, curveStops, drawLine, lineShape, refitLines } from './chartMotion'

export type LineSeries = {
  /** 稳定的键，换数据时同一条线从旧形状变到新形状 */
  key: string
  /** 图例与读屏里的名称 */
  label: string
  /** 与 labels 一一对应；null 是这一格没有数据，线在这里断开（不连成 0） */
  values: readonly (number | null)[]
  /** 语义色：要看的那条 `brand`，参照的那条 `neutral`。都不给时第一条 `brand`，其余依次用系列色 2 到 5 */
  tone?: ChartTone
  /** 并列几条线时用第几个系列色；给了就不看 tone */
  series?: ChartSeries
}

export type LineChartProps = {
  /** 横轴每一格的标签（「14:00」「11-28」），格数即点数 */
  labels: readonly string[]
  /** 几条线，按顺序画、按顺序列进图例 */
  series: readonly LineSeries[]
  /** 线下铺一层同色淡底（面积图）；多条线时只建议给一条 */
  area?: boolean
  /** 平滑曲线（单调插值，不画出比实际更高的峰），默认 true；离散的读数传 false 画折线 */
  smooth?: boolean
  /** 纵轴上限；默认取数据最大值向上取整到 1 / 2 / 2.5 / 5 × 10ⁿ */
  max?: number
  /** 当前这一格（这个小时、今天）：线上画一个点、标签加粗，且标签总显示 */
  current?: number
  /** 纵轴刻度与读屏的数值写法；默认原样 */
  formatValue?: (value: number) => string
  /** 左侧纵轴刻度，默认显示；放进小卡、只看走势时传 false */
  yAxis?: boolean
  /** 图例（色点 + 名称），默认多于一条线时显示 */
  legend?: boolean
  /** 读屏里每一格的说法；整张图读成「名称：第一格；第二格…」。从画图的同一份数据取，空的说「还没有数据」 */
  describe: (index: number) => string
  /** 图的名称，只给读屏 */
  accessibilityLabel: string
  /** 指向或触摸的格变了，移出或收起时为 null。可据此自绘固定高度的读数行，手机上不给时用横轴那一行显示 describe */
  onActiveChange?: (index: number | null) => void
  /** 布局类（高度、flex）；默认 flex-1 */
  class?: string
  /** 根节点的测试标识；绘图区是 `${testID}-plot`，横轴标签是 `${testID}-label-0` */
  testID?: string
}

const DEFAULT_PAINTS: readonly ChartPaint[] = [{ tone: 'brand' }, { series: 2 }, { series: 3 }, { series: 4 }, { series: 5 }]

const paintOf = (series: readonly LineSeries[], i: number): ChartPaint =>
  series[i].tone === undefined && series[i].series === undefined ? DEFAULT_PAINTS[i % DEFAULT_PAINTS.length] : series[i]

/**
 * 折线 / 面积图：横轴是时间（每小时、每天），纵轴从 0 起。一条线默认品牌色，几条并列时其余的依次用系列色 2 到 5，图例在上方。
 * 网格只有三条发丝线（0、一半、上限），刻度在左侧；指向时一条竖线连着各条线上的点，移到别的格时滑过去，调用方用 onActiveChange 把图上方的读数行换成这一格。
 * 第一次出现时线从左往右描出来（原生动画，600ms 软落定），之后换数据从此刻的形状变到新形状（300ms）；减少动态效果时直接到位。
 * 中间缺数据的地方线断开，断口两端各画一个实心点；末尾还没到的格线只是停住。
 * 只读：整张图是一个读屏元素，读出每一格；不进键盘焦点
 */
export function LineChart(props: LineChartProps) {
  const surface = SurfaceToneContext()
  const size = signal({ width: 0, height: 0 })
  const drawIn = createDrawIn()
  const count = () => props.labels.length
  const format = (value: number) => props.formatValue?.(value) ?? String(Math.round(value * 100) / 100)
  const top = () => props.max ?? axisTop(props.series.flatMap((s) => s.values.filter((v): v is number => typeof v === 'number')))
  const ticks = () => [0, top() / 2, top()]
  const showAxis = () => props.yAxis !== false
  const axisGap = () => chartGap() + 2
  // 按实际字宽留刻度栏（按字数估时「100%」会被截成「100…」），再留 2 的余量与轴间距。
  // 只长不缩：换一组数据（会话量 ↔ 满意度）时刻度栏宽不变，图区不变宽、画布不重建（重建一次 20ms+，过不了 120fps）
  let widest = 0
  const gutter = computed(() => {
    if (!showAxis()) return 0
    widest = Math.max(widest, Math.ceil(Math.max(...ticks().map((v) => chartTextWidth(format(v))))) + 2)
    return widest + axisGap()
  })
  const showLegend = () => props.legend ?? props.series.length > 1
  // 默认线宽 2，左右留 4、顶部留 6。零值线的下沿贴底，刻度与悬停命中共用绘图坐标。
  const stroke = computed(chartStroke)
  const marker = () => stroke() + 1.5
  const radius = () => marker() + stroke() / 2
  const padX = () => stroke() * 2
  const padTop = () => stroke() * 3
  const padBottom = () => stroke() / 2
  const xOf = (i: number, width: number) => count() <= 1 || width <= 2 * padX()
    ? width / 2 : padX() + (i * (width - padX() * 2)) / (count() - 1)
  const ratio = (value: number) => Math.min(1, Math.max(0, value / (top() || 1)))
  const pixel = (r: number, height: number) => height <= padTop() + padBottom()
    ? height / 2 : padTop() + (1 - r) * (height - padTop() - padBottom())
  const yOf = (value: number, height: number) => pixel(ratio(value), height)
  const valueAt = (series: LineSeries, i: number) => {
    const value = series.values[i]
    return typeof value === 'number' && Number.isFinite(value) ? value : null
  }
  const heights = (series: LineSeries) => props.labels.map((_, i) => {
    const value = valueAt(series, i)
    return value === null ? null : ratio(value)
  })
  const morph = createMorph(
    () => lineShape(props.series.map((s) => ({ key: s.key, heights: heights(s) })), props.labels, props.smooth !== false),
    refitLines,
  )
  const near = (at: number) => {
    const width = size().width
    const last = count() - 1
    if (width <= 0 || last < 0) return null
    const i = last === 0 || width <= 2 * padX() ? 0 : Math.round(((at - padX()) / (width - padX() * 2)) * last)
    return Math.max(0, Math.min(last, i))
  }
  const { active, pointer, touch } = createChartSelection(near, count, (i) => props.onActiveChange?.(i))
  const reading = () => {
    const i = active()
    return TOUCH && !props.onActiveChange && i !== null && i < count() ? props.describe(i) : undefined
  }
  const cursor = createCursor(active)
  // 光标在图上走到哪（0–1000）。竖线和圆点都从它和这一帧的线算出来：滑动时圆点贴着曲线走，换数据时跟着线变
  const spot = cursor.track((i) => (count() <= 1 ? TRACK / 2 : (TRACK * Math.min(i, count() - 1)) / (count() - 1)))
  const cursorX = () => along(spot, props.labels.map((_, i) => (TRACK * i) / (count() - 1)), props.labels.map((_, i) => Math.round(xOf(i, size().width) - 0.5)))
  effect(() => {
    if (size().width > 0 && count() > 0) untracked(drawIn.start)
  })
  const label = () => chartSummary(props.accessibilityLabel, props.labels.map((_, i) => props.describe(i)))

  return (
    <View testID={props.testID} accessible role="text" accessibilityLabel={label()} class={props.class ?? 'flex-1'} style={{ gap: chartGap() + 6 }}>
      <If when={showLegend()}>
        <View class="flex-row flex-wrap" style={legendSpacing()}>
          <Each of={props.series} key={(s) => s.key}>
            {(series, index) => (
              <View class="flex-row items-center gap-(--control-gap-sm)">
                <View class={`w-2 h-2 rounded-full ${chartLineClass(paintOf(props.series, index()))}`} />
                <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{series().label}</Text>
              </View>
            )}
          </Each>
        </View>
      </If>
      <View class="flex-1 min-h-0 flex-row">
        <If when={showAxis()}>
          {/* 刻度文字右对齐、竖直居中在网格线上 */}
          <View class="relative" style={{ width: gutter() }}>
            {/* 按位置作键：三格刻度只换字和位置，不随数据整组重建 */}
            <Each of={ticks()} key="index">
              {(value) => (
                <Text
                  class={`absolute ${TEXT_SIZE.caption} text-muted-foreground tabular-nums text-right`}
                  style={{ left: 0, right: axisGap(), top: yOf(value(), size().height) - 8, numberOfLines: 1 }}
                >
                  {format(value())}
                </Text>
              )}
            </Each>
          </View>
        </If>
        <View
          testID={props.testID ? `${props.testID}-plot` : undefined}
          class="flex-1 min-w-0 relative"
          onLayout={(e) => size.set({ width: e.bounds.size.width, height: e.bounds.size.height })}
          {...touch.handlers}
          focusable={false}
          style={{ pointerEvents: TOUCH ? 'box-only' : undefined }}
          onMouseMove={TOUCH ? undefined : (e) => pointer.set(e.position.x)}
          onMouseLeave={TOUCH ? undefined : () => pointer.set(null)}
        >
          <touch.Outside />
          {/* 指向的格：竖线垫在画布下面，不从线和当前格的空心点上穿过去。它是单独的层，移动时只动位移，画布不重画 */}
          <View
            class="absolute left-0 w-px bg-muted-foreground/40"
            style={{ top: padTop(), bottom: 0, opacity: cursor.opacity, transform: [{ translateX: cursorX() }], pointerEvents: 'none' }}
          />
          <Canvas
            accessible={false}
            class="absolute inset-0"
            draw={(cx, canvas) => {
              const width = canvas.width
              const height = canvas.height
              if (width <= 0 || height <= 0) return
              // 网格：三条发丝线落在整像素上
              cx.lineWidth = 1
              cx.strokeStyle = chartGrid()
              cx.beginPath()
              for (const value of ticks()) {
                const y = Math.round(yOf(value, height)) + 0.5
                cx.moveTo(0, y)
                cx.lineTo(width, y)
              }
              cx.stroke()
              // 描线：只露出进度以左的部分
              cx.save()
              cx.beginPath()
              cx.rect(0, 0, drawIn.progress.mul(width), height)
              cx.clip()
              const at = (si: number) => (i: number, part: 0 | 1 | 2) => morph.at((si * count() + i) * LINE_STRIDE + part, (r) => pixel(r, height))
              props.series.forEach((series, si) => {
                drawLine(cx, {
                  values: heights(series),
                  at: at(si),
                  x: (i) => xOf(i, width),
                  color: chartLine(paintOf(props.series, si)),
                  width: stroke(),
                  base: props.area === true ? pixel(0, height) : null,
                  gapDots: true,
                })
              })
              cx.restore()
              // 当前格：各条线上的空心点（图所在的面填心、线色描边）
              const current = props.current
              if (current === undefined || current < 0 || current >= count()) return
              props.series.forEach((series, si) => {
                if (valueAt(series, current) === null) return
                cx.beginPath()
                cx.arc(xOf(current, width), at(si)(current, 0), marker(), 0, Math.PI * 2)
                fillSurface(cx, surface)
                cx.lineWidth = stroke()
                cx.strokeStyle = chartLine(paintOf(props.series, si))
                cx.stroke()
              })
            }}
          />
          {/* 各条线上的空心点也是单独的层 */}
          <Each of={props.series} key={(s) => s.key}>
            {(series, index) => (
              <CursorDot
                cursor={cursor}
                color={() => chartLine(paintOf(props.series, index()))}
                stroke={stroke}
                radius={radius}
                x={() => along(spot, [0, TRACK], [0, count() - 1].map((i) => xOf(i, size().width) - radius()))}
                y={() => morph.follow(spot, curveStops(count()), (coords) => curveHeights(coords, index() * count(), count()).map((r) => pixel(r, size().height) - radius()))}
                // 当前格上画布已经画了一个同样的点，这里就不再叠一个
                on={(i) => i < count() && i !== props.current && valueAt(series(), i) !== null}
              />
            )}
          </Each>
        </View>
      </View>
      <View style={{ marginLeft: gutter(), marginTop: -4 }}>
        <AxisLabels testID={props.testID} labels={props.labels} width={size().width} center={(i) => xOf(i, size().width)} current={props.current} reading={reading()} />
      </View>
    </View>
  )
}

/** 光标在一条线上的点：跟着光标滑，这一格缺数据时淡掉 */
function CursorDot(props: { cursor: ReturnType<typeof createCursor>; color: Accessor<string>; stroke: Accessor<number>; radius: Accessor<number>; x: Accessor<AnimatedNode>; y: Accessor<AnimatedNode>; on: (i: number) => boolean }) {
  const on = props.cursor.toggle((i) => props.on(i))
  const surface = SurfaceToneContext()
  return (
    <View
      class="absolute left-0 top-0 rounded-full"
      style={{ ...surfaceFill(surface), width: props.radius() * 2, height: props.radius() * 2, borderWidth: props.stroke(), borderColor: props.color(), opacity: props.cursor.opacity.mul(on), transform: [{ translateX: props.x() }, { translateY: props.y() }], pointerEvents: 'none' }}
    />
  )
}
