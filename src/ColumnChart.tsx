import { View, createMotion, effect, reduceMotion, signal, untracked } from 'nsh'
import type { Accessor } from 'nsh'
import { AxisLabels } from './ChartAxis'
import { CHART_DIM_CLASS, DRAW_IN, barTipRadius, chartGap, chartSummary } from './chartKit'
import { densityStep, themedRadius } from './controlMetrics'
import { DURATION, EASE, TRANSITION } from './motionTokens'
import { TOUCH } from './textSize'
import { createChartSelection } from './touch/chartTouch'

export type ColumnDatum = {
  /** 稳定的键（时间戳、日期），换数据时同一格的柱子从原高度过渡到新高度 */
  key: string
  /** 轴上的标签（「14:00」「11-28」） */
  label: string
  /** 这一格的量，柱高按它占 max 的比例 */
  value: number
  /** 当前这一格（这个小时、今天）：柱子用品牌色、外加一圈环，标签加粗，且总显示 */
  current?: boolean
}

export type ColumnChartProps = {
  /** 各格的数据，按时间从左到右 */
  data: readonly ColumnDatum[]
  /** 满格的值；默认取数据里的最大值 */
  max?: number
  /** 读屏里每一格的说法（「14:00，27 个会话」）；整张图读成「名称：第一格；第二格…」 */
  describe: (datum: ColumnDatum) => string
  /** 图的名称，只给读屏 */
  accessibilityLabel: string
  /** 指向或触摸的格变了，移出或收起时为 null。可据此自绘固定高度的读数行，手机上不给时用横轴那一行显示 describe */
  onActiveChange?: (index: number | null) => void
  /**
   * 柱子的颜色，整张图只用主题色的深浅：elapsed（默认）到当前格为止是实色、当前格之后（还没到的）淡一档加同色细边，没有当前格时全部实色
   * （已发生的实、未到的淡）；current 只有当前格实色、其余淡；all 全部实色
   * @default 'elapsed'
   */
  emphasis?: 'elapsed' | 'current' | 'all'
  /**
   * 布局类（高度、flex），默认撑满父容器
   * @default 'flex-1'
   */
  class?: string
  /** 根节点的测试标识；第几格是 `${testID}-column-0`（柱子再加 `-bar`），横轴标签是 `${testID}-label-0` */
  testID?: string
}

/** 一格最宽这么多：格少时柱子不铺成一大块，在自己那一格里居中 */
const COLUMN_MAX = 64
/** 当前格外面那一圈离底轨的距离，标准主题各档都是 3 */
const RING_GAP = 3

/** 柱子换高度：开头快、尾段长的软落定，300ms（DURATION.layoutBudget，EASE.soft） */
const RISE = { duration: DURATION.layoutBudget, easing: [...EASE.soft] as [number, number, number, number] }

function Column(props: {
  datum: Accessor<ColumnDatum>
  index: Accessor<number>
  max: Accessor<number>
  trackHeight: Accessor<number>
  onTrackLayout: (height: number) => void
  dimmed: Accessor<boolean>
  emphasis: Accessor<'elapsed' | 'current' | 'all'>
  /** 当前格的位置，没有时 -1 */
  currentIndex: Accessor<number>
  testID?: string
}) {
  // 柱子是满高的条往下平移：只动变换，原生插值、不触发布局（120fps 门槛）；圆角也不会像 scaleY 那样被压扁。
  // 首次量到底轨高度时从底部升起，之后换数据从原位置过渡到新位置；拖窗口改了高度直接到位，不拖在后面
  const motion = createMotion({ initial: { translateY: 10000 } })
  /** 柱子露出来多高。有量就至少 3pt，免得 1 个和 0 个看起来一样 */
  const shown = () => {
    const max = props.max()
    const value = props.datum().value
    const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
    return value > 0 ? Math.max(ratio * props.trackHeight(), 3) : 0
  }
  const tip = () => barTipRadius(shown(), themedRadius(8))
  let placed = 0
  effect(() => {
    const height = props.trackHeight()
    if (height <= 0) return
    const target = height - shown()
    untracked(() => {
      const first = placed === 0
      const resized = !first && placed !== height
      placed = height
      if (reduceMotion() || resized) return motion.translateY.set(target)
      if (first) motion.translateY.set(height)
      if (!first || target < height) void motion.translateY.timing(target, first ? DRAW_IN : RISE)
    })
  })
  const strong = () => {
    const emphasis = props.emphasis()
    if (emphasis === 'all' || props.datum().current === true) return true
    if (emphasis === 'current') return false
    const current = props.currentIndex()
    return current < 0 || props.index() <= current
  }
  // 仅在主动调小主题间距时收回外环。圆角比底轨大出这一段，两道边同心（组件标准 2.4）；直角主题下一起归零
  const ring = () => {
    const offset = Math.min(RING_GAP, Math.floor(chartGap() / 2))
    const inner = themedRadius(8)
    return { borderRadius: inner > 0 ? inner + offset : 0, top: -offset, left: -offset, right: -offset, bottom: -offset }
  }
  return (
    <View
      testID={props.testID}
      class={`flex-1 min-w-0 items-center ${TRANSITION.fade}`}
      classList={{ [CHART_DIM_CLASS]: props.dimmed(), 'opacity-100': !props.dimmed() }}
    >
      <View class="flex-1 w-full relative" style={{ maxWidth: COLUMN_MAX }}>
        <View
          class="absolute inset-0 rounded-(--r-detail-md) overflow-hidden bg-chart-track"
          onLayout={(e) => props.index() === 0 && props.onTrackLayout(e.bounds.size.height)}
        >
          <View
            testID={props.testID ? `${props.testID}-bar` : undefined}
            class="absolute inset-0 rounded-(--r-detail-md)"
            // 淡的格是同一个主题色淡一档，不用灰（整张图一个强调色，深浅表示已发生 / 未到）。淡色对底轨不到 2∶1，靠同色细边认出柱高
            classList={{ 'bg-chart-brand': strong(), 'bg-chart-brand/30 border border-chart-brand': !strong() }}
            // 柱底收到底轨下面：满高的柱子和别的一样，边只有顶和两侧，不会单独多一条底边
            style={[motion.style, { bottom: -themedRadius(8), borderTopLeftRadius: tip(), borderTopRightRadius: tip() }]}
          />
        </View>
        {/* 常规间距下环离底轨 2pt，画在裁切层外面 */}
        <If when={props.datum().current}>
          <View class="absolute border border-chart-brand" style={{ ...ring(), pointerEvents: 'none' }} />
        </If>
      </View>
    </View>
  )
}

