import { Canvas, Text, View, computed, effect, signal, untracked } from 'nsh'
import { uiText } from '../text'
import { densityStep } from './controlMetrics'
import { CHART_LINE, chartLine, chartStroke, chartTextWidth, createDrawIn, fillSurface } from './chartKit'
import type { ChartSeries, ChartTone } from './chartKit'
import { SurfaceToneContext, useSurfaceFill } from './cardSurface'
import { LINE_STRIDE, createCursor, drawLine, lineCoords } from './chartMotion'
import { useEscapeFirst } from './escapeFirst'
import { FOCUS_OUTLINE } from './motion'
import { FLOAT_CLASS, floatStyle } from './surface'
import { TEXT_SIZE, TOUCH } from './textSize'
import { createChartTouch } from './touch/chartTouch'

export type SparklineProps = {
  /** 按时间排的一列值；null 是没有数据，线在这里断开 */
  values: readonly (number | null)[]
  /**
   * 语义色：跌了要提醒时给 `warning`、`destructive`，只是陪衬时给 `neutral`
   * @default 'brand'
   */
  tone?: ChartTone
  /** 几个指标并排时用第几个系列色；给了就不看 tone */
  series?: ChartSeries
  /** 线和圆点的任意颜色，优先于 tone、series */
  color?: string
  /**
   * 线下的淡底
   * @default true
   */
  area?: boolean
  /** 纵向范围的下限，默认取数据的最小值（迷你线看走势，不从 0 起） */
  min?: number
  /** 纵向范围的上限，默认取数据的最大值 */
  max?: number
  /**
   * 每个点是什么时候（「10:00」），与 values 一一对应。给了读屏就能读到每一点的时间和数值；
   * 桌面支持指向和方向键，手机支持点按和横拖，读数固定在线下方
   */
  labels?: readonly string[]
  /** 读数里的数值写法，带上单位；默认按本地数字格式 */
  formatValue?: (value: number) => string
  /**
   * 桌面读数浮在线的哪一边；线贴着卡片上沿时（平面指标卡的右上角）用 below，不伸出卡片
   * @default 'above'
   */
  readout?: 'above' | 'below'
  /** 读屏名：说走势本身（「近 7 天会话量，从 12 升到 30」）。没给 labels 时图没有别的读屏内容 */
  accessibilityLabel: string
  /** 尺寸类，默认宽 80、高 32，随密度调整高度。手机设置 labels 后至少高 44 */
  class?: string
  /** 根节点的测试标识 */
  testID?: string
}

/**
 * 迷你趋势线：放在指标卡、表格行里跟着数字看走势。没有坐标轴和网格，末尾一个实心点标出最新值；
 * 第一次出现时从左往右描出（同 LineChart），之后换数据直接重画：
 * 这么小的图变形看不出来，看板上几张和折线图同时起步却会让那一帧超过 8.3ms（2026-12-23 实测 12–15ms）。
 * 默认只读，读屏只读 accessibilityLabel；给了 labels 才读得到每一点
 */
