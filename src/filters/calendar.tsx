import { estimateTextWidth } from '../HelpTip'
import { Text, View, announce, cleanup, computed, effect, keymap, screenReaderEnabled, signal, untracked, windowSize } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Calendar } from 'nsh/base'
import { TimeField } from '../TimeField'
import type { CalendarEntry, CalendarValue } from 'nsh/base'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { PopoverInitialFocus } from '../Popover'
import { FOCUS_RING, POINTER } from '../motion'
import { SelectMenu } from '../SelectMenu'
import { SelectTrigger } from '../SelectTrigger'
import { uiText } from '../../text'
import { TRANSITION } from '../motionTokens'
import { TEXT_SIZE } from '../textSize'

const CELL = 28
const CELL_GAP = 4
const MONTH_WIDTH = 7 * CELL + 6 * CELL_GAP
const MONTH_GAP = 16

const listOf = (key: 'ui.calendar.weekdays' | 'ui.calendar.months') => uiText(key).split(',')

export const monthTitle = (year: number, month: number) => uiText('ui.calendar.month_title', [year, listOf('ui.calendar.months')[month - 1] ?? String(month)])

const firstDayOfWeek = () => Number(uiText('ui.calendar.first_day')) || 0

/** 弹层左右各 12 内边、离窗口边至少 16：放得下两个月才并排 */
export const monthsThatFit = () => (windowSize().width >= 2 * MONTH_WIDTH + MONTH_GAP + 2 * 12 + 2 * 16 ? 2 : 1)

// 今天的环画在日期格里面那个 28 的方块上（renderItem），不画在 itemClass 的外层格子上：外层格子比方块宽，
// 今天又是选中的端点时，环会从实色方块两侧露出来，读成描边重影（2026-12-03 用户截图）。环用绝对定位的一层，不撑高那一周
// Calendar 的 itemClass 对箭头、标题、星期、日期一视同仁，尺寸交给 renderItem 的内容，不在 itemClass 里写宽高
// 日期格是方向键走的网格（同菜单行）：按下不缩放，只给键盘焦点环
const ITEM_CLASS = `${TRANSITION.color} ${POINTER} group rounded-(--r-detail-md) items-center justify-center hover:bg-hover-tint data-range-middle:bg-selected-tint data-range-start:bg-brand-strong data-range-end:bg-brand-strong disabled:opacity-40 disabled:bg-transparent ${FOCUS_RING}`
const SINGLE_ITEM_CLASS = `${ITEM_CLASS} selected:bg-brand-strong`
const DAY_TEXT =
  `${TEXT_SIZE.body} tabular-nums text-popover-foreground group-data-outside:text-text-tertiary group-data-range-start:text-brand-foreground group-data-range-end:text-brand-foreground`

/** 区间由调用方自己画时，每一天是端点、区间内还是悬停预览 */
type DayPaint = 'edge' | 'inside' | 'preview' | null

