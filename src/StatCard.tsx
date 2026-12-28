import { Text, View, cleanup, context, effect, signal, token, untracked } from 'nsh'
import { marketColors } from './marketColors'
import { Divider } from './Divider'
import { HelpTip, estimateTextWidth, textTooltip } from './HelpTip'
import { IconTip } from './iconTip'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import type { JSX } from 'nsh'
import { Skeleton } from './Skeleton'
import { joinText, uiText } from '../text'
import { EMPTY_VALUE } from './format'
import { FOCUS_RING, POINTER } from './motion'
import { densityStep, themedGap, themedRadius, tileRadius } from './controlMetrics'
import { TILE_CLASS, TILE_SURFACE, tileStyle } from './surface'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { touchCardPadding, touchTextStyle } from './touch/page'
import { present, slot } from './slot'

/**
 * 环比：label 由调用方格式化（「较昨日 +5.0%」），也是读屏全文；trend 是数字的方向，tone 是好坏（越低越好的指标由调用方反过来），给了才上色，同网页版。
 * 托盘式（variant="tray"）把变化拆成两段：胶囊里只放 change（「+5.0%」），后面淡一档跟 caption（「较昨日」）；不给 change 时胶囊放整句 label
 */
/**
 * 环比。tone 两种用法：
 * - good / bad 按好坏上色（变好绿；变差桌面灰、手机红）
 * - rise / fall 按涨跌上色、不看好坏（看板指标条，2026-12-07 定），红绿跟 setMarketColors（默认红涨绿跌）
 */
export type StatDelta = { label: string; trend: 'up' | 'down'; tone?: 'good' | 'bad' | 'rise' | 'fall'; change?: string; caption?: string }

type DeltaInk = 'success' | 'destructive' | 'muted'

/** 环比落到哪种颜色：三种卡（托盘、平面、手机）共用一处 */
function deltaInk(tone: StatDelta['tone']): DeltaInk {
  if (tone === 'rise' || tone === 'fall') {
    const redUp = marketColors() === 'red-up'
    return (tone === 'rise') === redUp ? 'destructive' : 'success'
  }
  if (tone === 'good') return 'success'
  if (TOUCH && tone === 'bad') return 'destructive'
  return 'muted'
}
const INK_TEXT: Record<DeltaInk, 'success-text' | 'destructive-text' | 'muted-foreground'> = {
  success: 'success-text',
  destructive: 'destructive-text',
  muted: 'muted-foreground',
}

export type StatExtra = {
  label: string
  value: string
  help?: string
  /**
   * 这个值为什么是空的（「今日不适用，切换到昨日或近 7 天查看」）：值变淡，悬停值看这句话，读屏跟在值后面念。
   * 不在卡底另起一行：一排卡里只有一张多出一行，其余几张底下就空一行
   */
  note?: string
  testID?: string
}

export type StatCardProps = {
  /**
   * `tile`（默认）：一张平面板，副指标在分隔线下；
   * `tray`：托盘式：凸起的内卡放标题、大数与环比胶囊，下沉的托盘放副指标，主次靠面的高低分开。只在桌面，手机按 tile
   */
  variant?: 'tile' | 'tray'
  title: string
  /** 已格式化的值；加载中不给 */
  value?: string
  help?: string
  delta?: StatDelta
  extra?: StatExtra[]
  /** 值是空占位（--） */
  muted?: boolean
  /**
   * 这个数需要注意时给一句原因（「超过上限 10 个」）：标题前出警示图标，卡片描边换成提醒色。指针停在图标上看原因，手机点图标看；
   * 键盘走到可点的卡上时原因自己弹出，读屏跟在标题后面念。不可点的卡，图标自己能停 Tab，原因由它念。
   * 拼在一起的托盘格没有自己的描边，只出图标；好坏变化用 delta，不用它
   */
  attention?: string
  note?: string
  /** 标题前的着色小图标块（看板指标卡：图标给每张卡一个视觉锚点） */
  icon?: IconName
  /** 迷你图（如 Sparkline）：平面卡放右上、有它时不画趋势方块；托盘格放在数字右边、底边对齐 */
  viz?: JSX.Element
  /** 可点的卡（留言记录的状态切换）：当前项 selected */
  selected?: boolean
  onPress?: () => void
  testID?: string
}

