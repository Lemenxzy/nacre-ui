import { Canvas, View, createAnimatedValue, effect, reduceMotion, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { controlRadius, densityStep } from './controlMetrics'
import { chartColor, chartGap, chartInk, DRAW_IN } from './chartKit'
import type { ChartTone } from './chartKit'
import { MORPH, createMorph } from './chartMotion'
import { RING_STRIDE, refitRing, ringCoords } from './chartRing'

export type DonutSegment = {
  key: string
  label: string
  value: number
  /** 要强调的那一段 brand，其余 neutral 或 chart-2…5；不好的段 warning / destructive */
  tone?: ChartTone
}

export type DonutChartProps = {
  /** 按显示顺序（从 12 点钟方向顺时针）排的各段；值为 0 的段不画 */
  segments: readonly DonutSegment[]
  /**
   * 直径，标准密度为 120，随密度变化。传入数值可固定直径。
   * @default 120
   */
  size?: number
  /**
   * 环的粗细，标准密度为 12，随密度变化。传入数值可固定线宽。
   * @default 12
   */
  thickness?: number
  /** 圆心里的内容（总数、占比），调用方排版 */
  children?: JSX.Element
  /** 读屏里每一段的说法，默认「名称 值」；整张图读成「名称：第一段；第二段…」 */
  describe?: (segment: DonutSegment) => string
  accessibilityLabel: string
  testID?: string
}

const TOP = -Math.PI / 2
const TAU = Math.PI * 2
/** 常规间距 6pt 对应 0.04 弧度。只缩放分隔缝，不改变各段起止点代表的占比。 */
const segmentGap = () => 0.04 * chartGap() / 6

/**
 * 环形图：几段占比围成一圈，圆心放总数或要说的那个比例。底下有一圈淡色底轨，全为 0 时只剩底轨。
 * 第一次出现时各段从 12 点钟方向顺时针一起长出来（原生动画，600ms 软落定），之后换数据各段从此刻的位置转到新位置（300ms），任何一帧都是完整的一圈：
 * 删掉的段在原处收到 0，换了顺序的段在旧位置收掉、同时在新位置长出来；减少动态效果时直接到位。
 * 段数超过 5 段读不清，把小的合成「其他」；占比的数值与图例由调用方放在旁边（BarList 或几行文字）
 */
export function DonutChart(props: DonutChartProps) {
  const diameter = () => props.size ?? 120 + densityStep() * 4
  const thickness = () => props.thickness ?? Math.min(diameter() / 2, 12 + densityStep())
  const morph = createMorph(() => {
    const to = ringCoords(props.segments.map((s) => s.value), segmentGap() / TAU)
    const meta = props.segments.map((s) => ({ key: s.key, look: s.tone }))
    return { to, base: to.map(() => 0), meta, id: JSON.stringify(meta.map((s) => s.key)) }
  }, refitRing)
  const describe = (s: DonutSegment) => props.describe?.(s) ?? `${s.label} ${s.value}`
  return (
    <View
      testID={props.testID}
      accessible
      role="image"
      accessibilityLabel={`${props.accessibilityLabel}：${props.segments.map(describe).join('；')}`}
      class="items-center justify-center"
      style={{ width: diameter(), height: diameter() }}
    >
      <Canvas
        accessible={false}
        class="absolute inset-0"
        draw={(cx) => {
          const d = diameter()
          const r = (d - thickness()) / 2
          const c = d / 2
          cx.lineWidth = thickness()
          cx.lineCap = 'butt'
          cx.beginPath()
          cx.arc(c, c, r, 0, TAU)
          cx.strokeStyle = chartInk('chart-track')
          cx.stroke()
          const angle = (turn: number) => TOP + turn * TAU
          morph.meta()?.forEach(({ key, look }, i) => {
            const live = props.segments.find((s) => s.key === key)
            cx.beginPath()
            cx.arc(c, c, r, morph.at(i * RING_STRIDE + 2, angle), morph.at(i * RING_STRIDE + 3, angle))
            cx.strokeStyle = chartColor(live ? live.tone : look)
            cx.stroke()
          })
        }}
      />
      {props.children}
    </View>
  )
}

export type ProgressRingProps = {
  /** 0 到 1；超出的截掉 */
  value: number
  /** 默认品牌色；没达标给 warning */
  tone?: ChartTone
  /**
   * 直径，标准密度为 40，随密度变化。传入数值可固定直径。
   * @default 40
   */
  size?: number
  /**
   * 环的粗细，标准密度为 4，随密度变化。传入数值可固定线宽。
   * @default 4
   */
  thickness?: number
  /** 圆心里的内容（百分比），调用方排版；小环一般不放 */
  children?: JSX.Element
  /** 读屏名，连数值一起说（「解决率 82%」） */
  accessibilityLabel: string
  testID?: string
}

/**
 * 进度环：一个比例（解决率、目标完成度）。底轨一整圈，进度从 12 点钟方向顺时针、圆头。
 * 第一次出现时从 0 长到值（600ms），之后换值从原位置过渡（300ms），都是原生动画；减少动态效果时直接到位
 */
export function ProgressRing(props: ProgressRingProps) {
  const diameter = () => props.size ?? 40 + densityStep() * 4
  const thickness = () => props.thickness ?? Math.min(diameter() / 2, 4 + densityStep() / 2)
  const clamp = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0))
  const shown = createAnimatedValue(reduceMotion() ? clamp(untracked(() => props.value)) : 0)
  let first = true
  effect(() => {
    const target = clamp(props.value)
    untracked(() => {
      if (reduceMotion()) shown.set(target)
      else void shown.timing(target, first ? DRAW_IN : MORPH)
      first = false
    })
  })
  return (
    <View
      testID={props.testID}
      accessible
      role="image"
      accessibilityLabel={props.accessibilityLabel}
      class="items-center justify-center"
      style={{ width: diameter(), height: diameter() }}
    >
      <Canvas
        accessible={false}
        class="absolute inset-0"
        draw={(cx) => {
          const d = diameter()
          const r = (d - thickness()) / 2
          const c = d / 2
          cx.lineWidth = thickness()
          cx.beginPath()
          cx.arc(c, c, r, 0, TAU)
          cx.strokeStyle = chartInk('chart-track')
          cx.stroke()
          // 退到 0 时最后一小段淡掉：圆头的零长弧会留一个点
          cx.globalAlpha = shown.interpolate({ inputRange: [0, 0.01], outputRange: [0, 1], extrapolate: 'clamp' })
          cx.lineCap = controlRadius('sm') > 0 ? 'round' : 'butt'
          cx.beginPath()
          cx.arc(c, c, r, TOP, shown.mul(TAU).add(TOP))
          cx.strokeStyle = chartColor(props.tone)
          cx.stroke()
        }}
      />
      {props.children}
    </View>
  )
}