function CalendarItem(props: { entry: CalendarEntry; multiMonth: boolean; range: boolean; unavailable: boolean; drawn: boolean; focusReached: boolean; paint?: (date: string) => DayPaint; onHover?: (date: string | null) => void }) {
  const e = props.entry
  switch (e.kind) {
    case 'previous':
    case 'next':
      return (
        <View class="w-7 h-7 items-center justify-center">
          <Icon name={e.kind === 'previous' ? 'chevron-left' : 'chevron-right'} size={16} color="muted-foreground" />
        </View>
      )
    case 'monthToggle':
      return <Text class={`h-7 px-1.5 ${TEXT_SIZE.body} leading-7 font-semibold text-popover-foreground tabular-nums`}>{props.multiMonth ? monthTitle(e.year, e.month) : listOf('ui.calendar.months')[e.month - 1]}</Text>
    case 'yearToggle':
      return <Text class={`h-7 px-1.5 ${TEXT_SIZE.body} leading-7 font-semibold text-popover-foreground tabular-nums`}>{String(e.year)}</Text>
    case 'weekday':
      return <Text class={`w-7 h-7 text-center leading-7 ${TEXT_SIZE.caption} font-medium text-text-tertiary`}>{listOf('ui.calendar.weekdays')[e.value] ?? ''}</Text>
    case 'month':
      return <Text class={`h-7 px-2 leading-7 ${TEXT_SIZE.small} text-popover-foreground`}>{listOf('ui.calendar.months')[e.value - 1] ?? String(e.value)}</Text>
    case 'year':
      return <Text class={`h-7 px-2 leading-7 ${TEXT_SIZE.small} tabular-nums text-popover-foreground`}>{String(e.value)}</Text>
    default:
      const paint = () => e.date && !props.unavailable ? props.paint?.(e.date) : null
      return (
        <>
          <If when={props.drawn}>
            <Text
              class={`w-7 h-7 rounded-(--r-detail-md) text-center leading-7 ${DAY_TEXT}`}
              classList={{
                'bg-brand-strong text-brand-foreground': paint() === 'edge',
                'bg-selected-tint': paint() === 'inside',
                'bg-hover-tint': paint() === 'preview',
                'text-muted-foreground': props.unavailable,
                'group-selected:text-brand-foreground': !props.paint && !props.range,
              }}
              onMouseEnter={() => props.onHover?.(props.unavailable ? null : e.date ?? null)}
            >{String(e.value)}</Text>
            {/* 今天：1pt 环，和实色方块同一个框；已是选中端点（实色底）时不画，实色已经说明了它 */}
            {e.today ? (
              <View
                class="absolute inset-0 rounded-(--r-detail-md) border"
                // 单选日历的选中底在外层格子上（selected:），那时环同样让位
                classList={{ 'opacity-0': paint() === 'edge', 'border-ring group-selected:border-transparent': !props.paint && !props.range, 'border-ring': !!props.paint || props.range }}
                style={{ pointerEvents: 'none' }}
              />
            ) : null}
          </If>
          {/* 焦点环等键盘焦点进了日历再建：两个月有七十格，打开那一帧少建一百多个视图 */}
          <If when={props.focusReached}>
            <View class="absolute inset-0 rounded-(--r-detail-md) border-[1.5px] border-ring opacity-0 group-focus-visible:opacity-100" style={{ pointerEvents: 'none' }}>
              <View class="absolute inset-0 rounded-(--r-detail-sm) border border-popover" />
            </View>
          </If>
        </>
      )
  }
}

export type CalendarSkinProps = {
  testID?: string
  range?: boolean
  value: CalendarValue
  numberOfMonths?: number
  /** 最晚可选的日期 `YYYY-MM-DD`，之后的日子置灰、不可点 */
  maxDate?: string
  /** 区间自己画（DateRangeEditor）：给了就不用 Calendar 的选中样式 */
  paint?: (date: string) => DayPaint
  onHoverDate?: (date: string | null) => void
  onChange: (value: CalendarValue) => void
}

