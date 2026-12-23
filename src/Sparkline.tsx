import { Canvas, View, effect, signal, untracked } from 'nsh'
import { densityStep } from './controlMetrics'
import { chartColor, chartInk, chartStroke, createDrawIn } from './chartKit'
import type { ChartTone } from './chartKit'
import { LINE_STRIDE, drawLine, lineCoords } from './chartMotion'

export type SparklineProps = {
  /** 按时间排的一列值；null 是没有数据，线在这里断开 */
  values: readonly (number | null)[]
  /** 默认品牌色；跌了要提醒时给 warning / destructive，只是陪衬时给 neutral */
  tone?: ChartTone
  /** 线下的淡底，默认有 */
  area?: boolean
  /** 纵向范围，默认按数据的最小、最大值撑满（迷你线看走势，不从 0 起） */
  min?: number
  max?: number
  /** 读屏名：说走势本身（「近 7 天会话量，从 12 升到 30」），图没有别的读屏内容 */
  accessibilityLabel: string
  /** 尺寸类，默认宽 80、高 32，随密度调整高度 */
  class?: string
  testID?: string
}

/**
 * 迷你趋势线：放在指标卡、表格行里跟着数字看走势。没有坐标轴和网格，末尾一个实心点标出最新值；
 * 第一次出现时从左往右描出（同 LineChart），之后换数据直接重画：
 * 这么小的图变形看不出来，看板上几张和折线图同时起步却会让那一帧超过 8.3ms（2026-12-23 实测 12–15ms）。只读，读屏只读 accessibilityLabel
 */
export function Sparkline(props: SparklineProps) {
  const size = signal(0)
  const drawIn = createDrawIn()
  effect(() => {
    if (size() > 0 && props.values.length > 0) untracked(drawIn.start)
  })
  /** 每个点在图里的高度（0–1）；全平的线放在中间，不贴底 */
  const heights = () => {
    const numbers = props.values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    const lo = props.min ?? Math.min(...numbers)
    const hi = props.max ?? Math.max(...numbers)
    return props.values.map((v) => (typeof v !== 'number' || !Number.isFinite(v) ? null : hi === lo ? 0.5 : (v - lo) / (hi - lo)))
  }
  return (
    <View testID={props.testID} accessible role="image" accessibilityLabel={props.accessibilityLabel} class={props.class ?? 'w-20'} style={props.class ? undefined : { height: 32 + 4 * densityStep() }} onLayout={(e) => size.set(e.bounds.size.width)}>
      <Canvas
        accessible={false}
        class="flex-1"
        draw={(cx, canvas) => {
          const width = canvas.width
          const height = canvas.height
          const n = props.values.length
          if (width <= 0 || height <= 0 || n === 0) return
          const marker = chartStroke()
          const pad = Math.min(marker + 1, width / 2, height / 2)
          const xOf = (i: number) => (n <= 1 ? width / 2 : pad + (i * (width - pad * 2)) / (n - 1))
          const color = chartColor(props.tone)
          const values = heights()
          const coords = lineCoords(values, true)
          const at = (i: number, part: 0 | 1 | 2) => pad + (1 - coords[i * LINE_STRIDE + part]) * (height - pad * 2)
          cx.save()
          cx.beginPath()
          cx.rect(0, 0, drawIn.progress.mul(width), height)
          cx.clip()
          drawLine(cx, { values, at, x: xOf, color, width: marker * 0.75, base: props.area === false ? null : height })
          // 最新值：实心点外加一圈卡底，压在线上也分得清
          const last = values.findLastIndex((v) => v !== null)
          if (last >= 0) {
            cx.beginPath()
            cx.arc(xOf(last), at(last, 0), marker + 1, 0, Math.PI * 2)
            cx.fillStyle = chartInk('card')
            cx.fill()
            cx.beginPath()
            cx.arc(xOf(last), at(last, 0), marker, 0, Math.PI * 2)
            cx.fillStyle = color
            cx.fill()
          }
          cx.restore()
        }}
      />
    </View>
  )
}
