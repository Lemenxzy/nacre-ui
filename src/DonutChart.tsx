import { Canvas, View, computed, createAnimatedValue, effect, reduceMotion, untracked } from 'nsh'
import type { CanvasNumber, CanvasRenderingContext2D, JSX } from 'nsh'
import { controlRadius, densityStep } from './controlMetrics'
import { chartFill, chartGap, chartInk, chartLine, chartSummary, DRAW_IN } from './chartKit'
import type { ChartSeries, ChartTone } from './chartKit'
import { MORPH, createMorph } from './chartMotion'
import { createSeriesColors } from './chartPalette'
import { refitRing, restArc, ringArc, ringCoords } from './chartRing'
import { DonutRing } from './DonutRing'

export type DonutSegment = {
  /** 稳定的键：换数据时同一段从旧角度转到新角度，指向、点击也按它报 */
  key: string
  /** 名称，写在环外、清单里，读屏也说 */
  label: string
  /** 这一段的量，按它占合计的比例画；负数和 0 不画 */
  value: number
  /**
   * 语义色：要强调的那一段 `brand`，陪衬 `neutral`，不好的段 `warning`、`destructive`。
   * 颜色都不给时：只有一段用品牌色，几段按默认系列色依次取，24 段以内不重复
   */
  tone?: ChartTone
  /** 并列的几类用第几个系列色；给了就不看 tone */
  series?: ChartSeries
  /** 同色淡一档：同一方向上次一级的那一段；不给 tone、series 时淡的是品牌色 */
  soft?: boolean
  /** 报表作者选的任意颜色，优先于 tone、series */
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
  /** 图的名称，只给读屏 */
  accessibilityLabel: string
  /** 根节点的布局类（外边距、flex）。给了 labels 时图占满容器，默认 `flex-1`；没给时尺寸用 size */
  class?: string
  /** 根节点的测试标识 */
  testID?: string
}

const TOP = -Math.PI / 2
const TAU = Math.PI * 2
/** 常规间距 6pt 对应 0.04 弧度。只缩放分隔缝，不改变各段起止点代表的占比。 */
const segmentGap = () => 0.04 * chartGap() / 6

/**
 * 平头的一段环，按扇环填充。不用 `lineCap: 'butt'` 描边：角度走过动画的平头弧，换颜色（深浅色、皮肤、语义色）后
 * 透明度会多乘一次红色分量，#171717 几乎看不见（根目录 FINDINGS 350）
 */
function fillArc(cx: CanvasRenderingContext2D, ring: { center: number; radius: number; thickness: number }, from: CanvasNumber, to: CanvasNumber) {
  const { center, radius, thickness } = ring
  cx.beginPath()
  cx.arc(center, center, radius + thickness / 2, from, to)
  cx.arc(center, center, Math.max(0, radius - thickness / 2), to, from, true)
  cx.closePath()
  cx.fill()
}

/**
 * 环形图：几段占比围成一圈，圆心放总数或要说的那个比例。还没有段的地方露出淡色底轨，全为 0 时是一整圈底轨。
 * 第一次出现时各段从 12 点钟方向顺时针一起长出来（原生动画，600ms 软落定），之后换数据各段从此刻的位置转到新位置（300ms），任何一帧都是完整的一圈：
 * 删掉的段在原处收到 0，换了顺序的段在旧位置收掉、同时在新位置长出来；减少动态效果时直接到位。
 * 给了 active、onActiveChange 或 onOpen，各段可以指向和点击，和旁边的清单联动；给了 labels，名称和占比由图自己写。
 * 只读的小环超过 5 段读不清：把小的合成「其他」，或者用 labels；占比的数值与图例由调用方放在旁边（ChartLegend 或几行文字）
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
      accessibilityLabel={chartSummary(props.accessibilityLabel, props.segments.map(props.describe))}
      class={`items-center justify-center ${props.class ?? ''}`}
      style={{ width: diameter(), height: diameter() }}
    >
      <Canvas
        accessible={false}
        class="absolute inset-0"
        draw={(cx) => {
          const d = diameter()
          const ring = { center: d / 2, radius: (d - thickness()) / 2, thickness: thickness() }
          const parts = morph.meta() ?? []
          // 底轨只画还没有段的那一截（第一次长出来、全为 0）：垫在段下面的话，半透明的段会比图例深一档
          const rest = restArc(morph.mix, parts.length)
          if (rest) {
            cx.fillStyle = chartInk('chart-track')
            fillArc(cx, ring, rest.from, rest.to)
          }
          parts.forEach(({ key, look }, i) => {
            const arc = ringArc(morph.mix, i)
            if (!arc) return
            const live = props.segments.find((s) => s.key === key)
            cx.fillStyle = live ? props.color(live) : look
            fillArc(cx, ring, arc.from, arc.to)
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
  /**
   * 语义色：没达标给 `warning`，超了给 `destructive`
   * @default 'brand'
   */
  tone?: ChartTone
  /** 几个环并排、各说一类时用第几个系列色；给了就不看 tone */
  series?: ChartSeries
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
  /** 圆心里的内容（百分比），调用方排版；小环一般不放，名称和数值写在旁边 */
  children?: JSX.Element
  /** 读屏名，连数值一起说（「解决率 82%」） */
  accessibilityLabel: string
  /** 根节点的布局类（外边距、flex），尺寸用 size */
  class?: string
  /** 根节点的测试标识 */
  testID?: string
}

/**
 * 进度环：一个比例（解决率、目标完成度）。底轨一整圈，进度从 12 点钟方向顺时针、圆头。
 * 环自己不写字，圆心或旁边必须写着是什么、多少。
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
      class={`items-center justify-center ${props.class ?? ''}`}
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
          const end = shown.mul(TAU).add(TOP)
          cx.strokeStyle = cx.fillStyle = chartLine(props)
          // 直角主题是平头
          if (controlRadius('sm') <= 0) return fillArc(cx, { center: c, radius: r, thickness: thickness() }, TOP, end)
          cx.lineCap = 'round'
          cx.beginPath()
          cx.arc(c, c, r, TOP, end)
          cx.stroke()
        }}
      />
      {props.children}
    </View>
  )
}