/** 需要注意的原因不在这里：不可点的卡由图标自己念，可点的卡是一个按钮，跟在标题后面一起念 */
const spokenName = (props: StatCardProps) => `${props.title} ${props.value ?? ''}`.trimEnd()

// 绘制与估宽共用间距，切换主题后副指标和迷你图按当前可用宽度重新取舍。
const labelGap = () => themedGap(4, 2)
const extraGap = () => themedGap(16)
const vizGap = () => themedGap(12)
const iconBox = (radius: number) => {
  const size = 28 + 4 * densityStep()
  return { width: size, height: size, borderRadius: themedRadius(radius) }
}

function StatLabel(props: { label: string; help?: string; attention?: string; testID?: string; host?: () => boolean }) {
  return (
    <View class="flex-row items-center shrink min-w-0" style={{ gap: labelGap() }}>
      <If when={props.attention}>
        {(reason) => <IconTip text={reason()} icon="warning" size={14} color="warning-text" placement="top" testID={props.testID ? `${props.testID}-attention` : undefined} host={props.host} />}
      </If>
      <Text style={touchTextStyle('supporting')} class={`shrink truncate ${TEXT_SIZE.small} text-muted-foreground`}>{props.label}</Text>
      <If when={props.help}>{(help) => <HelpTip text={help()} testID={props.testID ? `${props.testID}-help` : undefined} />}</If>
    </View>
  )
}

/** 副指标的值：有 note 时变淡、悬停看原因 */
function ExtraValue(props: { item: StatExtra; class: string }) {
  return (
    <Text
      class={`${props.class} tabular-nums`}
      classList={{ 'text-foreground font-medium': !props.item.note && props.item.value !== EMPTY_VALUE, 'text-muted-foreground font-medium': !!props.item.note, 'text-text-tertiary font-normal': !props.item.note && props.item.value === EMPTY_VALUE }}
      accessibilityLabel={props.item.note ? `${props.item.value} ${props.item.note}` : props.item.value === EMPTY_VALUE ? uiText('ui.common.no_data') : undefined}
      tooltip={textTooltip(props.item.note)}
    >
      {props.item.value}
    </Text>
  )
}

/** 环比胶囊：底是同色 10%、字与箭头是 *-text（浅色底徽标写法，tokens.md）；没有颜色时中性底灰字 */
function DeltaPill(props: { delta: StatDelta; testID?: string }) {
  const ink = () => deltaInk(props.delta.tone)
  return (
    <View class="flex-row items-center gap-(--control-gap-sm) min-w-0">
      <View
        testID={props.testID ? `${props.testID}-trend` : undefined}
        class="flex-row items-center h-5 px-1.5"
        style={{ gap: labelGap(), borderRadius: themedRadius(8) }}
        classList={{ 'bg-success/10': ink() === 'success', 'bg-destructive/10': ink() === 'destructive', 'bg-muted': ink() === 'muted' }}
      >
        <Icon name={props.delta.trend === 'down' ? 'trending-down' : 'trending-up'} size={12} color={INK_TEXT[ink()]} />
        <Text
          testID={props.testID ? `${props.testID}-delta` : undefined}
          class={`${TEXT_SIZE.small} font-medium tabular-nums`}
          classList={{ 'text-success-text': ink() === 'success', 'text-destructive-text': ink() === 'destructive', 'text-muted-foreground': ink() === 'muted' }}
        >
          {props.delta.change ?? props.delta.label}
        </Text>
      </View>
      <If when={props.delta.change !== undefined ? props.delta.caption : undefined}>
        {(caption) => <Text class={`shrink truncate ${TEXT_SIZE.small} text-muted-foreground`}>{caption()}</Text>}
      </If>
    </View>
  )
}

