import { estimateTextWidth } from '../HelpTip'
import { useActive } from '../Activity'
import { Text, View, announce, cleanup, computed, effect, keymap, platform, reduceMotion, screenReaderEnabled, signal, untracked } from 'nsh'
import type { JSX, Signal, ViewRef } from 'nsh'
import { Calendar } from 'nsh/base'
import { TimeField } from '../TimeField'
import type { CalendarEntry, CalendarValue } from 'nsh/base'
import { Button } from '../Button'
import { controlPadding, themedRadius } from '../controlMetrics'
import { controlMemory, handFocus } from '../focusMemory'
import { Icon } from '../Icon'
import { useOverlayWindow } from '../overlayWindow'
import { PopoverInitialFocus, PopoverTabWalks } from '../Popover'
import { FOCUS_OUTLINE, POINTER, turnRows } from '../motion'
import type { CalendarTurn } from '../motion'
import { SelectMenu } from '../SelectMenu'
import { SelectTrigger } from '../SelectTrigger'
import { uiText } from '../../text'
import { DURATION, TRANSITION } from '../motionTokens'
import { TEXT_SIZE, TOUCH } from '../textSize'
import { CELL, MONTH_GAP, MONTH_HEIGHT, MONTH_WIDTH, monthsThatFit } from './menuFit'
import { reversedNotice } from './reversed'

export { monthsThatFit } from './menuFit'

const listOf = (key: 'ui.calendar.weekdays' | 'ui.calendar.months') => uiText(key).split(',')

export const monthTitle = (year: number, month: number) => uiText('ui.calendar.month_title', [year, listOf('ui.calendar.months')[month - 1] ?? String(month)])

const firstDayOfWeek = () => Number(uiText('ui.calendar.first_day')) || 0

// Calendar 的 itemClass 对箭头、标题、星期、日期一视同仁，这里只写哪一格都要有的：不可用时变淡；一行里的格子平分这一行的宽，内容自己居中或撑满。
// 尺寸和底色、今天的环、键盘焦点环一律画在内容上（箭头、标题、月份、年份是 Cell，日期是 28 的方块 DAY_BOX）：
// - 外层格子可能比方块宽，今天又是选中的端点时，环会从实色方块两侧露出来，读成描边重影（2026-12-03 用户截图）；
// - 星期那一行不能点，底色写在这里它也会跟着悬停变底；
// - 悬停的类排在选中后面，写在同一层会把选中的实色盖成淡底，白字看不见
const ITEM_CLASS = 'group justify-center disabled:opacity-40'
const MONTH_ARROW = { previous: 'chevron-left', next: 'chevron-right' } as const
/** 单选：选中的那一格是实色 */
const PICKED = { ground: 'group-selected:bg-brand-strong', text: 'group-selected:text-brand-foreground' }
/** 区间：两端实色，中间淡底；只选了一端时，预览到指针那一天 */
const SPAN = {
  ground:
    'group-data-range-middle:bg-selected-tint group-data-range-start:bg-brand-strong group-data-range-end:bg-brand-strong group-data-range-preview-middle:bg-hover-tint group-data-range-preview-start:bg-brand-strong group-data-range-preview-end:bg-brand-strong',
  text: 'group-data-range-start:text-brand-foreground group-data-range-end:text-brand-foreground group-data-range-preview-start:text-brand-foreground group-data-range-preview-end:text-brand-foreground',
  ring: 'group-data-range-start:border-transparent group-data-range-end:border-transparent group-data-range-preview-start:border-transparent group-data-range-preview-end:border-transparent',
}

/** 悬停、按下的淡底 */
const TINT = 'group-hover:bg-hover-tint group-active:bg-selected-tint'
/** 一天的方块。一格只画一段文字，底就是这段文字自己的底：两个月有七十格，每格多包一层就多两百多个挂载项，打开那一帧会掉帧（FINDINGS 421） */
const DAY_BOX = 'self-center w-7 h-7 rounded-(--r-detail-md)'

