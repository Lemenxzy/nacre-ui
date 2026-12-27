import { Canvas, View, computed, createAnimatedValue, effect, reduceMotion, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { controlRadius, densityStep } from './controlMetrics'
import { chartColor, chartGap, chartInk, DRAW_IN } from './chartKit'
import type { ChartTone } from './chartKit'
import { MORPH, createMorph } from './chartMotion'
import { createSeriesColors } from './chartPalette'
import { refitRing, ringArc, ringCoords } from './chartRing'
import { DonutRing } from './DonutRing'

export type DonutSegment = {
  key: string
  label: string
  value: number
  /**
   * 要强调的那一段 brand，其余 neutral 或 chart-2…5；不好的段 warning / destructive。
   * 都不给时：只有一段用品牌色，几段按默认系列色依次取，24 段以内不重复
   */
  tone?: ChartTone
  /** 报表作者选的任意颜色，优先于 tone */
  color?: string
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
  /** 圆心里的内容（总数、占比），调用方排版。能指向或给了 labels 时可以不给，默认写合计，指着一段时换成它的占比 */
  children?: JSX.Element
  /** 读屏里每一段的说法，默认「名称 值」；整张图读成「名称：第一段；第二段…」 */
  describe?: (segment: DonutSegment) => string
  /** 亮着的那一段的 key，null 是没有。和旁边的清单用同一个值，指着哪边两边都亮。不给就由图自己记 */
  active?: string | null
  /** 指向的段变了（指针或方向键）。移出后回到方向键选的那一段，没有就是 null；失焦、按 Esc、或者这一段从数据里撤走时也是 null。只撤图自己选的：外面改选过的 active 不动；报过、外面还没照做的，撤的时候把外面亮着的那一项报回来，值和 active 一样也会报这一次，回调里有请求或埋点的先比一下。给了它、active 或 onOpen，各段就能指向：指着的抬起，其余变淡 */
  onActiveChange?: (key: string | null) => void
  /** 点一段，或用方向键选中后按回车 */
  onOpen?: (key: string) => void
  /**
   * 图上写出每一段的名称和占比，图占满容器（size 不再起作用）。auto 写在环外、用线连过去，小于 4% 的不写；
   * 超过 8 段或放不下时改成旁边的清单，窄时清单在环下面。list 总用清单
   */
  labels?: 'auto' | 'list'
  /** 单位，写进圆心、清单和读屏：「个」 */
  unit?: string
  /** 数值怎么写；给了就不再自动加单位 */
  formatValue?: (value: number) => string
  /** 布局类，只在给了 labels 时用，默认 flex-1 */
  class?: string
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
 * 给了 active、onActiveChange 或 onOpen，各段可以指向和点击，和旁边的清单联动；给了 labels，名称和占比由图自己写。
 * 只读的小环超过 5 段读不清：把小的合成「其他」，或者用 labels
 */
export function DonutChart(props: DonutChartProps) {
  // 调用方常把 .map(…) 直接写在属性上，每读一次就重算一遍；这里只算一次
  const segments = computed(() => props.segments)
  // 指定了颜色的段也要给它：没指定的才知道要避开哪些
  const colorFor = createSeriesColors(segments)
  const color = (s: DonutSegment) => colorFor(s.key)
  const amount = (value: number) => props.formatValue?.(value) ?? (props.unit ? `${value.toLocaleString()} ${props.unit}` : String(value))
  const describe = (s: DonutSegment) => props.describe?.(s) ?? `${s.label} ${amount(s.value)}`
  const live = computed(() => props.labels !== undefined || props.active !== undefined || props.onActiveChange !== undefined || props.onOpen !== undefined)
  return (
    <If when={live()} else={<StillRing {...props} segments={segments()} color={color} describe={describe} />}>
      {() => <DonutRing {...props} segments={segments()} color={color} describe={describe} amount={amount} />}
    </If>
  )
}

/** 只读的环：整张图一个读屏元素 */
function StillRing(props: DonutChartProps & { color: (segment: DonutSegment) => string; describe: (segment: DonutSegment) => string }) {
  const diameter = () => props.size ?? 120 + densityStep() * 4
  const thickness = () => props.thickness ?? Math.min(diameter() / 2, 12 + densityStep())
  const morph = createMorph(() => {
    const to = ringCoords(props.segments.map((s) => s.value), segmentGap() / TAU)
    const meta = props.segments.map((s) => ({ key: s.key, look: props.color(s) }))
    return { to, base: to.map(() => 0), meta, id: JSON.stringify(meta.map((s) => s.key)) }
  }, refitRing)
  return (
    <View
      testID={props.testID}
      accessible
      role="image"
      accessibilityLabel={`${props.accessibilityLabel}：${props.segments.map(props.describe).join('；')}`}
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
          morph.meta()?.forEach(({ key, look }, i) => {
            const arc = ringArc(morph.mix, i)
            if (!arc) return
            const live = props.segments.find((s) => s.key === key)
            cx.beginPath()
            cx.arc(c, c, r, arc.from, arc.to)
            cx.strokeStyle = live ? props.color(live) : look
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
