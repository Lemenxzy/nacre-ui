import { Text, View, createMotion, reduceMotion } from 'nsh'
import { joinText, uiText } from '../text'
import { chartFillClass, chartGap, chartHue, legendSpacing } from './chartKit'
import type { ChartPaint, ChartSeries, ChartTone } from './chartKit'
import { densityStep } from './controlMetrics'
import { textTooltip } from './HelpTip'
import { MOTION } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'

export type ProgressSize = 'sm' | 'md'

/** 只读占比的语义色，同 `ChartTone`；`muted` 是旧写法，改用 `tone="neutral"`，仍可用、效果相同 */
export type RatioTone = ChartTone | 'muted'

/** 量表自己不写字，中性那一档也要对轨道 ≥ 3∶1，比图上陪衬用的灰深 */
const RATIO_NEUTRAL = ['bg-foreground/60', 'bg-foreground/15'] as const
const ratioFill = (paint: ChartPaint) => {
  const { hue, soft } = chartHue(paint, 'neutral')
  return hue === 'neutral' ? RATIO_NEUTRAL[soft ? 1 : 0] : chartFillClass(paint)
}
/** 分段条和图例同一套颜色。`muted` 从前就是图上陪衬用的那种灰，照旧 */
const segmentFill = (item: SegmentBarItem) => (item.tone === 'muted' ? chartFillClass({ tone: 'neutral' }) : chartFillClass(item, 'neutral'))

const ratioHeight = (size?: ProgressSize) => Math.max(2, (size === 'sm' ? 6 : 8) + densityStep())

export type RatioBarProps = {
  /** 部分占整体的比例，0–1；超界时裁到轨道内 */
  ratio: number
  /**
   * 语义色：安全、生效中 `success`，临界 `warning`，超限 `destructive`，要强调的那一条 `brand`
   * @default 'neutral'
   */
  tone?: RatioTone
  /** 几条并排、各说一类时用第几个系列色；给了就不看 tone */
  series?: ChartSeries
  /** 同色淡一档：中性的给还没有结论的一条，对轨道不到 3∶1，旁边写清楚 */
  soft?: boolean
  /** 比例的名称，只给读屏；数值单独提供给读屏 */
  accessibilityLabel?: string
  /**
   * 旧写法，效果一样；两个都给时以 accessibilityLabel 为准
   * @deprecated 用 `accessibilityLabel`
   */
  label?: string
  /**
   * 轨道的粗细：sm 6，md 8
   * @default 'md'
   */
  size?: 'sm' | 'md'
  /** 根节点的布局类（宽度、外边距），默认撑满父容器 */
  class?: string
  /** 根节点的测试标识 */
  testID?: string
}

/**
 * 只读的量表：不表示任务进度，也不是可调节的 Slider。
 * 自己不写字，旁边必须写着名称和数值；指着时提示里说名称和精确到 0.1% 的比例
 */
export function RatioBar(props: RatioBarProps) {
  const ratio = () => Number.isFinite(props.ratio) ? Math.min(1, Math.max(0, props.ratio)) : 0
  const percent = () => Math.round(ratio() * 1000) / 10
  const name = () => props.accessibilityLabel ?? props.label ?? ''
  return (
    <View
      testID={props.testID}
      accessible
      role="text"
      accessibilityLabel={name()}
      accessibilityValue={{ min: 0, max: 100, now: percent(), text: `${percent()}%` }}
      tooltip={textTooltip(joinText([name(), `${percent()}%`]))}
      class={`rounded-(--r-pill) bg-fill-strong overflow-hidden ${props.class ?? ''}`}
      style={{ height: ratioHeight(props.size) }}
    >
      <View testID={props.testID ? `${props.testID}-fill` : undefined} class={`h-full rounded-(--r-pill) ${ratioFill(props)}`} style={{ width: `${ratio() * 100}%` }} />
    </View>
  )
}

