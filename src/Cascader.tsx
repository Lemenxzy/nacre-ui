import { Text, View, computed, effect, inputModality, keymap, signal, untracked } from 'nsh'
import { MenuEmpty } from './MenuEmpty'
import { createDropdownFit, dropdownRoom, labelWidth } from './dropdownFit'
import { fieldMemory } from './focusMemory'
import type { DropdownPlacement } from './dropdownFit'
import { floatStyle } from './surface'
import { Command, Popover } from 'nsh/base'
import type { CommandRef } from 'nsh/base'
import type { ViewRef } from 'nsh'
import { ContentSwap, FOCUS_OUTLINE_INSET, popupMotion, POINTER } from './motion'
import { COMBOBOX_POPUP_CLASS } from './Combobox'
import { Icon } from './Icon'
import { MENU_CURRENT_TEXT } from './menuRow'
import { menuRowClass } from './menuReveal'
import { IconButton } from './IconButton'
import { trackPopup } from './menu'
import { Input } from 'nsh/base'
import { defaultFieldMenu as menu, menuBlocks, menuListHeight } from './fieldMenu'
import { SelectTrigger } from './SelectTrigger'
import { uiText } from '../text'
import { textTooltip } from './HelpTip'
import { TRANSITION } from './motionTokens'
import { useActive } from './Activity'
import { TOUCH, TEXT_SIZE } from './textSize'
import { labelsAt, leavesOf, levelAt } from './cascaderTree'
import type { CascaderNode } from './cascaderTree'
import { TouchCascader } from './touch/Cascader'

export type { CascaderNode } from './cascaderTree'

/** 列表当前显示的层：key 是身份（`/a/b` 一层、`?` 搜索） */
type View_ = { key: string; path: readonly string[] }

export type CascaderProps = {
  /** 触发器的测试标识；浮层、搜索框、列表、清除钮在它后面加 `-popup`、`-search`、`-list`、`-clear` */
  testID: string
  /** 字段名：无障碍名、面包屑根（「‹ 分类」） */
  label: string
  /** 分类树，一项的 children 为空就是叶子 */
  tree: readonly CascaderNode[]
  /** 已选叶子的完整路径（从根到叶的 value） */
  value: readonly string[]
  /** 只在选中叶子时回调；clearable 时清除回调 [] */
  onChange: (path: string[]) => void
  /** 没选时显示的占位文字，默认用字段名 */
  placeholder?: string
  /** 浮层里搜索框的提示文字，默认「输入关键字搜索」 */
  searchPlaceholder?: string
  /** 树为空时的提示 */
  emptyText?: string
  /** 出错：触发器画红边，并报给读屏；错误文字由 Field 给 */
  invalid?: boolean
  /** 禁用：点了不弹出，照常显示已选的路径 */
  disabled?: boolean
  /** 选了值以后可清空：箭头换成清除钮 */
  clearable?: boolean
  /** `field`（默认）：表单里的选择框，撑满所在行。`ghost`：没有底，悬停才有，按内容收缩（描述列表里就地改值） */
  variant?: 'field' | 'ghost'
}

const SEARCH_LIMIT = 50

/** 整棵树最长的一行要多宽：行内边距 24 + 文字 + 勾 24，有下级的再加箭头 20。按整棵树算：每下钻一层浮层不变宽 */
function treeWidth(nodes: readonly CascaderNode[]): number {
  let widest = 0
  for (const node of nodes) widest = Math.max(widest, labelWidth(node.label) + (node.children.length ? 68 : 48), treeWidth(node.children))
  return widest
}

// 菜单行：瞬时不过渡（键盘移动高亮不做动效）。当前导航行（↑↓ 与指针共用，Command 的 focus:）是 menu-current 淡底（只有底色，不加内环），
// 只挂 focus: 不挂 hover:，方向键移走后指针停着的旧行不留第二条高亮（菜单族一致，menuRow.tsx MENU_CURRENT_ROW）。
// 已展开 / 已选的路径与当前导航行分开：路径在面包屑里，路径上的项只打勾，不用实底；← 回上一层时高亮落在刚才下钻的那一项
const ITEM_CLASS = `h-(--menu-item-h) pr-2 mx-1 rounded-(--r-menu-item) flex-row items-center ${TEXT_SIZE.body} text-popover-foreground`

