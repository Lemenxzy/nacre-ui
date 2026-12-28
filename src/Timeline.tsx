import { Text, View, computed, signal, untracked } from 'nsh'
import type { JSX, Signal } from 'nsh'
import { Button } from './Button'
import { Icon } from './Icon'
import { Tag } from './Tag'
import type { TagTone } from './Tag'
import { TEXT_SIZE, TOUCH } from './textSize'
import { estimateTextWidth } from './HelpTip'
import { fullText } from './fullText'
import { uiText } from '../text'

/** 节点圆点的颜色：default 次要字色；strong 主题强调色 brand-strong（最新一条 / 当前进展，带出主题，对白底 ≥ 3:1，component-standard §15 D3）；muted 三级字色；subtle 空心圈（control-border 描边，对底 ≥ 3:1；不抢眼的历史，靠空心而不是浅色区分）；success / warning / destructive 状态，success 和步骤的 done 是同一种绿。
 * 步骤类（审批流程）：done 已完成（实心成功色圆 + 勾）；current 当前所处（品牌色细环 + 实心点，读屏报当前步骤）；end 流程终点（空心圈）；failed 驳回 / 终止（实心危险色圆 + 叉）。四者 14 见方，用了任一个时整列圆点按 14 宽居中，其余圆点不变 */
export type TimelineMarker = 'default' | 'strong' | 'muted' | 'subtle' | 'success' | 'warning' | 'destructive' | 'done' | 'current' | 'end' | 'failed'

/** 首行的小标签（当前节点的耗时「已等待 3 小时」）：紧跟在 title 后面、同一条中线；没有 title 时跟在正文后面 */
export type TimelineTag = { label: string; tone?: TagTone; testID?: string }

export type TimelineItem = {
  id: string
  /** 时间（已格式化），12pt 灰字；timePlacement 决定在正文上方一行还是圆点左侧一列 */
  time?: string
  marker?: TimelineMarker
  /** 首行标题（步骤名）：给了就排在第一行、tag 紧跟其后，content 排在它下面；纯文字按 12pt 前景色排，要换色时传 JSX */
  title?: JSX.Element | string
  /** 正文；纯文字按 12pt 前景色排，要多行、标签、强调时传 JSX（首行用 text-small 和圆点对齐）。有 title 时可省 */
  content?: JSX.Element | string
  /** 正文首行的行高，默认 16，手机 20（text-small 一行）；首行里有 20 高的标签这类更高的内容时给实际行高，圆点与时间按它居中。时间在上方时不用 */
  firstLineHeight?: number
  /** 进行中 / 当前所处的节点：圆点外加一圈同色细环，读屏报当前步骤（current: step） */
  current?: boolean
  /** 首行标签，紧跟在标题后面 */
  tag?: TimelineTag
  /** 横排时这一步到下一步的连线中间的说明（两步相隔多久）；竖排不用 */
  gap?: string
  testID?: string
}

export type TimelineProps = {
  /** 从上到下的顺序由调用方排（最新在顶或在底） */
  items: readonly TimelineItem[]
  /** sm（默认）：右栏，圆点与正文间 8、节点间 10；md：详情面板，间 12、节点间 12 */
  size?: 'sm' | 'md'
  /** 时间放哪：top（默认）在正文上方一行；start 在圆点左侧一列（右对齐、等宽数字，同后台操作日志的行为时间线），圆点、时间、正文首行在同一条中线上 */
  timePlacement?: 'top' | 'start'
  /** start 时时间列的宽：不给就取各项时间里最宽的（量出来的，不估） */
  timeWidth?: number
  /**
   * 超过这么多条就折起来：只排前 N 条，下面一行「展开其余 M 条」，展开后同一处变「收起」（工单处理记录、行为时间线）。
   * 折起时第 N 条下面不画连线。不给不折
   */
  collapseAfter?: number
  /**
   * 最后一项下面还有：照样画向下的连线、留出两项之间的间距，和下一个 `Timeline` 接上。分页加载时最后一页到了再去掉；
   * 虚拟列表一行放一个只有一项的 `Timeline` 时，除了最后一行都给。时间列和圆点列各行要一样宽，线才对得上：
   * 时间在左时给同一个 `timeWidth`，步骤类圆点（done / current / end / failed）和普通圆点不混用。
   * 只管竖排；超过 `collapseAfter` 能折起时下面是切换行，不起作用
   */
  continues?: boolean
  /** 折叠时一开始是否展开，默认否 */
  defaultExpanded?: boolean
  /** 展开 / 收起切换时回调 */
  onExpandedChange?: (expanded: boolean) => void
  /**
   * horizontal：从左到右的步骤条（开户进度、转仓阶段）。圆点与标题在一行，content 排在标题下面、和标题左缘对齐；
   * 连线到达的一步（marker success / done）画成功色，其余发丝灰。没给 content 时标题就是步骤名：到达的前景色、
   * 未到（subtle / end / muted）灰；给了 content 时标题是小标签（灰），值在下面。time、timePlacement、collapseAfter、continues、size 只管竖排
   */
  orientation?: 'vertical' | 'horizontal'
  /** 横排连线：fill（默认）撑满步骤间的空白，可带 gap 说明；compact 每段 20 宽、放不下就折行（卡片头里的阶段条） */
  connector?: 'fill' | 'compact'
  /** 测试用的标识，挂在整条时间线上；每一条用它自己的 testID */
  testID?: string
}