/**
 * 托盘式指标卡：外层是下沉的托盘（muted 底、内边 4），里面一张凸起的卡（tile 的面与投影，圆角比托盘小 4，同心）放标题、大数与环比胶囊；
 * 副指标在托盘上、卡的下面：单独用时竖排「标签 …… 值」，放进 StatCardGroup 且整排放得下时横排。只读，不可点（可点的卡用 tile）
 */
/** 托盘的内边（p-1） */
const TRAY_INSET = 4

type StatGroupState = {
  report: (card: object, fits: boolean | undefined) => void
  columns: () => boolean
  /** 拼接式（joined）：一个面板里分格，格与格之间一根发丝竖线 */
  joined: boolean
  /** 拼接式各格上半（标题、大数、环比）的高：取最高的那格，横线在各格同一高度连成一条 */
  reportTop: (card: object, height: number | undefined) => void
  topHeight: () => number
}
const StatGroup = context<StatGroupState | undefined>(undefined)

export type StatCardGroupProps = {
  children: JSX.Element
  /** 附加类（外边距） */
  class?: string
  testID?: string
  /**
   * 拼接式：一排卡合成一个平面板，格与格之间一根发丝竖线，副指标在一根贯穿的发丝横线下。
   * 比一排托盘卡轻一层（没有托盘、没有内卡），适合页面上主区的第一行指标。卡用 variant="tray" 写，进了 joined 的组按格画
   */
  joined?: boolean
}

/**
 * 一排托盘式指标卡：等高、等宽、间距 --space-panel。同一排的卡用同一种副指标排法（设计四原则的重复），哪种排法下都没有哪张卡底下空一行：
 * - 每张卡的副指标都能一行放下、标签不折不截：全部横排（每项标签在上、值在下，等宽分栏），两项和三项的卡一样高；
 * - 有一张放不下（窄窗口、英文日文的长标签）：全部竖排「标签 …… 值」，项数少的卡把自己的几行在同样的高度里上下分开，首行、末行和旁边的卡对齐
 */
export function StatCardGroup(props: StatCardGroupProps) {
  const fits = signal(new Map<object, boolean>())
  const tops = signal(new Map<object, number>())
  const state: StatGroupState = {
    // 手机上指标卡是各自带圆角和投影的小卡，拼成一块会圆角互顶：拼接式只在桌面生效，手机照常分开排
    joined: untracked(() => props.joined === true) && !TOUCH,
    reportTop: (card, height) =>
      tops.update((map) => {
        if (map.get(card) === height) return map
        const next = new Map(map)
        if (height === undefined) next.delete(card)
        else next.set(card, height)
        return next
      }),
    topHeight: () => Math.max(0, ...tops().values()),
    report: (card, ok) =>
      fits.update((map) => {
        if (map.get(card) === ok) return map
        const next = new Map(map)
        if (ok === undefined) next.delete(card)
        else next.set(card, ok)
        return next
      }),
    columns: () => fits().size > 0 && [...fits().values()].every(Boolean),
  }
  return (
    <StatGroup.Provider value={state}>
      <StatGroupRow testID={props.testID} class={props.class} joined={props.joined === true && !TOUCH} read={() => props.children} />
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
      {/* 拼接式：一个平面板裁掉第一格左边那根竖线（每格都画左边线、往左挪 1pt 压在前一格的右缘上） */}
      <View testID={props.testID} class={`flex-row items-stretch overflow-hidden ${TILE_CLASS} ${props.class ?? ''}`} style={{ ...tileStyle(), borderRadius: tileRadius() }}>
        {props.read()}
      </View>
    </If>
  )
}

