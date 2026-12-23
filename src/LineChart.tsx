import { Canvas, Text, View, computed, effect, signal, untracked } from 'nsh'
import type { Accessor, AnimatedNode } from 'nsh'
import { estimateTextWidth } from './HelpTip'
import { TEXT_SIZE } from './textSize'
import { CHART_DOT, axisTop, chartColor, chartGap, chartGrid, chartInk, chartStroke, chartTextWidth, createDrawIn, legendSpacing } from './chartKit'
import type { ChartTone } from './chartKit'
import { LINE_STRIDE, TRACK, along, createCursor, createMorph, curveHeights, curveStops, drawLine, lineShape, refitLines } from './chartMotion'

export type LineSeries = {
  /** 稳定的键 */
  key: string
  /** 图例与读屏里的名称 */
  label: string
  /** 与 labels 一一对应；null 是这一格没有数据，线在这里断开（不连成 0） */
  values: readonly (number | null)[]
  /** 默认第一条品牌色、其余按 chart-2…5 */
  tone?: ChartTone
}

export type LineChartProps = {
  /** 横轴每一格的标签（「14:00」「11-28」），格数即点数 */
  labels: readonly string[]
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
  /** 读屏里每一格的说法；整张图读成「名称：第一格；第二格…」 */
  describe: (index: number) => string
  accessibilityLabel: string
  /** 指向的格变了（移出图为 null）：调用方据此换图上方的读数行（占固定高度，换字不跳） */
  onActiveChange?: (index: number | null) => void
  /** 布局类（高度、flex）；默认 flex-1 */
  class?: string
  testID?: string
}

/** 横轴相邻两个标签之间至少留的空 */
const LABEL_GAP = 8
/** 刻度隔格（同 ColumnChart）：1 / 2 / 3 / 4 / 6 / 8 / 12 */
const NICE_STEPS = [1, 2, 3, 4, 6, 8, 12]
/** 横轴标签的字号（caption，两端都是 12），估宽用 */
const LABEL_FONT = 12
const DEFAULT_TONES: ChartTone[] = ['brand', 'chart-2', 'chart-3', 'chart-4', 'chart-5']

const toneOf = (series: readonly LineSeries[], i: number): ChartTone => series[i].tone ?? DEFAULT_TONES[i % DEFAULT_TONES.length]

/**
 * 折线 / 面积图：横轴是时间（每小时、每天），纵轴从 0 起。一条线默认品牌色，几条并列时按 chart-2…5，图例在上方。
 * 网格只有三条发丝线（0、一半、上限），刻度在左侧；指向时一条竖线连着各条线上的点，移到别的格时滑过去，调用方用 onActiveChange 把图上方的读数行换成这一格。
 * 第一次出现时线从左往右描出来（原生动画，600ms 软落定），之后换数据从此刻的形状变到新形状（300ms）；减少动态效果时直接到位。
 * 中间缺数据的地方线断开，断口两端各画一个实心点；末尾还没到的格线只是停住。
 * 只读：整张图是一个读屏元素，读出每一格；不进键盘焦点
 */