const STEP_MARKERS: readonly TimelineMarker[] = ['done', 'current', 'end', 'failed']

/** 正文首行（TEXT_SIZE.small）的行高：竖排时圆点在首行里居中 */
const LINE = TOUCH ? 20 : 16
/** 时间（TEXT_SIZE.caption）的行高：时间在上方时圆点在这一行里居中 */
const TIME_LINE = 16
/** 横排每一步的首行高 */
const STEP_LINE = 20

const STEP_CLASS: Partial<Record<TimelineMarker, string>> = {
  done: 'w-3.5 h-3.5 rounded-full items-center justify-center bg-success-strong',
  current: 'w-3.5 h-3.5 rounded-full items-center justify-center border-[1.5px] border-brand-strong',
  end: 'w-3.5 h-3.5 rounded-full border border-control-border',
  failed: 'w-3.5 h-3.5 rounded-full items-center justify-center bg-destructive',
}

const DOT: Record<TimelineMarker, string> = {
  default: 'bg-text-secondary',
  strong: 'bg-brand-strong',
  muted: 'bg-text-tertiary',
  subtle: 'bg-transparent border border-control-border',
  // 原色对白底只有 2.4:1、1.9:1（2026-11-27 组件交互复评）：成功用和 done 同一个的 success-strong，警示用状态点色
  success: 'bg-success-strong',
  warning: 'bg-presence-break',
  destructive: 'bg-destructive',
  done: '',
  current: 'bg-brand-strong',
  end: '',
  failed: '',
}

/** 当前项：圆点外 1 的缝、1.5 的同色环，形状上和普通节点分开（原先的 25% 淡光晕对白底只有 1.24:1，看不出来） */
const CURRENT_RING: Record<TimelineMarker, string> = {
  default: 'border-text-secondary',
  strong: 'border-brand-strong',
  muted: 'border-text-tertiary',
  subtle: 'border-control-border',
  success: 'border-success-strong',
  warning: 'border-presence-break',
  destructive: 'border-destructive',
  done: '',
  current: '',
  end: '',
  failed: '',
}

/** 当前项的环：6 的圆点、两侧各 1 的缝、1.5 的环，共 11，比 10 宽的列每边出去 0.5，圆点、环、连线仍是一条中线 */
const RING = { width: 11, height: 11, top: -0.5, left: -0.5 }
/** 步骤类 current 的点：14 的圆环里留同样 1 的缝 */
const STEP_DOT = { width: 9, height: 9 }

/** 标签 18 高，放进首行高（16）的槽里居中：首行不被撑高，圆点仍对齐首行中线 */
function StepTag(props: { tag: TimelineTag; height: number }) {
  return (
    <View class="shrink-0 justify-center" style={{ height: props.height }}>
      <Tag testID={props.tag.testID} label={props.tag.label} tone={props.tag.tone ?? 'warning'} variant="soft" />
    </View>
  )
}

function Marker(props: { marker: TimelineMarker; current: boolean; testID?: string }) {
  const step = () => STEP_CLASS[props.marker]
  return (
    <If
      when={step()}
      else={
        <View testID={props.testID} class="w-2.5 h-2.5 items-center justify-center">
          <If when={props.current}>
            <View class={`absolute rounded-full border-[1.5px] ${CURRENT_RING[props.marker]}`} style={RING} />
          </If>
          <View class={`w-1.5 h-1.5 rounded-full ${DOT[props.marker]}`} />
        </View>
      }
    >
      <View testID={props.testID} class={step()}>
        {/* 勾和叉用页面底色：深色主题的绿、红偏亮，白字只有 2.2:1，深字 ≥ 4.5:1 */}
        <If when={props.marker === 'done'}>
          <Icon name="check" size={12} color="background" />
        </If>
        <If when={props.marker === 'failed'}>
          <Icon name="close" size={12} color="background" />
        </If>
        <If when={props.marker === 'current'}>
          <View class={`rounded-full ${DOT.current}`} style={STEP_DOT} />
        </If>
      </View>
    </If>
  )
}

