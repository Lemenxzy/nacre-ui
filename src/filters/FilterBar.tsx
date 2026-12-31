import { Text, View, cleanup, computed, effect, signal, untracked } from 'nsh'
import type { Accessor, InputRef, JSX, ViewRef } from 'nsh'
import { PopupFocus, passFocusOut } from '../focusMemory'
import { Badge } from '../Badge'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import { uiText } from '../../text'
import { FilterChip } from './FilterChip'
import { InlineChipFit } from './menuFit'
import { FilterCapsule, FilterPicker } from './FilterPicker'
import { KeywordSearch } from './KeywordSearch'
import type { FilterField, FilterValues } from './types'
import { choiceHeight, controlHeight, controlHitSlop } from '../controlMetrics'
import { Chevron, FOCUS_OUTLINE, POINTER } from '../motion'
import { TRANSITION } from '../motionTokens'
import { present, slot } from '../slot'
import { TEXT_SIZE, TOUCH } from '../textSize'

export type FilterBarProps = {
  /** 能筛的字段，按顺序排；text、int 并进关键词框（`chip: true` 的除外），其余各一枚芯片 */
  fields: FilterField[]
  /** 生效的条件：字段 key 到字符串值，多选逗号拼接，区间写 `start,end`；没有的键就是没筛 */
  values: FilterValues
  /** 任何一个条件变了就调，给出整份新的 values */
  onChange: (values: FilterValues) => void
  /**
   * inline（默认）平铺字段，放不下的芯片收进「更多」；collapsed 用两步选择器添加条件，只显示生效的条件。
   * 两种都可以带关键词搜索。创建时读一次
   */
  variant?: 'inline' | 'collapsed'
  /** 已弃用，改用 `variant`；两个都给时以 variant 为准。 @deprecated 用 `variant` */
  mode?: 'inline' | 'collapsed'
  /** 收起档用于列表侧栏时，字段搜索、筛选和 controls 排成一行，生效条件在筛选浮层内管理。 */
  sidebar?: { searchField: string; placeholder: string; summaryField?: string }
  /** 收起档带上页面的版面内边距（左右 --space-panel、上下 10，同 inline 档）：记录页这类整页筛选栏；卡片、抽屉里的收起档不给 */
  inset?: boolean
  /** 关键词框选中的字段，由调用方保存。collapsed 还需提供 onKeywordField 才显示关键词框。 */
  keywordField?: string
  /** 换了搜哪个字段时调 */
  onKeywordField?: (key: string) => void
  /** 拿到关键词输入框（⌘F 把焦点放进去用） */
  keywordRef?: (node: InputRef) => void
  /** 「更多」展开态在本次运行内按它记忆（每页一个），不进 Storage */
  memoryKey?: string
  /** 给了就出刷新按钮 */
  onRefresh?: () => void
  /** 正在刷新：刷新按钮转圈、按了没反应 */
  loading?: boolean
  /** 已弃用，改用 `loading`；两个都给时以 loading 为准。 @deprecated 用 `loading` */
  refreshing?: boolean
  /** 给了就出「清空筛选」（平铺时是行尾的重置钮），回到哪组默认值由调用方定 */
  onClear?: () => void
  /** 最左边的内容（分段、标题），在关键词框前面 */
  leading?: JSX.Element
  /** 收起档：紧跟「筛选」按钮的视图控件（排序、列），带文字的按钮，读得出当前状态（ADR 0036） */
  controls?: JSX.Element
  /** 刷新与清空之间的工具位（常用筛选） */
  tools?: JSX.Element
  /** 右侧：表格设置、导出等 */
  trailing?: JSX.Element
}

const isText = (f: FilterField) => (f.type === 'text' || f.type === 'int') && !f.render && !f.chip
const expandedMemory = new Map<string, boolean>()
const CHIP_GAP = TOUCH ? 12 : 8
/** 折行的那一层四周给焦点环留的地方（p-1），外面用 -m-1 抵消、不占版面 */
const RING_ROOM = 4
const MIN_CHIP_ROOM = 176
/**
 * 收起时可见的芯片：rank -1（有值）一定可见、放不下就换行，其余按 rank 从小到大占一行剩下的位置（同档按原顺序）；
 * 显示仍按原顺序。宽度没量全时先全放，量完再收
 */