/** 托盘与拼接格共用的副指标：放得下时横排（标签在上、值在下，等宽分栏），否则竖排「标签 …… 值」并撑满剩下的高 */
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

/** 托盘格的上半：标题、大数字，环比固定在数字下面一行（各格同一种排法，不随宽度一格并排一格折行）；右边留给迷你图（viz），和环比底边对齐 */
function TrayHead(props: { card: StatCardProps; onValueWidth?: (width: number) => void }) {
  const p = props.card
  return (
    <View class="flex-1 min-w-0">
      <StatLabel label={p.title} help={p.help} attention={p.attention} testID={p.testID} />
      <View class="items-start mt-1.5" style={{ gap: labelGap() }}>
        <If when={p.value !== undefined} else={<Skeleton class="h-10 w-16" />}>
          <Text
            class="text-metric tracking-tight tabular-nums"
            // 空占位（--）用常规字重：半粗的占位在大字号下是一根粗横杠，比数字还抢眼
            classList={{ 'text-foreground font-semibold': p.muted !== true, 'text-text-tertiary font-normal': p.muted === true }}
            accessibilityLabel={p.muted === true ? uiText('ui.common.no_data') : undefined}
            onLayout={(e) => props.onValueWidth?.(e.bounds.size.width)}
          >
            {p.value ?? ''}
          </Text>
        </If>
        <If when={p.delta}>{(delta) => <DeltaPill delta={delta()} testID={p.testID} />}</If>
      </View>
    </View>
  )
}

/** 环比一行要的宽，计入两侧内边距、箭头、文字和当前主题的间距。 */
function deltaWidth(delta: StatDelta | undefined): number {
  if (!delta) return 0
  const pill = 6 + 12 + labelGap() + estimateTextWidth(delta.change ?? delta.label, 12) + 6
  const caption = delta.change !== undefined && delta.caption ? themedGap(6) + estimateTextWidth(delta.caption, 12) : 0
  return pill + caption
}

/**
 * 迷你图放不放得下：数字和环比两行里较宽的那行 + 间距 + 图宽 ≤ 这一格的内容宽才画；放不下就不画（图只看走向，
 * 细读在别处），不让它压在「较昨日」上（2026-12-10 用户截图）。量的是自然宽，画不画都不变，不会来回跳
 */
function useVizFit(props: StatCardProps) {
  const inner = signal(0)
  const valueWidth = signal(0)
  const vizWidth = signal(64)
  const fits = () => inner() === 0 || Math.max(valueWidth(), deltaWidth(props.delta)) + vizGap() + vizWidth() <= inner()
  return { inner, valueWidth, vizWidth, fits }
}

