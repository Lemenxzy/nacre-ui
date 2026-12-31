import { Text, View, cleanup, effect, keymap, signal, untracked } from 'nsh'
import { choiceHeight, fieldPadding } from '../controlMetrics'
import { touchSlopForHeight } from '../style'
import type { JSX, ViewRef } from 'nsh'
import { useActive } from '../Activity'
import { colonOf, labelled } from '../colon'
import { Popover } from '../Popover'
import { InlineChipFit, cardWidth, triggerTextPl, ValueDot, createFieldMenuFit } from './menuFit'
import { Combobox } from '../Combobox'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { textTooltip } from '../HelpTip'
import { fullText } from '../fullText'
import { FOCUS_OUTLINE, FOCUS_OUTLINE_INSET, POINTER } from '../motion'
import { uiText } from '../../text'
import { DateRangeEditor } from './calendar'
import type { DatePreset } from './calendar'
import { MultiEditor, RangeEditor, TextEditor, TreeEditor } from './editors'
import type { EditorProps } from './editors'
import { flattenTree, splitValues } from './options'
import type { FilterField } from './types'
import { TRANSITION } from '../motionTokens'
import { TEXT_SIZE, TOUCH } from '../textSize'
import { usePressBlock } from '../pressArea'

export type FilterChipProps = {
  /** 筛哪个字段、怎么选：类型定编辑器，options 给选项 */
  field: FilterField
  /** 字段值（同 FilterBar 的 values）：多选 / 树形是逗号拼接，区间与日期是 `start,end` */
  value: string
  /** 编辑器浮层是否开着，由调用方管：一排芯片同时只开一个 */
  open: boolean
  /** 点芯片、点外面、按 Esc 时调 */
  onOpenChange: (open: boolean) => void
  /** 编辑器里改了值就调；清空成没有值时给 undefined */
  onChange: (value: string | undefined) => void
  /** 点 ×、焦点在芯片上按 Backspace / Delete 时调 */
  onRemove: () => void
  /** sm 28（默认，筛选栏）/ xs 20（嵌在面板、卡片的一行小字里：右栏记录筛选），内边距与圆角读 xs 结构 token */
  size?: 'xs' | 'sm'
  /** 单选（select）再点已选项清空（onChange(undefined)）；默认再点保持不变 */
  clearOnReselect?: boolean
  /** 禁用（field.disabled）时悬停芯片看到的原因：「先清掉会话状态」这类 */
  disabledReason?: string
  /** 芯片的 testID，默认 `filter-chip-${field.key}`；给了时编辑器是 `${testID}-options` */
  testID?: string
  /** 芯片本体的 ref：调用方要把键盘焦点交回它时用（旁边一枚收走后） */
  viewRef?: (node: ViewRef) => void
}

type Size = NonNullable<FilterChipProps['size']>

/** 两档的几何：xs 高 20（与 Tag / Pill 的行内高度一致）、字 caption；箭头 lane 与 2xs 清除钮同为 16 见方 */
/** 手机档默认可见 32 / 28，视觉高度、圆角随主题，点击区补足 44 */
const TOUCH_FACE: Record<Size, { box: string; radius: string; gap: string; text: string; lane: string; chevron: number; clear: string; maxValue: number }> = {
  sm: { box: 'pr-1', radius: 'rounded-(--r-pill)', gap: 'gap-1', text: `${TEXT_SIZE.small}`, lane: 'w-6 h-6', chevron: 12, clear: '', maxValue: 200 },
  xs: { box: 'pr-0.5', radius: 'rounded-(--r-pill)', gap: 'gap-0.5', text: `${TEXT_SIZE.caption}`, lane: 'w-5 h-5', chevron: 10, clear: '', maxValue: 120 },
}
/**
 * 桌面两档的文字都离芯片左沿 13（描边 1 + 左内边距 triggerTextPl() 12）= 菜单文字离浮层左沿 13（MENU_TEXT_INSET：边 1 + 行区内缩 4 + 行内边距 8）：
 * 空芯片的字段名与选项文字天然在同一条竖线上，浮层不平移（2026-12-09 用户定，原先 sm 11 / xs 7、浮层靠 translate 左移补差）。
 * 左内边距取 field-px − 描边：field-px 与菜单行左右内边距一样不随密度变，任何密度都在同一竖线
 */
