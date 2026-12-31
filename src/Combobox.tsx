import { Text, View, cleanup, computed, effect, inputModality, keymap, signal, untracked } from 'nsh'
import { ComboFieldMenu, menuBlocks, menuListHeight, menuMatches } from './fieldMenu'
import { menuItemHeight } from './controlMetrics'
import { MenuEmpty } from './MenuEmpty'
import { Command } from 'nsh/base'
import type { JSX } from 'nsh'
import type { CommandRef } from 'nsh/base'
import { Button } from './Button'
import { CheckMark } from './Checkbox'
import { ChoiceOnTint } from './choiceStates'
import { textTooltip } from './HelpTip'
import { batchedRows } from './batchMount'
import { controlMemory, handFocus } from './focusMemory'
import { Icon } from './Icon'
import { useLoadedFade } from './loadedFade'
import { useOverlayWindow } from './overlayWindow'
import { PopoverTabWalks } from './Popover'
import { whenActive } from './Activity'
import { LOOP_STYLE } from './motionTokens'
import { MENU_CURRENT_TEXT } from './menuRow'
import { menuRowClass, revealOnFirstKey } from './menuReveal'
import { uiText } from '../text'
import { dropdownRoom, labelWidth, readableWidth } from './dropdownFit'
import { Skeleton } from './Skeleton'
import { FLOAT_CLASS } from './surface'
import { TEXT_SIZE } from './textSize'
import { ToneDot } from './Tag'
import type { TagTone } from './Tag'
import { createRemoteSearch } from './remoteSearch'

/**
 * `group`：相邻同组的选项归在一个小标题下。
 * `tone`：选项是状态（已解决 / 未解决）时给，文字前面画一个状态点，颜色同列表里的 `Tag` dot；不是状态的选项不给
 */
export type ComboboxOption = { value: string; label: string; disabled?: boolean; keywords?: string[]; group?: string; tone?: TagTone }

/** 列表顶上的提示行（「正在搜索…」「没有找到」「搜索失败，按 ⏎ 重试」）：给了 `action` 就可选，选中执行、浮层不关 */
export type ComboboxStatus = { text: string; action?: () => void; testID?: string }

/** 自定义行拿到的当前态：`current()` 是不是键盘 / 指针的当前行；实底由组合框给，这里给要跟着变的内容用 */
export type ComboboxOptionState = { current: () => boolean }

