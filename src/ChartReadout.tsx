import { Text, View, computed, createAnimatedValue, effect, signal, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { CHART_LINE } from './chartKit'
import { glide } from './chartMotion'
import type { createCursor } from './chartMotion'
import { ChartSwatch, OFF_OPACITY } from './chartParts'
import { COL_GAP, TIP, TIP_FRAME, TIP_INDENT, deltaText, dockHeight, tipGap, tipHeight, tipPlace, tipRows } from './chartTip'
import type { TipAnchor, TipBounds, TipCell, TipPlan, TipRow, TipSide } from './chartTip'
import { fullText } from './fullText'
import { FOCUS_OUTLINE } from './motion'
import { TRANSITION } from './motionTokens'
import { createRowStops } from './rowStops'
import type { RowStops } from './rowStops'
import { ScrollArea } from './ScrollArea'
import { FLOAT_CLASS, floatStyle } from './surface'
import { TEXT_SIZE } from './textSize'

/** 焦点停在某个元素上时接键：组件体里调用一次，把返回的两个回调给这个元素 */
export type FocusHandlers = { onFocus: () => void; onBlur: () => void }

type ReadoutProps = {
  plan: () => TipPlan
  cursor: ReturnType<typeof createCursor>
  count: () => number
  cell: (i: number) => TipCell
  testID?: string
}
type TooltipProps = ReadoutProps & {
  /** 当前格图形的边界（图区坐标）：框不盖住它 */
  anchor: (i: number) => TipAnchor
  /** 指针的纵坐标（图区坐标）；键盘读数时为 null */
  pointerY: () => number | null
  bounds: () => TipBounds & { h: number }
}

/** 跟着当前格走的读数框（库内部件），只在图里放得下时用，不出卡片 */
export function ChartTooltip(props: TooltipProps) {
  const used = signal(false)
  effect(() => {
    if (props.cursor.active()) used.set(true)
  })
  return <If when={used() && props.plan().mode === 'float'}>{() => <FloatingReadout {...props} />}</If>
}

const frameStyle = (plan: TipPlan, height: number) => ({
  ...floatStyle(true),
  width: plan.w + TIP_FRAME.w,
  height,
  paddingHorizontal: TIP.padX,
  paddingVertical: TIP.padY,
  pointerEvents: 'none' as const,
})

/**
 * 横向滑到下一格旁边，纵向和指针同一帧走。始终不盖住当前格，也尽量不盖住轴上的字；
 * 这一侧放不下或盖住更多字时才换边，来回扫不会左右跳
 */
function FloatingReadout(props: TooltipProps) {
  const index = () => Math.min(props.cursor.shown(), props.count() - 1)
  // 指针每动一下都要读这两个；同一格里只算一次
  const cell = computed(() => props.cell(index()))
  const height = computed(() => tipHeight(cell(), props.plan()) + TIP_FRAME.h)
  const tx = createAnimatedValue(0)
  const ty = createAnimatedValue(0)
  let side: TipSide | null = null
  let live = false
  effect(() => {
    if (!props.cursor.active()) {
      live = false
      return
    }
    const b = props.bounds()
    const pointer = props.pointerY()
    const h = height()
    const at = tipPlace(props.anchor(index()), props.plan().w + TIP_FRAME.w, b, live ? side : null)
    side = at.side
    const y = Math.max(0, Math.min(b.h - h, (pointer ?? b.h * 0.4) - h / 2))
    glide(tx, Math.round(at.x), live)
    glide(ty, Math.round(y), live && pointer === null)
    live = true
  })
  return (
    <View testID={props.testID} class={`absolute left-0 top-0 ${FLOAT_CLASS}`} style={{ ...frameStyle(props.plan(), height()), opacity: props.cursor.opacity, transform: [{ translateX: tx }, { translateY: ty }] }}>
      <Readout cell={cell()} plan={props.plan()} testID={props.testID} />
    </View>
  )
}

type DockedProps = ReadoutProps & {
  /** 顶替图例时（table）：点一行显示或隐藏一个系列 */
  onToggle?: (key: string) => void
  /** 系列那几行的 testID，和图例的一样 */
  legendID?: string
  /** 焦点在行上时也能用方向键换格 */
  rowKeys: () => FocusHandlers
}

/** 固定在图下方的读数：高度按最高的那格留好，扫过去不跳。没指着图时写当前那一格，没有就写最后一格。系列多时顶替图例，行可以点开点关 */
export function DockedReadout(props: DockedProps) {
  const cell = computed(() => props.cell(props.cursor.active() ? Math.min(props.cursor.shown(), props.count() - 1) : props.count() - 1))
  const table = () => props.plan().mode === 'table'
  return (
    <If when={(props.plan().mode === 'dock' || table()) && props.count() > 0}>
      {() => (
        <View testID={props.testID} class="absolute inset-x-0 bottom-0 rounded-(--r-detail-md) bg-chart-track" style={{ height: dockHeight(props.plan()), paddingHorizontal: TIP.padX, paddingVertical: TIP.padY }}>
          <Readout cell={cell()} plan={props.plan()} testID={props.testID} legendID={props.legendID} onToggle={table() ? props.onToggle : undefined} rowKeys={props.rowKeys} />
        </View>
      )}
    </If>
  )
}

const DELTA_COLOR = { good: 'text-success-text', bad: 'text-destructive-text', neutral: 'text-muted-foreground' }
const LINE = { lineHeight: CHART_LINE }
/** 能点的行往外撑开这么多：相邻两行接上，不留点不到的缝 */
const HIT = { x: 4, y: tipGap('table') / 2 }

/** 标题，下面一个系列一行；系列多时分栏，再多就在里面滚动 */
function Readout(props: { cell: TipCell; plan: TipPlan; testID?: string; legendID?: string; onToggle?: (key: string) => void; rowKeys?: () => FocusHandlers }) {
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  const gap = () => tipGap(props.plan.mode)
  const stops = createRowStops({ order: () => props.cell.rows.map((r) => r.key), keys: 'cells' })
  const rows = () => (
    <View class="flex-row" style={{ gap: COL_GAP }}>
      <Each of={tipRows(props.cell, props.plan.cols)} key={(_, k) => k}>
        {(rows) => (
          <View style={{ width: props.plan.colW, gap: gap() }}>
            <Each of={rows()} key={(r) => (r.sum ? 'sum' : `row-${r.key}`)}>
              {(r) => (
                <ToggleRow row={r()} testID={props.legendID && `${props.legendID}-${r().key}`} onToggle={props.onToggle} keys={props.rowKeys} stops={stops}>
                  <ReadoutRow row={r()} plan={props.plan} id={id} />
                </ToggleRow>
              )}
            </Each>
          </View>
        )}
      </Each>
    </View>
  )
  return (
    <View style={{ gap: gap() }}>
      <View class="flex-row" style={{ gap: TIP.col }}>
        <Text testID={id('title')} class={`flex-1 min-w-0 truncate ${TEXT_SIZE.caption} font-medium text-popover-foreground tabular-nums`} style={LINE}>
          {props.cell.title}
        </Text>
        <If when={props.cell.sum}>
          {(sum) => (
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums whitespace-nowrap`} style={LINE}>
              {`${sum().name} `}
              <Text testID={id('total-value')} class="font-medium" classList={{ 'text-destructive-text': sum().note?.tone === 'bad', 'text-popover-foreground': sum().note?.tone !== 'bad' }}>{sum().value}</Text>
              {sum().delta ? `  ${deltaText(sum().delta!)}` : ''}
            </Text>
          )}
        </If>
        <If when={props.plan.delta > 0 && props.cell.aside}>
          <Text testID={id('aside')} class={`${TEXT_SIZE.caption} text-muted-foreground whitespace-nowrap`} style={LINE}>{props.cell.aside ?? ''}</Text>
        </If>
      </View>
      <If when={props.plan.h > props.plan.max} else={rows()}>
        {() => <ScrollArea fade testID={id('rows')} style={{ height: props.plan.max - CHART_LINE - gap() }}>{rows()}</ScrollArea>}
      </If>
    </View>
  )
}

/** 顶替图例时，一行就是一个系列的开关 */
function ToggleRow(props: { row: TipRow; testID?: string; onToggle?: (key: string) => void; keys?: () => FocusHandlers; stops: RowStops<string>; children: JSX.Element }) {
  const key = untracked(() => props.row.key)
  return (
    <If when={props.onToggle} else={props.children}>
      {(toggle) => {
        const stop = props.stops.row(key, props.keys?.())
        return (
          <View
            {...stop}
            focusable={props.stops.focusable(key)}
            testID={props.testID}
            role="checkbox"
            accessibilityLabel={props.row.name}
            accessibilityState={{ checked: !props.row.off }}
            onPress={() => toggle()(props.row.key)}
            class={`rounded-(--r-detail-sm) hover:bg-hover-tint active:bg-selected-tint ${TRANSITION.color} ${FOCUS_OUTLINE}`}
            style={{ paddingHorizontal: HIT.x, marginHorizontal: -HIT.x, paddingVertical: HIT.y, marginVertical: -HIT.y }}
          >
            <View class={TRANSITION.fade} style={{ opacity: props.row.off ? OFF_OPACITY : 1 }}>{props.children}</View>
          </View>
        )
      }}
    </If>
  )
}

/** 色标、名称、数值右对齐、涨跌，底下一句说明 */
function ReadoutRow(props: { row: TipRow; plan: TipPlan; id: (part: string) => string | undefined }) {
  const r = () => props.row
  const name = fullText(() => r().name)
  /** 合计行另起名字：系列的 key 也可能叫 total */
  const id = (part: string) => props.id(r().sum ? `total-${part}` : `${part}-${r().key}`)
  /** 说明省掉时，没达标改由数值的颜色说 */
  const flagged = () => !props.plan.notes && r().note?.tone === 'bad'
  /** 没有数据就没有对比，说明文字占到那一列 */
  const spans = () => r().missing === true && props.plan.delta > 0
  return (
    <View class="gap-0.5">
      <View class="flex-row items-center" style={{ gap: TIP.col }}>
        <View class="items-center" style={{ width: TIP.swatch }}>
          <ChartSwatch color={r().color} shape={r().shape} />
        </View>
        <Text testID={id('name')} class={`flex-1 min-w-0 truncate ${TEXT_SIZE.caption} text-muted-foreground`} style={LINE} tooltip={name.tip()} onTextLayout={name.onTextLayout}>
          {r().name}
        </Text>
        <Text
          testID={id('value')}
          class={`${TEXT_SIZE.caption} tabular-nums text-right whitespace-nowrap`}
          classList={{ 'text-destructive-text font-medium': flagged() && !r().missing, 'text-popover-foreground font-medium': !flagged() && !r().missing, 'text-muted-foreground': r().missing === true }}
          style={{ width: spans() ? undefined : props.plan.value, ...LINE }}
        >
          {r().value}
        </Text>
        <If when={props.plan.delta > 0 && !spans()}>
          <Text testID={id('delta')} class={`${TEXT_SIZE.caption} tabular-nums text-right whitespace-nowrap ${DELTA_COLOR[r().delta?.tone ?? 'neutral']}`} style={{ width: props.plan.delta, ...LINE }}>
            {r().delta ? deltaText(r().delta!) : ''}
          </Text>
        </If>
      </View>
      <If when={props.plan.notes ? r().note : undefined}>
        {(note) => (
          <Text testID={id('note')} class={TEXT_SIZE.caption} classList={{ 'text-destructive-text': note().tone === 'bad', 'text-muted-foreground': note().tone !== 'bad' }} style={{ marginLeft: TIP_INDENT, ...LINE }}>
            {note().text}
          </Text>
        )}
      </If>
    </View>
  )
}