/**
 * 柱图：每格一条淡色底轨，柱子按量从底部升起；当前格品牌色加一圈环。
 * 指向某一格时其余格的柱子变淡、标签照旧，调用方用 onActiveChange 把图上方的读数行换成这一格（读数行占固定高度）。
 * 只读：整张图是一个读屏元素，读出每一格；不进键盘焦点（数值都在读屏文字与读数行里）。
 * 换数据时柱子原生过渡，减少动态效果时直接落位
 */
export function ColumnChart(props: ColumnChartProps) {
  const width = signal(0)
  const trackHeight = signal(0)
  // 窄卡和长序列至少留半个槽位给柱子，密度放大时不能让间隔挤掉数据。
  const gap = () => {
    const count = props.data.length
    const desired = count > 16 ? Math.max(2, chartGap() - 2) : chartGap()
    const base = count > 16 ? 4 : 6
    // 默认间距保持 main 的 4 / 6；只有密度放大后才按宽度收窄，保证每根柱子至少半个槽位
    return desired > base && width() > 0 && count > 1 ? Math.max(base, Math.min(desired, Math.floor(width() / (2 * count)))) : desired
  }
  const max = () => props.max ?? Math.max(0, ...props.data.map((d) => d.value))
  const currentIndex = () => props.data.findIndex((d) => d.current === true)
  /** 相邻两格中线的距离 */
  const pitch = () => (width() + gap()) / Math.max(1, props.data.length)
  const near = (x: number) => {
    const count = props.data.length
    return width() <= 0 || count === 0 ? null : Math.max(0, Math.min(count - 1, Math.floor((x + gap() / 2) / pitch())))
  }
  const { active, pointer, touch } = createChartSelection(near, () => props.data.length, (i) => props.onActiveChange?.(i))
  const reading = () => {
    const i = active()
    const datum = i === null ? undefined : props.data[i]
    return TOUCH && !props.onActiveChange && datum ? props.describe(datum) : undefined
  }
  const label = () => chartSummary(props.accessibilityLabel, props.data.map((d) => props.describe(d)))
  return (
    <View
      testID={props.testID}
      accessible
      role="text"
      accessibilityLabel={label()}
      class={props.class ?? 'flex-1'}
      style={{ gap: Math.max(4, 8 + densityStep() * 2), pointerEvents: TOUCH ? 'box-only' : undefined }}
      onLayout={(e) => width.set(e.bounds.size.width)}
      {...touch.handlers}
      focusable={false}
      onMouseMove={TOUCH ? undefined : (e) => pointer.set(e.position.x)}
      onMouseLeave={TOUCH ? undefined : () => pointer.set(null)}
    >
      <touch.Outside />
      <View class="flex-1 min-h-0 flex-row" style={{ gap: gap() }}>
        <Each of={props.data} key={(d) => d.key}>
          {(datum, index) => (
            <Column
              testID={props.testID ? `${props.testID}-column-${index()}` : undefined}
              datum={datum}
              index={index}
              max={max}
              trackHeight={trackHeight}
              onTrackLayout={(height) => trackHeight.set(height)}
              dimmed={() => active() !== null && active() !== index()}
              emphasis={() => props.emphasis ?? 'elapsed'}
              currentIndex={currentIndex}
            />
          )}
        </Each>
      </View>
      <AxisLabels testID={props.testID} labels={props.data.map((d) => d.label)} width={width()} center={(i) => (i + 0.5) * pitch() - gap() / 2} current={currentIndex()} reading={reading()} />
    </View>
  )
}