function fitRow(fields: FilterField[], rank: (f: FilterField) => number, widths: Record<string, number>, room: number, moreWidth: number): Set<string> {
  const all = new Set(fields.map((f) => f.key))
  if (room <= 0 || fields.some((f) => widths[f.key] === undefined)) return all
  const total = fields.reduce((sum, f) => sum + widths[f.key] + CHIP_GAP, 0)
  if (total <= room) return all
  const budget = room - moreWidth - CHIP_GAP
  const picked = new Set<string>()
  let used = 0
  for (const group of [-1, 0, 1, 2].map((r) => fields.filter((f) => rank(f) === r))) {
    for (const f of group) {
      const w = widths[f.key] + CHIP_GAP
      if (rank(f) >= 0 && used + w > budget) continue
      picked.add(f.key)
      used += w
    }
  }
  return picked
}

/** 同网页版的筛选栏：关键词搜索、筛选芯片（默认一行，放不下的收进「更多 N」）、刷新 / 工具位 / 清空筛选，右侧放表格设置与导出 */
export function FilterBar(props: FilterBarProps) {
  return untracked(() => (props.variant ?? props.mode) === 'collapsed') ? collapsedBar(props) : inlineBar(props)
}

/** 行尾的工具：刷新、工具位（常用筛选）、清空（收起档的清空挪到条件行尾，不在这里）、trailing。哪一组没有内容就不占位，行尾的钮贴着内边 */
function actions(props: FilterBarProps, eraser = true) {
  const tools = slot(() => props.tools)
  const trailing = slot(() => props.trailing)
  // 平铺时图标钮的点击区四面都补到 44。紧凑档按钮宽 32，相邻两颗之间至少要留 12。
  const together = TOUCH && eraser
  return (
    <>
      <If when={!!props.onRefresh || present(tools()) || (eraser && !!props.onClear) || (together && present(trailing()))}>
        <View class="shrink-0 flex-row items-center" style={together ? { columnGap: Math.max(8, 44 - controlHeight('sm')) } : undefined}>
          <If when={props.onRefresh}>
            <IconButton icon="refresh" testID="filter-refresh" label={uiText('ui.filter.refresh')} loading={(props.loading ?? props.refreshing) === true} onPress={() => props.onRefresh?.()} />
          </If>
          {tools() as JSX.Element}
          <If when={eraser && props.onClear}>
            <IconButton icon="eraser" testID="filter-clear-all" label={uiText('ui.common.reset')} onPress={() => props.onClear?.()} />
          </If>
          {together && trailing() as JSX.Element}
        </View>
      </If>
      <If when={!together && present(trailing())}>
        <View class="shrink-0 flex-row items-center gap-1">{trailing() as JSX.Element}</View>
      </If>
    </>
  )
}

/**
 * 收起档（ADR 0036，取代 ADR 0027 的单行排法）：两行。
 * 工具行 = [leading] [关键词框（给了 onKeywordField 且有文本字段时）] [筛选 N] [controls：排序、列] …（弹性空白）… [刷新 / 工具位] [trailing]。
 * 条件行（有生效的条件才出）= [条件胶囊 且 条件胶囊 …] [+ 添加  清空筛选]；胶囊读成一句话，点开就地改值，× 移除，放不下折行。
 * 「筛选」和「+ 添加」打开同一个选择器：上半是生效的条件，下半搜索字段 → 同一浮层里编辑值。
 * 首屏已有的条件不播动效，之后加上的从 0.95 淡入。
 */