function TrayStatCard(props: StatCardProps) {
  const viz = slot(() => props.viz)
  const fit = useVizFit(props)
  // 对齐：托盘里的文字离托盘外缘 = --space-section，和同页 Card / 平面指标卡的文字同一条竖线；副指标、备注落在托盘上也守这条线
  const inset = () => Number.parseFloat(String(token('space-section'))) - TRAY_INSET
  // 副指标横排要的宽：每栏等宽，按最长的那个标签（加说明图标）算；每张卡把「放不放得下」报给所在的 StatCardGroup，整排一起定
  const group = StatGroup()
  const self = {}
  const width = signal(0)
  const needed = () => {
    const items = props.extra ?? []
    if (items.length === 0) return 0
    const column = Math.max(...items.map((item) => estimateTextWidth(item.label, 12) * 1.04 + (item.help ? 14 + labelGap() : 0)))
    return items.length * column + (items.length - 1) * extraGap() + 2 * (inset() + TRAY_INSET)
  }
  if (group) {
    effect(() => group.report(self, width() > 0 ? needed() <= width() : undefined))
    cleanup(() => group.report(self, undefined))
  }
  const columns = () => group?.columns() === true
  if (group?.joined) {
    const top = signal(0)
    effect(() => group.reportTop(self, top() > 0 ? top() : undefined))
    cleanup(() => group.reportTop(self, undefined))
    const padX = () => inset() + TRAY_INSET
    return (
      // 拼接格：每格画左边发丝线、往左挪 1pt 压在前一格右缘上，第一格那根被面板裁掉（StatGroupRow）
      <View testID={props.testID} accessibilityLabel={spokenName(props)} class="flex-1 min-w-0 -ml-px border-l border-border" onLayout={(e) => width.set(e.bounds.size.width)}>
        {/* 上半各格取最高的那格：横线在各格同一高度连成一条（某格环比折行时也不错位） */}
        <View class="pt-3.5 pb-4" style={{ paddingHorizontal: padX(), minHeight: group.topHeight() || undefined }}>
          <View class="flex-row items-end" style={{ gap: vizGap() }} onLayout={(e) => { top.set(e.bounds.size.height + 30); fit.inner.set(e.bounds.size.width) }}>
            <TrayHead card={props} onValueWidth={(w) => fit.valueWidth.set(w)} />
            <If when={present(viz()) && fit.fits()}>
              <View class="shrink-0" onLayout={(e) => fit.vizWidth.set(e.bounds.size.width)}>{viz() as JSX.Element}</View>
            </If>
          </View>
        </View>
        <If when={props.extra && props.extra.length > 0 ? props.extra : undefined}>
          {(extra) => (
            <>
              <Divider />
              <StatExtras items={extra()} columns={columns()} padX={padX()} />
            </>
          )}
        </If>
        <If when={props.note}>
          <Text class={`pb-2.5 ${TEXT_SIZE.caption} text-muted-foreground`} style={{ paddingHorizontal: padX() }}>{props.note}</Text>
        </If>
      </View>
    )
  }
  return (
    <View testID={props.testID} accessibilityLabel={spokenName(props)} class="flex-1 min-w-0 bg-muted/60 p-1" style={{ borderRadius: themedRadius(14), ...(props.attention ? { boxShadow: `0 0 0 1px ${token('warning') as string}` } : {}) }} onLayout={(e) => width.set(e.bounds.size.width)}>
      <View class={`${TILE_SURFACE} pt-3.5 pb-4`} style={{ ...tileStyle(), borderRadius: themedRadius(10), paddingHorizontal: inset() }}>
        <View class="flex-row items-end" style={{ gap: vizGap() }} onLayout={(e) => fit.inner.set(e.bounds.size.width)}>
          <TrayHead card={props} onValueWidth={(w) => fit.valueWidth.set(w)} />
          <If when={present(viz()) && fit.fits()}>
            <View class="shrink-0" onLayout={(e) => fit.vizWidth.set(e.bounds.size.width)}>{viz() as JSX.Element}</View>
          </If>
        </View>
      </View>
      <If when={props.extra && props.extra.length > 0 ? props.extra : undefined}>
        {(extra) => <StatExtras items={extra()} columns={columns()} padX={inset()} />}
      </If>
      <If when={props.note}>
        <Text class={`pb-2.5 ${TEXT_SIZE.caption} text-muted-foreground`} style={{ paddingHorizontal: inset() }}>{props.note}</Text>
      </If>
    </View>
  )
}

const borderOf = (name: 'foreground' | 'warning' | undefined) => (name ? { borderColor: token(name) as string } : {})