export type ComboboxProps = {
  /** 列表的测试标识；多选的「清空」「应用」在它后面加 `-clear`、`-apply` */
  testID: string
  /** 按显示顺序排列的备选项 */
  options: readonly ComboboxOption[]
  /** 已选项的值，单选也传数组 */
  value: readonly string[]
  /** 多选：点一项打勾，浮层不关 */
  multiple?: boolean
  /**
   * 多选即时生效（筛选条件）：每勾一项就交一次，不出底部「清空 / 应用」，浮层不关；onChange 返回 false 时这一下不算（如超出上限）。
   * 默认多选先落草稿、点「应用」才交（表单里的多选，改完一起提交）
   */
  live?: boolean
  /** 单选点一项即交；多选点「应用」才交（live 时每勾一项就交）。返回 false 时留在浮层（如超出上限） */
  onChange: (values: string[]) => boolean | void
  /** Tab 离开时保留正常焦点顺序，确认或取消时可把焦点交还给入口 */
  onDone: (reason: 'select' | 'cancel' | 'tab') => void
  /** 搜索框的提示文字，默认「输入关键字搜索」 */
  searchPlaceholder?: string
  /** 字段名，读屏念列表和搜索框时用 */
  accessibilityLabel?: string
  /** 触发器的宽。没给 minWidth 时和内容要的宽取大：选项读得全，最宽到窗口两边各留 8（远程搜索、加载中、没有选项时至少 220） */
  anchorWidth?: number
  /** 调用方定好的宽：给了就不再按内容加宽，只和 anchorWidth 取大（那时最大 320） */
  minWidth?: number
  /** 和触发器同宽，有选项读不全才加宽；同时给了 minWidth 时它是下限 */
  matchAnchor?: boolean
  /** 控制搜索行是否可见，默认在选项多于十个时显示（小时、页大小这类纯数字列表传 false） */
  searchable?: boolean
  /** 行内 label 左侧（在线点、头像）；宽度由调用方给 */
  leading?: (value: string) => JSX.Element
  /**
   * 每行 leading 占的宽（含与文字的间距 8；该行不画 leading 时 0）：判断选项文字会不会被截断（截断才出全文提示）与估内容宽时用。
   * 各行不同（按层级缩进的分类）时要给，不给时有 leading 的每行按 24（16 图标 + 8）算 @default 24
   */
  leadingWidth?: (value: string) => number
  /** 紧跟在 label 文字后面的附加元素（不是状态点：状态点用选项的 tone，画在文字前面）；宽度由调用方给 */
  suffix?: (value: string) => JSX.Element
  /** 行内 label 右侧，单选时在行尾勾的左边（接待量、已满）；固定宽度 lane 由调用方给。里面的文字加 `MENU_CURRENT_TEXT`，当前行使用同一正文色 */
  trailing?: (value: string) => JSX.Element
  /**
   * 异步搜索（服务端答）：给了就总出搜索行、不在本地过滤，每次输入回调（防抖由调用方做），结果换进 `options`。
   * 打字的那一刻就把 `loading` 设成 true，别等防抖过了才设：中间这段时间，回车会选到上一次搜索的第一个
   */
  onSearch?: (query: string) => void
  /**
   * 选项还在路上：搜索行尾转圈，读屏报忙，不写「暂无选项」；一项都没有、也没给 status 时先画几行灰条。
   * 远程搜索时上一次的选项留着，变淡、选不中，结果回来才换掉
   */
  loading?: boolean
  /** 列表顶上的一行提示；给了 `action` 时可用 ↑↓ 落上去、⏎ 执行（重试），`loading` 时按不动 */
  status?: ComboboxStatus
  /** 自定义行内容，替换 leading / label / trailing；行高（至少 32）、内边距、当前行淡底和勾选的标记仍由组合框给，行内文字加 `MENU_CURRENT_TEXT` */
  renderOption?: (option: ComboboxOption, state: ComboboxOptionState) => JSX.Element
  /** 自定义行的估高（pt），异步模式用来算列表会不会滚 @default 32 */
  rowHeight?: (option: ComboboxOption) => number
  /** 拿到「把键盘焦点放回列表（有搜索行时放回搜索行）」的函数：ComboboxPopover 键盘选中先把焦点交还触发器、onChange 不收（返回 false）时用它还回来 */
  focusRef?: (focus: () => void) => void
}

export const COMBOBOX_SEARCH_THRESHOLD = 10
/**
 * 分批挂载：首帧 2 行，之后每帧 4 行，约 60ms 内由上往下长满（NSH「lists enter as a wave」）。
 * 2026-12-01 实测（30 个字段的筛选选择器）：一次挂全渲染 25ms、掉 3 帧；首帧 8 行掉 2 帧；首帧 2 行只剩浮层 + 自动聚焦输入框本身那约 8ms，掉 1 帧（FINDINGS 124）
 */
/** 浮层框：浮层玻璃（surface.ts），popupClass 用它、popupStyle 用 floatStyle()；宽度由组合框按触发器与内容定 */
export const COMBOBOX_POPUP_CLASS = FLOAT_CLASS

/** 估着放得下、实际更高的列表（自定义行没给 rowHeight）最多这么高：默认密度 8 行半 */
const LIST_MAX_H = 272
/** 搜索行：Command 的 searchBarClass 与打开首帧的占位共用，两者同几何 */
const SEARCH_BAR_CLASS = 'flex-row items-center gap-2 h-9 pr-3 mb-1.5 border-b border-border'
const STATUS_ID = ':status'
/** 选项还没回来时画的几行灰条，长短不一，看得出是一列名字 */
const WAITING_BARS = ['w-3/5', 'w-4/5', 'w-1/2', 'w-3/4', 'w-2/3']

// 行的 focus: 由键盘和指针共同触发（FINDINGS #34），正好是「↑↓ 与指针共用一个当前行」：当前行 menu-current 淡底（只有底色），
// 只挂 focus: 不挂 hover:（方向键移走后旧行不留第二条高亮）；菜单族一致，见 menuRow.tsx MENU_CURRENT_ROW。高亮瞬时不过渡
const ITEM_CLASS = `relative pr-2 mx-1 rounded-(--r-menu-item) flex-row items-center gap-2 ${TEXT_SIZE.body} text-popover-foreground`