function collapsedBar(props: FilterBarProps) {
  const openKey = signal<string | null>(null)
  const keyword = () => !!props.onKeywordField && props.fields.some(isText)
  const textFields = () => props.fields.filter(isText)
  const pickable = () => (keyword() ? props.fields.filter((f) => !isText(f)) : props.fields)
  const active = () => pickable().filter((f) => !!props.values[f.key])
  // 条件行里摆的：生效的，加上浮层正开着的那一个。多选、树形勾一下就生效（ADR 0036），在胶囊里把最后一项取消时值已清空，
  // 胶囊要留到浮层收起，不能在编辑途中连浮层一起卸掉；收起后没有值才从条件行拿走
  const shown = () => pickable().filter((f) => !!props.values[f.key] || openKey() === f.key)
  // 只有用户刚从选择器加上的条件播出现动效；首屏、模板默认值、套用常用筛选带进来的不播
  const justAdded = new Set<string>()
  const setValue = (key: string, value: string | undefined) => {
    const current = untracked(() => props.values)
    if ((value ?? '') === (current[key] ?? '')) return
    if (value && !current[key]) justAdded.add(key)
    else if (!value) justAdded.delete(key)
    const next = { ...current }
    if (value) next[key] = value
    else delete next[key]
    props.onChange(next)
  }
  // 移除一条、清空以后焦点交给谁：顶上来的那枚，没有就末一枚，一枚都不剩交给「筛选」
  const capsules = new Map<string, ViewRef>()
  let filterStop: ViewRef | undefined
  const heir = (at: number) => {
    const left = untracked(shown)
    const next = left[at] ?? left[left.length - 1]
    return (next && capsules.get(next.key)) ?? filterStop
  }
  const picker = (variant: 'button' | 'add') => (
    <FilterPicker fields={pickable()} values={props.values} onValue={setValue} count={active().length} onClear={props.onClear}
      variant={variant} summaryField={props.sidebar?.summaryField} viewRef={(node) => { filterStop = node }} />
  )
  // 没有可选字段时不放「筛选」按钮，点开只会是空面板
  const filterButton = () => (
    <If when={pickable().length > 0}>{picker('button')}</If>
  )
  const search = () => (
    <If when={keyword()}>
      <KeywordSearch
        fields={textFields()}
        field={props.keywordField ?? ''}
        onField={(key) => props.onKeywordField?.(key)}
        values={props.values}
        onSearch={props.onChange}
        inputRef={props.keywordRef}
        compact={props.sidebar}
      />
    </If>
  )
  if (untracked(() => !!props.sidebar)) {
    return (
      <View testID="record-filter-bar" class="shrink-0 gap-2">
        <View testID="filter-toolbar" class="flex-row items-center gap-1.5">
          {search()}
          {filterButton()}
          {props.controls}
        </View>
        {props.leading}
      </View>
    )
  }
  // 桌面前置分段与查询区放不下时，尾部操作贴在分段右侧，下一行留给完整的查询区。
  // 判断给没给和画出来的用同一份：插槽每读一次就建一份
  const leading = computed(() => props.leading)
  const grouped = !TOUCH && untracked(() => !!leading())
  const room = signal(0)
  const startWidth = signal(0)
  const queryWidth = signal(0)
  const controlsWidth = signal(0)
  const endWidth = signal(0)
  const stacked = () => {
    if (!grouped || !startWidth() || !queryWidth() || !endWidth()) return false
    const left = room() - startWidth() - endWidth() - 8
    return left >= 0 && left < queryWidth() + 8
  }
  const controls = () => <>{filterButton()}{props.controls}</>
  const queryTools = () => (
    <>
      {search()}
      {grouped ? (
        <View class="max-w-full shrink-0 flex-row flex-wrap items-center gap-2" onLayout={(e) => controlsWidth.set(e.bounds.size.width)}>
          {controls()}
        </View>
      ) : controls()}
    </>
  )
  return (
    // shrink-0：下面的表格是 flex-1，两行时不能被它压回一行高（真窗口里第二行会被表格盖住）
    // inset 时工具行自带上下 py-2.5，单独成 48 高的带，底沿和旁边抽屉、面板头的分隔线同一条 y；条件行接在带下面
    <View testID="record-filter-bar" class="shrink-0" classList={{ 'px-(--space-panel)': props.inset === true, 'gap-2': props.inset !== true }}>
      <View testID="filter-toolbar" class="flex-row items-start gap-2" classList={{ 'py-2.5': props.inset === true }}
        onLayout={grouped ? (e) => room.set(e.bounds.size.width) : undefined}>
        {/* 关键词、筛选、视图控件在同一个流里从左往右排，折行回到左缘；内外 4pt 抵消，只为不裁掉焦点环 */}
        <View
          testID="filter-tools"
          class="flex-1 min-w-0 gap-2 p-1 -m-1"
          classList={{ 'flex-row flex-wrap items-center': !stacked(), 'items-start': stacked() }}
        >
          {grouped ? (
            <>
              <View class="shrink-0" onLayout={(e) => startWidth.set(e.bounds.size.width)}>{leading()}</View>
              {/* 排序方向按钮出现时先让搜索框收窄，留不下字段和输入区再换行。 */}
              <View class="max-w-full flex-row items-center gap-2"
                classList={{ 'flex-wrap': !stacked() || room() - controlsWidth() < 280 }}
                onLayout={(e) => queryWidth.set(e.bounds.size.width)}>
                {queryTools()}
              </View>
            </>
          ) : <>{leading()}{queryTools()}</>}
        </View>
        {grouped ? (
          <View class="shrink-0 flex-row items-center gap-2"
            classList={{ 'absolute right-0': stacked(), 'top-2.5': stacked() && props.inset === true }}
            onLayout={(e) => endWidth.set(e.bounds.size.width)}>
            {actions(props, false)}
          </View>
        ) : actions(props, false)}
      </View>
      <If when={shown().length > 0}>
        <View class="flex-row items-start gap-2" classList={{ 'pb-2.5': props.inset === true }}>
          <View
            testID="filter-chips"
            class="flex-1 min-w-0 flex-row flex-wrap items-center gap-1.5 p-1 -m-1"
          >
            <Each of={shown()} key={(field) => field.key}>
              {(field, index) => {
                const key = untracked(field).key
                const pass = passFocusOut(() => heir(untracked(index)))
                cleanup(() => capsules.delete(key))
                return (
                  <PopupFocus.Provider value={pass.popup}>
                  <View class="shrink-0 max-w-full flex-row items-center gap-1.5" {...pass.own}>
                    {/* 条件之间读成「且」：同时满足（接口只有「且」） */}
                    <If when={index() > 0}>
                      <Text class={`shrink-0 ${TEXT_SIZE.small} text-text-tertiary`}>{uiText('ui.filter.and')}</Text>
                    </If>
                    <FilterCapsule
                      field={field()}
                      value={props.values[field().key] ?? ''}
                      open={openKey() === field().key}
                      animateIn={justAdded.has(field().key)}
                      viewRef={(node) => capsules.set(key, node)}
                      onOpenChange={(open) => openKey.set(open ? field().key : null)}
                      onChange={(value) => setValue(field().key, value)}
                      onRemove={() => {
                        if (untracked(openKey) === field().key) openKey.set(null)
                        setValue(field().key, undefined)
                      }}
                    />
                  </View>
                  </PopupFocus.Provider>
                )
              }}
            </Each>
            <View class="flex-row items-center shrink-0 gap-1">
              {picker('add')}
              <If when={props.onClear}>
                <Button variant="ghost" size="xs" testID="filter-clear-all" returnFocus={() => heir(0)} onPress={() => props.onClear?.()}>
                  {uiText('ui.filter.clear')}
                </Button>
              </If>
            </View>
          </View>
        </View>
      </If>
    </View>
  )
}