/** 记录页日历的统一皮：标题单行「2026年10月 / Oct 2026」、本地化星期缩写与周起始、28 见方日期格（固定 7 列，间距 4）、今天描边、选中 brand-strong、区间内 selected-tint、邻月 muted */
export function SkinnedCalendar(props: CalendarSkinProps) {
  const focusReached = signal(false)
  // 两个月并排时日期晚一帧画：先出格子，七十段文字放下一帧，免得都挤在打开那一帧。行高写在 rowClass 上，画上文字时不跳动
  const daysDrawn = signal(untracked(() => (props.numberOfMonths ?? 1) === 1))
  if (!untracked(daysDrawn)) {
    const frame = requestAnimationFrame(() => daysDrawn.set(true))
    cleanup(() => cancelAnimationFrame(frame))
  }
  return (
    <Calendar
      testID={props.testID}
      onFocusIn={() => focusReached.set(true)}
      range={props.range}
      numberOfMonths={props.numberOfMonths ?? 1}
      firstDayOfWeek={firstDayOfWeek()}
      previousAccessibilityLabel={uiText('ui.calendar.previous')}
      nextAccessibilityLabel={uiText('ui.calendar.next')}
      disabledMatcher={props.maxDate ? { after: props.maxDate } : null}
      value={props.value}
      onChange={(e) => props.onChange(e.value)}
      headerClass="flex-row items-center justify-between h-7 mb-1"
      bodyClass="flex-row gap-4"
      monthClass="gap-1"
      rowClass="flex-row gap-1 min-h-7"
      itemClass={props.range || props.paint ? ITEM_CLASS : SINGLE_ITEM_CLASS}
      renderItem={(entry) => (
        <CalendarItem
          entry={entry}
          multiMonth={(props.numberOfMonths ?? 1) > 1}
          range={props.range === true}
          unavailable={!!props.maxDate && !!entry.date && entry.date > props.maxDate}
          drawn={daysDrawn()}
          focusReached={focusReached()}
          paint={props.paint}
          onHover={props.onHoverDate}
        />
      )}
    />
  )
}

export type DatePreset = { id: string; label: string; value: string }

export type DateRangeEditorProps = {
  testID: string
  /** `start,end`：日期 `YYYY-MM-DD`，带时间时 `YYYY-MM-DD HH:mm` */
  value: string
  withTime?: boolean
  /** 带时间时的粒度：`hour` 只取整点（`HH:00`），结束默认 23:00 */
  granularity?: 'minute' | 'hour'
  /** 最晚可选的日期 `YYYY-MM-DD`，之后的日子置灰 */
  maxDate?: string
  /** 草稿（同 `value` 的格式）不合法时「应用」置灰 */
  isValid?: (draft: string) => boolean
  /** 空数组时不渲染快捷区间一行 */
  presets: readonly DatePreset[]
  onApply: (value: string | undefined) => void
  footnote?: JSX.Element
}

