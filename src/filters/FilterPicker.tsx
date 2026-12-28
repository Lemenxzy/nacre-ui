import { Text, View, cleanup, computed, createMotion, effect, keymap, signal, untracked, windowSize } from 'nsh'
import type { ViewRef } from 'nsh'
import { useActive } from '../Activity'
import { defaultFieldMenu } from '../fieldMenu'
import { Badge } from '../Badge'
import { Button } from '../Button'
import { Combobox } from '../Combobox'
import { MENU_CURRENT_TEXT } from '../menuRow'
import { textTooltip } from '../HelpTip'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { ListRow } from '../ListRow'
import { Popover } from '../Popover'
import { FOCUS_RING_INSET, MOTION, POINTER, Swap } from '../motion'
import { conservativeTextWidth, createDropdownFit, readableWidth } from '../dropdownFit'
import type { SwapMotion } from '../motion'
import { TRANSITION } from '../motionTokens'
import { TEXT_SIZE, TOUCH } from '../textSize'
import { uiText } from '../../text'
import { FieldEditor, colonOf, fieldEditorSurface, summarize } from './FilterChip'
import { triggerTextPl, ValueDot, createFieldMenuFit, menuSearchWidth } from './menuFit'
import { splitValues } from './options'
import type { FilterField, FilterValues } from './types'

/** 胶囊浮层里菜单类编辑器的起始宽 */
const PICKER_WIDTH = 256
/** 选择器第一步的宽：放得下「字段 值」的条件行；第二步的树形、日期、区间、文本与自定义编辑器按同一宽度排 */
const OVERVIEW_WIDTH = 300
/** 第二步的单选、多选按内容定宽，夹在 220..320（上限同 Combobox） */
const STEP_MENU_MIN = 220
const STEP_MENU_MAX = 320
/** 第二步标题行「‹ 字段名」除字段名外占的宽：左内边距 4 + 返回钮 24 + 间距 4 + 右内边距 12 */
const STEP_HEADER_CHROME = 44

/** 胶囊里值的限宽，超出截断、悬停看全文 */
const VALUE_MAX = 220

/** 胶囊中间的关系词（中日文单值不写关系词，op_is 为空串）：多选 / 树选了多项是「属于」，区间两端都有是「介于」，文本是「包含」；单边数值区间的 ≥ / ≤ 已写在值里，不再给关系词 */
export function filterOperator(field: FilterField, value: string): string {
  switch (field.type) {
    case 'multi':
    case 'tree':
      return splitValues(value).length > 1 ? uiText('ui.filter.op_any') : uiText('ui.filter.op_is')
    case 'dateRange':
    case 'dateTimeRange': {
      const [start = '', end = ''] = value.split(',')
      return start && start !== end ? uiText('ui.filter.op_between') : uiText('ui.filter.op_is')
    }
    case 'intRange': {
      const [min = '', max = ''] = value.split(',')
      return min && max ? uiText('ui.filter.op_between') : ''
    }
    case 'text':
      return field.summary || field.render ? uiText('ui.filter.op_is') : uiText('ui.filter.op_contains')
    default:
      return uiText('ui.filter.op_is')
  }
}

export type FilterCapsuleProps = {
  field: FilterField
  value: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onChange: (value: string | undefined) => void
  onRemove: () => void
  /** 挂载时播出现动效（用户刚加上的条件）；页面首屏已有的条件不播 */
  animateIn?: boolean
  testID?: string
}

/**
 * 一条生效的筛选条件（ADR 0036）：一枚淡品牌底的胶囊，读成一句话「字段 关系 值」，行尾 ×。
 * 字段与关系 muted、值 foreground 500；整句是一个触发器，点开就地改值；× 单独一个停点。必填、只读的条件没有 ×。
 * 键盘：焦点在胶囊上时 Backspace / Delete 移除（同 FilterChip）。
 */