export function Sparkline(props: SparklineProps) {
  const surface = SurfaceToneContext()
  const lineColor = () => props.color ?? chartLine(props)
  const size = signal({ w: 0, h: 0 })
  const drawIn = createDrawIn()
  effect(() => {
    if (size().w > 0 && props.values.length > 0) untracked(drawIn.start)
  })
  const pad = (w: number, h: number) => Math.min(chartStroke() + 1, w / 2, h / 2)
  const xOf = (i: number, w: number, h: number) => (props.values.length <= 1 ? w / 2 : pad(w, h) + (i * (w - pad(w, h) * 2)) / (props.values.length - 1))
  /** 每个点在图里的高度（0–1）；全平的线放在中间，不贴底 */
  const heights = () => {
    const numbers = props.values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    const lo = props.min ?? Math.min(...numbers)
    const hi = props.max ?? Math.max(...numbers)
    return props.values.map((v) => (typeof v !== 'number' || !Number.isFinite(v) ? null : hi === lo ? 0.5 : (v - lo) / (hi - lo)))
  }

  // ——— 逐点读 ———
  /** 读屏读得到每一点，手机也一样 */
  const labelled = () => !!props.labels?.length && props.values.length > 0
  /** 指针的横坐标；点数变了，按指针下面现在是哪一点重新算 */
  const pointer = signal<number | null>(null)
  /** 方向键或手指选中的点 */
  const picked = signal<number | null>(null)
  const last = () => props.values.length - 1
  const near = (at: number) => {
    if (!labelled()) return null
    const { w, h } = size()
    const span = w - pad(w, h) * 2
    return last() <= 0 || span <= 0 ? 0 : Math.max(0, Math.min(last(), Math.round(((at - pad(w, h)) / span) * last())))
  }
  const index = computed(() => {
    if (!labelled()) return null
    const at = pointer()
    return at !== null ? near(at) : picked() === null ? null : Math.min(picked()!, last())
  })
  const step = (key: string) => {
    const i = index()
    const to = { ArrowLeft: i === null ? last() : Math.max(0, i - 1), ArrowRight: i === null ? 0 : Math.min(last(), i + 1), Home: 0, End: last() }[key]
    if (to === undefined) return
    pointer.set(null)
    picked.set(to)
  }
  const focused = signal(false)
  const clear = () => {
    pointer.set(null)
    picked.set(null)
  }
  // 临时撤下标签或清空数据时，触屏不会触发失焦。重新给数据后从未选择开始。
  effect(() => {
    if (!labelled()) clear()
  })
  useEscapeFirst(() => focused() && index() !== null, clear)
  const touch = createChartTouch({ current: index, near, select: picked.set })
  const interactive = () => TOUCH && labelled()
  const known = (i: number) => typeof props.values[i] === 'number' && Number.isFinite(props.values[i])
  const reading = (i: number) => (known(i) ? (props.formatValue?.(props.values[i]!) ?? props.values[i]!.toLocaleString()) : uiText('ui.common.no_data'))
  const value = (i: number) => known(i) ? reading(i) : uiText('ui.chart.gap')
  const caption = () => {
    const i = index()
    return i === null ? '' : `${props.labels?.[i] ?? ''} ${value(i)}`
  }
  const spoken = () => {
    if (!labelled()) return undefined
    const i = index()
    const say = (k: number) => `${props.labels![k] ?? ''} ${reading(k)}`
    return { text: i === null ? props.values.map((_, k) => say(k)).join(uiText('ui.chart.semicolon')) : say(i) }
  }
  return (
    <View
      testID={props.testID}
      accessible
      role="image"
      accessibilityLabel={props.accessibilityLabel}
      accessibilityValue={spoken()}
      focusable={!TOUCH && labelled()}
      class={`${props.class ?? 'w-20'} rounded-(--r-detail-sm) ${FOCUS_OUTLINE}`}
      style={{ ...(!props.class ? { height: 32 + 4 * densityStep() } : {}), ...(interactive() ? { minHeight: 44, pointerEvents: 'box-only' as const } : {}) }}
      {...(interactive() ? touch.handlers : {})}
      onMouseMove={TOUCH ? undefined : (e) => pointer.set(e.position.x)}
      // 指针移出后回到方向键选的那一点
      onMouseLeave={TOUCH ? undefined : () => pointer.set(null)}
      onFocus={() => focused.set(true)}
      onBlur={() => {
        focused.set(false)
        picked.set(null)
      }}
      onKeyDown={(e) => step(e.key)}
    >
      <Canvas
        accessible={false}
        class="flex-1"
        onLayout={(e) => size.set({ w: e.bounds.size.width, h: e.bounds.size.height })}
        draw={(cx, canvas) => {
          const width = canvas.width
          const height = canvas.height
          const n = props.values.length
          if (width <= 0 || height <= 0 || n === 0) return
          const marker = chartStroke()
          const inset = pad(width, height)
          const x = (i: number) => xOf(i, width, height)
          const color = lineColor()
          const values = heights()
          const coords = lineCoords(values, true)
          const at = (i: number, part: 0 | 1 | 2) => inset + (1 - coords[i * LINE_STRIDE + part]) * (height - inset * 2)
          cx.save()
          cx.beginPath()
          cx.rect(0, 0, drawIn.progress.mul(width), height)
          cx.clip()
          drawLine(cx, { values, at, x, color, width: marker * 0.75, base: props.area === false ? null : height })
          // 最新值：实心点外加一圈所在的底，压在线上也分得清
          const last = values.findLastIndex((v) => v !== null)
          if (last >= 0) {
            cx.beginPath()
            cx.arc(x(last), at(last, 0), marker + 1, 0, Math.PI * 2)
            fillSurface(cx, surface)
            cx.beginPath()
            cx.arc(x(last), at(last, 0), marker, 0, Math.PI * 2)
            cx.fillStyle = color
            cx.fill()
          }
          cx.restore()
        }}
      />
      <touch.Outside />
      <If when={interactive()}>
        <View class="h-4 justify-center">
          <If when={index() !== null}>
            {() => (
              <Text testID={props.testID && `${props.testID}-readout`} class={`${TEXT_SIZE.caption} text-center text-foreground tabular-nums truncate`}>
                {caption()}
              </Text>
            )}
          </If>
        </View>
      </If>
      <If when={labelled()}>
        {() => (
          <SparkReadout
            testID={props.testID}
            index={index}
            size={size}
            at={(i) => ({ x: xOf(i, size().w, size().h), y: known(i) ? pad(size().w, size().h) + (1 - heights()[i]!) * (size().h - pad(size().w, size().h) * 2) : null })}
            color={lineColor()}
            label={(i) => props.labels?.[i] ?? ''}
            reading={value}
            below={props.readout === 'below'}
            count={props.values.length}
          />
        )}
      </If>
    </View>
  )
}

