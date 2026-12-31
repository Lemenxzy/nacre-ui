import { Text, View, cleanup, context, createMotion, effect, reduceMotion, signal, token, untracked } from 'nsh'
import { useActive } from './Activity'
import { marketColors } from './marketColors'
import { Divider } from './Divider'
import { HelpTip, estimateTextWidth, textTooltip } from './HelpTip'
import { IconTip } from './iconTip'
import { Icon } from './Icon'
import type { ColorToken, IconName } from './Icon'
import type { JSX } from 'nsh'
import { fullText } from './fullText'
import { Skeleton } from './Skeleton'
import { joinText, uiText } from '../text'
import { EMPTY_VALUE } from './format'
import { FOCUS_OUTLINE, MOTION, POINTER, playFrom } from './motion'
import { densityStep, themedGap, themedRadius, tileRadius } from './controlMetrics'
import { TILE_CLASS, tileStyle } from './surface'
import { SurfaceToneContext } from './cardSurface'
import { usePressBlock } from './pressArea'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { touchCardPadding, touchTextStyle } from './touch/page'
import { present, slot } from './slot'

export type StatDelta = {
  /** 整句话，由调用方格式化（「较昨日 +5.0%」），方向和幅度都写上：读屏念的就是它 */
  label: string
  /** 数字往哪边走，决定箭头。没有可比的上一段时（「较昨日 --」）不给：不画箭头，字是淡一档的灰 */
  trend?: 'up' | 'down'
  /**
   * 好坏，越低越好的指标由调用方反过来给：`success` 变好，绿；`destructive` 变差，手机上红，桌面画成灰，不拿红色吓人。
   * `good`、`bad` 是旧写法，等于 `success`、`destructive`；`rise`、`fall` 也是旧写法，改用 `market`
   * @default 'neutral'
   */
  tone?: 'neutral' | 'success' | 'destructive' | 'good' | 'bad' | 'rise' | 'fall'
  /** 按涨跌上色，不看好坏：涨还是跌看 `trend`，没给 trend 不上色；红绿跟 `setMarketColors`（默认红涨绿跌）。给了就不看 tone */
  market?: boolean
  /** 只给胶囊的短写（「+5.0%」）；不给时胶囊放整句 label。只对 `tray` 生效 */
  change?: string
  /** 胶囊后面淡一档的参照（「较昨日」），和 change 一起给 */
  caption?: string
}

type DeltaInk = 'success' | 'destructive' | 'muted'

/** 环比落到哪种颜色：桌面的两种卡和手机共用一处 */
function deltaInk(delta: StatDelta | undefined): DeltaInk {
  const tone = delta?.tone
  if (delta?.market || tone === 'rise' || tone === 'fall') {
    const way = tone === 'rise' ? 'up' : tone === 'fall' ? 'down' : delta?.trend
    if (way === undefined) return 'muted'
    return (way === 'up') === (marketColors() === 'red-up') ? 'destructive' : 'success'
  }
  if (tone === 'success' || tone === 'good') return 'success'
  if (TOUCH && (tone === 'destructive' || tone === 'bad')) return 'destructive'
  return 'muted'
}
const TREND_ICON = { up: 'trending-up', down: 'trending-down' } as const
/** 涨跌方向要和本帧的数字一致。只画一枚，快速反向时换图，沿用这一次入场的进度。 */
function TrendIcon(props: { name: (typeof TREND_ICON)[keyof typeof TREND_ICON]; size: number; color: ColorToken; testID?: string }) {
  const active = useActive()
  const motion = createMotion()
  let previous = untracked(() => props.name)
  let playing: Promise<unknown> | undefined
  effect(() => {
    const changed = props.name !== previous
    previous = props.name
    if (!active() || reduceMotion()) {
      if (playing) motion.reset()
      playing = undefined
    } else if (changed && !playing) {
      const run = playFrom(motion, MOTION.toggle)
      playing = run
      const finish = () => { if (playing === run) playing = undefined }
      run.then(finish, finish)
    }
  })
  return (
    <View testID={props.testID ? `${props.testID}-${props.name}` : undefined} style={motion.style}>
      <Icon name={props.name} size={props.size} color={props.color} />
    </View>
  )
}
const INK_TEXT: Record<DeltaInk, 'success-text' | 'destructive-text' | 'muted-foreground'> = {
  success: 'success-text',
  destructive: 'destructive-text',
  muted: 'muted-foreground',
}

export type StatExtra = {
  /** 名称，单行，放不下截断，悬停看全文 */
  label: string
  /** 已格式化的值；没有值给 `EMPTY_VALUE` */
  value: string
  /** 口径说明，名称后面放问号 */
  help?: string
  /**
   * 这个值为什么是空的（「今日不适用，切换到昨日或近 7 天查看」）：值变淡，悬停值看这句话，读屏跟在值后面念。
   * 不在卡底另起一行：一排卡里只有一张多出一行，其余几张底下就空一行
   */
  note?: string
  /** 这一项的测试标识；问号是 `${testID}-help` */
  testID?: string
}