const FACE: Record<Size, { box: string; radius: string; gap: string; text: string; lane: string; chevron: number; clear: string; maxValue: number }> = TOUCH ? TOUCH_FACE : {
  sm: { box: 'h-(--control-h-sm) pr-1', radius: 'rounded-(--r-control-sm)', gap: 'gap-1', text: `${TEXT_SIZE.small}`, lane: 'w-5 h-5', chevron: 10, clear: 'right-1.5', maxValue: 220 },
  xs: { box: 'pr-0.5', radius: 'rounded-(--r-control-inner-xs)', gap: 'gap-0.5', text: `${TEXT_SIZE.caption}`, lane: 'w-4 h-4', chevron: 10, clear: 'right-0.5', maxValue: 160 },
}

export { TREE_WIDTH } from './menuFit'

const pad = (n: number) => String(n).padStart(2, '0')
const formatDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const shortDay = (part: string) => part.trim().replace('T', ' ')

/** chip 上「标签：值」的值部分。`brief`：头尾同一年的日期，后一个不再写年份，手机的窄芯片放得下两头 */
export function summarize(field: FilterField, raw: string | undefined, brief = false): string {
  if (!raw) return ''
  switch (field.type) {
    case 'dateRange':
    case 'dateTimeRange': {
      const [start = '', end = ''] = raw.split(',')
      if (!start || !end) return ''
      if (start === end) return shortDay(start)
      const [from, to] = [shortDay(start), shortDay(end)]
      return `${from} – ${brief && /^\d{4}-/.test(to) && from.slice(0, 5) === to.slice(0, 5) ? to.slice(5) : to}`
    }
    case 'select':
      return field.options?.find((o) => o.value === raw)?.label ?? raw
    case 'multi':
    case 'tree': {
      const picked = splitValues(raw)
      const labels = field.type === 'tree' ? flattenTree(field.options) : (field.options ?? [])
      const first = labels.find((o) => o.value === picked[0])?.label ?? picked[0] ?? ''
      return picked.length > 1 ? `${first} +${picked.length - 1}` : first
    }
    case 'intRange': {
      const [min = '', max = ''] = raw.split(',')
      if (min && max) return `${min} – ${max}`
      return min ? `≥ ${min}` : max ? `≤ ${max}` : ''
    }
    default:
      return raw
  }
}

/** 生效的条件在主色淡底上叠的一层：悬停 8%，按下与打开 14%。再深，主色字就不到 4.5∶1 */
export const CHIP_REACT = { rest: `${TOUCH ? '' : 'group-hover/chip:bg-brand/8 '}group-active/chip:bg-brand/14`, open: 'bg-brand/14' }

type ChipFaceProps = {
  field: FilterField
  value: string
  size: Size
  testID: string
  open: boolean
  revealed: boolean
  disabledReason?: string
  onFocus: () => void
  onBlur: () => void
  viewRef: (node: ViewRef) => void
  /** 芯片面的宽（浮层定宽、开着时随布局重新定位） */
  onLayout: (width: number) => void
}