export function FilterCapsule(props: FilterCapsuleProps) {
  const id = props.field.key
  const testID = () => props.testID ?? `filter-chip-${id}`
  const removable = () => !props.field.required && props.field.disabled !== true
  const disabled = () => props.field.disabled === true
  const summary = () => (props.field.summary && props.value ? props.field.summary(props.value) : summarize(props.field, props.value))
  const operator = () => filterOperator(props.field, props.value)
  const hint = () => props.field.hint?.(props.value)
  const anchorWidth = signal(0)
  const motion = props.animateIn ? createMotion({ enter: MOTION.chipIn }) : null
  const surface = fieldEditorSurface(props.field)
  // 下拉对齐铁规（同 FilterChip）：浮层外缘贴胶囊外缘（anchor 交外框：触发器只是描边框里「字段 值」那一段，× 在同一个框里），不平移；
  // 胶囊里的字段名离外框左沿 13（描边 1 + 左内边距 12）= 菜单文字内缩；选项从菜单左边排、勾在行尾，不为对齐值加缩进
  const fit = createFieldMenuFit({
    field: () => props.field,
    menu: () => surface === 'menu',
    // 只给没带选项的菜单类自定义编辑器用（选项异步拉取，宽量不到）：同内容卡按胶囊宽起 PICKER_WIDTH
    base: (anchor) => Math.max(PICKER_WIDTH, anchor - 2),
    open: () => props.open,
    anchorWidth,
  })
  const frame = signal<ViewRef | undefined>(undefined)
  const laidOut = signal<string | null>(null)
  const truncated = () => laidOut() !== null && laidOut() !== summary()

  let offKeys: (() => void) | null = null
  const unbindKeys = () => {
    offKeys?.()
    offKeys = null
  }
  cleanup(unbindKeys)
  const active = useActive()
  effect(() => {
    if (!active()) unbindKeys()
  })
  const remove = () => {
    if (untracked(removable)) props.onRemove()
  }
  const onFocus = () => {
    unbindKeys()
    if (untracked(active)) offKeys = keymap.bind({ backspace: remove, delete: remove })
  }
  return (
    <View
      testID={`${testID()}-capsule`}
      // 中性底 + 深一档描边：生效条件和工具行里的按钮分得开，又不占用品牌色
      class={`shrink-0 max-w-full flex-row items-center h-(--control-h-xs) rounded-(--r-control-xs) border ${TOUCH ? 'border-brand-subtle-border bg-brand-subtle' : 'border-filter-chip-active-border bg-muted'} overflow-hidden`}
      style={motion?.style}
      ref={(node: ViewRef) => {
        fit.ref(node)
        frame.set(node)
      }}
      onLayout={(e) => {
        anchorWidth.set(e.bounds.size.width)
        fit.refit()
      }}
    >
      <Popover
        open={props.open}
        onOpenChange={(open) => {
          // 打开前量胶囊离窗口右边还有多宽，浮层第一帧就是最终的位置与宽度
          if (open && fit.menu()) void fit.measure().then(() => props.onOpenChange(true))
          else props.onOpenChange(open)
        }}
        surface={surface === 'menu' ? 'menu' : 'card'}
        align={fit.placed().align}
        anchor={frame()}
        flush={surface !== 'date'}
        trigger={(state) => (
          <View
            ref={state.ref}
            role="button"
            testID={testID()}
            // 读屏同芯片：单值「字段：值」，有关系词时「字段 属于 值」
            accessibilityLabel={operator() ? `${props.field.label} ${operator()} ${summary()}` : `${props.field.label}${colonOf(props.field.label)}${summary()}`}
            accessibilityState={{ expanded: state.open(), disabled: disabled() }}
            focusable
            disabled={disabled()}
            onFocus={onFocus}
            onBlur={unbindKeys}
            // 悬停叠一层 hover-tint，打开与按下 selected-tint（打开时不挂 hover：NSH 的 hover 是替换底色）
            class={`h-full min-w-0 shrink flex-row items-center gap-1 disabled:opacity-40 ${TRANSITION.color} ${FOCUS_RING_INSET} ${POINTER}`}
            // 左内边距 = 菜单文字离浮层左沿 − 胶囊描边（triggerTextPl：field-px − 描边），任何密度下字段名与选项文字同一竖线
            style={{ paddingLeft: triggerTextPl() }}
            classList={{
              'pr-2': !removable(),
              'pr-1': removable(),
              'bg-selected-tint': state.open(),
              'hover:bg-hover-tint active:bg-selected-tint': !state.open() && !disabled(),
            }}
          >
            <Text class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground`}>
              {props.field.label}
            </Text>
            <If when={operator()}>
              <Text class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground`}>{operator()}</Text>
            </If>
            {/* 限宽放在外层：只给 Text 写 max-w 时仍按全文宽度排版。选项带状态色时值前面有同色的点（同芯片） */}
            <View class="shrink min-w-0 flex-row items-center gap-2" style={{ maxWidth: VALUE_MAX }}>
              <ValueDot field={props.field} value={props.value} testID={`${testID()}-value-dot`} />
              <Text
                testID={`${testID()}-value`}
                class={`shrink min-w-0 truncate ${TEXT_SIZE.small} font-medium text-foreground tabular-nums`}
                tooltip={state.open() ? undefined : hint() ? textTooltip(hint()) : truncated() ? textTooltip(summary()) : undefined}
                // 截断按实际排出来的文字判断（同芯片、树形行）；无头排版不截断（FINDINGS 153）
                onTextLayout={(e) => laidOut.set(e.lines.map((line) => line.text).join(''))}
              >
                {summary()}
              </Text>
            </View>
          </View>
        )}
      >
        <FieldEditor
          field={props.field}
          value={props.value}
          onChange={(value) => props.onChange(value)}
          close={() => props.onOpenChange(false)}
          // 菜单类编辑器的宽只取 fit 定下的（已扣掉浮层左右描边，右边放不下时收窄过），不再带外框宽进来：Combobox 取两者较大的，会把扣掉的 2 加回去、浮层被挤左；
          // 内容卡按胶囊宽起 PICKER_WIDTH
          anchorWidth={fit.placed().width === undefined ? Math.max(PICKER_WIDTH, anchorWidth()) : undefined}
          width={fit.placed().width}
          testID={surface === 'date' ? `filter-date-${id}` : undefined}
        />
      </Popover>
      <If when={removable()}>
        <View
          role="button"
          testID={`filter-clear-${id}`}
          accessibilityLabel={uiText('ui.filter.remove', [props.field.label])}
          focusable
          onPress={remove}
          class={`h-full w-6 items-center justify-center hover:bg-hover-tint active:bg-selected-tint ${TRANSITION.color} ${FOCUS_RING_INSET} ${POINTER}`}
        >
          <Icon name="close" size={12} color="muted-foreground" />
        </View>
      </If>
    </View>
  )
}