/** 读数那一条：字两侧、上下的内边，时间和数值之间，离线多远；两侧最多伸出这么多（卡片的内边距） */
const TIP = { x: 8, y: 4, gap: 8, away: 6, bleed: 12 }
const TIP_H = CHART_LINE + TIP.y * 2 + 2

/** 指着的点：一根竖线、一个圆点，旁边一条「时间 数值」。宽按最长的一条定，换点时不忽宽忽窄 */
function SparkReadout(props: {
  testID?: string
  index: () => number | null
  size: () => { w: number; h: number }
  at: (i: number) => { x: number; y: number | null }
  color: string
  label: (i: number) => string
  reading: (i: number) => string
  below: boolean
  count: number
}) {
  const surfaceFill = useSurfaceFill()
  const cursor = createCursor(props.index)
  const shown = () => Math.min(cursor.shown(), props.count - 1)
  const width = computed(() => {
    const widest = (text: (i: number) => string, weight: 400 | 500) => Math.max(...Array.from({ length: props.count }, (_, i) => chartTextWidth(text(i), weight)))
    return Math.ceil(widest(props.label, 400) + widest(props.reading, 500)) + TIP.gap + (TIP.x + 1) * 2 + 2
  })
  /** 跟着点走，但不伸出卡片；比线宽太多时守住右边、往左伸（迷你线多半在卡片右侧） */
  const left = (i: number) => Math.round(Math.min(props.size().w + TIP.bleed - width(), Math.max(-TIP.bleed, props.at(i).x - width() / 2)))
  const clamp = (i: number) => Math.min(i, props.count - 1)
  const tipX = cursor.track((i) => left(clamp(i)))
  const x = cursor.track((i) => Math.round(props.at(clamp(i)).x - 0.5))
  // 缺数据的点没有高度：圆点留在原处淡掉
  let height = 0
  const y = cursor.track((i) => (height = props.at(clamp(i)).y ?? height))
  const exists = cursor.toggle((i) => props.at(clamp(i)).y !== null)
  const r = () => chartStroke() + 1
  return (
    <View class="absolute inset-0" style={{ bottom: TOUCH ? CHART_LINE : 0, opacity: cursor.opacity, pointerEvents: 'none' }}>
      <View class="absolute left-0 inset-y-0 w-px bg-muted-foreground/40" style={{ transform: [{ translateX: x }] }} />
      <View
        class="absolute rounded-full items-center justify-center"
        style={{ ...surfaceFill(), left: 0.5 - r(), top: -r(), width: r() * 2, height: r() * 2, opacity: exists, transform: [{ translateX: x }, { translateY: y }] }}
      >
        <View class="rounded-full" style={{ width: r() * 2 - 2, height: r() * 2 - 2, backgroundColor: props.color }} />
      </View>
      <If when={!TOUCH}>
        <View
          testID={props.testID && `${props.testID}-readout`}
          class={`absolute left-0 flex-row items-center justify-between ${FLOAT_CLASS}`}
          style={{ ...floatStyle(true), top: props.below ? props.size().h + TIP.away : -TIP_H - TIP.away, width: width(), height: TIP_H, paddingHorizontal: TIP.x, transform: [{ translateX: tipX }] }}
        >
          <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums whitespace-nowrap`} style={{ lineHeight: CHART_LINE }}>{props.label(shown())}</Text>
          <Text class={`${TEXT_SIZE.caption} font-medium text-popover-foreground tabular-nums whitespace-nowrap`} style={{ lineHeight: CHART_LINE }}>{props.reading(shown())}</Text>
        </View>
      </If>
    </View>
  )
}