export function LineChart(props: LineChartProps) {
  const size = signal({ width: 0, height: 0 })
  /** 指针在图区里的横坐标，移出为 null */
  const pointer = signal<number | null>(null)
  const active = signal<number | null>(null)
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
  // 横轴标签：首个贴图区左缘左对齐、末个贴右缘右对齐，其余居中压在点下。
  // 宽先按字估、排出来后用量到的宽；隔格的步长把首末向里收的那段算进去，仍放不下时让倒数第二个让位
  const measured = signal<Record<number, number>>({})
  const labelWidth = (i: number) => measured()[i] ?? Math.ceil(estimateTextWidth(props.labels[i] ?? '', LABEL_FONT * 1.1))
  const step = () => {
    const width = size().width
    if (count() <= 1 || width <= 0) return 1
    const pitch = (width - padX() * 2) / (count() - 1)
    const widest = Math.max(...props.labels.map((_, i) => labelWidth(i)))
    const shift = Math.max(0, widest / 2 - padX())
    const need = Math.ceil((widest + LABEL_GAP + shift) / Math.max(1, pitch))
    return NICE_STEPS.find((s) => s >= need) ?? need
  }
  const labelLeft = (i: number) => {
    const width = size().width
    const w = labelWidth(i)
    if (i === 0) return 0
    if (i === count() - 1) return Math.max(0, width - w)
    return Math.max(0, Math.min(width - w, xOf(i, width) - w / 2))
  }
  /** 要显示的标签：按步长隔格，当前格总显示；相撞时普通标签让位给首、末与当前格（末格撞上时让倒数第二个让位） */
  const shownLabels = computed(() => {
    const n = count()
    const current = props.current
    const hasCurrent = current !== undefined && current >= 0 && current < n
    const candidates: number[] = []
    for (let i = 0; i < n; i++) {
      if (hasCurrent && i === current) candidates.push(i)
      else if (i % step() === 0 && (!hasCurrent || Math.abs(i - current!) >= step())) candidates.push(i)
    }
    const pinned = (i: number) => i === 0 || (hasCurrent && i === current)
    const kept: number[] = []
    const collides = (a: number, b: number) => labelLeft(b) < labelLeft(a) + labelWidth(a) + LABEL_GAP
    for (const i of candidates) {
      const isLast = i === n - 1
      while (kept.length > 0 && collides(kept[kept.length - 1]!, i)) {
        const prev = kept[kept.length - 1]!
        // 末格或当前格撞上前一个普通标签：前一个让位；否则自己让位
        if ((isLast || pinned(i)) && !pinned(prev)) kept.pop()
        else break
      }
      if (kept.length === 0 || !collides(kept[kept.length - 1]!, i)) kept.push(i)
    }
    return new Set(kept)
  })
  const cursor = createCursor(active)
  // 光标在图上走到哪（0–1000）。竖线和圆点都从它和这一帧的线算出来：滑动时圆点贴着曲线走，换数据时跟着线变
  const spot = cursor.track((i) => (count() <= 1 ? TRACK / 2 : (TRACK * Math.min(i, count() - 1)) / (count() - 1)))
  const cursorX = () => along(spot, props.labels.map((_, i) => (TRACK * i) / (count() - 1)), props.labels.map((_, i) => Math.round(xOf(i, size().width) - 0.5)))
  const setActive = (index: number | null) => {
    if (untracked(active) === index) return
    active.set(index)
    untracked(() => props.onActiveChange?.(index))
  }
  // 指针在哪一格由位置现算：换数据后格数变了，读数跟着换到指针下面的那一格
  effect(() => {
    const at = pointer()
    const width = size().width
    const last = count() - 1
    if (at === null || width <= 0 || last < 0) return setActive(null)
    const i = last === 0 || width <= 2 * padX() ? 0 : Math.round(((at - padX()) / (width - padX() * 2)) * last)
    setActive(Math.max(0, Math.min(last, i)))
  })
  effect(() => {
    if (size().width > 0 && count() > 0) untracked(drawIn.start)
  })
  const label = () => `${props.accessibilityLabel}：${props.labels.map((_, i) => props.describe(i)).join('；')}`

  return (
    <View testID={props.testID} accessible role="text" accessibilityLabel={label()} class={props.class ?? 'flex-1'} style={{ gap: chartGap() + 6 }}>
      <If when={showLegend()}>
        <View class="flex-row flex-wrap" style={legendSpacing()}>
          <Each of={props.series} key={(s) => s.key}>
            {(series, index) => (
              <View class="flex-row items-center gap-(--control-gap-sm)">
                <View class={`w-2 h-2 rounded-full ${CHART_DOT[toneOf(props.series, index())]}`} />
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
          onMouseMove={(e) => pointer.set(e.position.x)}
          onMouseLeave={() => pointer.set(null)}
        >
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
                  color: chartColor(toneOf(props.series, si)),
                  width: stroke(),
                  base: props.area === true ? pixel(0, height) : null,
                  gapDots: true,
                })
              })
              cx.restore()
              // 当前格：各条线上的空心点（卡底填心、线色描边）
              const current = props.current
              if (current === undefined || current < 0 || current >= count()) return
              props.series.forEach((series, si) => {
                if (valueAt(series, current) === null) return
                cx.beginPath()
                cx.arc(xOf(current, width), at(si)(current, 0), marker(), 0, Math.PI * 2)
                cx.fillStyle = chartInk('card')
                cx.fill()
                cx.lineWidth = stroke()
                cx.strokeStyle = chartColor(toneOf(props.series, si))
                cx.stroke()
              })
            }}
          />
          {/* 各条线上的空心点也是单独的层 */}
          <Each of={props.series} key={(s) => s.key}>
            {(series, index) => (
              <CursorDot
                cursor={cursor}
                color={() => chartColor(toneOf(props.series, index()))}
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
      {/* 横轴标签：首个左对齐、末个右对齐、其余居中压在点下；不显示的透明占位，量宽不受影响 */}
      <View testID={props.testID ? `${props.testID}-labels` : undefined} class="h-4 relative" style={{ marginLeft: gutter(), marginTop: -4 }}>
        <Each of={props.labels} key={(_, i) => String(i)}>
          {(text, index) => (
            <View
              testID={props.testID ? `${props.testID}-label-${index()}` : undefined}
              class="absolute top-0"
              style={{ left: labelLeft(index()), opacity: shownLabels().has(index()) ? 1 : 0 }}
              onLayout={(e) => {
                const w = Math.ceil(e.bounds.size.width)
                if (w > 0 && untracked(measured)[index()] !== w) measured.update((all) => ({ ...all, [index()]: w }))
              }}
            >
              <Text
                class={`${TEXT_SIZE.caption} tabular-nums`}
                classList={{ 'font-semibold text-foreground': props.current === index(), 'text-muted-foreground': props.current !== index() }}
                style={{ numberOfLines: 1 }}
              >
                {text()}
              </Text>
            </View>
          )}
        </Each>
      </View>
    </View>
  )
}

/** 光标在一条线上的点：跟着光标滑，这一格缺数据时淡掉 */
function CursorDot(props: { cursor: ReturnType<typeof createCursor>; color: Accessor<string>; stroke: Accessor<number>; radius: Accessor<number>; x: Accessor<AnimatedNode>; y: Accessor<AnimatedNode>; on: (i: number) => boolean }) {
  const on = props.cursor.toggle((i) => props.on(i))
  return (
    <View
      class="absolute left-0 top-0 rounded-full bg-card"
      style={{ width: props.radius() * 2, height: props.radius() * 2, borderWidth: props.stroke(), borderColor: props.color(), opacity: props.cursor.opacity.mul(on), transform: [{ translateX: props.x() }, { translateY: props.y() }], pointerEvents: 'none' }}
    />
  )
}