/** 空值只有 1pt 描边、悬停 hover-tint、打开与按下 selected-tint；有值换成主色淡底、淡边、主色字（brand-subtle、brand-subtle-border、brand-text-selected），值加粗，悬停、打开与按下在淡底上再叠一层主色；按下不缩放（弹浮层的触发器只变底色）、键盘焦点环（FOCUS_OUTLINE）/ 禁用 40%。右侧固定 lane 放下拉箭头，可清除的有值芯片在悬停或键盘焦点时箭头淡出、换成清除钮，宽度不变 */
function ChipFace(props: ChipFaceProps) {
  const summary = (brief = TOUCH) => (props.field.summary && props.value ? props.field.summary(props.value) : summarize(props.field, props.value, brief))
  const hint = () => (props.value ? props.field.hint?.(props.value) : undefined)
  const geo = () => FACE[props.size]
  const fit = TOUCH ? InlineChipFit() : undefined
  const date = () => !!fit && !!summary() && (props.field.type === 'dateRange' || props.field.type === 'dateTimeRange')
  const selected = () => {
    if (!fit || !props.value || props.field.render || props.field.summary) return undefined
    if (props.field.type === 'multi' || props.field.type === 'tree') return splitValues(props.value).length
    return props.field.type === 'select' ? 1 : undefined
  }
  const natural = signal(0)
  const short = signal(0)
  const room = () => fit?.room() || Infinity
  const brief = () => selected() !== undefined && natural() > room()
  const smaller = () => (brief() ? short() : natural()) > room() && (brief() || date())
  // 放大字体后，短写也可能比整行宽。数量保留原宽，名称换行，芯片随内容长高。
  const wrap = () => date() || brief() || (!!fit && !summary() && natural() > room())
  const textClass = () => smaller() ? TEXT_SIZE.caption : geo().text
  const label = (compact: boolean) => summary() && !compact ? `${props.field.label}${colonOf(props.field.label)}` : props.field.label
  // 极窄时先换字阶并收紧左右内距，清除钮和整枚的触控范围都不缩小。
  const padding = (small: boolean) => fieldPadding(props.size, small ? 8 : props.size === 'xs' ? 10 : 12)
  const boxClass = (small: boolean) => small ? TOUCH_FACE.xs.box : geo().box
  // 用同样的字阶、字重、点列和清除钮占位量自然宽，不拿已经压窄的值决定能否恢复原文。
  const sample = (compact: boolean, small: boolean, report: (width: number) => void) => {
    const size = () => small ? TEXT_SIZE.caption : geo().text
    const count = () => compact && selected() !== undefined
    return (
      <View class={`shrink-0 flex-row items-center border ${boxClass(small)} ${geo().gap}`} style={{ paddingLeft: padding(small) }}
        onLayout={(e) => report(e.bounds.size.width)}>
        <Text class={`shrink-0 ${size()} text-text-secondary`} style={{ numberOfLines: 1 }}>{label(count())}</Text>
        <If when={summary()}>
          <View class="shrink-0 flex-row items-center gap-2">
            <If when={!count()}><ValueDot field={props.field} value={props.value} testID={`${props.testID}-sample-dot`} /></If>
            <Text class={`shrink-0 ${size()} text-brand-text-selected font-semibold tabular-nums`} style={{ numberOfLines: 1 }}>
              {count() ? selected() : summary()}
            </Text>
          </View>
        </If>
        <View class={`shrink-0 ${props.revealed ? 'w-8' : geo().lane}`} />
      </View>
    )
  }
  const full = fullText(() => summary())
  const disabled = () => props.field.disabled === true
  const block = usePressBlock(disabled)
  return (
    <View
      ref={(node: ViewRef) => {
        block(node)
        props.viewRef(node)
      }}
      onLayout={(e) => props.onLayout(e.bounds.size.width)}
      role="button"
      testID={props.testID}
      accessibilityLabel={labelled(brief() ? `${props.field.label} ${selected()}` : props.field.label, summary(false))}
      accessibilityState={{ expanded: props.open, disabled: disabled() }}
      focusable
      disabled={disabled()}
      tooltip={disabled() ? textTooltip(props.disabledReason) : undefined}
      hitSlop={TOUCH ? touchSlopForHeight(choiceHeight(props.size)) : props.size === 'xs' ? { top: 2, bottom: 2 } : undefined}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
      class={`group/chip max-w-full flex-row items-center ${boxClass(smaller())} ${geo().radius} ${geo().gap} border ${TRANSITION.color} disabled:opacity-40 ${FOCUS_OUTLINE} ${POINTER}`}
      style={TOUCH ? { height: wrap() ? undefined : choiceHeight(props.size), minHeight: wrap() ? choiceHeight(props.size) : undefined, paddingLeft: padding(smaller()) } : {
        paddingLeft: triggerTextPl(),
        height: props.size === 'xs' ? Math.max(20, choiceHeight('xs') - 4) : undefined,
      }}
      classList={{
        // 打开态底色常亮、不挂 hover（NSH 的 hover 是替换底色，打开时指针还在芯片上会把打开底换回悬停底）
        'border-border': !summary(),
        'hover:bg-hover-tint active:bg-selected-tint': !summary() && !props.open,
        'bg-selected-tint': !summary() && props.open,
        'border-brand-subtle-border bg-brand-subtle': !!summary(),
      }}
    >
      <If when={fit}>
        {(host) => (
          <View class="absolute left-0 top-0 w-0 h-0 overflow-hidden" style={{ visibility: 'hidden' }} accessibilityElementsHidden>
            <View class="items-start" style={{ width: 4000 }}>
              {sample(false, false, (width) => {
                natural.set(width)
                if (selected() === undefined && !date()) host().minimum(width)
              })}
              <If when={selected() !== undefined}>{sample(true, false, short.set)}</If>
              <If when={selected() !== undefined || date()}>{sample(true, true, (width) => host().minimum(width))}</If>
            </View>
          </View>
        )}
      </If>
      <If when={summary()}>
        {/* 盖住 1pt 的边，圆角和芯片一样 */}
        <View class={`absolute -left-px -right-px -top-px -bottom-px ${geo().radius} ${TRANSITION.color} ${props.open ? CHIP_REACT.open : disabled() ? '' : CHIP_REACT.rest}`} style={{ pointerEvents: 'none' }} />
      </If>
      {/* 字段名和值按基线对齐：截断的字比不截断的画得高 1（根目录 FINDINGS 220），按中线对齐会一高一低。值往下让的这 1 用 -mb-px 收回来，行高不变、字段名不跟着动 */}
      <View class={`shrink min-w-0 flex-row items-baseline ${geo().gap}`}>
        {/* 有值时字段名和值都是主色字，靠字重分开；没值时字段名自己就是这枚芯片的字，和没选中的页签、侧栏项同一档 */}
        <Text class={`${wrap() ? 'shrink min-w-0' : 'shrink-0'} ${textClass()}`} classList={{ 'text-brand-text-selected': !!summary(), 'text-text-secondary': !summary() }}>
          {label(brief())}
        </Text>
        <If when={summary()}>
          {/* 值是用户数据，超过限宽截断时悬停看全文；浮层开着不出提示，不可用时让位给芯片上的原因（嵌套的提示只出最里面那个） */}
          {/* 限宽放在外层 View：只给 Text 写 max-w 时芯片仍按全文宽度排版，截断后留一大段空白尾巴 */}
          {/* 选项带状态色时值前面有同色的点（同 SelectMenu 的触发器）：点 6 + 间距 8 */}
          <View class={`${brief() ? 'shrink-0' : 'shrink min-w-0'} -mb-px flex-row items-center gap-2`} style={{ maxWidth: fit && (date() || selected() !== undefined) ? undefined : geo().maxValue }}>
            <If when={!brief()}><ValueDot field={props.field} value={props.value} testID={`${props.testID}-value-dot`} /></If>
            <Text testID={`${props.testID}-value`} class={`shrink min-w-0 self-baseline ${textClass()} font-semibold text-brand-text-selected tabular-nums`} classList={{ truncate: !date() && !brief() }} tooltip={props.open || (disabled() && props.disabledReason) ? undefined : hint() ? textTooltip(hint()) : full.tip()}
              // 按实际排出来的文字判断：容器被挤得比限宽还窄、点列占去 14 时估宽都会漏判
              onTextLayout={full.onTextLayout}>
              {brief() ? selected() : summary()}
            </Text>
          </View>
        </If>
      </View>
      <View class={`${TOUCH && props.revealed ? 'w-8' : geo().lane} shrink-0 items-center justify-center ${TRANSITION.fade}`} classList={{ 'opacity-0': props.revealed }}>
        <Icon name="chevron-down" size={geo().chevron} color={summary() ? 'brand-text-selected' : 'muted-foreground'} />
      </View>
    </View>
  )
}

