import { Canvas, Text, View, cleanup, computed, createAnimatedValue, effect, reduceMotion, signal, untracked } from 'nsh'
import { joinText, uiText } from '../text'
import type { BarListItem, BarListProps, BarTarget } from './BarList'
import { useSurfaceFill } from './cardSurface'
import { CHART_DIM_CLASS, CHART_HIT, CHART_LINE, DRAW_IN, barTipRadius, chartFill, chartFillClass, chartGap, chartInk, smallTextWidth } from './chartKit'
import type { ChartPaint } from './chartKit'
import { MORPH, createSwap, glide } from './chartMotion'
import { SeriesLegend } from './chartParts'
import { TAG_HEIGHT, misses } from './comboGeometry'
import { themedRadius } from './controlMetrics'
import { fullText } from './fullText'
import { FOCUS_OUTLINE } from './motion'
import { TRANSITION, staggerDelay } from './motionTokens'
import type { RowStops } from './rowStops'
import { TEXT_SIZE } from './textSize'

/** 一行的高。手机上够手指点，和不带目标线的横条一样疏 */
const ROW = Math.max(28, CHART_HIT)
/** 悬停、按下的底上下各收进这么多，相邻两行的底不贴在一起 */
const INSET = 2
const BAR = 12
/** 牌子和第一行之间 */
const HEAD = TAG_HEIGHT + 6
/** 名称列最宽，再长截断；窄的时候最多占四成 */
const NAME = { most: 160, share: 0.4 }
const GAP = { name: 12, value: 8 }
/** 没达标的记号前后都算上 */
const MARK = '▼ '

const missed = (target: BarTarget, ratio: number) => misses({ goal: target.goal ?? 'above', value: target.ratio }, ratio)
const unit = (ratio: number) => (Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0)

/**
 * 带目标线的横条（库内部件，BarList 给了 target 时用）：名称、条、数值各一列，竖虚线是目标，牌子在条上方，不压数据。
 * 没达标的行条换警示色、数值前加记号，不只靠颜色；读屏每行都念达标还是「低于目标」。换数据时条走到新长度，名次变了整行滑过去
 */
export function BarTargetList(props: BarListProps & { target: BarTarget; active: number | null; onEnter: (index: number | null) => void; stops: RowStops<string> }) {
  const width = signal(0)
  const nameW = computed(() => props.labelWidth ?? Math.min(NAME.most, Math.floor(width() * NAME.share) || NAME.most, Math.ceil(Math.max(0, ...props.items.map((item) => smallTextWidth(item.label)))) + 2))
  const valueW = computed(() => Math.ceil(Math.max(0, ...props.items.map((item) => smallTextWidth(MARK + item.value, 500)))) + 2)
  const trailingW = computed(() => Math.ceil(Math.max(0, ...props.items.map((item) => smallTextWidth(item.trailing ?? '')))) + 2)
  const trailing = () => props.items.some((item) => item.trailing !== undefined)
  const left = () => nameW() + GAP.name
  const track = () => Math.max(0, width() - left() - GAP.value - valueW() - (trailing() ? GAP.value + trailingW() : 0))
  /** 条都用默认色时，图例才说得清「达标」是什么颜色 */
  const plain = () => props.items.every((item) => !item.color && item.series === undefined && !item.soft && (item.tone ?? 'brand') === 'brand')
  /** 没达标的整条换警示色；否则颜色只在数值上，图例不用解释条的颜色 */
  const tinted = () => props.target.missed !== 'value'
  const missName = () => uiText(props.target.goal === 'below' ? 'ui.chart.over' : 'ui.chart.under', { label: props.target.label })
  return (
    <View testID={props.testID} class={props.class} style={{ gap: 8 }} onMouseLeave={() => props.onEnter(null)}>
      <If when={props.legend !== false}>
        <SeriesLegend
          testID={props.testID && `${props.testID}-legend`}
          onToggle={() => {}}
          items={[
            ...(plain() && tinted() ? [{ key: 'met', name: uiText('ui.chart.met'), color: chartFill({ tone: 'brand' }), shape: 'bar' as const }] : []),
            ...(tinted() ? [{ key: 'missed', name: missName(), color: chartInk('destructive'), shape: 'bar' as const }] : []),
            { key: 'target', name: `${props.target.label} ${props.target.goal === 'below' ? '≤' : '≥'} ${props.target.value}`, color: chartInk('muted-foreground'), shape: 'dash' },
          ]}
        />
      </If>
      <View style={{ height: HEAD + props.items.length * ROW }} onLayout={(e) => width.set(e.bounds.size.width)}>
        <Each of={props.items} key={(item) => item.key}>
          {(item, index) => (
            <TargetRow
              item={item()}
              index={index()}
              bad={missed(props.target, item().ratio)}
              tinted={tinted()}
              note={missName()}
              mark={props.target.goal === 'below' ? '▲' : '▼'}
              nameW={nameW()}
              valueW={valueW()}
              trailingW={trailing() ? trailingW() : 0}
              track={track()}
              dimmed={props.active !== null && props.active !== index()}
              onEnter={() => props.onEnter(index())}
              onOpen={props.onOpen}
              stops={props.stops}
            />
          )}
        </Each>
        <If when={track() > 0 && props.items.length > 0}>
          {() => <TargetLine testID={props.testID && `${props.testID}-target`} x={left() + unit(props.target.ratio) * track()} to={left() + track()} height={props.items.length * ROW} text={`${props.target.label} ${props.target.value}`} />}
        </If>
      </View>
    </View>
  )
}