export type StatCardProps = {
  /**
   * `tile`：标题、大数和环比，副指标在分隔线下竖排。
   * `tray`：上下两截，中间一条通栏分隔线。上面是标题、大数、环比胶囊和迷你图，下面是副指标；一排放进 StatCardGroup，横线和副指标各在一条线上。只在桌面，手机按 `tile`
   * @default 'tile'
   */
  variant?: 'tile' | 'tray'
  /** 指标名，单行，放不下截断，悬停看全文 */
  title: string
  /**
   * 已格式化的值；加载中不给，画同样高的骨架。放不下时从 30 号（手机 28）降到 20 号，还放不下才出省略号、悬停看全数，卡不变高。
   * 常常这么长的给缩写（「1,234.6 万」「12.3M」），全数交给 `fullValue`
   */
  value?: string
  /** `value` 写成缩写时的全数（「12,345,678」）：悬停看它，读屏念它 */
  fullValue?: string
  /** 口径说明，标题后面放问号 */
  help?: string
  /** 和上一段时间比的变化 */
  delta?: StatDelta
  /** 副指标，在分隔线下 */
  extra?: StatExtra[]
  /** 值是空占位（`EMPTY_VALUE`）：淡一档、常规字重，读屏念「暂无数据」。0 是真数，不要给 */
  muted?: boolean
  /**
   * 这个数需要注意时给一句原因（「超过上限 10 个」）：标题前出警示图标，卡片描边换成提醒色。指针停在图标上看原因，手机点图标看；
   * 键盘走到可点的卡上时原因自己弹出，读屏跟在标题后面念。不可点的卡，图标自己能停 Tab，原因由它念。
   * 拼成一块的格子没有自己的描边，只出图标；好坏变化用 delta，不用它
   */
  attention?: string
  /** 卡底一行说明：为什么没有值、为什么点不了 */
  note?: string
  /** 标题前的小图标块，给一排卡各一个记号；要给就整排都给 */
  icon?: IconName
  /** 迷你图（如 Sparkline）：`tile` 放右上，有它时手机不画趋势块；`tray` 放在数字右边、底边对齐，放不下就不画 */
  viz?: JSX.Element
  /** 当前项：铺淡底，标题行末尾打勾。能选的几张卡都要给（真或假），不给的不留勾的位置 */
  selected?: boolean
  /** 给了整张卡就是按钮：切换趋势图的指标、按这个状态筛选 */
  onPress?: () => void
  /**
   * 现在点不了：整张 40%，没有悬停和按下。原因写在 note 里
   * @default false
   */
  disabled?: boolean
  /** 根节点的布局类（宽度、外边距、flex） */
  class?: string
  /** 根节点的测试标识；大数是 `${testID}-value`，环比是 `${testID}-delta`、`${testID}-trend`，勾是 `${testID}-check`，问号是 `${testID}-help`，提醒图标是 `${testID}-attention` */
  testID?: string
}

// 绘制与估宽共用间距，切换主题后副指标和迷你图按当前可用宽度重新取舍。
const labelGap = () => themedGap(4, 2)
const extraGap = () => themedGap(16)
const vizGap = () => themedGap(12)
/** 标题前的图标块。比标题行高的那一截用负外边距收回来：带图标的卡和不带的，标题、大数各自一条线 */
const iconBox = () => {
  const size = 24 + 4 * densityStep()
  return { width: size, height: size, borderRadius: themedRadius(8), marginVertical: (16 - size) / 2 }
}
/** 手机右上的趋势块 */
const trendBox = () => {
  const size = 28 + 4 * densityStep()
  return { width: size, height: size, borderRadius: themedRadius(8) }
}
/**
 * 根节点的读屏名：标题和值；能点的卡读屏只念这一句，环比、副指标、说明也要在里面。
 * 需要注意的原因，能点的卡跟在标题后面一起念；不能点的卡由图标自己念，这里不写
 */
function spokenName(card: StatCardProps): string {
  const value = card.muted ? uiText('ui.common.no_data') : card.fullValue ?? card.value ?? ''
  const name = `${card.title} ${value}`.trim()
  if (!card.onPress) return name
  const extra = (card.extra ?? []).map((item) => `${item.label} ${item.value === EMPTY_VALUE ? uiText('ui.common.no_data') : item.value}`)
  return joinText([...(card.attention ? [card.title, card.attention, value] : [name]), card.delta?.label, ...extra, card.note])
}