export type SegmentBarItem = {
  /** 这一段的量，宽按它占合计的比例；0 不画条、图例照列 */
  value: number
  /**
   * 语义色：要强调的那一段 `brand`，不计入的一段（挂起）`neutral`
   * @default 'neutral'
   */
  tone?: RatioTone
  /** 并列的几类用第几个系列色；给了就不看 tone */
  series?: ChartSeries
  /** 同色淡一档：和同色那一段并排，表示也算在内、但次一级（工作时长里的小休） */
  soft?: boolean
  /** 段名（图例与读屏） */
  label: string
  /** 图例里跟在段名后的值（已格式化：「4h 50m」）；不给不显示 */
  text?: string
  /** 图例那一项的 testID；条上那一段是 `${testID}-bar` */
  testID?: string
}

export type SegmentBarProps = {
  /** 各段按顺序从左到右，宽按 value 占合计的比例；value 为 0 的段不画条、图例照列 */
  segments: SegmentBarItem[]
  /** 整条的名称，只给读屏（「今日时长构成」） */
  accessibilityLabel?: string
  /**
   * 旧写法，效果一样；两个都给时以 accessibilityLabel 为准
   * @deprecated 用 `accessibilityLabel`
   */
  label?: string
  /**
   * 条下列图例：色点、段名、值。传 false 时旁边必须另外写出每一段的名称和数值
   * @default true
   */
  legend?: boolean
  /**
   * 条的粗细：sm 6，md 8
   * @default 'md'
   */
  size?: 'sm' | 'md'
  /** 根节点的布局类（宽度、外边距），默认撑满父容器 */
  class?: string
  /** 根节点的测试标识 */
  testID?: string
}

/**
 * 分段条（macOS 存储空间条）：一根条按构成分段，底色缝默认 2pt，下方是图例。
 * 只读，表示「一个总量由哪几块组成」；单一比例用 RatioBar，任务进度用 Progress。合计为 0 时只画空轨。
 * 指着一段时提示里说这一段的名称、值和占比，窄的段也读得出
 */
export function SegmentBar(props: SegmentBarProps) {
  const total = () => props.segments.reduce((sum, item) => sum + Math.max(0, Number.isFinite(item.value) ? item.value : 0), 0)
  const drawn = () => props.segments.filter((item) => item.value > 0)
  const reading = (item: SegmentBarItem) => `${item.label} ${item.text ?? item.value}`
  const summary = () => uiText('ui.chart.summary', [props.accessibilityLabel ?? props.label ?? '', joinText(props.segments.map(reading))])
  return (
    <View testID={props.testID} class={props.class} style={{ gap: chartGap() + 4 }}>
      <View
        accessible
        role="text"
        accessibilityLabel={summary()}
        class="flex-row rounded-(--r-pill) overflow-hidden"
        style={{ height: ratioHeight(props.size), gap: Math.max(1, Math.round(chartGap() / 3)) }}
        classList={{ 'bg-fill-strong': total() === 0 }}
      >
        <Each of={drawn()} key={(item) => item.label}>
          {(item) => (
            <View
              testID={item().testID ? `${item().testID}-bar` : undefined}
              class={`h-full ${segmentFill(item())} ${TRANSITION.color}`}
              style={{ flexGrow: item().value, flexShrink: 1, flexBasis: 0, minWidth: 2 }}
              tooltip={textTooltip(joinText([reading(item()), `${Math.round((item().value / total()) * 1000) / 10}%`]))}
            />
          )}
        </Each>
      </View>
      <If when={props.legend !== false}>
        <View class="flex-row flex-wrap" style={legendSpacing()}>
          <Each of={props.segments} key={(item) => item.label}>
            {(item) => (
              <View testID={item().testID} class="flex-row items-center gap-(--control-gap-sm)">
                <View class={`w-2 h-2 rounded-full ${segmentFill(item())}`} />
                <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{item().label}</Text>
                <If when={item().text}>
                  {(text) => <Text class={`${TEXT_SIZE.small} font-medium text-foreground tabular-nums`}>{text()}</Text>}
                </If>
              </View>
            )}
          </Each>
        </View>
      </If>
    </View>
  )
}