const HOURS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00`)

const datePart = (part: string | undefined) => (part ?? '').trim().slice(0, 10)
const timePart = (part: string | undefined, fallback: string) => (part ?? '').trim().slice(11, 16) || fallback
const toHour = (time: string) => `${time.slice(0, 2)}:00`
const dayCount = (start: string, end: string) => Math.round((Date.parse(`${end}T00:00:00`) - Date.parse(`${start}T00:00:00`)) / 86_400_000) + 1

type Side = 'start' | 'end'

/** 日期框里一个完整日期（YYYY-MM-DD，12 号等宽数字）要的宽，估宽偏窄留一成 */
const DATE_TEXT_WIDTH = Math.ceil(estimateTextWidth('2026-12-30', 12) * 1.1)

function TimeControl(props: { testID: string; label: string; value: string; hourly: boolean; onChange: (time: string) => void }) {
  return (
    <If
      when={props.hourly}
      else={
        <TimeField testID={props.testID} accessibilityLabel={props.label} value={props.value} onChange={props.onChange} />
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
        trigger={<SelectTrigger testID={props.testID} class="w-21" accessibilityLabel={props.label} value={props.value} />}
      />
    </If>
  )
}

/**
 * 时间范围选择器（参照 Linear / Airbnb / Ant Design RangePicker）：
 * 顶部「开始 | 结束」两个端点，正在定的那一端描焦点环；第一下点日历定开始、立刻上色并切到结束，指针移动时预览到指针的区间，第二下定结束；
 * 点在开始之前就换成新的开始；点端点框可以单独改那一端。带时间时端点旁是时间（整点用小时下拉）。底部「共 N 天」与「清空 / 应用」
 */
export function DateRangeEditor(props: DateRangeEditorProps) {
  const registerInitialFocus = PopoverInitialFocus()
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
  const draft = computed(() => {
    const s = start()
    const e = end()
    if (!s || !e) return undefined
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
    if (!registerInitialFocus || !focused || (focused === 'clear' && draft())) return
    return focused === 'first'
      ? keymap.bind({ 'shift+tab': () => (untracked(draft) ? applyRef : clearRef)?.focus() }, { when: 'always' })
      : keymap.bind({ tab: () => (props.presets.length ? firstPreset : startRef)?.focus() }, { when: 'always' })
  })

  const endpoint = (side: Side) => {
    const date = () => (side === 'start' ? start() : end())
    const label = () => uiText(side === 'start' ? 'ui.calendar.range_start' : 'ui.calendar.range_end')
    return (
      <View class="flex-1 min-w-0 flex-row items-center gap-1.5">
        <View
          role="button"
          ref={side === 'start' ? (node) => { startRef = node; registerInitialFocus?.(node) } : undefined}
          onFocus={() => { if (side === 'start' && !props.presets.length) edge.set('first') }}
          onBlur={() => edge.set(null)}
          testID={`${props.testID}-${side}`}
          accessibilityLabel={`${label()} ${date() ?? uiText('ui.calendar.pick_date')}`}
          accessibilityState={{ selected: active() === side }}
          onPress={() => {
            editingStartOnly = side === 'start'
            active.set(side)
          }}
          class={`flex-1 min-w-0 h-(--control-h-sm) px-(--field-inset-sm) flex-row items-center gap-1.5 rounded-(--r-detail-md) border bg-background ${TRANSITION.field} ${FOCUS_RING} ${POINTER}`}
          classList={{ 'border-ring ring-2 ring-ring/20': active() === side, 'border-input hover:bg-hover-tint': active() !== side }}
        >
          <Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground`}>{label()}</Text>
          {/* 值至少留一个完整日期的宽：只选了一端时浮层按内容变窄，两个日期框平分后「2026-11-20」会被截成「2026-11-…」；留足后两种状态浮层同宽 */}
          <Text class={`flex-1 truncate ${TEXT_SIZE.small} tabular-nums`} style={{ minWidth: DATE_TEXT_WIDTH }} classList={{ 'text-foreground': !!date(), 'text-muted-foreground': !date() }}>
            {date() ?? uiText('ui.calendar.pick_date')}
          </Text>
        </View>
        <If when={props.withTime}>
          <TimeControl
            testID={`${props.testID}-${side}-time`}
            label={`${label()} ${uiText('ui.calendar.pick_date')}`}
            hourly={hourly}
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
        <View class="flex-row flex-wrap gap-1">
          <Each of={[...props.presets]} key={(preset) => preset.id}>
            {(preset, index) => (
              <View onFocusIn={() => { if (index() === 0) edge.set('first') }} onFocusOut={() => edge.set(null)}>
                <Button
                  viewRef={(node) => { if (index() === 0) firstPreset = node }}
                  testID={`${props.testID}-${preset().id}`}
                  size="sm"
                  variant={props.value === preset().value ? 'outline' : 'ghost'}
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
        <Text accessibilityLiveRegion="polite" testID={`${props.testID}-days`} class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
          {start() && end() ? uiText('ui.calendar.range_days', [dayCount(start()!, end()!)]) : ''}
        </Text>
        <View onFocusIn={() => edge.set('clear')} onFocusOut={() => edge.set(null)}>
          <Button viewRef={(node) => { clearRef = node }} testID={`${props.testID}-clear`} size="sm" variant="ghost" onPress={() => props.onApply(undefined)}>
            {uiText('ui.common.clear')}
          </Button>
        </View>
        <View onFocusIn={() => edge.set('apply')} onFocusOut={() => edge.set(null)}>
          <Button viewRef={(node) => { applyRef = node }} testID={`${props.testID}-apply`} size="sm" variant="primary" disabled={!draft()} onPress={() => props.onApply(draft())}>
            {uiText('ui.common.apply')}
          </Button>
        </View>
      </View>
    </View>
  )
}