function datePresets(withTime: boolean): DatePreset[] {
  const today = new Date()
  const day = (offset: number) => formatDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset))
  const range = (from: number) => (withTime ? `${day(from)} 00:00,${day(0)} 23:59` : `${day(from)},${day(0)}`)
  return [
    { id: 'today', label: uiText('ui.date_range.today'), value: range(0) },
    { id: '7d', label: uiText('ui.date_range.last_7_days'), value: range(-6) },
    { id: '30d', label: uiText('ui.date_range.last_30_days'), value: range(-29) },
  ]
}

function editorFor(field: FilterField): ((props: EditorProps) => JSX.Element) | null {
  switch (field.type) {
    case 'multi':
      return MultiEditor
    case 'select':
      return SelectEditor
    case 'tree':
      return TreeEditor
    case 'intRange':
      return RangeEditor
    case 'dateRange':
    case 'dateTimeRange':
      return null
    default:
      return TextEditor
  }
}

/** 单选：Combobox 点一项即生效 */
function SelectEditor(props: EditorProps) {
  return (
    <Combobox
      testID={props.testID ?? `filter-editor-${props.field.key}`}
      options={(props.field.options ?? []).filter((o) => o.value)}
      value={props.value ? [props.value] : []}
      onChange={(values) => props.onChange(values[0])}
      onDone={props.onDone}
      searchable={props.field.searchable}
      searchPlaceholder={props.field.searchPlaceholder}
      accessibilityLabel={props.field.label}
      anchorWidth={props.anchorWidth}
      minWidth={props.width}
    />
  )
}