type RowProps = {
  item: BarListItem
  index: number
  bad: boolean
  tinted: boolean
  note: string
  mark: string
  nameW: number
  valueW: number
  trailingW: number
  track: number
  dimmed: boolean
  onEnter: () => void
  onOpen?: (key: string) => void
  stops: RowStops<string>
}

function TargetRow(props: RowProps) {
  const key = untracked(() => props.item.key)
  const stop = props.stops.row(key)
  // 条是一根满长的实条，往左平移露出需要的长度：只动位移，圆角不变形
  const shift = createAnimatedValue(-10000)
  const y = createAnimatedValue(HEAD + untracked(() => props.index) * ROW)
  const moving = signal(false)
  const surfaceFill = useSurfaceFill()
  const name = fullText(() => props.item.label)
  // 数值、记号和颜色一起换：先淡掉，等条走到后半程再以新值出现，不会条还没到就写着新数
  const value = createSwap(
    () => [{ text: props.item.value, bad: props.bad }],
    () => (props.track > 0 ? String(props.track) : ''),
    (a, b) => a[0].text === b[0].text && a[0].bad === b[0].bad,
  )
  const shown = () => value.shown()[0] ?? { text: props.item.value, bad: props.bad }
  /** 条露出来多长。有量就至少露出 4，免得 1 个和 0 个看起来一样 */
  const length = () => {
    const ratio = unit(props.item.ratio)
    return ratio > 0 ? Math.max(4, ratio * props.track) : 0
  }
  let width = 0
  effect(() => {
    const full = props.track
    const shown = length()
    if (full <= 0) return
    untracked(() => {
      const first = width === 0
      const resized = !first && width !== full
      width = full
      const to = shown - full
      if (reduceMotion() || resized) return shift.set(to)
      if (first) shift.set(-full)
      void shift.timing(to, first ? { ...DRAW_IN, delay: staggerDelay(props.index) } : MORPH)
    })
  })
  let settle: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(settle))
  let at = untracked(() => props.index)
  effect(() => {
    const to = props.index
    if (to === at) return
    at = to
    glide(y, HEAD + to * ROW)
    // 换名次时两行交错：途中垫一层底，字不会叠在一起
    moving.set(true)
    clearTimeout(settle)
    settle = setTimeout(() => moving.set(false), MORPH.duration * 2)
  })
  const alarm = () => props.bad && props.tinted
  const paint = (): ChartPaint => (alarm() ? { tone: 'destructive' } : props.item)
  const own = () => (alarm() ? undefined : props.item.color)
  const tip = () => barTipRadius(length(), themedRadius(4))
  return (
    <View class="absolute -left-1 -right-1 top-0" style={{ ...(moving() ? surfaceFill() : {}), height: ROW, paddingVertical: INSET, transform: [{ translateY: y }] }} onMouseEnter={props.onEnter}>
      <View
        {...stop}
        testID={props.item.testID}
        accessible
        role={props.onOpen ? 'button' : 'text'}
        focusable={props.onOpen !== undefined && props.stops.focusable(key)}
        accessibilityLabel={joinText([`${props.item.label} ${props.item.value}`, props.item.trailing, props.bad ? props.note : uiText('ui.chart.target_met')])}
        onPress={props.onOpen ? () => props.onOpen!(props.item.key) : undefined}
        hitSlop={props.onOpen ? { top: INSET, bottom: INSET } : undefined}
        class={`flex-1 flex-row items-center px-1 rounded-(--r-detail-sm) ${TRANSITION.color} ${FOCUS_OUTLINE}`}
        classList={{ 'hover:bg-hover-tint active:bg-selected-tint': props.onOpen !== undefined }}
      >
        <Text class={`shrink-0 truncate ${TEXT_SIZE.small} text-text-secondary`} style={{ width: props.nameW, marginRight: GAP.name }} tooltip={name.tip()} onTextLayout={name.onTextLayout}>
          {props.item.label}
        </Text>
        {/* 指着别的行时只淡这一块，名称和数值照旧（组件标准 4.1） */}
        <View testID={props.item.testID && `${props.item.testID}-bar`} class={`flex-1 overflow-hidden bg-chart-track ${TRANSITION.fade}`} classList={{ [CHART_DIM_CLASS]: props.dimmed, 'opacity-100': !props.dimmed }} style={{ height: BAR, borderRadius: themedRadius(4) }}>
          <View class={`absolute inset-0 ${TRANSITION.color} ${own() ? '' : chartFillClass(paint())}`} style={{ borderRadius: themedRadius(4), borderTopRightRadius: tip(), borderBottomRightRadius: tip(), backgroundColor: own(), transform: [{ translateX: shift }] }} />
        </View>
        <View class="shrink-0 flex-row items-center justify-end" style={{ width: props.valueW, marginLeft: GAP.value, gap: Math.max(2, chartGap() - 2), opacity: value.opacity }}>
          <If when={shown().bad}>
            <Text class={`${TEXT_SIZE.caption} text-destructive-text`}>{props.mark}</Text>
          </If>
          <Text class={`${TEXT_SIZE.small} font-medium tabular-nums whitespace-nowrap`} classList={{ 'text-destructive-text': shown().bad, 'text-foreground': !shown().bad }}>{shown().text}</Text>
        </View>
        <If when={props.trailingW > 0}>
          <Text class={`shrink-0 text-right ${TEXT_SIZE.small} tabular-nums text-muted-foreground`} style={{ width: props.trailingW, marginLeft: GAP.value }}>{props.item.trailing ?? ''}</Text>
        </If>
      </View>
    </View>
  )
}

