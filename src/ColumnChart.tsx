import { Text, View, createMotion, effect, reduceMotion, signal, untracked } from 'nsh'
import type { Accessor } from 'nsh'
import { DURATION, EASE, TRANSITION } from './motionTokens'
import { DRAW_IN, chartGap } from './chartKit'
import { densityStep, themedRadius } from './controlMetrics'
import { TEXT_SIZE } from './textSize'

export type ColumnDatum = {
  /** 稳定的键（时间戳、日期），换数据时同一格的柱子从原高度过渡到新高度 */
  key: string
  /** 轴上的标签（「14:00」「11-28」） */
  label: string
  value: number
  /** 当前这一格（这个小时、今天）：柱子用品牌色、外加一圈环，标签加粗，且总显示 */
  current?: boolean
}

export type ColumnChartProps = {
  data: readonly ColumnDatum[]
  /** 满格的值；默认取数据里的最大值 */
  max?: number
  /** 读屏里每一格的说法（「14:00，27 个会话」）；整张图读成「名称：第一格；第二格…」 */
  describe: (datum: ColumnDatum) => string
  accessibilityLabel: string
  /** 指向的格变了（移出图为 null）：调用方据此换图上方的读数行，读数行要占固定高度，换字时不跳 */
  onActiveChange?: (index: number | null) => void
  /**
   * 柱子的颜色，整张图只用主题色的深浅：elapsed（默认）到当前格为止是实色、当前格之后（还没到的）淡一档，没有当前格时全部实色
   * （Panelo dashboard-pages-16 Sprint hours：已发生的实、未到的淡）；current 只有当前格实色、其余淡；all 全部实色
   * @default 'elapsed'
   */
  emphasis?: 'elapsed' | 'current' | 'all'
  /**
   * 布局类（高度、flex），默认撑满父容器
   * @default 'flex-1'
   */
  class?: string
  testID?: string
}

/** 一个轴标签连同两侧留白要的宽（「00:00」caption 约 32） */
const LABEL_SLOT = 40
const NICE_STEPS = [1, 2, 3, 4, 6, 8, 12]

/** 放不下全部标签时隔 step 格标一个，step 取 1 / 2 / 3 / 4 / 6 / 8 / 12（整点好读） */
export function columnLabelStep(count: number, width: number): number {
  if (count <= 1 || width <= 0) return 1
  const need = Math.ceil((count * LABEL_SLOT) / width)
  return NICE_STEPS.find((s) => s >= need) ?? need
}

/** 柱子换高度：开头快、尾段长的软落定，300ms（DURATION.layoutBudget，EASE.soft） */
const RISE = { duration: DURATION.layoutBudget, easing: [...EASE.soft] as [number, number, number, number] }