export type FieldEditorProps = {
  field: FilterField
  value: string
  onChange: (value: string | undefined) => void
  /** 编辑完成或取消：调用方收起浮层 */
  close: () => void
  anchorWidth?: number
  /** 浮层定下的宽（dropdownFit 收窄后的），交给单选 / 多选与声明了菜单面的自定义编辑器 */
  width?: number
  testID?: string
  /** 单选再点已选项清空 */
  clearOnReselect?: boolean
}

/** 字段的编辑器装在什么面上：单选 / 多选 / 树形（含声明了 menu 的自定义编辑器）是菜单面，日期是内容卡，其余是带内缩的小表单 */
export function fieldEditorSurface(field: FilterField): 'menu' | 'date' | 'form' {
  const kind = field.render ? 'custom' : field.type
  if (kind === 'select' || kind === 'multi' || field.type === 'tree' || (kind === 'custom' && field.surface === 'menu')) return 'menu'
  if (kind === 'dateRange' || kind === 'dateTimeRange') return 'date'
  return 'form'
}

/** 一个字段的编辑器（芯片浮层、条件胶囊浮层、筛选选择器第二步共用）：按类型选 Combobox / 树 / 日期 / 区间 / 文本，或调用方换掉的 render；内缩由面决定 */
export function FieldEditor(props: FieldEditorProps) {
  const change = (next: string | undefined) => {
    if (props.clearOnReselect && props.field.type === 'select' && next !== undefined && next === untracked(() => props.value)) props.onChange(undefined)
    else props.onChange(next)
  }
  const kind = props.field.render ? 'custom' : props.field.type
  const Editor = editorFor(props.field)
  const surface = fieldEditorSurface(props.field)
  const editor = () =>
    surface === 'date' ? (
      <DateRangeEditor
        testID={props.testID ?? `filter-date-${props.field.key}`}
        value={props.value}
        withTime={kind === 'dateTimeRange'}
        presets={datePresets(kind === 'dateTimeRange')}
        clearable={!props.field.required}
        onApply={(value) => {
          props.onChange(value)
          props.close()
        }}
      />
    ) : Editor ? (
      <Editor field={props.field} value={props.value} onChange={change} onDone={props.close} anchorWidth={props.anchorWidth} width={props.width} testID={props.testID} />
    ) : null
  return (
    <If when={props.field.render} else={surface === 'form' ? <View class="p-3">{editor()}</View> : editor()}>
      {/* 交出去的是读取器（getter）：编辑器可能在第一次打开时建好、之后的打开沿用，值与宽（每次打开前重新量）要跟着变 */}
      {(render) =>
        render()({
          get field() {
            return props.field
          },
          get value() {
            return props.value
          },
          setValue: change,
          close: props.close,
          get width() {
            return surface === 'menu' ? props.width : undefined
          },
        })
      }
    </If>
  )
}