/** 键盘焦点环：画在内容的边里面，外圈 1.5pt ring、内贴 1pt 浮层底，压在选中的实色方块上也分得出 */
const CellRing = (props: { class: string }) => (
  <View class={`absolute rounded-(--r-detail-md) border-[1.5px] border-ring opacity-0 group-focus-visible:opacity-100 ${props.class}`} style={{ pointerEvents: 'none' }}>
    <View class="absolute inset-0 rounded-(--r-detail-sm) border border-popover" />
  </View>
)

/** 箭头、标题、月份、年份的一格，高 28：选中的底铺在这一层，悬停、按下在上面叠一层淡色（选中的也有反应，字一直看得清），焦点环在最上面。按下不缩放：这是方向键走的网格，同菜单行 */
function Cell(props: { testID?: string; class?: string; ring: boolean; children: JSX.Element }) {
  return (
    <View testID={props.testID} class={`relative h-7 items-center justify-center rounded-(--r-detail-md) ${TRANSITION.color} ${POINTER} ${props.class ?? ''}`}>
      <View class={`absolute inset-0 rounded-(--r-detail-md) ${TRANSITION.color} ${TINT} group-disabled:bg-transparent`} style={{ pointerEvents: 'none' }} />
      {props.children}
      <If when={props.ring}><CellRing class="inset-0" /></If>
    </View>
  )
}

/**
 * 几个月并排时的标题，对着自己那个月居中。原生头部把箭头和标题排成一条，不说这是第几个月：
 * 每个标题把自己的月份记进 `shown`，最晚的那个在最右，其余的右边空出两颗箭头加月间距的宽，正好落到下一个月的同一处
 */
function MonthHeading(props: { year: number; month: number; shown: Signal<number[]> }) {
  const own = props.year * 12 + props.month
  props.shown.update((all) => [...all, own])
  cleanup(() => props.shown.update((all) => all.filter((_, i) => i !== all.indexOf(own))))
  return (
    <Text
      class={`h-7 ${TEXT_SIZE.body} leading-7 text-center font-semibold text-popover-foreground tabular-nums`}
      style={{ width: MONTH_WIDTH - 2 * CELL, marginRight: own === Math.max(...props.shown()) ? 0 : 2 * CELL + MONTH_GAP }}
    >
      {monthTitle(props.year, props.month)}
    </Text>
  )
}

/** 区间由调用方自己画时，每一天是端点、区间内还是悬停预览 */
export type DayPaint = 'edge' | 'inside' | 'preview' | null