function Column(props: {
  datum: Accessor<ColumnDatum>
  index: Accessor<number>
  max: Accessor<number>
  trackHeight: Accessor<number>
  onTrackLayout: (height: number) => void
  showLabel: Accessor<boolean>
  dimmed: Accessor<boolean>
  emphasis: Accessor<'elapsed' | 'current' | 'all'>
  /** 当前格的位置，没有时 -1 */
  currentIndex: Accessor<number>
  /** 首格标签左对齐、末格右对齐，不越出图的左右边 */
  edge: Accessor<'start' | 'end' | undefined>
  testID?: string
}) {
  // 柱子是满高的条往下平移：只动变换，原生插值、不触发布局（120fps 门槛）；圆角也不会像 scaleY 那样被压扁。
  // 首次量到底轨高度时从底部升起，之后换数据从原位置过渡到新位置；拖窗口改了高度直接到位，不拖在后面
  const motion = createMotion({ initial: { translateY: 10000 } })
  let placed = 0
  effect(() => {
    const height = props.trackHeight()
    const max = props.max()
    const value = props.datum().value
    if (height <= 0) return
    const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
    // 有量就至少露出 3pt，免得 1 个和 0 个看起来一样
    const shown = value > 0 ? Math.max(ratio * height, 3) : 0
    const target = height - shown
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
  // 标准主题各档都向外扩 3pt，仅在主动调小主题间距时收回外环。
  const ring = () => {
    const offset = Math.min(3, Math.floor(chartGap() / 2))
    return { borderRadius: themedRadius(10), top: -offset, left: -offset, right: -offset, bottom: -offset }
  }
  return (
    <View
      testID={props.testID}
      class={`flex-1 min-w-0 ${TRANSITION.fade}`}
      style={{ gap: Math.max(4, 8 + densityStep() * 2) }}
      classList={{ 'opacity-40': props.dimmed(), 'opacity-100': !props.dimmed() }}
    >
      <View class="flex-1 relative">
        <View
          class="absolute inset-0 rounded-(--r-detail-md) overflow-hidden bg-chart-track"
          onLayout={(e) => props.index() === 0 && props.onTrackLayout(e.bounds.size.height)}
        >
          <View
            testID={props.testID ? `${props.testID}-bar` : undefined}
            class="absolute inset-0 rounded-(--r-detail-md)"
            // 淡的格是同一个主题色淡一档，不用灰（整张图一个强调色，深浅表示已发生 / 未到）
            classList={{ 'bg-brand': strong(), 'bg-brand/30': !strong() }}
            style={motion.style}
          />
        </View>
        {/* 常规间距下环离底轨 2pt，画在裁切层外面 */}
        <If when={props.datum().current}>
          <View class="absolute border border-brand" style={{ ...ring(), pointerEvents: 'none' }} />
        </If>
      </View>
      {/* 标签不受格宽限制：居中压在格下，左右各伸出半个标签位（格窄时「00:00」不被截成「00…」）；首格只向右伸、末格只向左伸，不越出图边；隔几格标一个由 columnLabelStep 保证不相撞 */}
      <View class="h-4 relative">
        <Text
          testID={props.testID ? `${props.testID}-label` : undefined}
          class={`absolute top-0 ${TEXT_SIZE.caption} tabular-nums`}
          classList={{
            'font-semibold text-foreground': props.datum().current === true,
            'text-muted-foreground': props.datum().current !== true,
            'text-center': props.edge() === undefined,
            'text-left': props.edge() === 'start',
            'text-right': props.edge() === 'end',
          }}
          style={{
            left: props.edge() === 'start' ? 0 : props.edge() === 'end' ? -LABEL_SLOT : -LABEL_SLOT / 2,
            right: props.edge() === 'end' ? 0 : props.edge() === 'start' ? -LABEL_SLOT : -LABEL_SLOT / 2,
            numberOfLines: 1,
          }}
        >
          {props.showLabel() || props.datum().current ? props.datum().label : ''}
        </Text>
      </View>
    </View>
  )
}

/**
 * 柱图（Panelo dashboard-pages-16 的 Sprint hours）：每格一条淡色底轨，柱子按量从底部升起；当前格品牌色加一圈环。
 * 指向某一格时其余格变淡，调用方用 onActiveChange 把图上方的读数行换成这一格（读数行占固定高度）。
 * 只读：整张图是一个读屏元素，读出每一格；不进键盘焦点（数值都在读屏文字与读数行里）。
 * 换数据时柱子原生过渡，减少动态效果时直接落位
 */
export function ColumnChart(props: ColumnChartProps) {
  /** 指针在图里的横坐标，移出为 null */
  const pointer = signal<number | null>(null)
  const active = signal<number | null>(null)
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
  const step = () => columnLabelStep(props.data.length, width())
  const setActive = (index: number | null) => {
    if (untracked(active) === index) return
    active.set(index)
    props.onActiveChange?.(index)
  }
  // 指着哪一格由指针的位置现算，两格之间的空隙各归一半：换数据后格数变了，改指指针下面的那一格（同 LineChart）
  effect(() => {
    const x = pointer()
    const count = props.data.length
    const pitch = (width() + gap()) / Math.max(1, count)
    const i = x === null || width() <= 0 || count === 0 ? null : Math.max(0, Math.min(count - 1, Math.floor((x + gap() / 2) / pitch)))
    untracked(() => setActive(i))
  })
  const label = () => `${props.accessibilityLabel}：${props.data.map((d) => props.describe(d)).join('；')}`
  return (
    <View
      testID={props.testID}
      accessible
      role="text"
      accessibilityLabel={label()}
      class={`flex-row items-stretch ${props.class ?? 'flex-1'}`}
      style={{ gap: gap() }}
      onLayout={(e) => width.set(e.bounds.size.width)}
      onMouseMove={(e) => pointer.set(e.position.x)}
      onMouseLeave={() => pointer.set(null)}
    >
      <Each of={props.data} key={(d) => d.key}>
        {(datum, index) => (
          <Column
            testID={props.testID ? `${props.testID}-column-${index()}` : undefined}
            datum={datum}
            index={index}
            max={max}
            trackHeight={trackHeight}
            onTrackLayout={(height) => trackHeight.set(height)}
            // 当前格总标；离它不到一个步长的常规标签让位，免得两个时刻挤在一起
            showLabel={() => index() % step() === 0 && (currentIndex() < 0 || Math.abs(index() - currentIndex()) >= step())}
            dimmed={() => active() !== null && active() !== index()}
            emphasis={() => props.emphasis ?? 'elapsed'}
            currentIndex={currentIndex}
            edge={() => (props.data.length < 2 ? undefined : index() === 0 ? 'start' : index() === props.data.length - 1 ? 'end' : undefined)}
          />
        )}
      </Each>
    </View>
  )
}