export type ProgressProps = {
  /** 已完成的量，0..max；超出两端按两端算 */
  value: number
  /**
   * 总量
   * @default 100
   */
  max?: number
  /** 在做什么（「环境自检」），只给读屏，读屏同时念进度值；看得见的说明写在进度条上面 */
  accessibilityLabel?: string
  /**
   * 旧写法，效果一样；两个都给时以 accessibilityLabel 为准
   * @deprecated 用 `accessibilityLabel`
   */
  label?: string
  /** 不知道总量（等服务端、排队中）：整条缓慢呼吸，不画具体进度；减少动态效果时静止 */
  indeterminate?: boolean
  /**
   * 轨道的粗细：sm 2，放在对话框、卡片里一行文字下面；md 4，单独一块的上传、导出。手机上各粗 2
   * @default 'sm'
   */
  size?: ProgressSize
  /** 布局类（宽度、外边距）；默认横向撑满父容器 */
  class?: string
  /** 根节点的测试标识；填充是 `${testID}-fill` */
  testID?: string
}

/**
 * 进度条：中性灰轨道 + 前景色填充，填充用 scaleX 从左缘长出（只动合成层，不触发布局）。
 * 进度变化时 150ms 过渡（TRANSITION.state）；减少动态效果时直接落位
 */
export function Progress(props: ProgressProps) {
  const max = () => (props.max !== undefined && props.max > 0 ? props.max : 100)
  const now = () => Math.min(Math.max(props.value, 0), max())
  return (
    <View
      testID={props.testID}
      role="progressbar"
      accessible
      accessibilityLabel={props.accessibilityLabel ?? props.label ?? ''}
      accessibilityValue={props.indeterminate === true ? undefined : { min: 0, max: max(), now: now(), text: `${Math.round((now() / max()) * 100)}%` }}
      accessibilityState={props.indeterminate === true ? { busy: true } : undefined}
      // 手机：轨道 4 / 6 高，iOS UIProgressView 的 4pt；桌面 2 / 4 的细线
      class={`rounded-(--r-pill) bg-fill-strong overflow-hidden ${props.class ?? ''}`}
      style={{ height: Math.max(2, (TOUCH ? 4 : 2) + (props.size === 'md' ? 2 : 0) + densityStep()) }}
    >
      <If when={props.indeterminate === true} else={<Fill ratio={now() / max()} testID={props.testID ? `${props.testID}-fill` : undefined} />}>
        <Breathing testID={props.testID ? `${props.testID}-fill` : undefined} />
      </If>
    </View>
  )
}

/** 任务进度的填充用主题强调色 brand-strong（对 fill-strong 轨道 ≥ 3:1）：进度是「系统在为你推进」的状态，跟主题走，不用前景黑（component-standard §15 D3） */
function Fill(props: { ratio: number; testID?: string }) {
  return (
    <View
      testID={props.testID}
      class={`h-full w-full rounded-(--r-pill) bg-brand-strong ${reduceMotion() ? '' : TRANSITION.state}`}
      style={{ transformOrigin: 'left', transform: [{ scaleX: props.ratio }] }}
    />
  )
}

/**
 * 不定进度：轨道正中一段 40% 宽的条以 MOTION.breathe 呼吸（与进行中的 AI 同一种循环，限 30 帧）；createMotion 在减少动态效果时不播。
 * 不画满整条：满格的条静止时和「100% 完成」一模一样，减少动态效果时就永远分不开；居中的一段也不会被读成 40% 的进度（2026-11-27 组件交互复评）
 */
function Breathing(props: { testID?: string }) {
  const motion = createMotion({ enter: MOTION.breathe })
  return (
    <View class="h-full w-full items-center">
      <View testID={props.testID} class="h-full w-2/5 rounded-(--r-pill) bg-brand-strong" style={motion.style} />
    </View>
  )
}