function CalendarItem(props: { entry: CalendarEntry; testID?: string; multiMonth: boolean; shown: Signal<number[]>; range: boolean; picked: boolean; unavailable: boolean; drawn: boolean; entered: boolean; focusReached: boolean; onMonth: (month: number) => void; paint?: (date: string) => DayPaint; onHover?: (date: string | null) => void }) {
  const e = props.entry
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  /** 标题里的月份、年份：点了换成月份表、年份表，开着时是打开的淡底 */
  const toggle = (part: string, text: string) => (
    <Cell testID={id(part)} ring={props.focusReached} class="self-center px-1.5 group-selected:bg-selected-tint">
      <Text class={`${TEXT_SIZE.body} font-semibold text-popover-foreground tabular-nums`}>{text}</Text>
    </Cell>
  )
  /** 月份表、年份表里的一格：撑满分到的宽 */
  const option = (part: string, text: string) => (
    <Cell testID={id(part)} ring={props.focusReached} class={PICKED.ground}>
      <Text class={`${TEXT_SIZE.body} tabular-nums text-popover-foreground ${PICKED.text}`}>{text}</Text>
    </Cell>
  )
  switch (e.kind) {
    case 'previous':
    case 'next': {
      const arrow = MONTH_ARROW[e.kind]
      return <Cell ring={props.focusReached} class="self-center w-7"><Icon name={arrow} size={16} color="muted-foreground" /></Cell>
    }
    case 'monthToggle':
      props.onMonth(e.year * 12 + e.month)
      if (props.multiMonth) return <MonthHeading year={e.year} month={e.month} shown={props.shown} />
      return toggle('month', listOf('ui.calendar.months')[e.month - 1] ?? String(e.month))
    case 'yearToggle':
      return toggle('year', uiText('ui.calendar.year', [e.year]))
    case 'weekday':
      return <Text class={`self-center w-7 h-7 text-center leading-7 ${TEXT_SIZE.caption} font-medium text-text-tertiary`}>{listOf('ui.calendar.weekdays')[e.value] ?? ''}</Text>
    case 'month':
      return option(`month-${e.value}`, listOf('ui.calendar.months')[e.value - 1] ?? String(e.value))
    case 'year':
      // 一行五个，只写数字：标题里已经有「2026年」
      return option(`year-${e.value}`, String(e.value))
    default:
      const paint = () => e.date && !props.unavailable ? props.paint?.(e.date) : null
      // 邻月的、不可选的浅一档；用普通类，不用 `group-data-outside:`，免得盖过端点的反色字：月末露出来的下月头几天也会是端点
      const faint = () => e.outside || props.unavailable
      const look = props.paint ? undefined : props.range ? SPAN : PICKED
      const layered = () => !props.unavailable && (props.picked || look === SPAN || paint() === 'edge' || paint() === 'inside')
      return (
        <>
          <If when={props.drawn}>
            <Text
              class={`${DAY_BOX} text-center leading-7 ${TEXT_SIZE.body} tabular-nums ${look?.ground ?? ''} ${look?.text ?? ''}`}
              classList={{
                [TINT]: !props.unavailable && !layered(),
                'bg-brand-strong text-brand-foreground': paint() === 'edge',
                'bg-selected-tint': paint() === 'inside',
                'bg-hover-tint': paint() === 'preview',
                'text-muted-foreground': paint() !== 'edge' && faint(),
                'text-popover-foreground': paint() !== 'edge' && !faint(),
              }}
              onMouseEnter={() => props.onHover?.(props.unavailable ? null : e.date ?? null)}
            >{String(e.value)}</Text>
            {/* 今天：1pt 环，和实色方块同一个框；这一格是实色底时不画，实色已经说明了它 */}
            {e.today ? (
              <View
                class={`absolute ${DAY_BOX} border border-control-border ${props.paint ? '' : props.range ? SPAN.ring : 'group-selected:border-transparent'}`}
                classList={{ 'opacity-0': paint() === 'edge' }}
                style={{ pointerEvents: 'none' }}
              />
            ) : null}
          </If>
          <If when={props.entered}>
            {/* 已经铺了底的日子，悬停、按下的淡底另叠一层：写在数字自己的底上会把端点的实色换掉，白字看不见 */}
            <If when={layered()}><View class={`absolute ${DAY_BOX} ${TINT}`} style={{ pointerEvents: 'none' }} /></If>
            <If when={props.focusReached}><CellRing class={DAY_BOX} /></If>
          </If>
        </>
      )
  }
}

/**
 * 换月：日子那几行朝翻的方向滑 8 加淡入（motion.tsx `turnRows`），星期那一行、标题和箭头不动。首次打开不播，减少动态效果时直接换。
 * 按住翻页键、连着点：上一次还没滑完，后面的都直接换，不然整页一直停在半淡不淡的样子。
 * 原生日历不报换了月，只在画新标题时知道是哪个月：标题每画一次，把月份记进来，比大小就是方向。几个月并排时看最早的那个
 */