/** 目标竖虚线和它上方的牌子：牌子对着线居中，贴边时收进来；目标变了一起滑过去 */
function TargetLine(props: { x: number; to: number; height: number; text: string; testID?: string }) {
  const w = () => Math.ceil(smallTextWidth(props.text, 500)) + 12
  const line = createAnimatedValue(0)
  const tag = createAnimatedValue(0)
  let placed = 0
  effect(() => {
    const at = Math.max(0, Math.min(props.to - w(), props.x - w() / 2))
    const animate = placed === props.to
    placed = props.to
    glide(line, Math.round(props.x) - 1, animate)
    glide(tag, Math.round(at), animate)
  })
  return (
    <View class="absolute inset-0" style={{ pointerEvents: 'none' }}>
      <View class="absolute left-0" style={{ top: TAG_HEIGHT, width: 3, height: props.height + HEAD - TAG_HEIGHT, transform: [{ translateX: line }] }}>
        <Canvas
          accessible={false}
          class="absolute inset-0"
          draw={(c) => {
            c.strokeStyle = chartInk('muted-foreground')
            c.lineWidth = 1
            c.setLineDash([4, 4])
            c.beginPath()
            c.moveTo(1.5, 0)
            c.lineTo(1.5, props.height + HEAD - TAG_HEIGHT)
            c.stroke()
          }}
        />
      </View>
      <View testID={props.testID} class="absolute left-0 top-0 items-center justify-center border border-border bg-muted" style={{ width: w(), height: TAG_HEIGHT, borderRadius: themedRadius(4), transform: [{ translateX: tag }] }}>
        <Text class={`${TEXT_SIZE.caption} font-medium text-foreground tabular-nums whitespace-nowrap`} style={{ lineHeight: CHART_LINE }}>{props.text}</Text>
      </View>
    </View>
  )
}