export type FilterPickerProps = {
  /** 能从选择器里挑的字段（不含并进关键词框的文本字段） */
  fields: FilterField[]
  values: FilterValues
  /** 第二步编辑器改了值，或在条件列表里点了 × */
  onValue: (key: string, value: string | undefined) => void
  /** 生效条件数，按钮上的计数 */
  count: number
  /** 只有这个条件时直接在筛选入口读出它的短值，其他组合显示数量。 */
  summaryField?: string
  /** 给了就在条件列表的标题行出「清空筛选」（回到默认值由调用方定） */
  onClear?: () => void
  /** button（默认）：工具行的「筛选 N」；add：条件行尾的「+ 添加」，打开同一个选择器 */
  variant?: 'button' | 'add'
  testID?: string
}

/** 第一步里一条生效的条件：「字段 值」，点开进它的编辑器；行尾 × 常显（浮层里没有悬停才露出的操作） */
function ActiveRow(props: { field: FilterField; value: string; onOpen: () => void; onRemove: () => void }) {
  const summary = () => (props.field.summary && props.value ? props.field.summary(props.value) : summarize(props.field, props.value))
  const removable = () => !props.field.required && props.field.disabled !== true
  return (
    <ListRow
      size="md"
      testID={`filter-active-${props.field.key}`}
      accessibilityLabel={`${props.field.label}${colonOf(props.field.label)}${summary()}`}
      disabled={props.field.disabled === true}
      onPress={props.onOpen}
      revealActions="always"
      content={
        <View class="flex-1 min-w-0 flex-row items-center gap-2">
          <Text class={`shrink-0 ${TEXT_SIZE.body} text-muted-foreground`}>{props.field.label}</Text>
          <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} font-medium text-popover-foreground tabular-nums`} tooltip={textTooltip(summary())}>
            {summary()}
          </Text>
        </View>
      }
      actions={
        <If when={removable()}>
          <IconButton icon="close" size="2xs" testID={`filter-active-remove-${props.field.key}`} label={uiText('ui.filter.remove', [props.field.label])} onPress={props.onRemove} />
        </If>
      }
    />
  )
}

/**
 * 「筛选」按钮 + 选择器（ADR 0036），分两步，先选字段再改值：
 * 第一步上半是已生效的条件（点一条进它的编辑器、× 移除，标题行尾「清空筛选」；没有条件时一句说明），下半是可搜索的字段列表（已生效的打勾）；
 * 选中字段后在同一个浮层里换成该字段的编辑器，顶部一行「‹ 字段名」回到第一步。多选、树形勾一下就生效，浮层不关。
 * 步与步之间从来的方向滑入 8pt（150ms）。键盘：打开即在搜索框，↑↓ 走、⏎ 进下一步；Esc 收起；第二步的返回钮在 Tab 序列第一位。
 */
export function FilterPicker(props: FilterPickerProps) {
  const open = signal(false)
  const step = signal<string | null>(null)
  let dir: SwapMotion = 'next'
  const field = () => props.fields.find((f) => f.key === step()) ?? null
  const active = () => props.fields.filter((f) => !!props.values[f.key])
  const close = () => open.set(false)
  /**
   * 某一步的内宽：第一步 300；第二步的单选、多选按内容定宽 =「‹ 字段名」标题行、最长选项读得全（readableWidth：内容已在浮层描边里，不再加描边的 2）、出搜索行时的搜索提示三者取大，夹在 220..320；
   * 树形（编辑器自己定宽 280）、日期、区间、文本、自定义编辑器仍按 300 排。
   * 宽度换步时直接切换，不做过渡：浮层以最终大小出现、不做容器变形（ADR 0020 第 3 条），布局宽度动画在原生侧掉帧（FINDINGS 144）；两步之间的 Swap 滑入照旧
   */
  const widthOf = (key: string | null): { width: number; menu: boolean } => {
    const f = key === null ? null : (props.fields.find((x) => x.key === key) ?? null)
    if (!f || TOUCH || f.render || (f.type !== 'select' && f.type !== 'multi')) return { width: OVERVIEW_WIDTH, menu: false }
    const header = Math.ceil(conservativeTextWidth(f.label, 12)) + STEP_HEADER_CHROME
    const content = Math.max(header, Math.max(readableWidth(f.options ?? [], f.leadingWidth), menuSearchWidth(f)) + defaultFieldMenu.extra())
    return { width: Math.min(STEP_MENU_MAX, Math.max(STEP_MENU_MIN, content)), menu: true }
  }
  const stepWidth = computed(() => widthOf(step()))
  // 下拉对齐铁规：左沿贴着触发器（筛选按钮），右边放不下整宽就改右沿对齐（同 menuFit 的定宽菜单）；宽随步骤变，位置跟着重算。
  // 每一步的宽是定的（内容按它排），不收窄：下限传整宽，否则右边剩 120..整宽时仍左对齐按整宽展开、越出窗口
  const edge = createDropdownFit()
  const placed = computed(() => {
    const w = stepWidth().width + 2
    return edge.place(w, edge.anchorWidth(), w)
  })
  effect(() => {
    windowSize()
    if (untracked(open)) void edge.measure()
  })
  const go = (key: string) => {
    dir = 'next'
    step.set(key)
  }
  const back = () => {
    dir = 'prev'
    step.set(null)
  }
  const summary = computed(() => {
    if (!props.summaryField || props.count !== 1) return ''
    const field = active()[0]
    if (field?.key !== props.summaryField) return ''
    const value = props.values[field.key]
    return field.summary?.(value) ?? summarize(field, value)
  })
  const label = () => props.count > 0
    ? `${uiText('ui.filter.title')}, ${summary() || uiText('ui.filter.more_active', [props.count])}`
    : uiText('ui.filter.title')
  const add = props.variant === 'add'
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => {
        if (!next) return open.set(false)
        step.set(null)
        // 打开前量触发器，第一帧就是最终的位置
        void edge.measure().then(() => open.set(true))
      }}
      surface="menu"
      flush
      align={placed().align}
      testID={props.testID ? `${props.testID}-panel` : add ? 'filter-add-panel' : 'filter-picker'}
      trigger={(state) =>
        add ? (
          <Button
            variant="ghost"
            size="xs"
            icon="plus"
            testID={props.testID ?? 'filter-add'}
            expanded={state.open()}
            pressed={state.open()}
            viewRef={(node) => {
              state.ref(node)
              edge.ref(node)
            }}
          >
            {uiText('ui.filter.add')}
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            icon="filter"
            testID={props.testID ?? 'filter-menu'}
            accessibilityLabel={label()}
            tooltip={summary() ? label() : undefined}
            expanded={state.open()}
            pressed={state.open()}
            viewRef={(node) => {
              state.ref(node)
              edge.ref(node)
            }}
          >
            <View class="flex-row items-center gap-1.5">
              <Text class={`${TEXT_SIZE.small} font-medium text-foreground`}>{summary() || uiText('ui.filter.title')}</Text>
              <If when={!summary()}>
                <Badge testID="filter-menu-count" variant="soft" tone="neutral" count={props.count} label={uiText('ui.filter.more_active', [props.count])} />
              </If>
            </View>
          </Button>
        )
      }
    >
      <Swap value={step()} motion={() => dir}>
        <If
          when={field()}
          else={
            <View testID="filter-overview" style={{ width: OVERVIEW_WIDTH }}>
              <View class="h-9 flex-row items-center justify-between pl-3 pr-1.5">
                <Text class={`${TEXT_SIZE.small} font-medium text-muted-foreground`}>{uiText('ui.filter.active_title')}</Text>
                <If when={props.onClear && (active().length > 0 || props.summaryField)}>
                  <Button variant="ghost" size="xs" testID="filter-overview-clear" onPress={() => props.onClear?.()}>
                    {uiText('ui.filter.clear')}
                  </Button>
                </If>
              </View>
              <If
                when={active().length > 0}
                else={<Text testID="filter-overview-empty" class={`px-3 pb-2.5 ${TEXT_SIZE.smallLoose} text-muted-foreground`}>{uiText('ui.filter.empty_hint')}</Text>}
              >
                {/* 行区内缩 px-1 与下面字段列表相同：条件名和字段名同一条左缘（边 1 + 4 + 行内 8 = 13） */}
                <View class="px-1 pb-1">
                  <Each of={active()} key={(f) => f.key}>
                    {(f) => <ActiveRow field={f()} value={props.values[f().key] ?? ''} onOpen={() => go(f().key)} onRemove={() => props.onValue(f().key, undefined)} />}
                  </Each>
                </View>
              </If>
              <View class="border-t border-border">
                <Combobox
                  testID="filter-fields"
                  options={props.fields.map((f) => ({ value: f.key, label: f.label, keywords: [f.key], disabled: f.disabled === true }))}
                  value={active().map((f) => f.key)}
                  searchable
                  searchPlaceholder={uiText('ui.filter.search_fields')}
                  accessibilityLabel={uiText('ui.filter.add_title')}
                  minWidth={OVERVIEW_WIDTH}
                  // 自定义行只为给每个字段一个稳定的 testID（filter-field-<key>）；外观同默认行：13 号字、截断、当前行跟着变色
                  renderOption={(option) => (
                    <Text testID={`filter-field-${option.value}`} class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} text-popover-foreground ${MENU_CURRENT_TEXT}`}>
                      {option.label}
                    </Text>
                  )}
                  onChange={(values) => {
                    const key = values[0]
                    if (key) go(key)
                    return false
                  }}
                  onDone={(reason) => {
                    if (reason !== 'select') close()
                  }}
                />
              </View>
            </View>
          }
        >
          {(picked) => (
            <View testID={`filter-step-${picked().key}`} style={stepWidth().menu ? { width: stepWidth().width } : { minWidth: OVERVIEW_WIDTH }}>
              <View class="h-9 flex-row items-center gap-1 pl-1 pr-3 border-b border-border">
                <IconButton icon="chevron-left" size="xs" testID="filter-step-back" label={uiText('ui.filter.back')} onPress={back} />
                <Text class={`flex-1 truncate ${TEXT_SIZE.small} font-medium text-foreground`}>{picked().label}</Text>
              </View>
              {/* 日期是内容卡，内缩 12（同 FilterChip 的非 flush 浮层）；菜单类与小表单的内缩由编辑器自己给 */}
              <View class={fieldEditorSurface(picked()) === 'date' ? 'p-3' : ''}>
                <FieldEditor
                  field={picked()}
                  value={props.values[picked().key] ?? ''}
                  onChange={(value) => props.onValue(picked().key, value)}
                  // 单选、日期、区间、文本改完回到第一步（看得到刚加上的条件、接着加下一条）；多选、树形勾一下就生效，留在原地
                  close={back}
                  anchorWidth={stepWidth().width}
                  width={stepWidth().menu ? stepWidth().width : undefined}
                />
              </View>
            </View>
          )}
        </If>
      </Swap>
    </Popover>
  )
}
