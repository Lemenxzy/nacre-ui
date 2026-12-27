import { Text, View, computed, effect, signal, untracked } from 'nsh'
import type { InputRef, JSX } from 'nsh'
import { Badge } from '../Badge'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { uiText } from '../../text'
import { FilterChip } from './FilterChip'
import { FilterCapsule, FilterPicker } from './FilterPicker'
import { KeywordSearch } from './KeywordSearch'
import type { FilterField, FilterValues } from './types'
import { FOCUS_RING, POINTER } from '../motion'
import { TRANSITION } from '../motionTokens'
import { TEXT_SIZE, TOUCH } from '../textSize'

export type FilterBarProps = {
  fields: FilterField[]
  values: FilterValues
  onChange: (values: FilterValues) => void
  /**
   * inline（默认）平铺字段，放不下的芯片收进「更多」。collapsed 用两步选择器添加条件，只显示生效条件。
   * 两种模式都可提供关键词搜索。模式在创建时读取。
   */
  mode?: 'inline' | 'collapsed'
  /** 收起档用于列表侧栏时，字段搜索、筛选和 controls 排成一行，生效条件在筛选浮层内管理。 */
  sidebar?: { searchField: string; placeholder: string; summaryField?: string }
  /** 收起档带上页面的版面内边距（左右 --space-panel、上下 10，同 inline 档）：记录页这类整页筛选栏；卡片、抽屉里的收起档不给 */
  inset?: boolean
  /** 关键词框选中的字段，由调用方保存。collapsed 模式还需提供 onKeywordField 才显示关键词框。 */
  keywordField?: string
  onKeywordField?: (key: string) => void
  keywordRef?: (node: InputRef) => void
  /** 「更多」展开态在本次运行内按它记忆（每页一个），不进 Storage */
  memoryKey?: string
  onRefresh?: () => void
  refreshing?: boolean
  onClear?: () => void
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
const CHIP_GAP = 8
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

/** 网页版 QueryTable 的 FilterBar：关键词搜索、筛选芯片（默认一行，放不下的收进「更多 N」）、刷新 / 工具位 / 清空筛选，右侧放表格设置与导出 */
export function FilterBar(props: FilterBarProps) {
  return untracked(() => props.mode === 'collapsed') ? collapsedBar(props) : inlineBar(props)
}

/** 行尾的工具：刷新、工具位（常用筛选）、清空（收起档的清空挪到条件行尾，不在这里）、trailing */
function actions(props: FilterBarProps, eraser = true) {
  return (
    <>
      <View class="shrink-0 flex-row items-center">
        <If when={props.onRefresh}>
          <IconButton icon="refresh" testID="filter-refresh" label={uiText('ui.filter.refresh')} loading={props.refreshing === true} onPress={() => props.onRefresh?.()} />
        </If>
        {props.tools}
        <If when={eraser && props.onClear}>
          <IconButton icon="eraser" testID="filter-clear-all" label={uiText('ui.common.reset')} onPress={() => props.onClear?.()} />
        </If>
      </View>
      <View class="shrink-0 flex-row items-center gap-1">{props.trailing}</View>
    </>
  )
}

/**
 * 收起档（ADR 0036，参照 gr8r 任务表；取代 ADR 0027 里 Panelo dashboard-pages-14 的单行排法）：两行。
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
  const picker = (variant: 'button' | 'add') => (
    <FilterPicker fields={pickable()} values={props.values} onValue={setValue} count={active().length} onClear={props.onClear}
      variant={variant} summaryField={props.sidebar?.summaryField} />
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
  const grouped = !TOUCH && untracked(() => !!props.leading)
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
        {/* 关键词、筛选、视图控件在同一个流里从左往右排，折行回到左缘；内外 3pt 抵消，只为不裁掉焦点环 */}
        <View
          testID="filter-tools"
          // scale-allow: 给 1.5pt 焦点环留的 3pt 外扩，内外抵消不占版面
          class="flex-1 min-w-0 gap-2 p-[3px] -m-[3px]"
          classList={{ 'flex-row flex-wrap items-center': !stacked(), 'items-start': stacked() }}
        >
          {grouped ? (
            <>
              <View class="shrink-0" onLayout={(e) => startWidth.set(e.bounds.size.width)}>{props.leading}</View>
              {/* 排序方向按钮出现时先让搜索框收窄，留不下字段和输入区再换行。 */}
              <View class="max-w-full flex-row items-center gap-2"
                classList={{ 'flex-wrap': !stacked() || room() - controlsWidth() < 280 }}
                onLayout={(e) => queryWidth.set(e.bounds.size.width)}>
                {queryTools()}
              </View>
            </>
          ) : <>{props.leading}{queryTools()}</>}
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
            // scale-allow: 给 1.5pt 焦点环留的 3pt 外扩，内外抵消不占版面
            class="flex-1 min-w-0 flex-row flex-wrap items-center gap-1.5 p-[3px] -m-[3px]"
          >
            <Each of={shown()} key={(field) => field.key}>
              {(field, index) => (
                <View class="shrink-0 max-w-full flex-row items-center gap-1.5">
                  {/* 条件之间读成「且」：同时满足（接口只有「且」） */}
                  <If when={index() > 0}>
                    <Text class={`${TEXT_SIZE.small} text-text-tertiary`}>{uiText('ui.filter.and')}</Text>
                  </If>
                  <FilterCapsule
                    field={field()}
                    value={props.values[field().key] ?? ''}
                    open={openKey() === field().key}
                    animateIn={justAdded.has(field().key)}
                    onOpenChange={(open) => openKey.set(open ? field().key : null)}
                    onChange={(value) => setValue(field().key, value)}
                    onRemove={() => {
                      if (untracked(openKey) === field().key) openKey.set(null)
                      setValue(field().key, undefined)
                    }}
                  />
                </View>
              )}
            </Each>
            <View class="flex-row items-center shrink-0 gap-1">
              {picker('add')}
              <If when={props.onClear}>
                <Button variant="ghost" size="xs" testID="filter-clear-all" onPress={() => props.onClear?.()}>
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
  const moreWidth = signal(72)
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
  const chip = (field: FilterField) => (
    <View class="shrink-0" onLayout={(e) => measure(field.key, e.bounds.size.width)}>
      <FilterChip
        field={field}
        value={props.values[field.key] ?? ''}
        open={openKey() === field.key}
        onOpenChange={(open) => openKey.set(open ? field.key : null)}
        onChange={(value) => setValue(field.key, value)}
        onRemove={() => setValue(field.key, undefined)}
      />
    </View>
  )

  const more = () => (
    <View
      role="button"
      testID="filter-more"
      accessibilityLabel={moreA11y()}
      accessibilityState={{ expanded: expanded() }}
      onPress={toggleExpanded}
      onLayout={(e) => moreWidth.set(e.bounds.size.width)}
      class={`shrink-0 flex-row items-center gap-1 h-(--control-h-sm) px-(--field-px-sm) rounded-(--r-control-sm) ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint ${FOCUS_RING} ${POINTER}`}
    >
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{moreLabel()}</Text>
      <Badge testID="filter-more-active" count={hiddenActive()} label={uiText('ui.filter.more_active', [hiddenActive()])} />
      {/* 与芯片同一行、同一种箭头：芯片箭头 10（component-standard.md §2），可交互不用 text-tertiary */}
      <Icon name={expanded() ? 'chevron-up' : 'chevron-down'} size={10} color="muted-foreground" />
    </View>
  )

  // 手机：第一行只放撑满的关键字框（字段切换 + 输入），芯片从第二行起折行，刷新 / 重置排在芯片行尾
  // （320 宽英文里字段名 + 两个按钮会把输入挤到 0 宽，2026-11-27 手机评审）
  if (TOUCH) return (
    <View testID="record-filter-bar" class="gap-2 px-3 py-2.5">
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
      <View class="flex-row items-start gap-1">
        <View testID="filter-chips" onLayout={(e) => flowWidth.set(e.bounds.size.width - 6)}
          // scale-allow: 给 1.5pt 焦点环留的 3pt 外扩，内外抵消不占版面
          class="flex-1 min-w-0 flex-row flex-wrap items-center gap-2 p-[3px] -m-[3px]">
          <Each of={shown()} key={(field) => field.key}>
            {(field) => chip(field())}
          </Each>
          <If when={expanded()}>
            <Each of={hidden()} key={(field) => field.key}>
              {(field) => chip(field())}
            </Each>
          </If>
          <If when={canFold()}>{more()}</If>
        </View>
        {actions(props)}
      </View>
    </View>
  )
  return (
    <View testID="record-filter-bar" class="flex-row items-start gap-2 px-(--space-panel) py-2.5">
      {/* 搜索、芯片、更多在同一个流里从左往右排，折行都回到左缘；内边距只为不裁掉焦点环 */}
      <View
        testID="filter-chips"
        onLayout={(e) => flowWidth.set(e.bounds.size.width - 6)}
        // scale-allow: 给 1.5pt 焦点环留的 3pt 外扩，内外抵消不占版面
        class="flex-1 min-w-0 flex-row flex-wrap items-center gap-2 p-[3px] -m-[3px]"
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
          {(field) => chip(field())}
        </Each>
        <If when={expanded()}>
          <Each of={hidden()} key={(field) => field.key}>
            {(field) => chip(field())}
          </Each>
        </If>
        <If when={canFold()}>{more()}</If>
      </View>
      {actions(props)}
    </View>
  )
}