function useMonthTurn(shown: Signal<number[]>, multiMonth: () => boolean) {
  const active = useActive()
  const instant = signal(false)
  const from = signal<CalendarTurn>(0)
  let first: number | undefined
  let latest: number | undefined
  let frame: number | undefined
  let painted = false
  let sliding: ReturnType<typeof setTimeout> | undefined
  const reserve = () => {
    clearTimeout(sliding)
    sliding = setTimeout(() => { sliding = undefined }, DURATION.normal)
  }
  let gone = false
  const settle = () => {
    if (gone || latest === undefined) return
    // 连翻时中间的标题可能已经撤了。单月取最后一次，多月只比仍在画的标题
    const months = shown()
    const now = months.length ? Math.min(...months) : latest
    latest = undefined
    const last = first
    first = now
    if (last === undefined || now === last || !untracked(active) || untracked(reduceMotion)) return
    const side = now > last ? 1 : -1
    // 还没画出来的那一帧里又翻：只改朝哪边
    const busy = frame !== undefined || sliding !== undefined
    if (platform.os !== 'web') reserve()
    if (frame !== undefined && !painted) return from.set(side)
    instant.set(busy)
    if (busy) {
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = undefined
      if (platform.os === 'web') reserve()
      from.set(0)
      return
    }
    painted = false
    from.set(side)
    const enter = () => {
      frame = undefined
      from.set(0)
      // 浏览器在提交新样式的下一帧才把过渡时钟置零。只跟绘制时间走，
      // 从点击或提交样式算墙钟都会早放掉一两帧。中断和卸载同样撤掉这个帧回调。
      if (platform.os === 'web') {
        frame = requestAnimationFrame((start) => {
          const release = (time: number) => {
            frame = time - start < DURATION.normal ? requestAnimationFrame(release) : undefined
          }
          frame = requestAnimationFrame(release)
        })
      }
    }
    // Web 上第一次 rAF 仍是同一次绘制。起点先留给浏览器画一帧，再切到终点。
    frame = requestAnimationFrame(() => {
      if (platform.os === 'web') {
        painted = true
        frame = requestAnimationFrame(enter)
      } else enter()
    })
  }
  const stop = () => {
    clearTimeout(sliding)
    sliding = undefined
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
  }
  effect(() => {
    if (active() && !reduceMotion()) return
    stop()
    instant.set(true)
    from.set(0)
  })
  cleanup(() => {
    gone = true
    stop()
  })
  return {
    show(month: number) {
      if (platform.os === 'web' && !multiMonth()) {
        latest = month
        settle()
        return
      }
      if (latest === undefined) queueMicrotask(settle)
      latest = month
    },
    // FINDINGS 514：去掉过渡类时浏览器仍会把旧位移和淡入播完，显式排除这两个属性。
    row: () => instant() ? `opacity-100 translate-x-0 ${platform.os === 'web' ? TRANSITION.color : ''}` : turnRows(from()),
  }
}

export type CalendarSkinProps = {
  /** 日历根节点的测试标识；标题里的月份、年份是 `${testID}-month`、`${testID}-year`，点开后的每一格再加 `-11`、`-2026`。日期格按读屏名找：`label:2026-11-20` */
  testID?: string
  /** 选一段日期；不给时选一天 */
  range?: boolean
  /** 选中的日期 `YYYY-MM-DD`，`range` 时是 `[开始, 结束]`；没选是 null */
  value: CalendarValue
  /** `value` 是空时先显示哪个月，给这个月里的任意一天 `YYYY-MM-DD`；不给是今天那个月。只在打开时读一次 */
  defaultMonth?: string
  /** 并排几个月，默认 1；并排时标题对着各自的月份 */
  numberOfMonths?: number
  /** 最晚可选的日期 `YYYY-MM-DD`，之后的日子置灰、不可点 */
  maxDate?: string
  /** 区间自己画（DateRangeEditor）：给了就不用 Calendar 的选中样式 */
  paint?: (date: string) => DayPaint
  /** 指针停到某一天时调，离开或停在不可选的日子上给 null */
  onHoverDate?: (date: string | null) => void
  /** 选好时调，给出新的 value；`range` 时两端都选好才调 */
  onChange: (value: CalendarValue) => void
}

