import { List, Text, View, announce, computed, effect, inputModality, keymap, screenReaderEnabled, signal, untracked } from 'nsh'
import { defaultFieldMenu } from '../fieldMenu'
import { menuItemHeight } from '../controlMetrics'
import { MenuEmpty } from '../MenuEmpty'
import { PopoverInitialFocus } from '../Popover'
import type { JSX, ListRef, ViewRef } from 'nsh'
import { FIELD_IDLE_BORDER, FIELD_INPUT_BASE, FIELD_INPUT_PLACEHOLDER } from '../surface'
import { Input } from 'nsh/base'
import { Combobox } from '../Combobox'
import { Button } from '../Button'
import { CheckMark } from '../Checkbox'
import { ChoiceOnTint } from '../choiceStates'
import { Icon } from '../Icon'
import { useOverlayWindow } from '../overlayWindow'
import { Chevron, POINTER } from '../motion'
import { useScrollbar } from '../scrollbar'
import { toast } from '../toastStore'
import { uiText } from '../../text'
import { controlMemory, fieldMemory, handFocus } from '../focusMemory'
import { fullText } from '../fullText'
import { present, slot } from '../slot'
import { reversedNotice } from './reversed'
import { checkStates, splitValues, toggleNode, treeIndex } from './options'
import type { CheckState, TreeOption } from './options'
import type { FilterField } from './types'
import { NUMBER_WIDTH, TEXT_WIDTH, TREE_WIDTH } from './menuFit'
import { TRANSITION } from '../motionTokens'
import { TEXT_SIZE } from '../textSize'

export type EditorProps = {
  /** 筛哪个字段：名字、选项、上限都从它取 */
  field: FilterField
  /** 字段值，写法同 FilterBar 的 values */
  value: string
  /** 值生效时调：多选、树形勾一下就调，文本和区间在提交时调；没有值时给 undefined */
  onChange: (value: string | undefined) => void
  /** 选完、提交或取消，该收起浮层了 */
  onDone: () => void
  /** 触发器的外宽；只有单选、多选用它定宽，不在芯片里时不用给 */
  anchorWidth?: number
  /** 浮层定下的宽（右边放不下时收窄过，dropdownFit）；单选 / 多选按它定宽，不给时（不在芯片里）按 anchorWidth 与选项读得全取大；树形不给时 280 */
  width?: number
  /** 编辑器根节点的 testID，默认 `filter-editor-${field.key}`；多选的「应用」「清空」在它后面加 `-apply` / `-clear` */
  testID?: string
  /** 挂上就把键盘焦点放进来，默认 true；直接摆在页面上（不在浮层里）时传 false。MultiEditor 用的是 Combobox，总会拿焦点 */
  autoFocus?: boolean
}

/** 小表单里的输入框，sm 28；边色由 `border` 给，静止、出错各一种 */
const INPUT_CLASS = `h-(--control-h-sm) px-(--field-inset-sm) ${TEXT_SIZE.small} text-foreground ${FIELD_INPUT_PLACEHOLDER} ${FIELD_INPUT_BASE}`
const INPUT_IDLE = `${FIELD_IDLE_BORDER} focus:border-ring`
const INPUT_INVALID = 'border-destructive focus:outline-destructive/65'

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
/** 树最多露这么多行，多了滚动；多半行，看得出下面还有 */
const TREE_ROWS = 7.5
export const MAX_SELECTED = 50

/** 选太多时提示并拒绝（网页版单个筛选条件最多 50 项） */
function overLimit(values: readonly string[], max: number): boolean {
  if (values.length <= max) return false
  toast.show({ tone: 'warning', message: uiText('ui.filter.max_reached', [max]) })
  return true
}

/** 折叠钮占的宽：钮 16，离勾选框 4 */
const FOLD_LANE = 20

type TreeRowProps = {
  testID: string
  label: string
  checked: boolean
  mixed: boolean
  depth: number
  /** 键盘当前行 */
  current: boolean
  muted?: boolean
  /** 树里有能展开的行：每行最前面都留箭头的位 */
  lane: boolean
  onToggle: () => void
  onPoint: () => void
  fold?: JSX.Element
}

