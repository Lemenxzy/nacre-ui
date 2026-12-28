import { List, Text, View, computed, signal, untracked } from 'nsh'
import { defaultFieldMenu } from '../fieldMenu'
import { menuItemHeight } from '../controlMetrics'
import { MenuEmpty } from '../MenuEmpty'
import type { JSX } from 'nsh'
import { FIELD_INPUT } from '../surface'
import { Input } from 'nsh/base'
import { Combobox } from '../Combobox'
import { Button } from '../Button'
import { CheckMark } from '../Checkbox'
import { Icon } from '../Icon'
import { FOCUS_RING, POINTER } from '../motion'
import { scrollbarTheme } from '../scrollbar'
import { toast } from '../toastStore'
import { uiText } from '../../text'
import { textTooltip } from '../HelpTip'
import { checkStates, splitValues, toggleNode, treeIndex } from './options'
import type { CheckState } from './options'
import type { FilterField } from './types'
import { TREE_WIDTH } from './menuFit'
import { TRANSITION } from '../motionTokens'
import { TEXT_SIZE } from '../textSize'

export type EditorProps = {
  field: FilterField
  value: string
  onChange: (value: string | undefined) => void
  onDone: () => void
  anchorWidth?: number
  /** 浮层定下的宽（右边放不下时收窄过，dropdownFit）；单选 / 多选按它定宽，不给时（不在芯片里）按 anchorWidth 与选项读得全取大；树形不给时 280 */
  width?: number
  /** 编辑器根节点的 testID，默认 `filter-editor-${field.key}`；多选的「应用」「清空」在它后面加 `-apply` / `-clear` */
  testID?: string
}

// Input sm 28：1pt input 边，焦点 border-ring + 3pt ring/50（tokens §3）
const INPUT_CLASS = `h-(--control-h-sm) px-(--field-inset-sm) ${TEXT_SIZE.small} text-foreground ${FIELD_INPUT}`

/** 多选：同一浮层里搜索（多于 10 项才出）+ 勾选列表，勾一项就生效、浮层不关（ADR 0036）；选项带 tone 时文字后跟状态点（Combobox 画） */
export function MultiEditor(props: EditorProps) {
  return (
    <Combobox
      testID={props.testID ?? `filter-editor-${props.field.key}`}
      multiple
      live
      options={(props.field.options ?? []).filter((o) => o.value)}
      value={splitValues(props.value)}
      onChange={(values) => {
        if (props.field.maxSelected !== 0 && overLimit(values, props.field.maxSelected ?? MAX_SELECTED)) return false
        props.onChange(values.join(',') || undefined)
      }}
      onDone={props.onDone}
      searchable={props.field.searchable}
      searchPlaceholder={props.field.searchPlaceholder}
      accessibilityLabel={props.field.label}
      anchorWidth={props.anchorWidth}
      minWidth={props.width}
    />
  )
}

const SEARCH_THRESHOLD = 10
const TREE_MAX_HEIGHT = 264
export const MAX_SELECTED = 50

/** 选太多时提示并拒绝（网页版单个筛选条件最多 50 项） */
function overLimit(values: readonly string[], max: number): boolean {
  if (values.length <= max) return false
  toast.show({ tone: 'warning', message: uiText('ui.filter.max_reached', [max]) })
  return true
}

type TreeRowProps = { testID: string; label: string; checked: boolean; mixed: boolean; depth: number; muted?: boolean; lane: boolean; onToggle: () => void; fold?: JSX.Element }

/**
 * 树形一行：行区 mx-1、左右内边距 8；层级缩进（16 × 层数）在勾选框的点击区里（点这一段也勾），
 * 行尾 16 的折叠钮单独可点。名称截断时悬停看全文：按实际排出来的文字判断（同 Disclosure），不按估宽（W 这类宽字形会估窄）
 */