/** 记录页日历的统一皮：标题单行「2026年10月 / Oct 2026」、本地化星期缩写与周起始、28 见方日期格（固定 7 列，间距 4）、今天描边、选中 brand-strong、区间内 selected-tint、邻月 muted */
export function SkinnedCalendar(props: CalendarSkinProps) {
  const multiMonth = () => (props.numberOfMonths ?? 1) > 1
  const shown = signal<number[]>([])
  // 悬停的淡底等指针进来再建，焦点环等键盘焦点进来再建：两个月有七十格，打开那一帧少建一百多个视图。手机没有悬停，按下要有反应，一开始就建
  const pointerReached = signal<boolean>(TOUCH)
  const focusReached = signal(false)
  // 两个月并排时日期晚一帧画：先出格子，七十段文字放下一帧，免得都挤在打开那一帧。行高写在 rowClass 上，画上文字时不跳动
  const daysDrawn = signal(!untracked(multiMonth))
  if (!untracked(daysDrawn)) {
    const frame = requestAnimationFrame(() => daysDrawn.set(true))
    cleanup(() => cancelAnimationFrame(frame))
  }
  const turn = useMonthTurn(shown, multiMonth)
  return (
    <Calendar
      testID={props.testID}
      onMouseEnter={() => pointerReached.set(true)}
      onFocusIn={() => focusReached.set(true)}
      range={props.range}
      defaultMonth={props.defaultMonth}
      numberOfMonths={props.numberOfMonths ?? 1}
      firstDayOfWeek={firstDayOfWeek()}
      previousAccessibilityLabel={uiText('ui.calendar.previous')}
      nextAccessibilityLabel={uiText('ui.calendar.next')}
      disabledMatcher={props.maxDate ? { after: props.maxDate } : null}
      value={props.value}
      onChange={(e) => props.onChange(e.value)}
      // 宽高都留足：翻到五周的月份、点标题里的月份或年份换成 4 行的月份表、年份表时，浮层不跳
      style={multiMonth() ? undefined : { minWidth: MONTH_WIDTH }}
      headerClass={multiMonth() ? 'flex-row items-center h-7 mb-1' : 'flex-row items-center justify-between h-7 mb-1'}
      bodyClass={multiMonth() ? 'flex-row gap-4' : 'justify-between'}
      bodyStyle={{ minHeight: MONTH_HEIGHT }}
      monthClass="gap-1"
      rowClass={`flex-row gap-1 min-h-7 ${turn.row()}`}
      itemClass={ITEM_CLASS}
      renderItem={(entry) => (
        <CalendarItem
          testID={props.testID}
          entry={entry}
          multiMonth={multiMonth()}
          shown={shown}
          range={props.range === true}
          picked={!!entry.date && entry.date === props.value}
          unavailable={!!props.maxDate && !!entry.date && entry.date > props.maxDate}
          drawn={daysDrawn()}
          entered={pointerReached() || focusReached()}
          focusReached={focusReached()}
          onMonth={turn.show}
          paint={props.paint}
          onHover={props.onHoverDate}
        />
      )}
    />
  )
}

/** 一个快捷区间：label 是按钮上的字，value 同 DateRangeEditor 的 value */
export type DatePreset = { id: string; label: string; value: string }

export type DateRangeEditorProps = {
  /** 根节点的测试标识；两个端点是 `${testID}-start`、`${testID}-end`，时间框再加 `-time`，按钮是 `${testID}-clear`、`${testID}-apply`，快捷区间是 `${testID}-${id}` */
  testID: string
  /** `start,end`：日期 `YYYY-MM-DD`，带时间时 `YYYY-MM-DD HH:mm`；没选是空串。日历先显示开始日那个月 */
  value: string
  /** 两端各带一个时间 */
  withTime?: boolean
  /** 带时间时的粒度：`hour` 只取整点（`HH:00`），结束默认 23:00 */
  granularity?: 'minute' | 'hour'
  /** 最晚可选的日期 `YYYY-MM-DD`，之后的日子置灰 */
  maxDate?: string
  /** 草稿（同 `value` 的格式）不合法时「应用」置灰。结束早于开始不用在这里判断，组件自己拦下并写明原因 */
  isValid?: (draft: string) => boolean
  /** 快捷区间，点一下直接生效；空数组时不出这一行 */
  presets: readonly DatePreset[]
  /** 按「应用」或点快捷区间时调；按「清空」给 undefined */
  onApply: (value: string | undefined) => void
  /** 日历和底部按钮之间的一句说明（「最多查 90 天」） */
  footnote?: JSX.Element
  /** 有没有「清空」；必填的条件给 false @default true */
  clearable?: boolean
}