const reachedMarker = (marker: TimelineMarker) => marker === 'success' || marker === 'done'
const pendingMarker = (marker: TimelineMarker) => marker === 'subtle' || marker === 'end' || marker === 'muted'

/** 横排 fill 连线：间隔说明两侧各至少留这么长的线，没有说明时整段至少 32 */
const MIN_LINE = 8
/** 连线左右的外边距（mx-3） */
const CONNECTOR_MARGIN = 12

/**
 * 横排步骤条：圆点 + 标题（+ tag）一行，content 在下，没有标题时 content 就在圆点这一行；连线在两步之间（fill 撑满并可带 gap 说明，compact 定宽 20、可折行）。
 * compact 折行时连线与它后面那一步是一个整体一起换行，不会单独剩一段横线在行首或行尾。
 * fill 在容器放不下（手机宽度）时自动退成折行排法：连线收成短线、说明留在线中间，和后一步一起换行，不溢出容器
 */
function HorizontalTimeline(props: TimelineProps) {
  const fill = () => (props.connector ?? 'fill') === 'fill'
  const steps = computed(() => props.items.some((item) => item.marker !== undefined && STEP_MARKERS.includes(item.marker)))
  const column = () => (steps() ? 14 : 10)
  const width = signal(0)
  const stepWidths = signal<Record<string, number>>({})
  const measure = (id: string, w: number) => {
    if (untracked(stepWidths)[id] !== w) stepWidths.update((all) => ({ ...all, [id]: w }))
  }
  // fill 要的最小宽：各步原宽 + 每段连线的最小宽（外边距 + 说明 + 两侧最短线；没有说明时 32）。量齐了才判断
  const required = computed(() => {
    const widths = stepWidths()
    if (props.items.some((item) => widths[item.id] === undefined)) return 0
    return props.items.reduce((sum, item, i) => {
      const own = widths[item.id] ?? 0
      if (i === 0) return sum + own
      const gap = props.items[i - 1]?.gap
      const line = gap ? estimateTextWidth(gap, TOUCH ? 14 : 12) + 2 * 8 + 2 * MIN_LINE : 32
      return sum + own + 2 * CONNECTOR_MARGIN + line
    }, 0)
  })
  const wrapped = () => fill() && width() > 0 && required() > width() + 0.5
  const spread = () => fill() && !wrapped()
  return (
    <View testID={props.testID} role="list" class="flex-row items-start" classList={{ 'flex-wrap gap-y-2': !spread() }} onLayout={(e) => width.set(e.bounds.size.width)}>
      <Each of={props.items} key={(item) => item.id}>
        {(item, index) => {
          const marker = () => item().marker ?? 'default'
          const line = () => (reachedMarker(marker()) ? 'bg-success-strong' : 'bg-border')
          const gap = () => (index() > 0 ? props.items[index() - 1]?.gap : undefined)
          const titled = () => item().title !== undefined
          const labelled = () => item().content !== undefined
          const body = () => (
            <If when={typeof item().content === 'string'} else={item().content as JSX.Element}>
              <Text class={`${TEXT_SIZE.small} text-foreground`}>{item().content as string}</Text>
            </If>
          )
          const full = fullText(() => { const title = item().title; return typeof title === 'string' ? title : undefined })
          // 折行排法里只有 fill 退下来的才带说明（compact 本来不放说明）
          const wrapGap = () => (fill() ? gap() : undefined)
          const lineID = (part: string) => (props.testID ? `${props.testID}-line-${index()}-${part}` : undefined)
          const step = () => (
            <View
              testID={item().testID}
              accessibilityState={item().current === true || marker() === 'current' ? { current: 'step' } : undefined}
              class="gap-1"
              classList={{ 'shrink-0': spread(), 'shrink min-w-0': !spread() }}
              onLayout={spread() ? (e) => measure(item().id, e.bounds.size.width) : undefined}
            >
              <View class="min-w-0 flex-row gap-2" classList={{ 'h-5 items-center': titled(), 'items-start': !titled() }}>
                <View class="h-5 shrink-0 items-center justify-center" style={{ width: column() }}>
                  <Marker marker={marker()} current={item().current === true} testID={item().testID ? `${item().testID}-dot` : undefined} />
                </View>
                {/* 没有标题：正文就在圆点这一行，折行时圆点仍对着第一行 */}
                <If when={!titled() && labelled()}>
                  <View class="shrink min-w-0 gap-0.5" style={{ paddingTop: Math.max(0, (STEP_LINE - (item().firstLineHeight ?? LINE)) / 2) }}>{body()}</View>
                </If>
                <If when={typeof item().title === 'string'} else={item().title as JSX.Element}>
                  <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.small}`} tooltip={full.tip()} onTextLayout={full.onTextLayout} classList={{ 'text-muted-foreground': labelled() || pendingMarker(marker()), 'text-foreground': !labelled() && !pendingMarker(marker()) }}>
                    {item().title as string}
                  </Text>
                </If>
                <If when={item().tag}>{(tag) => <StepTag tag={tag() as TimelineTag} height={STEP_LINE} />}</If>
              </View>
              <If when={titled() && labelled()}>
                <View class="min-w-0 gap-0.5" style={{ paddingLeft: column() + 8 }}>{body()}</View>
              </If>
            </View>
          )
          return (
            <If
              when={index() > 0}
              else={step()}
            >
              <If
                when={spread()}
                else={
                  // 折行（compact，或 fill 放不下）：连线和后一步包成一块，折行时一起走；独占一行还放不下时标题截断，不越出容器右缘
                  <View class="shrink min-w-0 flex-row items-start">
                    <View testID={props.testID ? `${props.testID}-connector-${index()}` : undefined} class="shrink-0 mx-2 h-5 flex-row items-center gap-1">
                      <View testID={lineID('a')} class={`h-px ${wrapGap() ? 'w-2' : 'w-5'} ${line()}`} />
                      <If when={wrapGap()}>
                        {(text) => (
                          <>
                            <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>{text()}</Text>
                            <View testID={lineID('b')} class={`h-px w-2 ${line()}`} />
                          </>
                        )}
                      </If>
                    </View>
                    {step()}
                  </View>
                }
              >
                {/* 没有说明时一整段线；有说明时说明两侧各一段，各自至少 8 */}
                <View testID={props.testID ? `${props.testID}-connector-${index()}` : undefined} class="mx-3 h-5 min-w-8 flex-1 flex-row items-center" classList={{ 'gap-2': !!gap() }}>
                  <View testID={lineID('a')} class={`h-px flex-1 ${line()}`} style={gap() ? { minWidth: MIN_LINE } : undefined} />
                  <If when={gap()}>
                    {(text) => (
                      <>
                        <Text class={`${TEXT_SIZE.small} tabular-nums text-muted-foreground`}>{text()}</Text>
                        <View testID={lineID('b')} class={`h-px flex-1 ${line()}`} style={{ minWidth: MIN_LINE }} />
                      </>
                    )}
                  </If>
                </View>
                {step()}
              </If>
            </If>
          )
        }}
      </Each>
    </View>
  )
}

/**
 * 时间轴：只管节点圆点和连线（末项无连线，`continues` 时有），正文由调用方给。圆点停在首行（time 在上方时是时间行，否则是正文首行；
 * timePlacement="start" 时时间在左列，与正文首行同高）的垂直中线上，正文多行时连线跟着拉长。
 */
export function Timeline(props: TimelineProps) {
  // 方向可在挂载后改（按窗口宽度在横排、竖排间切）：两种排法各是一棵树，换方向时整棵换；展开状态放在这一层，切走再切回不丢
  const expanded = signal(untracked(() => props.defaultExpanded === true))
  // 竖排的帮手收第二个参数，不能写成大写开头：开发热重载把大写开头的函数当组件包一层，只传 props（§15 D12）
  return (
    <If when={props.orientation === 'horizontal'} else={verticalTimeline(props, expanded)}>
      {HorizontalTimeline(props)}
    </If>
  )
}

function verticalTimeline(props: TimelineProps, expanded: Signal<boolean>) {
  const md = () => props.size === 'md'
  const start = () => props.timePlacement === 'start'
  const widths = signal<Record<string, number>>({})
  const measure = (id: string, width: number) => {
    if (widths()[id] !== width) widths.update((all) => ({ ...all, [id]: width }))
  }
  const timeColumn = computed(() => Math.ceil(Math.max(0, ...props.items.map((item) => widths()[item.id] ?? 0))))
  const foldable = () => props.collapseAfter !== undefined && props.items.length > props.collapseAfter
  const shown = computed(() => (foldable() && !expanded() ? props.items.slice(0, props.collapseAfter) : props.items))
  const toggle = () => {
    expanded.set(!expanded())
    props.onExpandedChange?.(expanded())
  }
  const steps = computed(() => props.items.some((item) => item.marker !== undefined && STEP_MARKERS.includes(item.marker)))
  const column = () => (steps() ? 14 : 10)
  /** 切换行和正文左缘对齐：时间列（start 时）+ 圆点列 + 间距 */
  const toggleInset = () => (start() ? (props.timeWidth ?? timeColumn()) + (md() ? 12 : 8) : 0) + column() + (md() ? 12 : 8)
  return (
    <View testID={props.testID} role="list">
      <Each of={shown()} key={(item) => item.id}>
        {(item, index) => {
          // 最后一项：下面没有要接的才不画连线
          const last = () => index() === shown().length - 1 && (props.continues !== true || foldable())
          const marker = () => item().marker ?? 'default'
          const line = () => item().firstLineHeight ?? LINE
          const above = () => !start() && !!item().time
          const current = () => item().current === true || marker() === 'current'
          return (
            <View
              testID={item().testID}
              accessibilityState={current() ? { current: 'step' } : undefined}
              class="flex-row"
              classList={{ 'gap-2': !md(), 'gap-3': md() }}
            >
              <If when={start()}>
                <View class="items-end shrink-0" style={props.timeWidth === undefined ? { minWidth: timeColumn() } : { width: props.timeWidth }}>
                  <View testID={item().testID ? `${item().testID}-time` : undefined} class="justify-center" style={{ height: line() }} onLayout={(e) => measure(item().id, e.bounds.size.width)}>
                    <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{item().time ?? ''}</Text>
                  </View>
                </View>
              </If>
              <View class="items-center" style={{ width: column() }}>
                <View class="items-center justify-center" style={{ width: column(), height: above() ? TIME_LINE : line() }}>
                  <Marker marker={marker()} current={item().current === true} testID={item().testID ? `${item().testID}-dot` : undefined} />
                </View>
                <If when={!last()}>
                  <View testID={item().testID ? `${item().testID}-line` : undefined} class="flex-1 w-px mt-0.5 bg-border" />
                </If>
              </View>
              <View class="flex-1 min-w-0 gap-0.5" classList={{ 'pb-2.5': !last() && !md(), 'pb-3': !last() && md() }}>
                <If when={above()}>
                  <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{item().time ?? ''}</Text>
                </If>
                <If when={item().title !== undefined}>
                  <View class="flex-row items-center gap-2" style={{ minHeight: line() }}>
                    <View class="shrink min-w-0">
                      <If when={typeof item().title === 'string'} else={item().title as JSX.Element}>
                        <Text class={`${TEXT_SIZE.small} text-foreground`}>{item().title as string}</Text>
                      </If>
                    </View>
                    <If when={item().tag}>{(tag) => <StepTag tag={tag()} height={line()} />}</If>
                  </View>
                </If>
                <If when={item().content !== undefined}>
                  <View class="flex-row gap-2">
                    <View class="min-w-0" classList={{ 'flex-1': item().title !== undefined || !item().tag, shrink: item().title === undefined && !!item().tag }}>
                      <If when={typeof item().content === 'string'} else={item().content as JSX.Element}>
                        <Text class={`${TEXT_SIZE.small} text-foreground`}>{item().content as string}</Text>
                      </If>
                    </View>
                    <If when={item().title === undefined && item().tag}>{(tag) => <StepTag tag={tag() as TimelineTag} height={above() ? LINE : line()} />}</If>
                  </View>
                </If>
              </View>
            </View>
          )
        }}
      </Each>
      <If when={foldable()}>
        <View class="flex-row pt-1.5" style={{ paddingLeft: toggleInset() }}>
          <Button
            testID={props.testID ? `${props.testID}-toggle` : undefined}
            size="inline"
            variant="subtle"
            trailingIcon={expanded() ? 'chevron-up' : 'chevron-down'}
            expanded={expanded()}
            onPress={toggle}
          >
            {expanded() ? uiText('ui.common.collapse') : uiText('ui.timeline.show_more', [props.items.length - (props.collapseAfter ?? 0)])}
          </Button>
        </View>
      </If>
    </View>
  )
}