/** 指标卡（照网页版）：标题 12 + 数字 34 tabular，右上趋势方块，副指标在分隔线下；内边 21；小卡的面（ADR 0009）；可点时悬停加淡描边、按下描边再深一档（不缩放），当前项 1pt foreground 描边 */
export function StatCard(props: StatCardProps) {
  if (!TOUCH && props.variant === 'tray') return TrayStatCard(props)
  const viz = slot(() => props.viz)
  // 手机同排几张卡：标题行高度取组里最高的那张（迷你走势图、图标块、趋势块高度不同），大数落在同一条线上
  const group = TOUCH ? StatGroup() : undefined
  const self = {}
  if (group) cleanup(() => group.reportTop(self, undefined))
  // 桌面变差不标红（变差用灰，只有变好上色）；手机保留红色，和右上的趋势方块一致
  const toneClass = () => {
    const ink = deltaInk(props.delta?.tone)
    return { 'text-success-text': ink === 'success', 'text-destructive-text': ink === 'destructive', 'text-muted-foreground': ink === 'muted' }
  }
  /** 可点的卡用键盘拿到焦点：需要注意的原因跟着弹出。鼠标按下也会拿到焦点，那一次不算 */
  const keyboardFocus = signal(false)
  let pointer = false
  /** 描边的颜色：选中最先，其次需要注意；都不是就用卡面自己的 */
  const edge = () => (props.selected === true ? 'foreground' : props.attention ? 'warning' : undefined)
  return (
    <View
      role={props.onPress ? 'button' : undefined}
      testID={props.testID}
      accessibilityLabel={props.onPress && props.attention ? joinText([props.title, props.attention, props.value]) : spokenName(props)}
      accessibilityState={{ selected: props.selected === true }}
      onPress={props.onPress ? () => props.onPress?.() : undefined}
      onPressDown={props.onPress ? () => {
        pointer = true
        keyboardFocus.set(false)
      } : undefined}
      onPressUp={props.onPress ? () => { pointer = false } : undefined}
      onFocus={props.onPress ? () => keyboardFocus.set(!pointer) : undefined}
      onBlur={props.onPress ? () => keyboardFocus.set(false) : undefined}
      // 手机上指标卡多半竖排：flex-1 在竖排里把高度基准压到 0，副指标被截（2026-11-27 手机组件评审）；改成按内容撑高、横排时仍平分多出的宽
      class={`${TOUCH ? 'grow shrink-0 basis-auto p-4' : 'flex-1 p-(--space-section)'} min-w-0 ${TILE_CLASS} ${TRANSITION.color} ${props.onPress ? POINTER : ''}`}
      classList={{
        'border-foreground': props.selected === true,
        // 可点的卡：悬停只加淡描边、按下再深一档（不抬升、不换阴影、不缩放，motion.tsx PRESS），键盘焦点环
        // 不用 hover:bg-<半透明>：tile 底是不透明渐变，会换掉它、透出投影（评分 B7）；悬停与按下都弱于选中（选中是 foreground 描边）
        [FOCUS_RING]: props.onPress !== undefined && props.selected !== true,
      }}
      // 悬停 / 按下的描边也走内联状态样式：类名 hover:border-* 排在 TILE_CLASS 的 dark:border-foreground/10 之后不生效，深色悬停看不出（2026-11-26 组件交互评审）。
      // 由浅到深：静止透明（深色 10%）→ 悬停 text-tertiary → 按下 control-border → 选中 foreground
      hoverStyle={props.onPress && props.selected !== true ? { borderColor: token(props.attention ? 'warning-text' : 'text-tertiary') as string } : undefined}
      activeStyle={props.onPress && props.selected !== true ? { borderColor: token(props.attention ? 'warning-text' : 'control-border') as string } : undefined}
      // 选中边写进内联样式：tileStyle 的深色内联描边会盖掉 border-foreground 类（评分系列 B 第五轮：深色下选中看不出来）
      style={{ ...tileStyle(), ...touchCardPadding(), borderRadius: tileRadius(), ...borderOf(edge()) }}
      // 焦点环和描边之间留 2pt 底色间隙：选中卡聚焦时选中描边仍在、焦点环在外圈，两者同时看得出（原先焦点阴影盖掉了选中描边，2026-11-27 组件交互复评）
      focusVisibleStyle={props.onPress ? {
        ...borderOf(edge()),
        boxShadow: [`0 0 0 2px ${token('background') as string}`, `0 0 0 3.5px ${token('ring') as string}`, tileStyle().boxShadow].filter((v) => v && v !== 'none').join(', '),
      } : undefined}
    >
      {/* 同组各卡的标题行取最高的那张，大数落在同一高度：minHeight 放外层，量里面按内容排的那行（和托盘卡一样），
          内容变矮（去掉小图）时报的高度跟着降，不会被自己的 minHeight 撑住只增不减 */}
      <View style={{ minHeight: group ? group.topHeight() || undefined : undefined }}>
      <View
        testID={props.testID && group ? `${props.testID}-head` : undefined}
        class="flex-row items-start justify-between"
        style={{ gap: themedGap(8) }}
        onLayout={group ? (e) => group.reportTop(self, Math.ceil(e.bounds.size.height)) : undefined}
      >
        <View class="flex-row items-center shrink min-w-0" style={{ gap: themedGap(8) }}>
          <If when={props.icon}>
            {(name) => (
              // 指标图标块：选中态的淡品牌底 + 品牌标记色，每张卡带一点主题，又不抢数值
              <View class="items-center justify-center bg-selection" style={iconBox(10)}>
                <Icon name={name()} size={16} color="selection-indicator" />
              </View>
            )}
          </If>
          <StatLabel label={props.title} help={props.help} attention={props.attention} testID={props.testID} host={props.onPress ? keyboardFocus : undefined} />
        </View>
        <If when={present(viz())}>{viz() as JSX.Element}</If>
        {/* 趋势图标块只在手机上补位；桌面平面板只留环比文字（ADR 0028：不放装饰性图标块） */}
        <If when={TOUCH && !present(viz()) && !props.icon ? props.delta : undefined}>
          {(delta) => (
            <View testID={props.testID ? `${props.testID}-trend` : undefined} class="bg-muted items-center justify-center" style={iconBox(8)}>
              <Icon
                name={delta().trend === 'down' ? 'trending-down' : 'trending-up'}
                size={16}
                color={delta().tone === undefined ? 'foreground' : INK_TEXT[deltaInk(delta().tone)]}
              />
            </View>
          )}
        </If>
      </View>
      </View>
      <View class="flex-row flex-wrap items-center gap-y-0.5 mt-1" style={{ columnGap: themedGap(8) }}>
        <If when={props.value !== undefined} else={<Skeleton class="h-10 w-16" />}>
          <Text style={props.muted ? undefined : touchTextStyle('metric')} class={`${TOUCH ? 'text-m-large' : 'text-metric tracking-tight'} tabular-nums`} classList={{ 'text-foreground': props.muted !== true, 'text-text-tertiary font-normal': props.muted === true, [TOUCH ? 'font-medium' : 'font-semibold']: props.muted !== true }}>
            {props.value ?? ''}
          </Text>
        </If>
        <If when={props.delta}>
          {(delta) => (
            <View class="flex-row items-center" style={{ gap: labelGap() }}>
              {/* 桌面：环比是贴着数字的箭头 + 变化：变好绿色、变差与没有好坏都是淡一档的灰，
                  不用红色吓人，也不再套灰胶囊（2026-12-02 看板改版）。手机上方向由右上的趋势方块表达 */}
              <If when={!TOUCH || props.icon}>
                <View testID={props.testID ? `${props.testID}-trend` : undefined}>
                  <Icon
                    name={delta().trend === 'down' ? 'trending-down' : 'trending-up'}
                    size={12}
                    color={INK_TEXT[deltaInk(delta().tone)]}
                  />
                </View>
              </If>
              <Text testID={props.testID ? `${props.testID}-delta` : undefined} class={`${TEXT_SIZE.small} ${TOUCH ? '' : 'font-medium'} tabular-nums`} classList={toneClass()}>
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
                    <Text class={`${TEXT_SIZE.small} font-medium tabular-nums text-foreground`}>{item().value}</Text>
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