function StatLabel(props: { label: string; help?: string; attention?: string; testID?: string; host?: () => boolean }) {
  const full = fullText(() => props.label)
  return (
    <View class="flex-row items-center shrink min-w-0" style={{ gap: labelGap() }}>
      <If when={props.attention}>
        {/* 弹在图标上方：键盘走到卡片时说明自己弹出，放下面会盖住那个数 */}
        {(reason) => <IconTip text={reason()} icon="warning-filled" size={14} color="warning" placement="top" testID={props.testID ? `${props.testID}-attention` : undefined} host={props.host} />}
      </If>
      <Text style={touchTextStyle('supporting')} class={`shrink truncate ${TEXT_SIZE.small} text-muted-foreground`} tooltip={full.tip()} onTextLayout={full.onTextLayout}>{props.label}</Text>
      <If when={props.help}>{(help) => <HelpTip text={help()} testID={props.testID ? `${props.testID}-help` : undefined} />}</If>
    </View>
  )
}

/** 副指标的值：有 note 时变淡、悬停看原因。能点的卡底会变深，空值用深一档的灰才看得清 */
function ExtraValue(props: { item: StatExtra; class: string; pressable?: boolean }) {
  const empty = () => props.item.value === EMPTY_VALUE
  return (
    <Text
      class={`${props.class} shrink-0 tabular-nums`}
      classList={{
        'text-foreground font-medium': !props.item.note && !empty(),
        'text-muted-foreground': !!props.item.note || (empty() && props.pressable === true),
        'text-text-tertiary': !props.item.note && empty() && props.pressable !== true,
        'font-normal': empty(),
        'font-medium': !!props.item.note && !empty(),
      }}
      accessibilityLabel={props.item.note ? joinText([empty() ? uiText('ui.common.no_data') : props.item.value, props.item.note]) : empty() ? uiText('ui.common.no_data') : undefined}
      tooltip={textTooltip(props.item.note)}
    >
      {props.item.value}
    </Text>
  )
}

/** 大数的两档：平常 30（手机 28），放不下降到 20。小的那档行高不跟着变，换档时卡不变高、数字的中线不动 */
const METRIC = TOUCH ? { large: 'text-m-large', line: 34 } : { large: 'text-metric tracking-tight', line: 36 }
const METRIC_WEIGHT = TOUCH ? 'font-medium' : 'font-semibold'
const metricStyle = (small: boolean) => {
  const large = touchTextStyle('metric')
  return small ? { ...touchTextStyle('section'), lineHeight: large?.lineHeight ?? METRIC.line } : large
}

type MetricFit = {
  /** 用小的那一档 */
  small: () => boolean
  /** 这一格的内容宽，还没量到是 0 */
  room: () => number
  /** 这个数用大的那一档要多宽 */
  natural: () => number
  /** 量宽的那一行，和大数同宽地放，自己不占高 */
  ruler: () => JSX.Element
}

/**
 * 大数用哪一档（组件标准 6.12）：大的放不下就降一档，同一组里有一张要降整组一起降，还放不下才出省略号。
 * 看的是大的那一档要多宽，和正画着哪一档无关，不会来回跳。
 * 报上来的宽是对齐到像素的，可能比真正能画的多出不到 1，照着它比，差一点点的那几格画出来就带省略号：量的那一行后面垫 1，差这 1 就算放不下
 */
function useMetricFit(card: StatCardProps): MetricFit {
  const group = StatGroup()
  const self = {}
  const room = signal(0)
  const natural = signal(0)
  const tight = () => card.value !== undefined && room() > 0 && natural() > room()
  if (group) {
    effect(() => group.reportTight(self, tight()))
    cleanup(() => group.reportTight(self, false))
  }
  return {
    small: () => (group ? group.tight() : tight()),
    room,
    natural,
    ruler: () => (
      <View class="flex-row h-0 overflow-hidden" style={{ visibility: 'hidden' }} accessibilityElementsHidden onLayout={(e) => room.set(e.bounds.size.width)}>
        <Text class={`shrink-0 whitespace-nowrap pr-px ${METRIC.large} ${METRIC_WEIGHT} tabular-nums`} style={metricStyle(false)} onLayout={(e) => natural.set(e.bounds.size.width)}>{card.value ?? ''}</Text>
      </View>
    ),
  }
}

/** 大数。加载时是同样高的骨架，数据到了卡不变高；空占位用常规字重：半粗的「--」在大字号下是一根粗横杠，比数字还抢眼 */
function Metric(props: { card: StatCardProps; fit: MetricFit }) {
  const p = props.card
  const full = fullText(() => p.value)
  return (
    <If when={p.value !== undefined} else={<Skeleton testID={p.testID ? `${p.testID}-skeleton` : undefined} class={TOUCH ? 'h-8.5 w-16' : 'h-9 w-16'} />}>
      <Text
        testID={p.testID ? `${p.testID}-value` : undefined}
        style={props.fit.small() ? metricStyle(true) : p.muted ? undefined : metricStyle(false)}
        class={`shrink min-w-0 max-w-full truncate ${props.fit.small() ? TEXT_SIZE.heading : METRIC.large} tabular-nums`}
        classList={{
          'text-foreground': p.muted !== true,
          [METRIC_WEIGHT]: p.muted !== true,
          'font-normal': p.muted === true,
          'text-text-tertiary': p.muted === true && p.onPress === undefined,
          'text-muted-foreground': p.muted === true && p.onPress !== undefined,
        }}
        accessibilityLabel={p.muted === true ? uiText('ui.common.no_data') : p.fullValue}
        tooltip={p.fullValue !== undefined ? textTooltip(p.fullValue) : full.tip()}
        onTextLayout={full.onTextLayout}
      >
        {p.value ?? ''}
      </Text>
    </If>
  )
}