/** 一个筛选项：「标签：值」，点开改值；有值且非必填时，悬停或键盘焦点在芯片内右侧淡入 ×，聚焦时 Backspace / Delete 也清除。浮层用库的 Popover：锚在芯片下沿 4pt、左对齐，下方放不下翻到上方，不盖住芯片；关掉后焦点回到芯片 */
export function FilterChip(props: FilterChipProps) {
  const id = props.field.key
  const size = (): Size => props.size ?? 'sm'
  const hovered = signal(false)
  const focused = signal(false)
  const clearable = () => !!props.value && !props.field.required && props.field.disabled !== true
  const revealed = () => clearable() && (TOUCH || hovered() || focused())
  const clear = () => {
    if (untracked(clearable)) props.onRemove()
  }
  let offKeys: (() => void) | null = null
  const unbindKeys = () => {
    offKeys?.()
    offKeys = null
  }
  cleanup(unbindKeys)
  // 所在页面隐藏（保活）时焦点留在芯片上也不再收键
  const active = useActive()
  effect(() => {
    if (!active()) unbindKeys()
  })
  const onFocus = () => {
    unbindKeys()
    if (untracked(active)) offKeys = keymap.bind({ backspace: clear, delete: clear })
  }
  const anchorWidth = signal(0)
  let face: ViewRef | undefined
  cleanup(() => { face = undefined })
  const close = () => props.onOpenChange(false)
  // 单选 / 多选 / 树形是菜单（换了编辑器、声明了 menu 的也是），日期、区间等编辑器是内容卡（tokens.md §7）
  const surface = fieldEditorSurface(props.field)
  // 下拉对齐铁规：浮层外缘贴芯片外缘、不平移，选项从菜单左边排、不为对齐芯片里的值加缩进；右边放不下先收窄，收不动改成右沿对齐（createFieldMenuFit）
  const fit = createFieldMenuFit({
    field: () => props.field,
    menu: () => surface === 'menu',
    // 只给没带选项的菜单类自定义编辑器用（选项异步拉取，宽量不到）：按芯片宽取 220..320
    base: (anchor) => Math.min(320, Math.max(220, anchor - 2)),
    card: () => cardWidth(props.field),
    open: () => props.open,
    anchorWidth,
  })
  // 菜单开着时 Tab / Shift+Tab 关掉它再照常移焦（同 SelectMenu），焦点不会走出浮层后留下一张开着的菜单
  effect(() => {
    if (!props.open || surface !== 'menu' || !active()) return
    return keymap.bind({ tab: close, 'shift+tab': close }, { when: 'always', passThrough: true })
  })
  return (
    <View
      class="min-w-0 max-w-full flex-row items-center"
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      onFocusIn={() => focused.set(true)}
      onFocusOut={() => focused.set(false)}
    >
      {/* 菜单类编辑器（Combobox、树）自带行内缩，面不再内缩；区间、文本这类小表单和日历都是内容卡，内缩 12 */}
      <Popover
        open={props.open}
        onOpenChange={(open) => {
          // 打开前量芯片离窗口右边还有多宽，浮层第一帧就是最终的位置与宽度
          if (open && fit.sized()) void fit.measure().then(() => props.onOpenChange(true))
          else props.onOpenChange(open)
        }}
        surface={surface === 'menu' ? 'menu' : 'card'}
        align={fit.placed().align}
        flush={surface !== 'date'}
        trigger={(state) => (
          <ChipFace
            field={props.field}
            value={props.value}
            size={size()}
            testID={props.testID ?? `filter-chip-${id}`}
            open={state.open()}
            revealed={revealed()}
            disabledReason={props.disabledReason}
            onFocus={onFocus}
            onBlur={unbindKeys}
            // fit 量的是能点的芯片面（浮层的触发器），不是外层：外层在 stretch 的列里会撑满整列
            viewRef={(node: ViewRef) => {
              face = node
              state.ref(node)
              fit.ref(node)
              props.viewRef?.(node)
            }}
            onLayout={(width) => {
              anchorWidth.set(width)
              fit.refit()
            }}
          />
        )}
      >
        <FieldEditor
          field={props.field}
          value={props.value}
          onChange={(value) => props.onChange(value)}
          close={close}
          // fit 给了宽（已扣掉浮层描边）时只按它定宽，不带外框宽：Combobox 取两者较大的会把描边加回去
          anchorWidth={fit.placed().width === undefined ? anchorWidth() : undefined}
          width={fit.placed().width}
          testID={props.testID ? `${props.testID}-options` : surface === 'date' ? `filter-date-${id}` : undefined}
          clearOnReselect={props.clearOnReselect}
        />
      </Popover>
      <If when={clearable()}>
        {/* 叠在芯片箭头 lane 的正中：2xs 16 见方；显隐由外层管。xs 芯片只有 20 高，环画在外面会冒出芯片，换成画在里面 */}
        <View
          class={`absolute top-0 bottom-0 justify-center ${TOUCH ? 'right-0' : FACE[size()].clear} ${TRANSITION.fade}`}
          classList={{ 'opacity-0': !revealed(), 'opacity-100': revealed() }}
          style={{ pointerEvents: revealed() ? undefined : 'none' }}
        >
          <IconButton testID={`filter-clear-${id}`} icon="circle-x" size={TOUCH ? 'xs' : '2xs'} class={!TOUCH && size() === 'xs' ? FOCUS_OUTLINE_INSET : undefined} iconColor="brand-text-selected" label={uiText('ui.common.clear')} returnFocus={() => face} onPress={clear} />
        </View>
      </If>
    </View>
  )
}