function TreeRow(props: TreeRowProps) {
  const laidOut = signal<string | null>(null)
  const truncated = () => laidOut() !== null && laidOut() !== props.label
  return (
    <View testID={`${props.testID}-row`} style={{ paddingLeft: defaultFieldMenu.row() }} class="h-(--menu-item-h) mx-1 pr-2 rounded-(--r-menu-item) flex-row items-center gap-2 hover:bg-highlight">
      <View
        role="checkbox"
        testID={props.testID}
        accessibilityLabel={props.label}
        accessibilityState={{ checked: props.mixed ? 'mixed' : props.checked }}
        onPress={props.onToggle}
        class={`flex-1 min-w-0 self-stretch flex-row items-center gap-2 rounded-sm ${FOCUS_RING} ${POINTER}`}
        style={{ paddingLeft: props.depth * 16 }}
      >
        <CheckMark checked={props.checked} mixed={props.mixed} />
        <Text
          class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body}`}
          classList={{ 'text-popover-foreground': !props.muted, 'text-muted-foreground': props.muted === true }}
          tooltip={truncated() ? textTooltip(props.label) : undefined}
          onTextLayout={(e) => laidOut.set(e.lines.map((line) => line.text).join(''))}
        >
          {props.label}
        </Text>
      </View>
      <If when={props.lane}>
        <View class="w-4 h-4 items-center justify-center">{props.fold}</View>
      </If>
    </View>
  )
}

/** 树形多选（同网页版），骨架与 Combobox 一致：搜索栏（选项多于 10 个才出）加 32 行高列表（首行全选）；
 * 行内是勾选框、名称、行尾 16 的展开箭头列（同菜单子级箭头放右，文字左缘对齐触发器），间距都是 8，每层缩进 16；父节点半选；勾一下就生效（ADR 0036），清空用条件上的 × */
export function TreeEditor(props: EditorProps) {
  const index = computed(() => treeIndex(props.field.options))
  const branched = () => index().branches.size > 0
  const draft = signal<string[]>(splitValues(props.value))
  const query = signal('')
  const collapsed = signal<Set<string>>(new Set())
  const states = computed(() => checkStates(index(), new Set(draft())))
  const state = (value: string) => states().get(value) ?? 'off'
  const matches = computed(() => {
    const q = query().trim().toLowerCase()
    if (!q) return null
    const { items, parentOf } = index()
    const hit = new Set<string>()
    for (const o of items) {
      if (!o.label.toLowerCase().includes(q)) continue
      let value: string | undefined = o.value
      while (value && !hit.has(value)) {
        hit.add(value)
        value = parentOf.get(value)
      }
    }
    return hit
  })
  const visible = computed(() => {
    const { items } = index()
    const hit = matches()
    if (hit) return items.filter((o) => hit.has(o.value))
    const out: typeof items = []
    let skipBelow = Infinity
    for (const o of items) {
      if (o.depth > skipBelow) continue
      skipBelow = Infinity
      out.push(o)
      if (collapsed().has(o.value)) skipBelow = o.depth
    }
    return out
  })
  const visibleLeaves = computed(() => {
    const { subtree, branches } = index()
    const leaves = new Set<string>()
    for (const o of visible()) for (const v of subtree.get(o.value) ?? []) if (!branches.has(v)) leaves.add(v)
    return [...leaves]
  })
  const allState = computed<CheckState>(() => {
    const leaves = visibleLeaves()
    const count = leaves.filter((leaf) => state(leaf) === 'on').length
    return leaves.length > 0 && count === leaves.length ? 'on' : count > 0 ? 'mixed' : 'off'
  })
  /** 勾一下就生效（ADR 0036）：超出上限的这一下不算 */
  const commit = (next: string[]) => {
    if (props.field.maxSelected !== 0 && overLimit(next, props.field.maxSelected ?? MAX_SELECTED)) return
    draft.set(next)
    props.onChange(next.join(',') || undefined)
  }
  const toggle = (value: string) => commit(toggleNode(untracked(index), untracked(draft), value, untracked(() => state(value)) !== 'on'))
  const toggleAll = () => {
    const leaves = untracked(visibleLeaves)
    const drop = new Set(leaves)
    commit(untracked(allState) === 'on' ? untracked(draft).filter((v) => !drop.has(v)) : [...new Set([...untracked(draft), ...leaves])])
  }
  const flip = (value: string) =>
    collapsed.update((set) => {
      const next = new Set(set)
      if (next.has(value)) next.delete(value)
      else next.add(value)
      return next
    })
  const folded = (value: string) => collapsed().has(value) && !matches()
  const treeWidth = () => props.width ?? TREE_WIDTH
  return (
    // 定宽 280（TREE_WIDTH）；芯片两边都放不下时按 fit 收窄过的宽（props.width），名称截断、悬停看全文
    <View testID={props.testID ?? `filter-editor-${props.field.key}`} style={{ width: treeWidth() }}>
      <If when={index().items.length > SEARCH_THRESHOLD}>
        <View class="flex-row items-center gap-2 h-9 pr-3 border-b border-border" style={{ paddingLeft: defaultFieldMenu.search() }}>
          <Icon name="search" size={14} color="muted-foreground" />
          <Input
            testID={`filter-search-${props.field.key}`}
            autoFocus
            value={query()}
            onChange={(e) => query.set(e.value)}
            placeholder={props.field.searchPlaceholder ?? uiText('ui.select.search_placeholder')}
            class={`flex-1 ${TEXT_SIZE.body} text-foreground placeholder:text-text-tertiary`}
          />
        </View>
      </If>
      <If
        when={visible().length > 0}
        else={<MenuEmpty text={uiText('ui.select.no_options')} />}
      >
        <List
          smoothWheel
          scrollbar={scrollbarTheme()}
          each={visible()}
          keyExtractor={(o) => o.value}
          estimatedItemSize={menuItemHeight()}
          contentClass="py-1"
          style={{ height: Math.min(TREE_MAX_HEIGHT, (visible().length + 1) * menuItemHeight() + 12) }}
          header={
            <TreeRow
              testID={`filter-tree-all-${props.field.key}`}
              label={uiText('ui.common.select_all')}
              checked={allState() === 'on'}
              mixed={allState() === 'mixed'}
              depth={0}
              muted
              lane={branched()}
              onToggle={toggleAll}
            />
          }
        >
          {(o) => (
            <TreeRow
              testID={`filter-tree-${o().value}`}
              label={o().label}
              checked={state(o().value) === 'on'}
              mixed={state(o().value) === 'mixed'}
              depth={o().depth}
              lane={branched()}
              onToggle={() => toggle(o().value)}
              fold={
                index().branches.has(o().value) ? (
                  <View
                    role="button"
                    testID={`filter-tree-fold-${o().value}`}
                    accessibilityLabel={uiText(folded(o().value) ? 'ui.common.expand' : 'ui.common.collapse')}
                    accessibilityState={{ expanded: !folded(o().value) }}
                    hitSlop={4}
                    onPress={() => flip(o().value)}
                    class={`w-4 h-4 items-center justify-center rounded-sm ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint ${FOCUS_RING} ${POINTER}`}
                  >
                    <Icon name={folded(o().value) ? 'chevron-right' : 'chevron-down'} size={12} color="muted-foreground" />
                  </View>
                ) : undefined
              }
            />
          )}
        </List>
      </If>
    </View>
  )
}

const digitsOnly = (text: string) => text.replace(/[^\d]/g, '')

/** 数字区间：最小值、最大值两个数字框，回车或「确定」生效 */
export function RangeEditor(props: EditorProps) {
  const [min0 = '', max0 = ''] = props.value.split(',')
  const min = signal(min0)
  const max = signal(max0)
  const commit = () => {
    props.onChange(min() || max() ? `${min()},${max()}` : undefined)
    props.onDone()
  }
  return (
    <View testID={props.testID ?? `filter-editor-${props.field.key}`} class="flex-row items-center gap-2">
      <Input
        testID={`filter-min-${props.field.key}`}
        autoFocus
        value={min()}
        placeholder={uiText('ui.number_range.min')}
        onChange={(e) => min.set(digitsOnly(e.value))}
        onSubmit={commit}
        class={`w-22 ${INPUT_CLASS} tabular-nums`}
      />
      <Text class={`${TEXT_SIZE.small} text-text-tertiary`}>–</Text>
      <Input
        testID={`filter-max-${props.field.key}`}
        value={max()}
        placeholder={uiText('ui.number_range.max')}
        onChange={(e) => max.set(digitsOnly(e.value))}
        onSubmit={commit}
        class={`w-22 ${INPUT_CLASS} tabular-nums`}
      />
      <Button testID={`filter-apply-${props.field.key}`} size="sm" variant="primary" onPress={commit}>
        {uiText('ui.common.apply')}
      </Button>
    </View>
  )
}

/** 文本 / 整数：回车生效，整数只收数字 */
export function TextEditor(props: EditorProps) {
  const draft = signal(props.value)
  const numeric = props.field.type === 'int'
  const commit = () => {
    props.onChange(draft().trim() || undefined)
    props.onDone()
  }
  return (
    <Input
      testID={props.testID ?? `filter-editor-${props.field.key}`}
      autoFocus
      value={draft()}
      placeholder={props.field.label}
      onChange={(e) => draft.set(numeric ? digitsOnly(e.value) : e.value)}
      onSubmit={commit}
      onBlur={() => props.onChange(draft().trim() || undefined)}
      class={`w-55 ${INPUT_CLASS}`}
    />
  )
}