const HOURS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00`)

const datePart = (part: string | undefined) => (part ?? '').trim().slice(0, 10)
const timePart = (part: string | undefined, fallback: string) => (part ?? '').trim().slice(11, 16) || fallback
const toHour = (time: string) => `${time.slice(0, 2)}:00`
const dayCount = (start: string, end: string) => Math.round((Date.parse(`${end}T00:00:00`) - Date.parse(`${start}T00:00:00`)) / 86_400_000) + 1

type Side = 'start' | 'end'

/** 日期框里一个完整日期（YYYY-MM-DD，12 号等宽数字）要的宽，估宽偏窄留一成 */
const DATE_TEXT_WIDTH = Math.ceil(estimateTextWidth('2026-12-30', 12) * 1.1)

function TimeControl(props: { testID: string; label: string; value: string; hourly: boolean; invalid: boolean; onChange: (time: string) => void }) {
  return (
    <If
      when={props.hourly}
      else={
        <TimeField testID={props.testID} accessibilityLabel={props.label} invalid={props.invalid} value={props.value} onChange={props.onChange} />
      }
    >
      <SelectMenu
        testID={props.testID}
        accessibilityLabel={props.label}
        options={HOURS.map((h) => ({ value: h, label: h }))}
        value={props.value}
        // 不用菜单最小宽 128：内容只要 6+8+16+8+「00:00」34+8+滚动条 10+6 ≈ 96，128 会在右侧空出一大截
        minWidth={100}
        // 日期行的宽是排好的（日期框平分剩下的宽）：时间框保持 84，不按选项加宽去挤日期
        fitTrigger={false}
        searchable={false}
        onChange={(time) => props.onChange(time)}
        trigger={<SelectTrigger testID={props.testID} class="w-21" accessibilityLabel={props.label} invalid={props.invalid} value={props.value} />}
      />
    </If>
  )
}

/**
 * 时间范围选择器（参照 Linear / Airbnb / Ant Design RangePicker）：
 * 顶部「开始 | 结束」两个端点，正在定的那一端铺选中淡底；第一下点日历定开始、立刻上色并切到结束，指针移动时预览到指针的区间，第二下定结束；
 * 点在开始之前就换成新的开始；点端点框可以单独改那一端。带时间时端点旁是时间（整点用小时下拉）。底部「共 N 天」与「清空 / 应用」；
 * 同一天里结束早于开始时，「共 N 天」换成原因，两个时间框的边变红，不能应用
 */
export function DateRangeEditor(props: DateRangeEditorProps) {
  const registerInitialFocus = PopoverInitialFocus()
  /** 这张日历只是面板里的一步（筛选面板第二步）：Tab 照常往外走到「返回」，不在自己里面转 */
  const inPanel = PopoverTabWalks()
  const loops = !!registerInitialFocus && !inPanel
  const clearable = () => props.clearable !== false
  const [start0, end0] = props.value.split(',')
  const hourly = props.granularity === 'hour'
  const snap = (time: string) => (hourly ? toHour(time) : time)
  const start = signal<string | null>(start0 && end0 ? datePart(start0) : null)
  const end = signal<string | null>(start0 && end0 ? datePart(end0) : null)
  const active = signal<Side>('start')
  const hovered = signal<string | null>(null)
  const startTime = signal(snap(timePart(start0, '00:00')))
  const endTime = signal(snap(timePart(end0, hourly ? '23:00' : '23:59')))

  /** 点了「开始」框只改开始：新开始不晚于结束时保留结束；其余情况定开始就清掉旧结束，方便预览新区间 */
  let editingStartOnly = false
  const pick = (date: string) => {
    const s = untracked(start)
    const e = untracked(end)
    if (untracked(active) === 'start' || !s || date < s) {
      start.set(date)
      if (!(editingStartOnly && e && date <= e)) end.set(null)
      editingStartOnly = false
      active.set(untracked(end) ? 'start' : 'end')
    } else {
      end.set(date)
      active.set('start')
    }
    if (screenReaderEnabled()) {
      const from = untracked(start)!
      const to = untracked(end)
      announce(to ? uiText('ui.calendar.range_selected', [from, to]) : uiText('ui.calendar.choose_end', [from]))
    }
  }
  const paint = (date: string): DayPaint => {
    const s = start()
    const e = end()
    if (date === s || date === e) return 'edge'
    if (s && e && date > s && date < e) return 'inside'
    const h = hovered()
    if (active() === 'end' && s && !e && h && h > s && date > s && date <= h) return date === h ? 'edge' : 'preview'
    return null
  }
  /** 同一天里结束时间早于开始时间；日期本身选不出反的 */
  const reversed = computed(() => props.withTime === true && start() !== null && start() === end() && startTime() > endTime())
  const invalid = reversedNotice(reversed).shown
  const draft = computed(() => {
    const s = start()
    const e = end()
    if (!s || !e || reversed()) return undefined
    const value = props.withTime ? `${s} ${startTime()},${e} ${endTime()}` : `${s},${e}`
    return !props.isValid || props.isValid(value) ? value : undefined
  })
  const stacked = () => monthsThatFit() === 1
  let firstPreset: ViewRef | undefined
  let startRef: ViewRef | undefined
  let clearRef: ViewRef | undefined
  let applyRef: ViewRef | undefined
  type Edge = 'first' | 'clear' | 'apply'
  const edge = signal<Edge | null>(null)
  effect(() => {
    const focused = edge()
    // 「应用」还按不了、又没有「清空」时后面没有能停的按钮，不转，走出去就收起
    if (!loops || !focused || (focused === 'clear' && draft()) || (focused === 'first' && !draft() && !clearable())) return
    return focused === 'first'
      ? keymap.bind({ 'shift+tab': () => (untracked(draft) ? applyRef : clearRef)?.focus() }, { when: 'always' })
      : keymap.bind({ tab: () => (props.presets.length ? firstPreset : startRef)?.focus() }, { when: 'always' })
  })

  // 登记「开始」拿没拿到焦点，没拿到就再给（handFocus）
  const window = useOverlayWindow()
  const memory = controlMemory()
  const takeFocus = (node: ViewRef) => {
    startRef = node
    registerInitialFocus?.(node)
    memory.ref(node)
    // 浮层已经开着、这一步才换进来，外层不会再放一次焦点：自己拿（同树形编辑器）
    if (inPanel) handFocus(window, () => node)
  }

  const endpoint = (side: Side) => {
    const date = () => (side === 'start' ? start() : end())
    const label = () => uiText(side === 'start' ? 'ui.calendar.range_start' : 'ui.calendar.range_end')
    return (
      <View class="flex-1 min-w-0 flex-row items-center gap-1.5">
        <View
          role="button"
          ref={side === 'start' ? takeFocus : undefined}
          onFocus={() => {
            if (side !== 'start') return
            memory.onFocus()
            if (!props.presets.length) edge.set('first')
          }}
          onBlur={() => {
            if (side === 'start') memory.onBlur()
            edge.set(null)
          }}
          testID={`${props.testID}-${side}`}
          accessibilityLabel={`${label()} ${date() ?? uiText('ui.calendar.pick_date')}`}
          accessibilityState={{ selected: active() === side }}
          onPress={() => {
            editingStartOnly = side === 'start'
            active.set(side)
          }}
          class={`group flex-1 min-w-0 h-(--control-h-sm) px-(--field-inset-sm) flex-row items-center gap-1.5 rounded-(--r-detail-md) border border-input bg-background ${FOCUS_OUTLINE} ${POINTER}`}
        >
          {/* 悬停、按下、正在改的淡底单独一层，叠在框自己的底上：直接写在框上会把底换掉，浅色里悬停和平常只差 0.022，看不出 */}
          <View
            class={`absolute inset-0 ${TRANSITION.color}`}
            classList={{ 'bg-selected-tint': active() === side, 'group-hover:bg-hover-tint group-active:bg-selected-tint': active() !== side }}
            // 贴着 1pt 描边的内侧，圆角比外框小 1 才同心
            style={{ borderRadius: Math.max(0, themedRadius(8) - 1), pointerEvents: 'none' }}
          />
          <Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground`}>{label()}</Text>
          {/* 值至少留一个完整日期的宽：只选了一端时浮层按内容变窄，两个日期框平分后「2026-11-20」会被截成「2026-11-…」；留足后两种状态浮层同宽 */}
          <Text class={`flex-1 truncate ${TEXT_SIZE.small} tabular-nums`} style={{ minWidth: DATE_TEXT_WIDTH }} classList={{ 'text-foreground': !!date(), 'text-muted-foreground': !date() }}>
            {date() ?? uiText('ui.calendar.pick_date')}
          </Text>
        </View>
        <If when={props.withTime}>
          <TimeControl
            testID={`${props.testID}-${side}-time`}
            label={`${label()} ${uiText('ui.calendar.time')}`}
            hourly={hourly}
            invalid={invalid()}
            value={side === 'start' ? startTime() : endTime()}
            onChange={(time) => (side === 'start' ? startTime : endTime).set(snap(time))}
          />
        </If>
      </View>
    )
  }

  return (
    <View testID={props.testID} class="gap-3">
      <If when={props.presets.length > 0}>
        {/* 没有底的按钮挂出去一个内边距，字和下面的端点框、「共 N 天」对齐 */}
        <View class="flex-row flex-wrap gap-1" style={{ marginLeft: -controlPadding('sm') }}>
          <Each of={[...props.presets]} key={(preset) => preset.id}>
            {(preset, index) => (
              <View onFocusIn={() => { if (index() === 0) edge.set('first') }} onFocusOut={() => edge.set(null)}>
                <Button
                  viewRef={(node) => { if (index() === 0) firstPreset = node }}
                  testID={`${props.testID}-${preset().id}`}
                  size="sm"
                  variant="ghost"
                  pressed={props.value === preset().value}
                  onPress={() => props.onApply(preset().value)}
                >
                  {preset().label}
                </Button>
              </View>
            )}
          </Each>
        </View>
      </If>
      <View class="gap-2" classList={{ 'flex-row items-center': !stacked() }}>
        {endpoint('start')}
        <If when={!stacked()}>
          <Text class={`${TEXT_SIZE.small} text-text-tertiary`}>–</Text>
        </If>
        {endpoint('end')}
      </View>
      <View onMouseLeave={() => hovered.set(null)}>
        <SkinnedCalendar
          testID={`${props.testID}-calendar`}
          // 选中由这里自己画：值恒为空，同一天再点（单日区间）也会报 onChange
          value={null}
          defaultMonth={untracked(start) ?? undefined}
          numberOfMonths={monthsThatFit()}
          maxDate={props.maxDate}
          paint={paint}
          onHoverDate={(date) => hovered.set(date)}
          onChange={(value) => {
            if (typeof value === 'string') pick(value)
          }}
        />
      </View>
      {props.footnote}
      <View class="flex-row items-center gap-2 pt-3 border-t border-border">
        {/* 「应用」点不了的原因写在「共 N 天」的位置：不另起一行，日历不往下跳。桌面用 w-0：原因比天数长，只有一个月宽时折成两行，不把浮层撑宽；手机上是整宽的面板，不用让 */}
        <View class="flex-1 min-w-0 flex-row items-center">
          <Text
            accessibilityLiveRegion="polite"
            testID={`${props.testID}-days`}
            class={`flex-1 ${TOUCH ? 'min-w-0' : 'w-0'} ${TEXT_SIZE.small} tabular-nums`}
            classList={{ 'truncate text-muted-foreground': !invalid(), 'text-destructive-text': invalid() }}
          >
            {invalid() ? uiText('ui.calendar.range_reversed') : start() && end() ? uiText('ui.calendar.range_days', [dayCount(start()!, end()!)]) : ''}
          </Text>
        </View>
        <If when={clearable()}>
          <View onFocusIn={() => edge.set('clear')} onFocusOut={() => edge.set(null)}>
            <Button viewRef={(node) => { clearRef = node }} testID={`${props.testID}-clear`} size="sm" variant="ghost" onPress={() => props.onApply(undefined)}>
              {uiText('ui.common.clear')}
            </Button>
          </View>
        </If>
        <View onFocusIn={() => edge.set('apply')} onFocusOut={() => edge.set(null)}>
          <Button viewRef={(node) => { applyRef = node }} testID={`${props.testID}-apply`} size="sm" variant="primary" disabled={!draft()} onPress={() => props.onApply(draft())}>
            {uiText('ui.common.apply')}
          </Button>
        </View>
      </View>
    </View>
  )
}