/**
 * 搜索与列表在同一个浮层里的单选 / 多选（reui Command 样式）：选项多于 10 个才出搜索行；行高 32，超过 8 行滚动，停在露出半行字的地方；选一个的在行尾打勾，选多个的左边放勾选框、没选的也画，都不加底色；输入搜索词后第一项自动高亮（Command 自带），回车即选；多选底部「清除 / 应用」。
 * 异步模式（`onSearch`）：不在本地过滤，调用方按搜索词换 `options`，配 `loading`、提示行 `status` 与自定义行 `renderOption`
 */
export function Combobox(props: ComboboxProps) {
  const menu = ComboFieldMenu()
  /** 这一行 leading 实际占的宽（含间距）：按层级缩进的行各不相同 */
  const leadWidth = (value: string) => (props.leading ? (props.leadingWidth?.(value) ?? 24) : 0)
  /** 搜索图标：选多个的放在 16 宽的一格里，和下面的勾选框同轴，搜索字和选项字同一条竖线 */
  const glass = () => (
    <If when={props.multiple} else={<Icon name="search" size={14} color="muted-foreground" />}>
      <View class="w-4 items-center"><Icon name="search" size={14} color="muted-foreground" /></View>
    </If>
  )
  /** 有选项带状态色：每行文字前留 6 的点列 + 间距 8 */
  const toned = () => props.options.some((o) => o.tone)
  // 文字前的点列与文字后的自定义 suffix 各占 6 + 间距 8：两样都有时各算一次
  const marks = () => (toned() ? 14 : 0) + (props.suffix ? 14 : 0)
  const remote = () => !!props.onSearch
  const answers = createRemoteSearch(props)
  const searchable = () => remote() || (props.searchable ?? props.options.length > COMBOBOX_SEARCH_THRESHOLD)
  const searchHint = () => props.searchPlaceholder ?? uiText('ui.select.search_placeholder')
  // 内容要的宽：最长选项读得全（readableWidth，含行尾勾）+ 文字后缀、行尾附加；有搜索行时搜索提示也要放下
  const contentWidth = () => {
    const rows = readableWidth(props.options, leadWidth) + (props.suffix ? 14 : 0) + (props.trailing ? 48 : 0)
    const search = searchable() ? Math.ceil(labelWidth(searchHint())) + (props.multiple ? 48 : 46) : 0
    return Math.max(rows, search) + menu.extra()
  }
  const width = computed(() => {
    const anchor = props.anchorWidth ?? 0
    // 浮层还有左右各 1 的描边
    const room = dropdownRoom() - 2
    if (props.matchAnchor && anchor > 0) return Math.max(anchor, Math.min(room, Math.max(props.minWidth ?? 0, contentWidth())))
    if (props.minWidth !== undefined) return Math.min(Math.max(320, props.minWidth), Math.max(props.minWidth, anchor))
    // 没给 minWidth（内嵌、窄锚点）：锚点与内容要的宽取大，不设固定下限（短选项不再撑到 220）。
    // 远程搜索、加载中或还没有选项时内容宽不可知：留 220 下限，免得结果回来时浮层跳宽。
    // 自定义行、后缀、行尾附加、没给 leadingWidth 的行首，宽由调用方画、量不到；分组小标题、非即时多选的「清空 / 应用」底栏不在行宽估算里：同样留 220（与 ComboboxPopover 的 content 同一口径）
    const unknown =
      remote() ||
      !!props.loading ||
      props.options.length === 0 ||
      !!props.renderOption ||
      !!props.trailing ||
      !!props.suffix ||
      (!!props.leading && !props.leadingWidth) ||
      props.options.some((o) => o.group) ||
      (!!props.multiple && !props.live)
    return Math.max(anchor, Math.min(room, Math.max(contentWidth(), unknown ? 220 : 0)))
  })
  // 选多个的勾选框也是 16 加间距 8，宽度和行尾带勾的一样算。
  // 行内容外面还隔着一层按内容定宽的容器，宽度要写死：组合框的宽在浮层 1pt 描边里面（浮层外宽 = 宽 + 2），这里只扣行左右 mx-1 + px-2 = 24；
  // 行尾勾的中线落在离浮层右沿 21 处（边 1 + 4 + 8 + 半个勾位 8）。描边不能再扣一次，否则勾偏左 2。
  // 能滚的列表也不另外让宽：滚动条画在离右沿 2 到 8 的地方，勾从 13 起，压不到
  const rowWidth = () => width() - 24 - menu.extra()
  let command: CommandRef | undefined
  props.focusRef?.(() => command?.focus())
  const draft = signal<string[]>([...props.value])
  const query = signal('')
  const highlighted = signal<string | null>(null)
  /**
   * 本地搜索的列表（选项多于 10 个）：浮层打开那一帧只放一个同尺寸的占位（搜索行的样子 + 列表留出的高），搜索框与列表推到下一帧再挂。
   * 打开那一帧本来就要建原生浮层，再加上输入框与头两行要 12ms、掉 1–2 帧；拆开后各自都在 8.3ms 内（120fps 门槛，ADR 0027 第 10 条）。
   * 占位与真列表同高，浮层不在第二帧改尺寸
   */
  const deferred = untracked(() => searchable() && !remote() && props.options.length > 0)
  const ready = signal(!deferred)
  if (deferred) {
    let gone = false
    cleanup(() => {
      gone = true
    })
    requestAnimationFrame(() => {
      if (!gone) ready.set(true)
    })
  }
  /** 打开时选着的。起点按它找，开着的时候再勾别的不跟着变 */
  const opened = untracked(() => [...props.value])
  const chosenAt = () => untracked(() => props.options.findIndex((o) => !o.disabled && opened.includes(o.value)))
  /** 打开时从哪一行起：已选的那一行，选了几个的从最上面那个起。没选过、不在列表里的是 -1 */
  const start = signal(chosenAt())
  /**
   * 长列表分批填内容（120fps 门槛，ADR 0027 第 10 条）：Command 只画看得见的十几行，可每行的内容约 0.5ms，打开那一帧一次填上仍会掉帧。
   * 行先空着，高已经定了；从 start 那一行往两边一帧填 4 行。输入了搜索词就一次填全；不带搜索的列表最多 10 行，不分批
   */
  const filled = batchedRows(() => (ready() ? props.options.length : 0))
  const order = computed(() => new Map(props.options.map((o, index) => [o.value, index])))
  const near = (value: string) => {
    if (!searchable() || query() || filled() >= props.options.length) return true
    const index = order().get(value) ?? 0
    return start() > 0 ? Math.abs(index - start()) <= filled() / 2 : index < filled()
  }
  // 选过的从那一行起（attach），没选过的停在第一行。指针移到过别的行、输入过搜索词就照常走
  revealOnFirstKey(
    () => highlighted() !== null && highlighted() === props.options.find((o) => !o.disabled)?.value && query() === '' && start() < 0,
    () => {
      const last = untracked(() => props.options).findLast((o) => !o.disabled)
      if (last) command?.highlight(last.value)
    },
  )
  const checked = (value: string) => (props.multiple ? draft() : props.value).includes(value)
  const finish = (values: string[]) => {
    if (props.onChange(values) === false) return
    props.onDone('select')
  }
  const select = (value: string) => {
    if (value === STATUS_ID) return untracked(() => props.status)?.action?.()
    if (!props.multiple) return finish([value])
    const current = untracked(draft)
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
    if (props.live && props.onChange(next) === false) return
    draft.set(next)
  }
  // 单选：Tab / ⇧Tab 离开即收起，焦点照常移走（keymap 文档的「Tab 关浮层」写法）；多选留给 Tab 走到「清空 / 应用」，面板里还有别的按钮时也留给它。
  // 无头测试的 keyboard.press('tab') 不经过 keymap，只能真窗口验证
  if (!props.multiple && !PopoverTabWalks()) whenActive(() => keymap.bind({ tab: () => props.onDone('tab'), 'shift+tab': () => props.onDone('tab') }, { when: 'always', passThrough: true }))
  const window = useOverlayWindow()
  const memory = controlMemory()
  /** 亮起来的那一行会滚到眼前（组件标准 9.12） */
  const showChosen = () => {
    const row = untracked(() => props.options[start()])
    if (row) command?.highlight(row.value)
  }
  const attach = (ref: CommandRef) => {
    command = ref
    memory.ref(ref)
    // 挂载当拍浮层还没成为可聚焦的窗口：真窗口里同步 focus() 落空，方向键落到底下的滚动区（滚走整页）；推到下一拍，还没接住就再给
    if (!untracked(searchable)) handFocus(window, () => ref)
    setTimeout(showChosen, 0)
  }
  // 打开时选项还在加载：到了再停到已选的那一行，等一拍行才挂上。这之间输入过搜索词的不动
  let late = untracked(() => props.options.length === 0)
  effect(() => {
    if (!late || props.options.length === 0) return
    late = false
    if (untracked(query)) return
    start.set(chosenAt())
    setTimeout(showChosen, 0)
  })
  /**
   * 提示行进列表（可被 ↑↓ 选中）只在两种情况：带操作（「搜索失败，按 ⏎ 重试」），或列表里还有选项。
   * 不带操作且没有选项时（「请继续输入」「没有找到客户」）放进空态位：正常字色，不当成禁用行淡到 40%（只有 1.8:1，WCAG 1.4.3，2026-11-27 组件交互复评）
   */
  const statusRow = () => !!props.status && (!!props.status.action || props.options.length > 0)
  /** 列表占多高。浮层第一帧就是最终尺寸，之后每帧只往里填行，不逐帧改原生浮层的大小 */
  const list = computed(() => {
    function* blocks() {
      if (statusRow()) yield menuItemHeight()
      yield* menuBlocks(remote() ? props.options : menuMatches(props.options, query()), props.rowHeight)
    }
    return menuListHeight(blocks())
  })
  /** 不进列表的提示：画在列表下方（加载中 Command 不画空态位，放进去会看不到「正在搜索…」），读屏礼貌播报 */
  const statusLine = () => !!props.status && !statusRow()
  /** 选项还没回来，调用方也没给提示：原先浮层里什么都没有，只剩 10 高的一条 */
  const waiting = () => props.loading === true && props.options.length === 0 && !props.status
  const fade = useLoadedFade(waiting, () => props.options.length > 0)
  return (
    // 占位那一帧不挂 testID：测试（与读屏）找到它时搜索框和选项已经在了
    <View testID={ready() ? props.testID : undefined} style={{ width: width() }} onFocusIn={memory.onFocus} onFocusOut={memory.onBlur}>
      {/* 列表上下 6 的留白（外圆角 14 − 6 = 行圆角 8，同心）放在外层：Command 的 listClass 内边距不算进内容高，两三项也会多出 8 可滚（FINDINGS 51） */}
      <View class="pb-1" classList={{ 'pt-1': !searchable() }}>
      <If
        when={ready()}
        else={
          <>
            <View class={SEARCH_BAR_CLASS} style={{ paddingLeft: menu.search() }}>
              {glass()}
              <Text class={`flex-1 ${TEXT_SIZE.body} text-text-tertiary`}>{searchHint()}</Text>
            </View>
            <View style={{ height: list().height }} />
          </>
        }
      >
      <Command
        ref={attach}
        items={[
          ...(statusRow() ? [{ id: STATUS_ID, label: props.status?.text ?? '', disabled: !props.status?.action || props.loading === true }] : []),
          ...props.options.map((o) => ({ id: o.value, label: o.label, keywords: o.keywords, group: o.group, disabled: o.disabled || answers.stale(), checked: checked(o.value) })),
        ]}
        searchable={searchable()}
        filterable={!remote()}
        loading={props.loading === true}
        autoFocus={searchable()}
        query={query()}
        onQueryChange={(e) => {
          query.set(e.query)
          answers.search(e.query)
        }}
        onHighlightChange={(e) => highlighted.set(e.highlighted)}
        placeholder={searchHint()}
        accessibilityLabel={props.accessibilityLabel}
        onSelect={(e) => select(e.id)}
        onCancel={() => props.onDone('cancel')}
        searchPrefix={glass()}
        searchSuffix={
          <If when={props.loading}>
            <Icon name="loader" size={14} color="muted-foreground" />
          </If>
        }
        searchBarClass={SEARCH_BAR_CLASS}
        searchBarStyle={{ paddingLeft: menu.search() }}
        searchClass={`flex-1 ${TEXT_SIZE.body} text-foreground placeholder:text-text-tertiary`}
        listStyle={{ ...fade, maxHeight: list().scrolls ? list().height : LIST_MAX_H }}
        itemClass={`${ITEM_CLASS} ${menuRowClass()} ${props.renderOption ? 'min-h-(--menu-item-h)' : 'h-(--menu-item-h)'}`}
        itemStyle={{ paddingLeft: menu.row() }}
        groupClass="h-7 mx-1 pr-2 justify-center"
        groupStyle={{ paddingLeft: menu.row() }}
        renderGroup={(group) => <Text class={`${TEXT_SIZE.small} leading-7 text-muted-foreground`}>{group.heading}</Text>}
        empty={statusLine() ? undefined : <MenuEmpty text={uiText('ui.select.no_options')} />}
        renderItem={(entry) => {
          if (entry.id === STATUS_ID) {
            return (
              <View class="h-full flex-row items-center" style={{ width: rowWidth() }}>
                <Text testID={props.status?.testID} class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground ${MENU_CURRENT_TEXT}`}>
                  {props.status?.text ?? ''}
                </Text>
              </View>
            )
          }
          const option = props.options.find((o) => o.value === entry.id)
          const custom = props.renderOption
          const row = () => (
            // 选一个的：勾在行尾固定 16 宽一列（2026-11-24 用户定），文字离浮层左沿 13。选多个的：勾选框在最左、离左沿 13，没选的也画，行尾不再打勾（3.14）
            <View class="relative flex-row items-center gap-2" classList={{ 'h-full': !custom }} style={{ width: rowWidth() }}>
              <If when={props.multiple}>
                <ChoiceOnTint.Provider value={() => inputModality() === 'keyboard' && highlighted() === entry.id}>
                  <CheckMark testID={checked(entry.id) ? 'menu-check' : 'menu-box'} checked={checked(entry.id)} />
                </ChoiceOnTint.Provider>
              </If>
              <If
                when={custom && option}
                else={
                  <>
                    {props.leading?.(entry.id)}
                    {/* 宽按最长的选项定，只有调用方定死了宽、或窗口比选项还窄时才截断，悬停看全文 */}
                    <View class="flex-1 min-w-0 flex-row items-center gap-2">
                      {/* 状态点在文字前面（2026-12-07 用户定：所有状态下拉点在左，同 SelectMenu）：有一项带色就每行都留 6 的一列，没色的行空着，文字仍在同一条竖线上 */}
                      <If when={toned()}>
                        <If when={option?.tone} else={<View class="shrink-0 w-1.5" />}>
                          {(tone) => <ToneDot testID={`${props.testID}-dot-${entry.id}`} tone={tone()} />}
                        </If>
                      </If>
                      <Text
                        class={`shrink min-w-0 truncate ${TEXT_SIZE.body} tabular-nums text-popover-foreground ${MENU_CURRENT_TEXT}`}
                        tooltip={labelWidth(entry.label) > rowWidth() - 24 - leadWidth(entry.id) - marks() - (props.trailing ? 48 : 0) ? textTooltip(entry.label) : undefined}
                      >
                        {entry.label}
                      </Text>
                      {props.suffix?.(entry.id)}
                    </View>
                    {props.trailing?.(entry.id)}
                  </>
                }
              >
                <View class="flex-1 min-w-0 flex-row items-center">{custom!(option!, { current: () => highlighted() === entry.id })}</View>
              </If>
              <If when={!props.multiple}>
                <View testID={checked(entry.id) ? 'menu-check' : undefined} class="w-4 h-4 items-center justify-center opacity-0 group-checked:opacity-100">
                  <Icon name="check" size={14} color="selection-indicator" />
                </View>
              </If>
            </View>
          )
          return (
            <If when={near(entry.id)} else={<View style={{ height: custom && option ? props.rowHeight?.(option) : undefined }} />}>
              {row()}
            </If>
          )
        }}
      />
      </If>
      <If when={waiting()}>
        {/* 列表自己已经向读屏报忙，灰条不念 */}
        <View testID={`${props.testID}-skeleton`} class="motion-safe:animate-pulse" style={LOOP_STYLE} accessibilityElementsHidden>
          {WAITING_BARS.map((bar) => (
            <View class="h-(--menu-item-h) mx-1 pr-2 justify-center" style={{ paddingLeft: menu.row() }}>
              <Skeleton pulse={false} class={`h-3 ${bar}`} />
            </View>
          ))}
        </View>
      </If>
      <If when={statusLine()}>
        <Text testID={props.status?.testID} accessibilityLiveRegion="polite" class={`h-8 px-3 leading-8 truncate ${TEXT_SIZE.small} text-muted-foreground`}>
          {props.status?.text ?? ''}
        </Text>
      </If>
      </View>
      <If when={props.multiple && !props.live}>
        <View class="flex-row justify-end gap-2 px-2 py-2 border-t border-border">
          <Button testID={`${props.testID}-clear`} size="sm" variant="ghost" onPress={() => draft.set([])}>
            {uiText('ui.common.clear')}
          </Button>
          <Button testID={`${props.testID}-apply`} size="sm" variant="primary" onPress={() => finish(untracked(draft))}>
            {uiText('ui.common.apply')}
          </Button>
        </View>
      </If>
    </View>
  )
}