/**
 * 逐级下钻的分类选择（和网页版同样的交互）：
 * 浮层顶部搜索（三语命中叶子，结果是整条路径）；下钻后出面包屑「‹ 分类 / A / B」，点任一级回退；
 * 有子级的行右侧 ›，点了下钻、列表淡入；只能落在叶子上，选中即关闭。打开时停在已选叶子所在的那一级并高亮它。
 * 面、间距、行高与 Combobox / SelectMenu 一致。
 * 键盘：焦点一直在搜索框里（Command 是 searchable={false}，只在自己有焦点时才认 ↑↓ ⏎，所以方向键要由这里转给它）：
 * ↑↓ 在当前层移动高亮（到头回绕），→ 下钻高亮的有子级行，← 回上一层（搜索框有字时 ←→ 归光标），⏎ 有子级下钻、叶子选中，Esc 和 Tab 关闭。
 */
export function Cascader(props: CascaderProps) {
  // 触控端：底部面板里的导航栈（touch/Cascader.tsx）；同一个 props 对象原样交过去，保留响应性
  if (TOUCH) return TouchCascader(props)
  const open = signal(false)
  const memory = fieldMemory()
  const anchorWidth = signal(0)
  const edge = createDropdownFit()
  const searchHint = () => props.searchPlaceholder ?? uiText('ui.select.search_placeholder')
  // 搜到的是整条路径，比每一层的名字长：放不下时浮层往右加宽，这次打开里不再变窄
  const resultWidth = signal(0)
  // 关着时不扫整棵树，退场的时候沿用打开时的位置与宽
  let last: DropdownPlacement = { width: 256, align: 'start' }
  const placed = computed((): DropdownPlacement => {
    const anchor = anchorWidth()
    if (!open() || anchor <= 0) return untracked(() => last)
    const room = dropdownRoom()
    // 名字和路径都读得全要多宽，含描边
    const readable = Math.min(room, Math.ceil(Math.max(treeWidth(props.tree), resultWidth())) + menu.extra() + 2)
    const hint = Math.min(room, Math.ceil(labelWidth(searchHint())) + 46 + menu.extra())
    // 与触发器同宽，放不下才加宽；右边放不下时只收搜索提示多要的那段，再不够改右沿对齐（dropdownFit.ts）
    last = edge.fit(Math.max(anchor, readable, hint), anchor, () => readable)
    return last
  })
  const width = () => placed().width
  const draft = signal<string[]>([])
  const query = signal('')
  trackPopup(open)

  const selectedLabels = computed(() => labelsAt(props.tree, props.value))
  const keyword = computed(() => query().trim().toLowerCase())
  const results = computed(() => {
    const q = keyword()
    if (!q) return []
    return leavesOf(props.tree)
      .filter((leaf) => leaf.texts.some((text) => text.toLowerCase().includes(q)))
      .slice(0, SEARCH_LIMIT)
  })
  const level = computed(() => levelAt(props.tree, draft()))
  effect(() => {
    const widest = results().reduce((most, leaf) => Math.max(most, labelWidth(leaf.labels.join(' / ')) + 48), 0)
    if (widest > untracked(resultWidth)) resultWidth.set(widest)
  })

  const setOpen = (next: boolean) => {
    if (next && props.disabled) return
    if (next) {
      const path = untracked(() => props.value)
      draft.set(path.length > 0 ? path.slice(0, -1) : [])
      query.set('')
      resultWidth.set(0)
    }
    // 打开前先量触发器离窗口右边还有多宽，浮层第一帧就是最终宽度
    unrevealed = next && props.value.length === 0 && untracked(inputModality) === 'pointer'
    if (next) void edge.measure().then(() => open.set(true))
    else open.set(false)
  }
  // 当前层（与 view() 同 key）的 Command 与它的高亮行：键盘从这里走；换层时离场的旧层不再登记
  let current: { ref: CommandRef; at: View_ } | undefined
  const highlighted = signal<string | null>(null)
  // 指针点开、还停在没画出来的第一行：第一下键只把它亮出来，↑ 则到最后一行（同 Combobox 的 revealOnFirstKey）
  let unrevealed = false
  const revealFirst = () => {
    const ids = currentIds()
    const first = unrevealed && !untracked(keyword) && currentIndex(ids) === 0
    unrevealed = false
    return first
  }
  // ← 回到上一层时要高亮的行（刚才下钻的那一项），新层挂上时用掉
  let returnTo: string | undefined
  // 关闭后焦点回触发器（同库 Popover）：选完、Esc 都回；点外面、Tab 关的不抢（焦点已经去了别处）。
  // 不归还时焦点留在已卸载的搜索框上，⏎ / Space 再也打不开它
  let triggerRef: ViewRef | undefined
  let focusLeft = false
  let wasOpen = false
  effect(() => {
    const now = open()
    if (wasOpen && !now && !focusLeft) triggerRef?.focus()
    focusLeft = false
    wasOpen = now
  })
  const choose = (path: string[]) => {
    props.onChange(path)
    open.set(false)
  }
  const select = (id: string, at: View_) => {
    // 正在离场的旧层：回车不生效（视图层还没换到当前路径）
    if (at.key !== untracked(view).key) return
    if (untracked(keyword)) {
      const hit = untracked(results).find((leaf) => leaf.path.join('\n') === id)
      if (hit) choose(hit.path)
      return
    }
    const node = untracked(level).find((n) => n.value === id)
    if (!node) return
    if (node.children.length) draft.set([...untracked(draft), node.value])
    else choose([...untracked(draft), node.value])
  }
  // 列表显示的「层」：换层是换内容（ContentSwap，旧层 80 淡出 → 新层 150 淡入，不左右滑）；搜索是同一个层原地刷新，不逐字换
  const view = computed<View_>(() => (keyword() ? { key: '?', path: [] } : { key: `/${draft().join('/')}`, path: draft() }))
  // 按显示中的层取行：离场的旧层保持旧行，不跟着 draft 先变
  const itemsOf = (at: View_) =>
    at.key === '?'
      ? results().map((leaf) => ({ id: leaf.path.join('\n'), label: leaf.labels.join(' / '), checked: leaf.path.join('\n') === props.value.join('\n') }))
      : levelAt(props.tree, at.path).map((node) => ({ id: node.value, label: node.label, checked: node.value === onPathOf(at.path) }))
  // 某层里落在已选路径上的那一项（中间节点或叶子）
  const onPathOf = (path: readonly string[]) => (path.every((v, i) => props.value[i] === v) ? props.value[path.length] : undefined)
  const parentIdsOf = (at: View_) => new Set(at.key === '?' ? [] : levelAt(props.tree, at.path).filter((n) => n.children.length > 0).map((n) => n.value))
  // 行内容外面隔着一层按内容定宽的容器，行宽要写死：描边 2、行左右 mx-1 + px-2 = 24。能滚的列表也不另外让宽，见 SelectMenu
  const rowWidth = () => width() - 26 - menu.extra()
  // 每次换层都重建列表：把已选项（← 回来时是刚才下钻的那一项）滚到视野里并高亮
  const attach = (ref: CommandRef, at: View_) => {
    if (at.key !== untracked(view).key) return
    current = { ref, at }
    highlighted.set(null)
    const target = at.key === '?' ? undefined : returnTo ?? onPathOf(at.path)
    returnTo = undefined
    if (target) ref.highlight(target)
  }
  const onHighlight = (id: string | null, at: View_) => {
    if (at.key === untracked(view).key) highlighted.set(id)
  }
  // 当前层显示的行 id；高亮还没报上来时按第一行算（Command 换层时默认高亮第一行）
  const currentIds = () => untracked(() => itemsOf(view()).map((item) => item.id))
  const currentIndex = (ids: string[]) => Math.max(0, ids.indexOf(untracked(highlighted) ?? ids[0]))
  const move = (delta: number) => {
    if (revealFirst() && delta > 0) return
    const ids = currentIds()
    // 换层的 80ms 里新层还没挂上：不动
    if (!current || current.at.key !== untracked(view).key || ids.length === 0) return
    current.ref.highlight(ids[(currentIndex(ids) + delta + ids.length) % ids.length])
  }
  const enter = () => {
    if (revealFirst()) return
    const ids = currentIds()
    if (ids.length === 0) return
    select(ids[currentIndex(ids)], untracked(view))
  }
  const drill = () => {
    if (revealFirst()) return
    const ids = currentIds()
    const id = ids[currentIndex(ids)]
    if (id !== undefined && untracked(() => parentIdsOf(view())).has(id)) select(id, untracked(view))
  }
  const back = () => {
    const path = untracked(draft)
    if (path.length === 0) return
    returnTo = path[path.length - 1]
    draft.set(path.slice(0, -1))
  }
  // 浮层开着时才接管方向键：↑↓ 在输入框里也归列表（单行输入框的 ↑↓ 只挪光标到首尾）；←→ 只在没有搜索词时接管，有字时留给光标。
  // 所在页面隐藏（保活）时不接管
  const active = useActive()
  effect(() => {
    if (!open() || !active()) return
    return keymap.bind({ up: () => move(-1), down: () => move(1) }, { when: 'always' })
  })
  // Tab / ⇧Tab 离开即收起，焦点照常移走（同 SelectMenu、Combobox）；无头测试的 keyboard.press('tab') 不经过 keymap，只能真窗口验证
  effect(() => {
    if (!open() || !active()) return
    const leave = () => {
      focusLeft = true
      open.set(false)
    }
    return keymap.bind({ tab: leave, 'shift+tab': leave }, { when: 'always', passThrough: true })
  })
  effect(() => {
    if (!open() || !active() || keyword()) return
    return keymap.bind({ right: drill, left: back }, { when: 'always' })
  })

  const clearable = () => props.clearable === true && props.value.length > 0 && props.disabled !== true
  // 可清除时箭头位让给清除钮（清除钮叠在外层，见下）
  const trigger = (
    <SelectTrigger
      testID={props.testID}
      variant={props.variant ?? 'field'}
      block={props.variant !== 'ghost'}
      value={selectedLabels().length ? selectedLabels().join(' / ') : null}
      placeholder={props.placeholder ?? props.label}
      accessibilityLabel={props.label}
      expanded={open()}
      invalid={props.invalid}
      disabled={props.disabled}
      trailing={clearable() ? <View class="w-3 h-3" /> : undefined}
      // 量触发器自己：ghost 按内容收缩，比外面那层窄
      onLayout={(e) => anchorWidth.set(e.bounds.size.width)}
      viewRef={(node) => {
        triggerRef = node
        edge.ref(node)
      }}
    />
  )

  return (
    <View class="relative self-stretch flex-row">
      <Popover
        // 分类字段占满所在行：Popover 宿主撑开，触发器的 flex-1 才有效
        class="flex-1 min-w-0 flex-row"
        open={open()}
        onOpenChange={(e) => {
          focusLeft = e.reason === 'pressOutside'
          setOpen(e.open)
        }}
        placement="bottom"
        align={placed().align}
        margin={placed().margin}
        offset={4}
        popupClass={`${COMBOBOX_POPUP_CLASS} ${popupMotion('menu').transition}`}
        popupStyle={floatStyle()}
        popupStartingClass={popupMotion('menu').starting}
        popupEndingClass={popupMotion('menu').ending}
        trigger={trigger}
      >
        {/* 浮层外宽含左右各 1 的描边 */}
        <View testID={`${props.testID}-popup`} style={{ width: width() - 2 }}>
          {/* 搜索行与 Combobox 同：无边框、放大镜在前、底部分隔线；浮层里只留键盘当前行一个焦点指示（不再是带描边的输入框） */}
          <View class="flex-row items-center gap-2 h-9 pr-3 border-b border-border" style={{ paddingLeft: menu.search() }}>
            <Icon name="search" size={14} color="muted-foreground" />
            <Input
              {...memory}
              testID={`${props.testID}-search`}
              value={query()}
              placeholder={searchHint()}
              accessibilityLabel={searchHint()}
              autoFocus
              submitBehavior="submit"
              onChange={(e) => query.set(e.value)}
              onSubmit={enter}
              class={`flex-1 min-w-0 ${TEXT_SIZE.body} text-foreground placeholder:text-text-tertiary`}
            />
          </View>
          <ContentSwap value={view()} keyOf={(v) => v.key}>
            {(shown) => {
              const at = untracked(shown)
              const items = computed(() => itemsOf(at))
              const parentIds = computed(() => parentIdsOf(at))
              const list = computed(() => menuListHeight(menuBlocks(items())))
              // 面包屑随层一起换：离场的 80ms 里路径与列表都还是旧层的
              const crumbs = labelsAt(props.tree, at.path)
              return (
                <View>
              <If when={at.key !== '?' && at.path.length > 0}>
                {/* 返回箭头和上面的放大镜、下面的选项字同一条左缘 */}
                <View testID={`${props.testID}-crumbs`} class="flex-row flex-wrap items-center gap-0.5 pr-1.5 py-1 border-b border-border" style={{ paddingLeft: menu.row() }}>
                  <View
                    role="button"
                    testID={`${props.testID}-crumb-root`}
                    accessibilityLabel={props.label}
                    onPress={() => draft.set([])}
                    hitSlop={{ top: 2, bottom: 2 }}
                    class={`${TRANSITION.color} h-5 flex-row items-center gap-0.5 px-1 rounded-sm hover:bg-hover-tint active:bg-selected-tint ${FOCUS_OUTLINE_INSET} ${POINTER}`}
                  >
                    <Icon name="chevron-left" size={12} color="muted-foreground" />
                    <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{props.label}</Text>
                  </View>
                  <Each of={crumbs} key={(_, i) => String(i)}>
                    {(crumb, index) => (
                      <View class="flex-row items-center gap-0.5">
                        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>/</Text>
                        <If
                          when={index() < crumbs.length - 1}
                          else={<Text class={`px-1 ${TEXT_SIZE.caption} text-foreground`}>{crumb()}</Text>}
                        >
                          <View
                            role="button"
                            accessibilityLabel={crumb()}
                            onPress={() => draft.set(at.path.slice(0, index() + 1))}
                            hitSlop={{ top: 2, bottom: 2 }}
                            class={`${TRANSITION.color} h-5 justify-center px-1 rounded-sm hover:bg-hover-tint active:bg-selected-tint ${FOCUS_OUTLINE_INSET} ${POINTER}`}
                          >
                            <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{crumb()}</Text>
                          </View>
                        </If>
                      </View>
                    )}
                  </Each>
                </View>
              </If>
                {/* 上下 6 的留白在外层（外圆角 14 − 6 = 行圆角 8）：listClass 的内边距不算进内容高（FINDINGS 51） */}
                <View class="py-1">
                <Command
                  ref={(ref) => attach(ref, at)}
                  testID={`${props.testID}-list`}
                  items={items()}
                  searchable={false}
                  accessibilityLabel={props.label}
                  onSelect={(e) => select(e.id, at)}
                  onHighlightChange={(e) => onHighlight(e.highlighted, at)}
                  onCancel={() => open.set(false)}
                  listStyle={{ maxHeight: list().scrolls ? list().height : undefined }}
                  itemClass={`${ITEM_CLASS} ${menuRowClass()}`}
                  itemStyle={{ paddingLeft: menu.row() }}
                  empty={
                    <MenuEmpty text={at.key === '?' || at.path.length > 0 ? uiText('ui.select.no_options') : props.emptyText ?? uiText('ui.select.no_options')} />
                  }
                  renderItem={(entry) => (
                    // 勾在行尾（同 Combobox）；有下级的行最右是箭头，已选路径上的中间层勾在箭头前
                    <View class="h-full flex-row items-center gap-2" style={{ width: rowWidth() }}>
                      <Text
                        class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} tabular-nums text-popover-foreground ${MENU_CURRENT_TEXT}`}
                        tooltip={labelWidth(entry.label) > rowWidth() - (untracked(parentIds).has(entry.id) ? 44 : 24) ? textTooltip(entry.label) : undefined}
                      >
                        {entry.label}
                      </Text>
                      <View class="w-4 h-4 items-center justify-center opacity-0 group-checked:opacity-100">
                        <Icon name="check" size={14} color="selection-indicator" />
                      </View>
                      <If when={untracked(parentIds).has(entry.id)}>
                        <Icon name="chevron-right" size={12} color="muted-foreground" />
                      </If>
                    </View>
                  )}
                />
                </View>
                </View>
              )
            }}
          </ContentSwap>
        </View>
      </Popover>
      <If when={clearable()}>
        {/* 清除钮在 Popover 外：按它不开浮层。16 见方的钮压在箭头位上，圆心离右缘 21，与其他选择框的上下箭头同一条竖线（SelectTrigger 的右内边距 15 + 半个箭头 6）；竖直居中跟随触发器高度 */}
        {/* scale-allow: 清除钮圆心与上下箭头中线对齐（21 − 半个钮 8） */}
        <View class="absolute top-0 bottom-0 justify-center" style={{ right: 13 }}>
          <IconButton
            testID={`${props.testID}-clear`}
            icon="circle-x"
            size="2xs"
            label={uiText('ui.common.clear')}
            returnFocus={() => triggerRef}
            onPress={() => props.onChange([])}
          />
        </View>
      </If>
    </View>
  )
}