/** 环比胶囊：底是同色 10%、字与箭头是 *-text（浅色底徽标写法，tokens.md）；没有颜色时中性底灰字 */
function DeltaPill(props: { delta: StatDelta; testID?: string }) {
  const ink = () => deltaInk(props.delta)
  const text = () => props.delta.change ?? props.delta.label
  const short = fullText(text)
  const full = fullText(() => props.delta.caption)
  return (
    <View class="flex-row items-center gap-(--control-gap-sm) max-w-full">
      <View
        testID={props.testID ? `${props.testID}-trend` : undefined}
        class="flex-row items-center min-w-0 h-5 px-1.5"
        style={{ gap: labelGap(), borderRadius: themedRadius(8) }}
        classList={{ 'bg-success/10': ink() === 'success', 'bg-destructive/10': ink() === 'destructive', 'bg-muted': ink() === 'muted' }}
      >
        <If when={props.delta.trend}>{(trend) => <TrendIcon testID={props.testID} name={TREND_ICON[trend()]} size={12} color={INK_TEXT[ink()]} />}</If>
        <Text
          testID={props.testID ? `${props.testID}-delta` : undefined}
          class={`shrink min-w-0 truncate ${TEXT_SIZE.small} font-medium tabular-nums`}
          classList={{ 'text-success-text': ink() === 'success', 'text-destructive-text': ink() === 'destructive', 'text-muted-foreground': ink() === 'muted' }}
          tooltip={short.tip()}
          onTextLayout={short.onTextLayout}
        >
          {text()}
        </Text>
      </View>
      <If when={props.delta.change !== undefined ? props.delta.caption : undefined}>
        {(caption) => <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`} tooltip={full.tip()} onTextLayout={full.onTextLayout}>{caption()}</Text>}
      </If>
    </View>
  )
}

type StatGroupState = {
  report: (card: object, fits: boolean | undefined) => void
  columns: () => boolean
  /** 有一张的大数放不下 30：整组一起降到 20 */
  reportTight: (card: object, tight: boolean) => void
  tight: () => boolean
  /** 拼成一个面板分格，格与格之间一根发丝竖线 */
  joined: boolean
  /** 各卡上半（`tray` 是标题到环比，`tile` 是标题行）的高：都取最高的那张，横线、大数各自一条线 */
  reportTop: (card: object, height: number | undefined) => void
  topHeight: () => number
  /** 手机上允许折行时，按整组最宽的标题和小一档数字决定一张卡的起始宽度 */
  reportBasis: (card: object, width: number | undefined) => void
  basis: () => number
}
const StatGroup = context<StatGroupState | undefined>(undefined)

export type StatCardGroupProps = {
  /** 一排 StatCard，用同一种 variant */
  children: JSX.Element
  /**
   * `separate`：几张卡分开排，间距 --space-panel。
   * `joined`：合成一个平面板，格与格之间一根发丝竖线，副指标在一根贯穿的横线下，放页面主区的第一行；卡用 `variant="tray"`。只在桌面，手机照常分开排
   * @default 'separate'
   */
  variant?: 'separate' | 'joined'
  /**
   * 旧写法，等于 `variant="joined"`；两个都给时以 variant 为准
   * @deprecated 用 `variant="joined"`
   */
  joined?: boolean
  /** 根节点的布局类（宽度、外边距） */
  class?: string
  /** 根节点的测试标识；拼成一块时里面那层是 `${testID}-cells` */
  testID?: string
}

function groupMaximum() {
  const sizes = signal(new Map<object, number>())
  return {
    report: (card: object, size: number | undefined) =>
      sizes.update((map) => {
        if (map.get(card) === size) return map
        const next = new Map(map)
        if (size === undefined) next.delete(card)
        else next.set(card, size)
        return next
      }),
    maximum: () => Math.max(0, ...sizes().values()),
  }
}

/**
 * 一排指标卡：等高、等宽，标题、大数、分隔线各自一条线。同一排的副指标用同一种排法，哪种排法下都没有哪张卡底下空一行：
 * - 每张卡的副指标都能一行放下、标签不折不截：全部横排（每项标签在上、值在下，等宽分栏），两项和三项的卡一样高；
 * - 有一张放不下（窄窗口、英文日文的长标签）：全部竖排「标签 …… 值」，项数少的卡把自己的几行在同样的高度里上下分开，首行、末行和旁边的卡对齐
 */
export function StatCardGroup(props: StatCardGroupProps) {
  const joined = () => !TOUCH && (props.variant !== undefined ? props.variant === 'joined' : props.joined === true)
  const fits = signal(new Map<object, boolean>())
  const tops = groupMaximum()
  const widths = groupMaximum()
  const narrow = signal<ReadonlySet<object>>(new Set())
  const state: StatGroupState = {
    // 手机上指标卡是各自带圆角和投影的小卡，拼成一块会圆角互顶：只在桌面拼
    joined: untracked(joined),
    reportTop: tops.report,
    topHeight: tops.maximum,
    reportBasis: widths.report,
    basis: widths.maximum,
    report: (card, ok) =>
      fits.update((map) => {
        if (map.get(card) === ok) return map
        const next = new Map(map)
        if (ok === undefined) next.delete(card)
        else next.set(card, ok)
        return next
      }),
    columns: () => fits().size > 0 && [...fits().values()].every(Boolean),
    reportTight: (card, tight) =>
      narrow.update((set) => {
        if (set.has(card) === tight) return set
        const next = new Set(set)
        if (tight) next.add(card)
        else next.delete(card)
        return next
      }),
    tight: () => narrow().size > 0,
  }
  return (
    <StatGroup.Provider value={state}>
      <StatGroupRow testID={props.testID} class={props.class} joined={joined()} read={() => props.children} />
    </StatGroup.Provider>
  )
}

/** 卡要在 Provider 里面建（它们在函数体里读 StatGroup）：children 留到这个子组件里才读 */
function StatGroupRow(props: { read: () => JSX.Element; class?: string; testID?: string; joined: boolean }) {
  return (
    <If
      when={props.joined}
      else={
        <View testID={props.testID} class={`flex-row items-stretch gap-(--space-panel) ${props.class ?? ''}`}>
          {props.read()}
        </View>
      }
    >
      {/* 拼接式：每格都画左边线、往左挪 1pt 压在前一格的右缘上。面板只画边和底，格子裁在没有描边的内层里，第一格那根线正好落在内层外面；直接让面板裁，那根线会压在面板的描边上，叠深一倍 */}
      <View testID={props.testID} class={`${TILE_CLASS} ${props.class ?? ''}`} style={{ ...tileStyle(), borderRadius: tileRadius() }}>
        <View testID={props.testID ? `${props.testID}-cells` : undefined} class="flex-row items-stretch overflow-hidden" style={{ borderRadius: Math.max(0, tileRadius() - 1) }}>
          {props.read()}
        </View>
      </View>
    </If>
  )
}

/** `tray` 的副指标：放得下时横排（标签在上、值在下，等宽分栏），否则竖排「标签 …… 值」并撑满剩下的高 */
function StatExtras(props: { items: StatExtra[]; columns: boolean; padX: number }) {
  return (
    <If
      when={props.columns}
      else={
        // 竖排：这一块撑满卡里剩下的高，行与行上下分开（justify-between）——和三项的卡排在一起时，两项的卡首行、末行与它对齐，底下不空
        <View class="flex-1 justify-between pt-3 pb-2.5" style={{ paddingHorizontal: props.padX, gap: themedGap(8) }}>
          <Each of={props.items} key={(item) => item.label}>
            {(item) => (
              <View testID={item().testID} class="flex-row items-center justify-between" style={{ gap: themedGap(8) }}>
                <StatLabel label={item().label} help={item().help} testID={item().testID} />
                <ExtraValue item={item()} class={TEXT_SIZE.small} />
              </View>
            )}
          </Each>
        </View>
      }
    >
      {/* 横排（在 StatCardGroup 里、整排都放得下时）：每项标签在上、值在下，等宽分栏；两项和三项的卡一样高 */}
      <View class="flex-row pt-3 pb-3" style={{ paddingHorizontal: props.padX, gap: extraGap() }}>
        <Each of={props.items} key={(item) => item.label}>
          {(item) => (
            <View testID={item().testID} class="flex-1 min-w-0 gap-0.5">
              <StatLabel label={item().label} help={item().help} testID={item().testID} />
              <ExtraValue item={item()} class={`self-start ${TEXT_SIZE.body}`} />
            </View>
          )}
        </Each>
      </View>
    </If>
  )
}

/** `tray` 的上半：标题、大数，环比固定在数字下面一行（各卡同一种排法，不随宽度一张并排一张折行）；右边留给迷你图，和环比底边对齐 */
function TrayHead(props: { card: StatCardProps; fit: MetricFit }) {
  const p = props.card
  return (
    <View class="flex-1 min-w-0">
      <StatLabel label={p.title} help={p.help} attention={p.attention} testID={p.testID} />
      <View class="items-start mt-1.5" style={{ gap: labelGap() }}>
        <Metric card={p} fit={props.fit} />
        <If when={p.delta}>{(delta) => <DeltaPill delta={delta()} testID={p.testID} />}</If>
      </View>
    </View>
  )
}

/** 环比一行要的宽，计入两侧内边距、箭头、文字和当前主题的间距。 */
function deltaWidth(delta: StatDelta | undefined): number {
  if (!delta) return 0
  const pill = 6 + (delta.trend ? 12 + labelGap() : 0) + estimateTextWidth(delta.change ?? delta.label, 12) + 6
  const caption = delta.change !== undefined && delta.caption ? themedGap(6) + estimateTextWidth(delta.caption, 12) : 0
  return pill + caption
}

/**
 * 迷你图放不放得下：数字和环比两行里较宽的那行 + 间距 + 图宽 ≤ 这一格的内容宽才画；放不下就不画（图只看走向，
 * 细读在别处），不让它压在「较昨日」上（2026-12-10 用户截图）。数字按大的那一档算：小图先让，还放不下数字才变小，
 * 变小以后腾出来的地方也不还给它。量的是自然宽，画不画都不变，不会来回跳
 */
function useVizFit(props: StatCardProps, metric: MetricFit) {
  const width = signal(64)
  const fits = () => metric.room() === 0 || Math.max(metric.natural(), deltaWidth(props.delta)) + vizGap() + width() <= metric.room()
  return { width, fits }
}

/** 需要注意的卡，描边换成提醒色。写进内联样式：卡面自己的内联描边会盖掉类名 */
const attentionEdge = (card: StatCardProps) => (card.attention ? { borderColor: token('warning') as string } : {})

/** 上半的上下内边 */
const HEAD_PADDING = { top: 14, bottom: 16 }

/** 上下两截的卡，单独一张和拼接格同一份：单独用时自己是一块平面板，拼接时只画左边一根发丝线（往左挪 1pt 压在前一格右缘上，第一格那根裁在面板的内层外面） */
function TrayStatCard(input: { card: StatCardProps }) {
  const props = input.card
  const viz = slot(() => props.viz)
  const metric = useMetricFit(props)
  const fit = useVizFit(props, metric)
  // 文字离卡外缘 = --space-section，和同页 Card、平面指标卡的文字同一条竖线；副指标和备注也守这条线
  const inset = () => Number.parseFloat(String(token('space-section')))
  // 副指标横排要的宽：每栏等宽，按最长的那个标签（加说明图标）算；每张卡把「放不放得下」报给所在的 StatCardGroup，整排一起定
  const group = StatGroup()
  const self = {}
  const width = signal(0)
  const head = signal(0)
  const needed = () => {
    const items = props.extra ?? []
    if (items.length === 0) return 0
    const column = Math.max(...items.map((item) => estimateTextWidth(item.label, 12) * 1.04 + (item.help ? 14 + labelGap() : 0)))
    return items.length * column + (items.length - 1) * extraGap() + 2 * inset()
  }
  if (group) {
    effect(() => group.report(self, width() > 0 ? needed() <= width() : undefined))
    effect(() => group.reportTop(self, head() > 0 ? head() + HEAD_PADDING.top + HEAD_PADDING.bottom : undefined))
    cleanup(() => {
      group.report(self, undefined)
      group.reportTop(self, undefined)
    })
  }
  const joined = group?.joined === true
  return (
    <View
      testID={props.testID}
      accessibilityLabel={spokenName(props)}
      class={`flex-1 min-w-0 ${joined ? '-ml-px border-l border-border' : TILE_CLASS} ${props.class ?? ''}`}
      style={joined ? undefined : { ...tileStyle(), borderRadius: tileRadius(), ...attentionEdge(props) }}
      onLayout={(e) => width.set(e.bounds.size.width)}
    >
      {/* 上半取一排里最高的那张：横线在各卡同一高度（某张环比折行时也不错位） */}
      <View style={{ paddingTop: HEAD_PADDING.top, paddingBottom: HEAD_PADDING.bottom, paddingHorizontal: inset(), minHeight: group?.topHeight() || undefined }}>
        {metric.ruler()}
        <View class="flex-row items-end" style={{ gap: vizGap() }} onLayout={(e) => head.set(e.bounds.size.height)}>
          <TrayHead card={props} fit={metric} />
          <If when={present(viz()) && fit.fits()}>
            <View class="shrink-0" onLayout={(e) => fit.width.set(e.bounds.size.width)}>{viz() as JSX.Element}</View>
          </If>
        </View>
      </View>
      <If when={props.extra && props.extra.length > 0 ? props.extra : undefined}>
        {(extra) => (
          <>
            <Divider />
            <StatExtras items={extra()} columns={group?.columns() === true} padX={inset()} />
          </>
        )}
      </If>
      <If when={props.note}>
        <Text class={`pb-2.5 ${TEXT_SIZE.caption} text-muted-foreground`} style={{ paddingHorizontal: inset() }}>{props.note}</Text>
      </If>
    </View>
  )
}

/**
 * 指标卡：一项指标的标题、大数、环比和副指标，内边 --space-section。
 * 能点的卡：悬停整张铺 hover-tint，按下和选中铺 selected-tint，边不动；选中另在标题行末尾打勾
 */
export function StatCard(props: StatCardProps) {
  // 整张卡都建在「铺在卡片上」的范围里：迷你图末尾点的外圈要和卡同色
  return <SurfaceToneContext.Provider value="card"><StatCardBody card={props} /></SurfaceToneContext.Provider>
}

function StatCardBody(input: { card: StatCardProps }) {
  const props = input.card
  if (!TOUCH && props.variant === 'tray') return <TrayStatCard card={props} />
  const viz = slot(() => props.viz)
  const metric = useMetricFit(props)
  // 同一排几张卡：标题行取组里最高的那张（迷你图、趋势块的高度不同），大数落在同一条线上
  const group = StatGroup()
  const self = {}
  if (group) cleanup(() => {
    group.reportTop(self, undefined)
    group.reportBasis(self, undefined)
  })
  const pressable = () => props.onPress !== undefined
  const selected = () => props.selected === true
  const cornerWidth = signal(0)
  const hasCorner = () => present(viz()) || (pressable() && props.selected !== undefined) || (TOUCH && props.delta?.trend && !props.icon)
  // 标题两边的图标也占宽。右边的箭头、勾或小图不收缩，直接用显示出来的宽度。
  const titleExtra = () => (props.icon ? iconBox().width + themedGap(8) : 0) + (hasCorner() ? cornerWidth() + themedGap(8) : 0)
  const block = usePressBlock(() => props.disabled === true)
  /** 可点的卡用键盘拿到焦点：需要注意的原因跟着弹出。鼠标按下也会拿到焦点，那一次不算 */
  const keyboardFocus = signal(false)
  let pointer = false
  // 变差时桌面不标红（只有变好上色），手机保留红色，和右上的趋势块一致
  const toneClass = () => {
    const ink = deltaInk(props.delta)
    return { 'text-success-text': ink === 'success', 'text-destructive-text': ink === 'destructive', 'text-muted-foreground': ink === 'muted' }
  }
  return (
    <View
      ref={block}
      role={pressable() ? 'button' : undefined}
      testID={props.testID}
      accessibilityLabel={spokenName(props)}
      accessibilityState={{ selected: pressable() && props.selected !== undefined ? selected() : undefined, disabled: props.disabled === true, busy: props.value === undefined }}
      disabled={props.disabled}
      onPress={pressable() ? () => props.onPress?.() : undefined}
      onPressDown={pressable() ? () => {
        pointer = true
        keyboardFocus.set(false)
      } : undefined}
      onPressUp={pressable() ? () => { pointer = false } : undefined}
      onFocus={pressable() ? () => keyboardFocus.set(!pointer) : undefined}
      onBlur={pressable() ? () => keyboardFocus.set(false) : undefined}
      // 独立的手机卡在竖排里按内容撑高。成组时等宽，可收缩，避免最长的数字把后一张卡推到屏外。
      class={`${TOUCH ? (group ? 'grow shrink p-4' : 'grow shrink-0 basis-auto p-4') : 'flex-1 p-(--space-section)'} min-w-0 ${TILE_CLASS} ${pressable() ? `group ${POINTER}` : ''} ${props.class ?? ''}`}
      classList={{ [FOCUS_OUTLINE]: pressable(), 'opacity-40': props.disabled === true }}
      style={{ ...tileStyle(), ...touchCardPadding(), ...(TOUCH && group ? { flexBasis: group.basis() } : {}), borderRadius: tileRadius(), ...attentionEdge(props) }}
    >
      {/* 悬停、按下、选中的淡底单独一层，铺满整张：直接写在卡上会把卡自己的底换掉，透出后面的颜色 */}
      <If when={pressable()}>
        <View
          testID={props.testID ? `${props.testID}-tint` : undefined}
          class={`absolute inset-0 ${TRANSITION.color}`}
          classList={{ 'bg-selected-tint': selected(), 'group-hover:bg-hover-tint group-active:bg-selected-tint': !selected() && props.disabled !== true }}
          style={{ borderRadius: Math.max(0, tileRadius() - 1), pointerEvents: 'none' }}
        />
      </If>
      {/* minHeight 放外层，量里面按内容排的那行：内容变矮（去掉小图）时报的高度跟着降，不会被自己的 minHeight 撑住只增不减 */}
      <View style={{ minHeight: group ? group.topHeight() || undefined : undefined }}>
        <View
          testID={props.testID && group ? `${props.testID}-head` : undefined}
          class="flex-row items-start justify-between"
          style={{ gap: TOUCH && group && !hasCorner() ? 0 : themedGap(8) }}
          onLayout={group ? (e) => group.reportTop(self, Math.ceil(e.bounds.size.height)) : undefined}
        >
          <View class="flex-row items-center shrink min-w-0" style={{ gap: themedGap(8) }}>
            <If when={props.icon}>
              {(name) => (
                // 选中时卡面和图标块一样深，换成卡片底才看得出来
                <View class="shrink-0 items-center justify-center" classList={{ 'bg-selection': !selected(), 'bg-card': selected() }} style={iconBox()}>
                  <Icon name={name()} size={14} color="selection-indicator" />
                </View>
              )}
            </If>
            <StatLabel label={props.title} help={props.help} attention={props.attention} testID={props.testID} host={pressable() ? keyboardFocus : undefined} />
          </View>
          <View class="shrink-0 flex-row items-start" style={{ gap: themedGap(8) }}
            onLayout={TOUCH && group ? (e) => cornerWidth.set(e.bounds.size.width) : undefined}>
            <If when={pressable() && props.selected !== undefined}>
              {/* 没选中时也占着位置，选中前后标题不挪 */}
              <View testID={props.testID ? `${props.testID}-check` : undefined} class={TRANSITION.fade} classList={{ 'opacity-0': !selected(), 'opacity-100': selected() }}>
                <Icon name="check" size={16} color="foreground" />
              </View>
            </If>
            <If when={present(viz())}>{viz() as JSX.Element}</If>
            {/* 趋势块只在手机上补位；桌面只留环比文字，不放装饰性图标块 */}
            <If when={TOUCH && !present(viz()) && !props.icon ? props.delta?.trend : undefined}>
              {(trend) => (
                <View testID={props.testID ? `${props.testID}-trend` : undefined} class="bg-muted items-center justify-center" style={trendBox()}>
                  <TrendIcon
                    testID={props.testID}
                    name={TREND_ICON[trend()]}
                    size={16}
                    color={props.delta?.tone === undefined && !props.delta?.market ? 'foreground' : INK_TEXT[deltaInk(props.delta)]}
                  />
                </View>
              )}
            </If>
          </View>
        </View>
      </View>
      {/* 对齐起始宽度只看未截断的标题和小号数字，和当前列宽无关。允许 flex-wrap 时，两张都够宽才并排。 */}
      {TOUCH && group ? (
        <View class="flex-row h-0 overflow-hidden" style={{ visibility: 'hidden' }} accessibilityElementsHidden>
          <View class="shrink-0 items-start px-4 border border-transparent" style={touchCardPadding()} onLayout={(e) => group.reportBasis(self, Math.ceil(e.bounds.size.width))}>
            <Text class={`whitespace-nowrap pr-px ${TEXT_SIZE.small}`} style={{ ...touchTextStyle('supporting'), marginRight: titleExtra() }}>{props.title}</Text>
            <Text class={`whitespace-nowrap pr-px ${TEXT_SIZE.heading} ${METRIC_WEIGHT} tabular-nums`} style={metricStyle(true)}>{props.value ?? ''}</Text>
          </View>
        </View>
      ) : null}
      {metric.ruler()}
      <View class="flex-row flex-wrap items-center gap-y-0.5 mt-1" style={{ columnGap: themedGap(8) }}>
        <Metric card={props} fit={metric} />
        <If when={props.delta}>
          {(delta) => (
            <View class="shrink min-w-0 flex-row items-start" style={{ gap: labelGap() }}>
              {/* 桌面：贴着数字的箭头加变化。变好绿色，变差和没有好坏都是淡一档的灰。手机上方向由右上的趋势块表达。一行放不下就折行，箭头对着第一行 */}
              <If when={!TOUCH || props.icon ? delta().trend : undefined}>
                {(trend) => (
                  <View testID={props.testID ? `${props.testID}-trend` : undefined} class={TOUCH ? 'h-5 justify-center' : 'h-4 justify-center'}>
                    <TrendIcon testID={props.testID} name={TREND_ICON[trend()]} size={12} color={INK_TEXT[deltaInk(delta())]} />
                  </View>
                )}
              </If>
              <Text testID={props.testID ? `${props.testID}-delta` : undefined} class={`shrink min-w-0 ${TEXT_SIZE.small} ${TOUCH ? '' : 'font-medium'} tabular-nums`} classList={toneClass()}>
                {delta().label}
              </Text>
            </View>
          )}
        </If>
      </View>
      <If when={props.extra && props.extra.length > 0 ? props.extra : undefined}>
        {(extra) => (
          <>
            <Divider class="my-3" />
            <View style={{ gap: themedGap(8) }}>
              <Each of={extra()} key={(item) => item.label}>
                {(item) => (
                  <View testID={item().testID} class="flex-row items-center justify-between" style={{ gap: themedGap(8) }}>
                    <StatLabel label={item().label} help={item().help} testID={item().testID} />
                    <ExtraValue item={item()} class={TEXT_SIZE.small} pressable={pressable()} />
                  </View>
                )}
              </Each>
            </View>
          </>
        )}
      </If>
      <If when={props.note}>
        <Text class={`mt-2 ${TEXT_SIZE.caption} text-muted-foreground`}>{props.note}</Text>
      </If>
    </View>
  )
}