/**
 * 树形一行：行区 mx-1、左右内边距 8；从左到右是层级缩进（16 × 层数）、16 的折叠钮、勾选框、名称，没有下级的也留折叠钮的位（组件标准 3.14）。
 * 整行都是勾选的点击区，只有折叠钮那 24 见方单独可点。名称截断时悬停看全文：按实际排出来的文字判断（同 Disclosure），不按估宽（W 这类宽字形会估窄）。
 * 行自己不拿焦点：整棵树只占一站，当前行由 TreeEditor 记；用指针时只亮指针停着的那行，按了键才亮当前行（同菜单，menuReveal.ts）
 */
function TreeRow(props: TreeRowProps) {
  const full = fullText(() => props.label)
  const fold = slot(() => props.fold)
  /** 指针在这一行上 */
  const over = signal(false)
  /** 行现在铺着当前行的底：没勾的框要换深一点的边才认得出（组件标准 4.2） */
  const tinted = () => props.current || (over() && inputModality() !== 'keyboard')
  const indent = () => props.depth * 16
  return (
    <View
      testID={`${props.testID}-row`}
      style={{ paddingLeft: defaultFieldMenu.row() }}
      class="relative h-(--menu-item-h) mx-1 pr-2 rounded-(--r-menu-item) flex-row items-center"
      classList={{ 'bg-menu-current': props.current, 'hover:bg-menu-current active:bg-menu-current': inputModality() !== 'keyboard' }}
      onMouseMove={props.onPoint}
      // 滚轮把行挪到指针下面，亮的就换成这一行，当前行跟着它。用键盘时不跟：列表滚起来以后，停着的指针会把当前行抢走，回车勾错一行
      onMouseEnter={() => {
        over.set(true)
        if (untracked(inputModality) !== 'keyboard') props.onPoint()
      }}
      onMouseLeave={() => over.set(false)}
    >
      <View
        role="checkbox"
        testID={props.testID}
        accessibilityLabel={props.label}
        accessibilityState={{ checked: props.mixed ? 'mixed' : props.checked }}
        focusable={false}
        onPress={props.onToggle}
        class={`group flex-1 min-w-0 self-stretch flex-row items-center gap-2 ${POINTER}`}
        style={{ paddingLeft: indent() + (props.lane ? FOLD_LANE : 0) }}
      >
        <ChoiceOnTint.Provider value={tinted}>
          <CheckMark testID={`${props.testID}-box`} checked={props.checked} mixed={props.mixed} />
        </ChoiceOnTint.Provider>
        <Text
          class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body}`}
          classList={{ 'text-popover-foreground': !props.muted && !props.current, 'text-muted-foreground': props.muted === true && !props.current, 'text-menu-current-foreground': props.current }}
          tooltip={full.tip()}
          onTextLayout={full.onTextLayout}
        >
          {props.label}
        </Text>
      </View>
      <If when={present(fold())}>
        <View class="absolute w-4 h-4" style={{ left: defaultFieldMenu.row() + indent(), top: (menuItemHeight() - 16) / 2 }}>{fold() as JSX.Element}</View>
      </If>
    </View>
  )
}

/** 「全选」是列表的第一行，方向键和别的行一起走 */
const ALL = ':all'
const ALL_ROW: TreeOption = { value: ALL, label: '', depth: 0 }

/** 树形多选（网页版 DataTreeSelect），骨架与 Combobox 一致：搜索栏（选项多于 10 个才出）加 32 行高列表（首行全选）；
 * 行内是展开箭头、勾选框、名称，每层缩进 16；父节点半选；勾一下就生效（ADR 0036），清空用条件上的 ×。
 * 打开时选过的第一项就在眼前，方向键从它起。键盘：整棵树占一站。↑↓、Home、End 换当前行，← 收起或回到上级，→ 展开或进到下级，空格勾选；有搜索框时焦点一直在框里，⏎ 勾选，框里有字时 ← → Home End 归光标 */
export function TreeEditor(props: EditorProps) {
  const index = computed(() => treeIndex(props.field.options))
  const branched = () => index().branches.size > 0
  const draft = signal<string[]>(splitValues(props.value))
  const query = signal('')
  const memory = fieldMemory()
  const collapsed = signal<Set<string>>(new Set())
  const states = computed(() => checkStates(index(), new Set(draft())))
  const state = (value: string) => states().get(value) ?? 'off'
  const has = (o: TreeOption, q: string) => o.label.toLowerCase().includes(q)
  const matches = computed(() => {
    const q = query().trim().toLowerCase()
    if (!q) return null
    const { items, parentOf } = index()
    const hit = new Set<string>()
    for (const o of items) {
      if (!has(o, q)) continue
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

  const searchable = () => index().items.length > SEARCH_THRESHOLD
  const rows = computed(() => (visible().length > 0 ? [ALL_ROW, ...visible()] : []))
  const label = (o: TreeOption) => (o.value === ALL ? uiText('ui.common.select_all') : o.label)
  /** 当前行：方向键走到的，或指针停着的 */
  const current = signal<string | null>(null)
  /** 键盘焦点在树上或搜索框里 */
  const focused = signal(false)
  const at = () => untracked(rows).findIndex((o) => o.value === untracked(current))
  let list: ListRef | null = null
  const opened = new Set(untracked(draft))
  /** 打开时选过的第一项现在排在第几行，没选过的是 -1。每次现找：折叠、搜索以后行会变 */
  const chosen = () =>
    untracked(() => {
      const before = checkStates(index(), opened)
      return rows().findIndex((o) => o.value !== ALL && before.get(o.value) === 'on')
    })
  /** 打开时最上面露哪一行：选过的在中间（组件标准 9.12），本来就看得见的、正在搜索的不滚 */
  const top = () => {
    const row = untracked(query) ? -1 : chosen()
    return row < Math.floor(TREE_ROWS) ? 0 : row - Math.floor(TREE_ROWS / 2)
  }
  const scrollbar = useScrollbar()
  const seen = { first: 0, last: -1 }
  const speak = () => {
    const row = untracked(rows)[at()]
    if (!row || !screenReaderEnabled()) return
    const now = untracked(() => (row.value === ALL ? allState() : state(row.value)))
    announce(uiText(now === 'on' ? 'ui.tree.checked' : now === 'mixed' ? 'ui.tree.mixed' : 'ui.tree.unchecked', [label(row)]))
  }
  const go = (to: number) => {
    const row = untracked(rows)[to]
    if (!row) return
    current.set(row.value)
    if (to <= seen.first) list?.scrollToIndex({ index: to, animated: false, viewPosition: 0 })
    else if (to >= seen.last) list?.scrollToIndex({ index: to, animated: false, viewPosition: 1 })
    speak()
  }
  /** 还没有当前行时（用指针点开的），从选过的那一项起；没选过的，第一下 ↓ 是第一行，↑ 是最后一行（组件标准 9.13） */
  const step = (delta: number) => {
    const last = untracked(rows).length - 1
    const from = at() < 0 ? chosen() : at()
    go(from < 0 ? (delta > 0 ? 0 : last) : Math.max(0, Math.min(last, from + delta)))
  }
  const check = () => {
    const row = untracked(rows)[at()]
    if (!row) return go(0)
    if (row.value === ALL) toggleAll()
    else toggle(row.value)
    speak()
  }
  const outward = () => {
    const value = untracked(current)
    if (value === null || value === ALL) return
    if (untracked(index).branches.has(value) && !untracked(() => folded(value))) return flip(value)
    const parent = untracked(index).parentOf.get(value)
    if (parent) go(untracked(rows).findIndex((o) => o.value === parent))
  }
  const inward = () => {
    const value = untracked(current)
    if (value === null || !untracked(index).branches.has(value)) return
    if (untracked(() => folded(value))) flip(value)
    else step(1)
  }
  effect(() => {
    if (!focused()) return
    return keymap.bind({ up: () => step(-1), down: () => step(1) }, { when: 'always', repeat: true })
  })
  effect(() => {
    if (!focused()) return
    return keymap.bind({ enter: check }, { when: 'always', forFocus: true })
  })
  effect(() => {
    if (!focused()) return
    return keymap.bind({ space: check }, { when: 'notEditing', forFocus: true })
  })
  // 框里有字时这四个键归光标
  effect(() => {
    if (!focused() || query()) return
    return keymap.bind({ left: outward, right: inward, home: () => go(0), end: () => go(untracked(rows).length - 1) }, { when: 'always' })
  })
  /** 键盘进来时选过的那一项就亮着，没选过的是第一行；用指针点开的先不亮 */
  const startRow = () => (focused() && inputModality() === 'keyboard' ? (rows()[Math.max(0, chosen())]?.value ?? null) : null)
  // 打了字就把第一个对得上的行当成当前行，回车勾它；不停在「全选」和它的上级上
  effect(() => {
    const q = query().trim().toLowerCase()
    untracked(() => current.set(q ? (visible().find((o) => has(o, q))?.value ?? null) : startRow()))
  })
  const registerInitialFocus = PopoverInitialFocus()
  const window = useOverlayWindow()
  const tree = controlMemory()
  const takeFocus = (node: ViewRef) => {
    if (searchable() || props.autoFocus === false) return
    registerInitialFocus?.(node)
    tree.ref(node)
    // 浮层已经开着、这一步才换进来（筛选选择器的第二步）：挂上那一拍还聚焦不了，推到下一拍，没接住就再给
    handFocus(window, () => node)
  }
  return (
    // 定宽 280（TREE_WIDTH）；芯片两边都放不下时按 fit 收窄过的宽（props.width），名称截断、悬停看全文
    <View
      testID={props.testID ?? `filter-editor-${props.field.key}`}
      style={{ width: treeWidth() }}
      onFocusIn={() => {
        focused.set(true)
        if (untracked(current) === null) current.set(untracked(startRow))
      }}
      onFocusOut={() => focused.set(false)}
    >
      <If when={searchable()}>
        <View class="flex-row items-center gap-2 h-9 pr-3 border-b border-border" style={{ paddingLeft: defaultFieldMenu.search() }}>
          <View class="w-4 items-center"><Icon name="search" size={14} color="muted-foreground" /></View>
          <Input
            {...memory}
            testID={`filter-search-${props.field.key}`}
            accessibilityLabel={`${uiText('ui.common.search')} ${props.field.label}`}
            autoFocus={props.autoFocus !== false}
            value={query()}
            onChange={(e) => query.set(e.value)}
            placeholder={props.field.searchPlaceholder ?? uiText('ui.select.search_placeholder')}
            class={`flex-1 ${TEXT_SIZE.body} text-foreground placeholder:text-text-tertiary`}
          />
        </View>
      </If>
      <If
        when={rows().length > 0}
        else={<MenuEmpty text={uiText('ui.select.no_options')} />}
      >
        {/* 当前行就是焦点指示，树自己不另画环（同菜单、列表框） */}
        <View ref={takeFocus} role="group" accessibilityLabel={props.field.label} focusable={!searchable()} onFocus={tree.onFocus} onBlur={tree.onBlur}>
          <List
            ref={(node: ListRef) => {
              list = node
            }}
            smoothWheel
            scrollbar={scrollbar}
            each={rows()}
            keyExtractor={(o) => o.value}
            estimatedItemSize={menuItemHeight()}
            initialScrollIndex={top()}
            contentClass="py-1"
            style={{ height: Math.min(TREE_ROWS * menuItemHeight() + 4, rows().length * menuItemHeight() + 8) }}
            onViewableItemsChange={(info) => {
              const indices = info.viewableItems.map((item) => item.index)
              seen.first = indices.length ? Math.min(...indices) : 0
              seen.last = indices.length ? Math.max(...indices) : -1
            }}
          >
            {(o) => {
              const all = () => o().value === ALL
              const now = () => (all() ? allState() : state(o().value))
              return (
                <TreeRow
                  testID={all() ? `filter-tree-all-${props.field.key}` : `filter-tree-${o().value}`}
                  label={label(o())}
                  checked={now() === 'on'}
                  mixed={now() === 'mixed'}
                  depth={o().depth}
                  current={focused() && inputModality() === 'keyboard' && current() === o().value}
                  muted={all()}
                  lane={branched()}
                  onToggle={() => (all() ? toggleAll() : toggle(o().value))}
                  onPoint={() => current.set(o().value)}
                  fold={
                    index().branches.has(o().value) ? (
                      <View
                        role="button"
                        testID={`filter-tree-fold-${o().value}`}
                        accessibilityLabel={`${uiText(folded(o().value) ? 'ui.common.expand' : 'ui.common.collapse')} ${o().label}`}
                        accessibilityState={{ expanded: !folded(o().value) }}
                        focusable={false}
                        hitSlop={4}
                        onPress={() => flip(o().value)}
                        class={`w-4 h-4 items-center justify-center rounded-sm ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint ${POINTER}`}
                      >
                        <Chevron expanded={!folded(o().value)} />
                      </View>
                    ) : undefined
                  }
                />
              )
            }}
          </List>
        </View>
      </If>
    </View>
  )
}

const digitsOnly = (text: string) => text.replace(/[^\d]/g, '')

/** 数字区间：最小值、最大值两个数字框，回车或「应用」生效。最小值大于最大值时标出错、说明原因，不能应用；打字停下来或按了回车才说，不在打到一半时跳出来 */
export function RangeEditor(props: EditorProps) {
  const [min0 = '', max0 = ''] = props.value.split(',')
  const min = signal(min0)
  const max = signal(max0)
  const reversed = computed(() => min() !== '' && max() !== '' && Number(min()) > Number(max()))
  const { shown: invalid, say } = reversedNotice(reversed)
  const commit = () => {
    if (untracked(reversed)) return say()
    props.onChange(min() || max() ? `${min()},${max()}` : undefined)
    props.onDone()
  }
  const field = (side: 'min' | 'max') => {
    const value = side === 'min' ? min : max
    const text = uiText(side === 'min' ? 'ui.number_range.min' : 'ui.number_range.max')
    const memory = fieldMemory()
    return (
      <Input
        {...memory}
        testID={`filter-${side}-${props.field.key}`}
        accessibilityLabel={`${props.field.label} ${text}`}
        accessibilityState={{ invalid: invalid() }}
        autoFocus={side === 'min' && props.autoFocus !== false}
        value={value()}
        placeholder={text}
        onChange={(e) => value.set(digitsOnly(e.value))}
        onSubmit={commit}
        class={`${INPUT_CLASS} tabular-nums`}
        classList={{ [INPUT_IDLE]: !invalid(), [INPUT_INVALID]: invalid() }}
        style={{ width: NUMBER_WIDTH }}
      />
    )
  }
  return (
    <View testID={props.testID ?? `filter-editor-${props.field.key}`} class="gap-2">
      <View class="flex-row items-center gap-2">
        {field('min')}
        <Text class={`${TEXT_SIZE.small} text-text-tertiary`}>–</Text>
        {field('max')}
        <Button testID={`filter-apply-${props.field.key}`} size="sm" variant="primary" disabled={invalid()} onPress={commit}>
          {uiText('ui.common.apply')}
        </Button>
      </View>
      <If when={invalid()}>
        <Text testID={`filter-error-${props.field.key}`} accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-destructive-text`}>
          {uiText('ui.number_range.reversed')}
        </Text>
      </If>
    </View>
  )
}

/** 文本 / 整数：回车生效，整数只收数字 */
export function TextEditor(props: EditorProps) {
  const draft = signal(props.value)
  const memory = fieldMemory()
  const numeric = props.field.type === 'int'
  const commit = () => {
    props.onChange(draft().trim() || undefined)
    props.onDone()
  }
  return (
    <Input
      {...memory}
      testID={props.testID ?? `filter-editor-${props.field.key}`}
      accessibilityLabel={props.field.label}
      autoFocus={props.autoFocus !== false}
      value={draft()}
      placeholder={props.field.label}
      onChange={(e) => draft.set(numeric ? digitsOnly(e.value) : e.value)}
      onSubmit={commit}
      onBlur={() => {
        memory.onBlur()
        props.onChange(draft().trim() || undefined)
      }}
      class={`${INPUT_CLASS} ${INPUT_IDLE}`}
      style={{ width: TEXT_WIDTH }}
    />
  )
}