function inlineBar(props: FilterBarProps) {
  const expanded = signal(props.memoryKey ? (expandedMemory.get(props.memoryKey) ?? false) : false)
  const openKey = signal<string | null>(null)
  const widths = signal<Record<string, number>>({})
  const flowWidth = signal(0)
  const headWidth = signal(0)
  // 折叠成员只给「更多 N」留位。展开时量到的是「收起」，它只参与当前这一行的布局。
  const moreWidth = signal(72)
  const collapseWidth = signal(0)
  const toggleWidth = () => expanded() && collapseWidth() ? collapseWidth() : moreWidth()
  const textFields = computed(() => props.fields.filter(isText))
  const chipFields = computed(() => props.fields.filter((f) => !isText(f)))
  /** 有值的芯片一定可见：它们并排要的宽（不含「更多」）；宽度没量到时按 0 */
  const valuedWidth = () => {
    const w = widths()
    return chipFields()
      .filter((f) => !!props.values[f.key])
      .reduce((sum, f) => sum + (w[f.key] ?? 0) + CHIP_GAP, 0)
  }
  // 收起时芯片排在搜索框右侧；那里窄到放不下一枚芯片 +「更多」，或放不下全部有值芯片并排 +「更多」时（时间、发起方、有效会话三枚会一枚一行竖着叠），
  // 芯片整体换到下一行、占满整行
  const room = computed(() => {
    const beside = flowWidth() - headWidth() - CHIP_GAP
    return beside >= Math.max(MIN_CHIP_ROOM, valuedWidth() + moreWidth()) ? beside : flowWidth()
  })
  /** 收起时可见行的成员。只在这些时机重算：挂载后第一次量全宽度、用户点更多 / 收起、收起的芯片获得值、芯片区宽度变化或放不下（保留现有成员）；清除只让芯片变空，不降级 */
  const members = signal<Set<string> | null>(null)
  const refit = (keep: ReadonlySet<string>) => {
    const values = untracked(() => props.values)
    // 有值的一定可见（放不下就换行，生效的条件不藏进「更多」），再是常驻的，再是原本就在可见行的
    const rank = (f: FilterField) => (values[f.key] ? -1 : f.pinned === true ? 0 : keep.has(f.key) ? 1 : 2)
    const next = fitRow(untracked(chipFields), rank, untracked(widths), untracked(room), untracked(moreWidth))
    const current = untracked(members)
    if (current && current.size === next.size && [...next].every((key) => current.has(key))) return
    members.set(next)
  }
  const measured = () => room() > 0 && chipFields().length > 0 && chipFields().every((f) => widths()[f.key] !== undefined)
  let lastFields = ''
  effect(() => {
    const keys = chipFields()
      .map((f) => f.key)
      .join(',')
    if (keys === lastFields) return
    lastFields = keys
    untracked(() => members.set(null))
  })
  effect(() => {
    if (members() === null && measured()) untracked(() => refit(new Set()))
  })
  // 收起时有值的芯片必须可见（如外部预设、常用筛选带进来的值）；展开时第二行起的芯片被填值不挪位（正在编辑的芯片不能跳到第一行），收起时再按值重排
  effect(() => {
    const current = members()
    const values = props.values
    if (!expanded() && current && chipFields().some((f) => values[f.key] && !current.has(f.key))) untracked(() => refit(current))
  })
  let lastRoom = 0
  effect(() => {
    const width = room()
    if (width === lastRoom) return
    lastRoom = width
    untracked(() => {
      const current = members()
      if (current && measured()) refit(current)
    })
  })
  effect(() => {
    const current = members()
    if (!current || !measured()) return
    const used = chipFields().reduce((sum, f) => (current.has(f.key) ? sum + (widths()[f.key] ?? 0) + CHIP_GAP : sum), 0)
    const folds = chipFields().some((f) => !current.has(f.key))
    if (used > room() - (folds ? moreWidth() + CHIP_GAP : 0) + 0.5) untracked(() => refit(current))
  })
  const toggleExpanded = () => {
    const next = !untracked(expanded)
    expanded.set(next)
    if (props.memoryKey) expandedMemory.set(props.memoryKey, next)
    if (!next) refit(untracked(members) ?? new Set())
  }
  const firstRow = computed(() => members() ?? new Set(chipFields().map((f) => f.key)))
  const shown = () => chipFields().filter((f) => firstRow().has(f.key))
  const hidden = () => chipFields().filter((f) => !firstRow().has(f.key))
  const canFold = () => hidden().length > 0
  // 触屏工具固定在第一行右沿。只让第一行的末项留出工具宽，折行后日期等条件可以用整行。
  const toolsWidth = signal(0)
  const toolsHeight = signal(0)
  // 每行至少留出一次完整的 44 点击区。默认芯片高 32、紧凑档 28，行距分别是 12、16。
  const rowGap = () => Math.max(CHIP_GAP, 44 - choiceHeight('sm'))
  // 同一行最靠近工具的可能是清除钮，它和工具的点击区也不能碰到一起。
  const reserved = () => toolsWidth() ? toolsWidth() + rowGap() : 0
  const side = () => Math.max(0, flowWidth() - reserved())
  const visible = computed(() => expanded() ? [...shown(), ...hidden()] : shown())
  const minimum = signal<Record<string, number>>({})
  // 多个工具挤到连第一枚的短写也放不下，或只剩「更多」也放不下，条件从第二行起排。
  const separate = () => {
    if (!TOUCH || !toolsWidth() || !flowWidth()) return false
    const first = visible()[0]
    return side() < (first ? minimum()[first.key] ?? 0 : canFold() ? toggleWidth() : 0)
  }
  const available = (key: string) => !separate() && visible()[0]?.key === key ? side() : flowWidth()
  // null 表示「更多」或「收起」。它和展开后出现的条件也占位置，漏算会让最后一项落在工具下面。
  const lastBeside = computed(() => {
    if (!TOUCH || !toolsWidth() || separate()) return undefined
    const list = visible()
    let left = side()
    let last: string | null | undefined
    for (const field of list) {
      const width = widths()[field.key] ?? Infinity
      if (width > left) return last ?? field.key
      left -= width + CHIP_GAP
      last = field.key
    }
    return canFold() && toggleWidth() <= left ? null : last
  })
  const offset = () => (choiceHeight('sm') - controlHeight('sm')) / 2
  const measure = (key: string, width: number) => {
    if (untracked(widths)[key] !== width) widths.update((map) => ({ ...map, [key]: width }))
  }
  const setValue = (key: string, value: string | undefined) => {
    const current = untracked(() => props.values)
    if ((value ?? '') === (current[key] ?? '')) return
    const next = { ...current }
    if (value) next[key] = value
    else delete next[key]
    props.onChange(next)
  }
  const moreLabel = () => (expanded() ? uiText('ui.common.collapse') : `${uiText('ui.common.more')} ${hidden().length}`)
  /** 收进「更多」里已经生效的条件数：收起时条件看不见，至少让人知道有几条在起作用 */
  const hiddenActive = () => (expanded() ? 0 : hidden().filter((f) => !!props.values[f.key]).length)
  const moreA11y = () => (hiddenActive() > 0 ? `${moreLabel()}, ${uiText('ui.filter.more_active', [hiddenActive()])}` : moreLabel())
  // 清空以后放不下、被收进「更多」的那枚带着键盘焦点时，焦点交给顶上来的一枚，没有就末一枚，一枚都不剩给「更多」（组件标准 3.17）
  const faces = new Map<string, ViewRef>()
  let moreRef: ViewRef | undefined
  const heir = (at: number) => {
    const left = untracked(shown)
    const next = left[at] ?? left[left.length - 1]
    return (next && faces.get(next.key)) ?? moreRef
  }
  const chip = (field: Accessor<FilterField>, index: Accessor<number>) => {
    const key = untracked(field).key
    const pass = passFocusOut(() => heir(untracked(index)))
    cleanup(() => faces.delete(key))
    return (
      <PopupFocus.Provider value={pass.popup}>
        <View class="shrink min-w-0" {...pass.own} onLayout={(e) => measure(field().key, e.bounds.size.width)}
          style={{ maxWidth: TOUCH && available(key) ? available(key) : '100%', marginRight: lastBeside() === key ? reserved() : 0 }}>
          <InlineChipFit.Provider value={{
            room: () => available(key),
            minimum: (width) => {
              if (untracked(minimum)[key] !== width) minimum.update((map) => ({ ...map, [key]: width }))
            },
          }}>
            <FilterChip
              field={field()}
              value={props.values[field().key] ?? ''}
              open={openKey() === field().key}
              viewRef={(node) => faces.set(key, node)}
              onOpenChange={(open) => openKey.set(open ? field().key : null)}
              onChange={(value) => setValue(field().key, value)}
              onRemove={() => setValue(field().key, undefined)}
            />
          </InlineChipFit.Provider>
        </View>
      </PopupFocus.Provider>
    )
  }

  const more = () => (
    <View
      ref={(node) => { moreRef = node }}
      role="button"
      testID="filter-more"
      accessibilityLabel={moreA11y()}
      accessibilityState={{ expanded: expanded() }}
      onPress={toggleExpanded}
      onLayout={(e) => (expanded() ? collapseWidth : moreWidth).set(e.bounds.size.width)}
      hitSlop={TOUCH ? controlHitSlop('sm') : undefined}
      style={TOUCH ? { marginVertical: offset(), marginRight: lastBeside() === null ? reserved() : 0 } : undefined}
      class={`shrink-0 flex-row items-center gap-1 h-(--control-h-sm) px-(--field-px-sm) rounded-(--r-control-sm) ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint ${FOCUS_OUTLINE} ${POINTER}`}
    >
      <Text class={`${TEXT_SIZE.small} text-text-secondary tabular-nums`}>{moreLabel()}</Text>
      <Badge testID="filter-more-active" count={hiddenActive()} accessibilityLabel={uiText('ui.filter.more_active', [hiddenActive()])} />
      {/* 与芯片同一行、同一种箭头：芯片箭头 10（component-standard.md §2），可交互不用 text-tertiary */}
      <Chevron expanded={expanded()} rest="down" size={10} />
    </View>
  )

  // 手机：最上面一行只放撑满的关键字框（字段切换 + 输入），芯片从下一行起折行，刷新 / 重置在芯片第一行的右边
  // （320 宽英文里字段名 + 两个按钮会把输入挤到 0 宽，2026-11-27 手机评审）
  if (TOUCH) return (
    <View testID="record-filter-bar" class="px-3 py-2.5" style={{ rowGap: rowGap() }}>
      <View class="flex-row items-center">
        <View class="flex-1 min-w-0 flex-row items-center gap-2" onLayout={() => headWidth.set(0)}>
          {props.leading}
          <If when={textFields().length > 0}>
            <KeywordSearch
              fields={textFields()}
              field={props.keywordField ?? ''}
              onField={(key) => props.onKeywordField?.(key)}
              values={props.values}
              onSearch={props.onChange}
              inputRef={props.keywordRef}
            />
          </If>
        </View>
      </View>
      <View class="flex-row items-start" style={{ paddingTop: separate() ? toolsHeight() + rowGap() : 0, minHeight: toolsHeight() }}>
        <View testID="filter-chips" onLayout={(e) => flowWidth.set(e.bounds.size.width - 2 * RING_ROOM)}
          class="flex-1 min-w-0 flex-row flex-wrap items-center p-1 -m-1" style={{ columnGap: CHIP_GAP, rowGap: rowGap() }}>
          <Each of={shown()} key={(field) => field.key}>
            {chip}
          </Each>
          <If when={expanded()}>
            <Each of={hidden()} key={(field) => field.key}>
              {chip}
            </Each>
          </If>
          <If when={canFold()}>{more()}</If>
        </View>
        {/* 图标钮比芯片高，往上让一半，和第一行芯片同一条中线 */}
        <View class="absolute top-0 right-0" style={{ marginTop: chipFields().length && !separate() ? offset() : 0 }}
          onLayout={(e) => { toolsWidth.set(e.bounds.size.width); toolsHeight.set(e.bounds.size.height) }}>
          {actions(props)}
        </View>
      </View>
    </View>
  )
  return (
    <View testID="record-filter-bar" class="flex-row items-start gap-2 px-(--space-panel) py-2.5">
      {/* 搜索、芯片、更多在同一个流里从左往右排，折行都回到左缘；内边距只为不裁掉焦点环 */}
      <View
        testID="filter-chips"
        onLayout={(e) => flowWidth.set(e.bounds.size.width - 2 * RING_ROOM)}
        class="flex-1 min-w-0 flex-row flex-wrap items-center gap-2 p-1 -m-1"
      >
        <View class="max-w-full min-w-0 flex-row flex-wrap items-center gap-2" onLayout={(e) => headWidth.set(e.bounds.size.width)}>
          {props.leading}
          <If when={textFields().length > 0}>
            <KeywordSearch
              fields={textFields()}
              field={props.keywordField ?? ''}
              onField={(key) => props.onKeywordField?.(key)}
              values={props.values}
              onSearch={props.onChange}
              inputRef={props.keywordRef}
            />
          </If>
        </View>
        <Each of={shown()} key={(field) => field.key}>
          {chip}
        </Each>
        <If when={expanded()}>
          <Each of={hidden()} key={(field) => field.key}>
            {chip}
          </Each>
        </If>
        <If when={canFold()}>{more()}</If>
      </View>
      {actions(props)}
    </View>
  )
}
