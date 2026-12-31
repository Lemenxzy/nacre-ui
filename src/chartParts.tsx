import { Text, View, createAnimatedValue, effect, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { useSurfaceFill } from './cardSurface'
import { CHART_LINE, DRAW_IN, LEGEND_LINE, chartGap, chartSlop, chartTextWidth, legendSpacing } from './chartKit'
import type { PlacedLabel, XTick } from './chartLayout'
import { createSwap, fade, glide } from './chartMotion'
import type { ChartShape } from './chartTip'
import { TAG_HEIGHT } from './comboGeometry'
import { controlRadius, themedRadius } from './controlMetrics'
import { DURATION, TRANSITION } from './motionTokens'
import { fullText } from './fullText'
import { FOCUS_OUTLINE } from './motion'
import { createRowStops } from './rowStops'
import { TEXT_SIZE } from './textSize'

/** 图表共用的小零件（库内部件）：色标、可点的图例、轴上的字、图上的数值、参考线的牌子 */

/** 各种色标的宽 */
const SWATCH: Record<ChartShape, number> = { bar: 10, line: 12, dash: 12, ring: 7 }

/** 色标的形状和图上的标记一致：不靠颜色也分得出是柱、线还是参考线 */
export function ChartSwatch(props: { color: string; shape: ChartShape }) {
  const round = () => (controlRadius('sm') > 0 ? 999 : 0)
  return (
    <If
      when={props.shape === 'dash'}
      else={
        <View
          style={
            props.shape === 'bar'
              ? { width: SWATCH.bar, height: SWATCH.bar, borderRadius: themedRadius(2), backgroundColor: props.color }
              : props.shape === 'line'
                ? { width: SWATCH.line, height: 2, borderRadius: round(), backgroundColor: props.color }
                : { width: SWATCH.ring, height: SWATCH.ring, borderRadius: round(), borderWidth: 1.5, borderColor: props.color }
          }
        />
      }
    >
      <View class="w-3 flex-row gap-0.5">
        <Each of={[0, 1, 2]}>{() => <View class="flex-1 h-px" style={{ backgroundColor: props.color }} />}</Each>
      </View>
    </If>
  )
}

/** 关掉的系列、此刻不在图上的参考线淡到这么多 */
export const OFF_OPACITY = 0.4

/** off：关掉的系列；参考线和标记管的系列都关掉了，图上没有它 */
export type SeriesLegendItem = { key: string; name: string; color: string; shape: ChartShape; toggle?: boolean; off?: boolean }

const spacingOf = (items: SeriesLegendItem[]) => legendSpacing(items.some((item) => item.toggle))

/** 图例会占多高：在真正排版之前先知道，才定得下读数放哪 */
export function legendHeight(items: SeriesLegendItem[], w: number): number {
  if (!items.length) return 0
  const { columnGap, rowGap } = spacingOf(items)
  let lines = 1
  let x = 0
  for (const item of items) {
    const own = Math.min(w, SWATCH[item.shape] + chartGap() + Math.ceil(chartTextWidth(item.name)) + 1)
    if (x > 0 && x + columnGap + own > w) {
      lines++
      x = own
    } else x += (x > 0 ? columnGap : 0) + own
  }
  return lines * LEGEND_LINE + (lines - 1) * rowGap
}

/** 横排图例：系列可以点开点关，参考线和标记只作说明。不在图上的留在原处变淡，图例不会跳动 */
export function SeriesLegend(props: { items: SeriesLegendItem[]; onToggle: (key: string) => void; testID?: string }) {
  const id = (key: string) => (props.testID ? `${props.testID}-${key}` : undefined)
  const stops = createRowStops({ order: () => props.items.filter((item) => item.toggle).map((item) => item.key), keys: 'wrap' })
  return (
    <View testID={props.testID} class="flex-row flex-wrap items-center" style={spacingOf(props.items)}>
      <Each of={props.items} key={(item) => item.key}>
        {(item) => {
          const full = fullText(() => item().name)
          const key = untracked(item).key
          const stop = stops.row(key)
          return (
          <If
            when={item().toggle}
            else={
              <View testID={id(item().key)} accessibilityElementsHidden={item().off} class={`flex-row items-center py-0.5 max-w-full ${TRANSITION.fade}`} style={{ columnGap: chartGap(), opacity: item().off ? OFF_OPACITY : 1 }}>
                <ChartSwatch color={item().color} shape={item().shape} />
                <Text class={`min-w-0 truncate ${TEXT_SIZE.caption} text-muted-foreground`} style={{ lineHeight: CHART_LINE }} tooltip={full.tip()} onTextLayout={full.onTextLayout}>{item().name}</Text>
              </View>
            }
          >
            <View
              {...stop}
              focusable={stops.focusable(key)}
              testID={id(item().key)}
              role="checkbox"
              accessibilityLabel={item().name}
              accessibilityState={{ checked: !item().off }}
              onPress={() => props.onToggle(item().key)}
              hitSlop={chartSlop(LEGEND_LINE)}
              class={`flex-row items-center py-0.5 px-1 -mx-1 max-w-full rounded-(--r-detail-sm) hover:bg-hover-tint active:bg-selected-tint ${TRANSITION.color} ${FOCUS_OUTLINE}`}
              style={{ columnGap: chartGap() }}
            >
              <View class={TRANSITION.fade} style={{ opacity: item().off ? OFF_OPACITY : 1 }}>
                <ChartSwatch color={item().color} shape={item().shape} />
              </View>
              <Text class={`min-w-0 truncate ${TEXT_SIZE.caption}`} classList={{ 'text-muted-foreground': item().off, 'text-foreground': !item().off }} style={{ lineHeight: CHART_LINE }} tooltip={full.tip()} onTextLayout={full.onTextLayout}>{item().name}</Text>
            </View>
          </If>
          )
        }}
      </Each>
    </View>
  )
}

/** 出现时淡入一次 */
export function FadeIn(props: { class?: string; children: JSX.Element }) {
  const opacity = createAnimatedValue(0)
  fade(opacity, 1)
  return <View class={props.class} style={{ opacity }}>{props.children}</View>
}

/** 没有图时的淡底，占满整块 */
export function ChartNote(props: { children: JSX.Element }) {
  return (
    <FadeIn class="flex-1 items-center justify-center rounded-(--r-detail-md) bg-chart-track">
      {props.children}
    </FadeIn>
  )
}

const sameLabels = (a: PlacedLabel[], b: PlacedLabel[]) =>
  a.length === b.length && a.every((l, i) => l.key === b[i].key && l.text === b[i].text && l.backdrop === b[i].backdrop && Math.abs(l.x - b[i].x) < 0.5 && Math.abs(l.y - b[i].y) < 0.5)

/** 网格太密时只遮住穿过文字的这一小段，左右各多留 2。 */
function LabelText(props: { label: PlacedLabel; testID?: string }) {
  const ground = useSurfaceFill()
  return (
    <>
      <If when={props.label.backdrop}>
        <View class="absolute inset-y-0 -inset-x-0.5" style={ground()} />
      </If>
      <Text
        testID={props.testID}
        class={`${TEXT_SIZE.caption} tabular-nums whitespace-nowrap`}
        classList={{ 'text-muted-foreground': !!props.label.muted, 'font-medium text-foreground': !props.label.muted }}
        style={{ lineHeight: CHART_LINE }}
      >
        {props.label.text}
      </Text>
    </>
  )
}

/** 常驻数值：指着图时淡掉，给读数框让位 */
export function ValueLabels(props: { labels: () => PlacedLabel[]; hidden: () => boolean; frame: () => string; testID?: string }) {
  const swap = createSwap(() => props.labels(), () => props.frame(), sameLabels)
  const hide = createAnimatedValue(1)
  effect(() => {
    const off = props.hidden()
    fade(hide, off ? 0 : 1, { duration: off ? DURATION.micro : DURATION.fast })
  })
  return (
    <View class="absolute inset-0" style={{ pointerEvents: 'none', opacity: swap.opacity.mul(hide) }}>
      <Each of={swap.shown()} key={(l) => l.key}>
        {(l) => (
          <View class="absolute" style={{ left: l().x, top: l().y }}>
            <LabelText label={l()} testID={props.testID && `${props.testID}-label-${l().key}`} />
          </View>
        )}
      </Each>
    </View>
  )
}

/**
 * 当前那一格的数值：换格、换数据时跟着底色滑到新位置，数字当场换；拖窗口（frame 变了）直接到位。
 * 首次等图形长得差不多了再淡入，读数框盖过来时让开
 */
export function SlotLabels(props: { labels: () => PlacedLabel[]; hidden: () => boolean; frame: () => string; testID?: string }) {
  const opacity = createAnimatedValue(0)
  let shown = false
  let first = true
  effect(() => {
    const on = !props.hidden() && props.frame() !== ''
    if (on === shown) return
    shown = on
    fade(opacity, on ? 1 : 0, first ? { duration: DURATION.normal, delay: DRAW_IN.duration / 2 } : { duration: on ? DURATION.fast : DURATION.micro })
    first = false
  })
  return (
    <View class="absolute inset-0" style={{ pointerEvents: 'none', opacity }}>
      <Each of={props.labels()} key={(l) => l.key}>
        {(l) => <SlotLabel label={l()} frame={props.frame()} testID={props.testID && `${props.testID}-label-${l().key}`} />}
      </Each>
    </View>
  )
}

function SlotLabel(props: { label: PlacedLabel; frame: string; testID?: string }) {
  const x = createAnimatedValue(0)
  const y = createAnimatedValue(0)
  let last = ''
  effect(() => {
    const animate = last === props.frame
    last = props.frame
    glide(x, Math.round(props.label.x), animate)
    glide(y, Math.round(props.label.y), animate)
  })
  return (
    <View class="absolute left-0 top-0" style={{ transform: [{ translateX: x }, { translateY: y }] }}>
      <LabelText label={props.label} testID={props.testID} />
    </View>
  )
}

/** 纵轴文字：贴在绘图区外、对齐刻度线；刻度换了，新的数字淡入 */
export function YAxisLabels(props: { side: 'left' | 'right'; ticks: () => { y: number; text: string }[]; top: number; gutter: () => number }) {
  return (
    <View class="absolute bottom-0" style={{ top: props.top, width: props.gutter(), pointerEvents: 'none', ...(props.side === 'left' ? { left: 0 } : { right: 0 }) }}>
      <Each of={props.ticks()} key={(t) => t.text}>
        {(t) => (
          <View class="absolute inset-x-0" style={{ top: t().y - CHART_LINE / 2 }}>
            <FadeIn>
              <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums whitespace-nowrap ${props.side === 'left' ? 'pr-2 text-right' : 'pl-2'}`} style={{ lineHeight: CHART_LINE }}>{t().text}</Text>
            </FadeIn>
          </View>
        )}
      </Each>
    </View>
  )
}

/** 横轴文字：居中在格子下。`lit` 是指着的那一格，只换颜色，字重和排布都不动 */
export function XAxisLabels(props: { ticks: () => XTick[]; lit: () => number | null; left: () => number; top: () => number }) {
  return (
    <View class="absolute right-0" style={{ left: props.left(), top: props.top(), height: CHART_LINE, pointerEvents: 'none' }}>
      <Each of={props.ticks()} key={(_, k) => k}>
        {(t) => (
          <Text
            class={`absolute ${TEXT_SIZE.caption} tabular-nums whitespace-nowrap`}
            classList={{ 'font-medium': !!t().now, 'text-foreground': !!t().now || props.lit() === t().i, 'text-muted-foreground': !t().now && props.lit() !== t().i }}
            style={{ left: t().x, lineHeight: CHART_LINE }}
          >
            {t().text}
          </Text>
        )}
      </Each>
    </View>
  )
}

/** 参考线的牌子：贴在纵轴外侧，不进数据区；刻度变了跟着线一起滑 */
export function AxisTag(props: { side: 'left' | 'right'; y: () => number; text: string; color?: string; testID?: string }) {
  const y = createAnimatedValue(0)
  let placed = false
  effect(() => {
    glide(y, Math.round(props.y()), placed)
    placed = true
  })
  return (
    <View
      testID={props.testID}
      class="absolute top-0 justify-center border border-border bg-muted px-1"
      style={{ height: TAG_HEIGHT, borderRadius: themedRadius(4), borderColor: props.color, transform: [{ translateY: y }], pointerEvents: 'none', ...(props.side === 'left' ? { right: 4 } : { right: 0 }) }}
    >
      <Text class={`${TEXT_SIZE.caption} font-medium text-foreground tabular-nums whitespace-nowrap`} style={{ lineHeight: CHART_LINE }}>{props.text}</Text>
    </View>
  )
}
