import { Text, View, colorScheme, signal, token } from 'nsh'
import { StateLayerContext, SurfaceToneContext, surfaceLayers } from './cardSurface'
import type { StateLayer } from './cardSurface'
import { ChoiceOnTint } from './choiceStates'
import { LIST_BOX_FRAMED_PADDING, LIST_BOX_PADDING } from './listBoxInset'
import { tileRadius } from './controlMetrics'
import { RowCoveredContext, RowReorderContext, RowSelectedContext } from './rowState'
import type { ContextMenuEvent, JSX, ViewRef } from 'nsh'
import { FOCUS_OUTLINE_INSET, LINK_POINTER, POINTER } from './motion'
import { estimateTextWidth, textTooltip } from './HelpTip'
import { Icon } from './Icon'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { touchSlopForHeight } from './style'
import { floatStyle } from './surface'
import { present, slot } from './slot'
import { PressAreaContext, createPressArea, usePressBlock } from './pressArea'
import type { PressArea } from './pressArea'
import { controlMemory } from './focusMemory'

export type ListRowProps = {
  /** 标题模式：单行标题（与 content 二选一） */
  title?: string
  /** 第二行（分组、说明）。默认双行桌面 52、手机至少 64，单行桌面 36、手机至少 48 */
  subtitle?: string
  /**
   * 复合模式：任意内容（多行标题 + 摘要 + 标签），替代 title / subtitle；字色字号由内容自己定，底色、焦点环、按下态仍由行管。
   * 直接写在属性里（`content={<ListPreview … />}`）：内容在行里建，读得到行的选中态（Highlight 的命中段在选中底上换色）；
   * 先存进变量再传进来的元素已经建好，读不到
   */
  content?: JSX.Element
  /** 自适应高度的复合行底部信息，例如标签、快捷键，离上面的内容 4。行尾操作与它的最后一行并排，悬停和聚焦都不会改变上方正文的可用宽度 */
  footer?: JSX.Element
  /** 头像、状态点、图标。标题模式按整行垂直居中；复合模式（content）贴顶，和首行对齐 */
  leading?: JSX.Element
  /** 计数、状态：固定宽的 lane，不随内容挤动文字；在主点击区之内。只能选一个的勾用 `checked` */
  trailing?: JSX.Element
  /**
   * trailing 那条 lane 的宽
   * @default 16
   */
  trailingWidth?: number
  /**
   * 只能选一个的列表：选中的那行给 true，行尾打勾（14，占 16 宽的一列，在 trailing 右边）；其余行给 false，这一列照样留着，换选时文字不挪。
   * 要铺底再给 `selected`。能选几个的不用它，把 `CheckMark` 放进 leading
   */
  checked?: boolean
  /**
   * 独立操作（编辑、删除、排序）：一般是 `IconButton`，读屏名带上是哪一行（「删除 有效会话」）。渲染在主点击区之外、同一行的右端，按下不触发行的 onPress，
   * 各自是 Tab 停靠点；默认悬停或行内有焦点时才显现（revealActions）。悬停才显现时浮在内容上、垫与行同色的底（底色取容器的 SurfaceToneContext），内容不让位、不重排；
   * 常显（always、手机）时主点击区给它让出宽度，文字不钻到按钮底下。行禁用时它们不跟着变淡，要一起停用就各自给 `disabled`
   */
  actions?: JSX.Element
  /** 行首的排序抓手，放 `ReorderHandle`，外面包 `ReorderRow`：和 actions 一样在主点击区之外，按它不触发行；内容排在它右边 */
  handle?: JSX.Element
  /**
   * 桌面端操作何时显现：hover 是悬停或行内有焦点时，always 一直在；手机一直在
   * @default 'hover'
   */
  revealActions?: 'hover' | 'always'
  /**
   * 按控件档位命名（component-standard §2）：lg 默认，标题模式桌面单行 36（随内容撑高，双行 52），手机至少 48 / 64；
   * md 紧凑行定高，桌面 32、手机 44。
   * `'sm'` 是 md 的旧名（已弃用，改用 md），仍可用、效果相同；旧的 `'md'`（36）已改名 lg
   * @default 'lg'
   */
  size?: 'lg' | 'md' | 'sm'
  /** 固定行高（用于虚拟列表的等高行）：不再按内容撑高、不加上下内边距，内容与 leading 垂直居中；显式给了就以它为准，任何 size 都一样 */
  height?: number
  /** 持久选中（多选、当前打开的项）：铺一层淡底，颜色由 `selectedTone` 定，读屏念「已选中」 */
  selected?: boolean
  /**
   * 选中底的颜色。neutral 灰的淡底；accent 主色的淡底，只给主栏里「现在打开的是哪一条」用（会话列表、邮件列表），一屏只有一处，
   * 菜单、多选、表格的行不用
   * @default 'neutral'
   */
  selectedTone?: 'neutral' | 'accent'
  /**
   * inset 是圆角行，放在 ListBox 里；flush 整行贴边：无圆角，左右内边 16，行间分隔由调用方画，
   * 不加左缘竖条（ADR 0035）
   * @default 'inset'
   */
  variant?: 'inset' | 'flush'
  /**
   * 已弃用，改用 `variant="flush"`（component-standard §1：显示形态不用布尔值）；两个都给时以 variant 为准
   * @deprecated 用 `variant="flush"`
   */
  flush?: boolean
  /** 临时高亮（业务定位、键盘在建议列表里移到的当前项）：读屏念「当前项」；样子看 currentTone */
  current?: boolean
  /**
   * current 的样子。subtle：highlight 淡底，只做业务定位，和 selected 同时给时按 selected 画。
   * strong：menu-current 淡品牌底（不加内环，同菜单当前行），行是建议列表里唯一的键盘当前项指示时用（行不拿焦点、没有焦点环可依靠）；
   * 不被 selected 盖住，标题与副文案换 menu-current-foreground，复合模式（content）里的文字与图标由调用方按 current 换成 menu-current-foreground。
   * 同一时刻只亮一行：这样的行没有悬停底，在 onPointerMove 里把 current 挪到指针指着的那行
   * @default 'subtle'
   */
  currentTone?: 'subtle' | 'strong'
  /** 不能点：内容降到 40%，不进 Tab 序列；行尾的操作按它们自己的 disabled */
  disabled?: boolean
  /** 没有 onPress 也要进 Tab 序列时给 true；给了 onPress 默认就是停靠点 */
  focusable?: boolean
  /**
   * 有 onPress 时的读屏角色：button，或 link（打开外部页面）
   * @default 'button'
   */
  role?: 'button' | 'link'
  /** 点整行、在行上按空格或回车。不给就只是一行文字，没有悬停底 */
  onPress?: () => void
  /**
   * 已弃用，传不传都一样：按下底和选中底现在是同一层、同一个颜色，松手变成选中时不会闪（component-standard §3B）
   * @deprecated 不用传
   */
  selectOnPress?: boolean
  /** 右键 / Shift+F10：在 e.pagePosition 弹菜单；落在 actions 上的右键不会到这里 */
  onContextMenu?: (e: ContextMenuEvent) => void
  /** 悬停进出整行（含 actions）：content 里只在悬停时显现的次要控件用它；行尾独立操作直接放 actions */
  onHoverChange?: (hovered: boolean) => void
  /**
   * 指针在行上真的移动时调用。滚动、换数据会把行挪到不动的指针下面，那时只报 onHoverChange，不报它：
   * 让当前项跟着指针走的建议列表用它，方向键把列表滚起来以后，当前项不会被停着的指针抢走
   */
  onPointerMove?: () => void
  /** 主点击区拿到键盘焦点 */
  onFocus?: () => void
  /** 主点击区失去键盘焦点 */
  onBlur?: () => void
  /** 主点击区的 ref（滚到可见、程序聚焦） */
  viewRef?: (node: ViewRef) => void
  /** 悬停提示（复合模式用；标题模式自动给标题提示） */
  tooltip?: string
  /** 读屏名；不给时读屏念行内文字 */
  accessibilityLabel?: string
  /** 给主点击区（按下、读屏、焦点都在它上面）；行尾的 trailing 是 `${testID}-trailing`，勾是 `${testID}-check` */
  testID?: string
  /** 整行外层的布局类（外边距、flex），不改颜色 */
  class?: string
}

export type ListBoxProps = {
  /** plain 不画框，放在侧栏、浮层、滚动区里；framed 画 1pt 的边，圆角和卡片一样，行和框的圆角同心 @default 'plain' */
  variant?: 'plain' | 'framed'
  /** 外层的布局类（宽、外边距） */
  class?: string
  /** 外层的测试标识 */
  testID?: string
  /** 一组 ListRow 或 ListActionRow */
  children?: JSX.Element
}

/**
 * 列表容器：内缩 6，行与行间隔 2。行的选中、悬停底不贴容器边，相邻两行选中也分得开。
 * 一般的内缩行放在 ListBox 中。虚拟列表由每个单元格留出行外间距。
 */
export function ListBox(props: ListBoxProps) {
  const framed = () => props.variant === 'framed'
  return (
    <View
      testID={props.testID}
      class={`${framed() ? `border border-border ${LIST_BOX_FRAMED_PADDING}` : LIST_BOX_PADDING} gap-0.5 ${props.class ?? ''}`}
      style={framed() ? { borderRadius: tileRadius() } : undefined}
    >
      {props.children}
    </View>
  )
}

/** 浮起操作左侧渐隐的宽 */
const FADE = 16
/** 底部信息一行的高，和 ListPreview 的单行一致 */
const FOOTER_LINE = 20

/**
 * 列表行（选人、下拉、弹层列表、通知、搜索结果、管理列表）：标题模式上下 8，单行 36，两行 52（行间 2）；标题与副文案各自单行省略，标题悬停看全文。
 * 复合模式（content）放任意内容，leading 贴顶。actions 是行尾独立操作，压在行右端、不在主点击区里。
 * 底色由行管，都画在同一层：悬停 hover-tint、按下与选中 selected-tint（`selectedTone="accent"` 时是主色的淡底 row-selected）、当前项 highlight（currentTone="strong" 时 menu-current 淡品牌底），不接受外部颜色；
 * 焦点用内描；按下只加深底色、不缩放（同菜单行，component-standard.md §3、ADR 0020）
 */
export function ListRow(props: ListRowProps) {
  /** 行尾操作正浮在内容上：内容右端的时间让开（ListPreview） */
  let covering = () => false
  // 行里禁用的控件登记到 area，按它们不执行整行（pressArea.ts）
  const area = createPressArea()
  // 自己禁用、又放在可按的卡片里：登记给外面那层，要在 Provider 之上取
  const block = usePressBlock(() => props.disabled === true)
  const look = rowLook(props, area)
  // 选中态往下传给行内文字（Highlight 的命中段换选中底上的字色）。插槽在 RowBody 里取，取的时候才在 Provider 之下
  return (
    <RowSelectedContext.Provider value={() => props.selected === true}>
      <RowCoveredContext.Provider value={() => covering()}>
        <StateLayerContext.Provider value={look.layer}>
          {/* 行里摆着勾选标记的：选中、当前的行底深一档，没勾的框换深一点的边（组件标准 4.2） */}
          <ChoiceOnTint.Provider value={() => props.selected === true || props.current === true}>
            <PressAreaContext.Provider value={area}>
              <RowBody {...props} area={area} block={block} look={look} covers={(read) => (covering = read)} />
            </PressAreaContext.Provider>
          </ChoiceOnTint.Provider>
        </StateLayerContext.Provider>
      </RowCoveredContext.Provider>
    </RowSelectedContext.Provider>
  )
}

/** 行此刻是哪一种样子。底色那一层行自己画一份，头像上状态点的外圈照着再画一份，两处用同一组类，不会一个变了一个没变 */
function rowLook(props: ListRowProps, area: PressArea) {
  const pressable = () => !!props.onPress
  const strong = () => props.current === true && props.currentTone === 'strong'
  // variant 优先，没给时兼容已弃用的 flush
  const flush = () => (props.variant ?? (props.flush ? 'flush' : 'inset')) === 'flush'
  /**
   * 悬停要不要铺底：点了有反应的行才铺（打开，或右键出菜单），只是行尾有操作的不铺（component-standard 3.2）；
   * 建议列表的行也不铺，指针停上去由调用方把当前项挪过来，同一时刻只亮一行（3B）
   */
  const washes = () =>
    (pressable() || props.onContextMenu !== undefined) && props.currentTone !== 'strong' && props.selected !== true && props.current !== true && props.disabled !== true
  const accent = () => props.selectedTone === 'accent'
  /** 按下换成选中的颜色：和悬停底、选中底是同一层，不叠深，松手变成选中时也不闪（3B）。按在行里禁用的控件上不算按下这一行 */
  const presses = () => pressable() && props.selected !== true && !strong() && !area.dead()
  /** 选中、当前项、悬停、按下互相替换，不叠 */
  const layer: StateLayer = {
    surface: SurfaceToneContext(),
    class: TRANSITION.color,
    classList: () => ({
      'bg-menu-current': strong(),
      'bg-selected-tint': props.selected === true && !strong() && !accent(),
      'bg-row-selected': props.selected === true && !strong() && accent(),
      'bg-highlight': props.selected !== true && props.current === true && !strong(),
      'group-hover/row:bg-hover-tint': washes(),
      'group-active/list-row:bg-selected-tint': presses() && !accent(),
      'group-active/list-row:bg-row-selected': presses() && accent(),
    }),
  }
  return { pressable, strong, flush, accent, washes, presses, layer }
}

function RowBody(props: ListRowProps & { area: PressArea; block: (node: ViewRef) => void; look: ReturnType<typeof rowLook>; covers: (read: () => boolean) => void }) {
  const { pressable, strong, flush, accent, washes, presses, layer } = props.look
  const actions = slot(() => props.actions)
  const handle = slot(() => props.handle)
  const footer = slot(() => props.footer)
  const memory = controlMemory()
  /** md 紧凑定高行；'sm' 是它的弃用旧名 */
  const compact = () => props.size === 'md' || props.size === 'sm'
  /** 显式行高优先于 size：md 的 32 只在没给 height 时生效 */
  const fixed = () => props.height !== undefined
  const footed = () => !compact() && !fixed() && present(footer())
  /** 行内（主点击区或某个操作）有键盘焦点：悬停才显现的操作这时也要显现 */
  const focusWithin = signal(false)
  /** 指针在行上：悬停才显现的操作这时显现 */
  const hovered = signal(false)
  const hideActions = () => !TOUCH && props.revealActions !== 'always' && !focusWithin() && !hovered()
  // 只在操作显现时让位：藏着的操作不占宽，平时行尾的时间、角标贴着行的右内边距，和没有操作的行同一条竖线（2026-12-03 用户：不悬停时没对齐）。
  // 有行尾内容（图标、时间、角标）时它原地不动（2026-12-03 用户：悬停不该挪原来的图标）：操作浮在它左边，只有中间的文字往左收
  // 悬停才显现时（桌面默认）不让位：一让位内容就往左收、正文重新折行，悬停一下整行在抖（2026-12-16 用户）。
  // 改成浮在内容上，垫一块与行当前底色相同的底、左侧短渐隐，盖住下面的时间和正文末尾（邮件、Slack 的做法）。
  // 常显（always、手机）一直在，照旧让位，不会抖
  const floating = () => !TOUCH && props.revealActions !== 'always'
  // 读它的是 content 里的内容，插槽一声明就建：要抢在 content 前面给，也不能回头读 content
  props.covers(() => floating() && !footed() && present(actions()) && !hideActions())
  const content = slot(() => props.content)
  const leading = slot(() => props.leading)
  const trailing = slot(() => props.trailing)
  const compound = () => content() !== undefined
  const twoLine = () => !compound() && !!props.subtitle
  const hasFooter = () => compound() && footed()
  /** 触控端定高低于 44 的可交互行：布局照给的高，点击区由 hitSlop 上下补到 44（component-standard 触控命中下限） */
  const touchSlop = () => (TOUCH && props.height !== undefined && interactive() ? touchSlopForHeight(props.height) : undefined)
  const interactive = () => pressable() || present(actions()) || props.onContextMenu !== undefined
  /** 量到的操作宽：主点击区右内边距给它让位 */
  const actionsWidth = signal(0)
  // 先按最常见的数起步（xs 图标钮 24、标签 20），量到了再换，第一帧不跳
  const actionsHeight = signal(24)
  const footerHeight = signal(20)
  /** 底部信息这一行至少多高：操作比它高 4 以内时上下各伸出去一点，不撑高这一行 */
  const footerMin = () => (present(actions()) ? Math.max(FOOTER_LINE, actionsHeight() - 4) : FOOTER_LINE)
  /** 操作对齐的那一行有多高：底部信息只有一行就是它自己，折成几行（两行正文、换行的标签）时是最后一行 */
  const footerLine = () => (footerHeight() <= Math.max(28, footerMin()) ? footerHeight() : FOOTER_LINE)
  const shown = () => !hasFooter() && present(actions()) && !hideActions() && !floating()
  /** 主点击区正按着：浮起操作下面的底跟着换成按下的颜色 */
  const pressed = signal(false)
  const surface = SurfaceToneContext()
  const order = RowReorderContext()
  /** 浮起操作下面的底：行当前的状态色叠在行下面的面上（SurfaceToneContext），左侧 FADE 内从透明渐到实色 */
  const backdrop = () => {
    colorScheme()
    const picked = accent() ? 'row-selected' : 'selected-tint'
    const state = order?.lifted() ? null : strong() ? 'menu-current' : props.selected === true || pressed() ? picked : props.current === true ? 'highlight' : hovered() && washes() ? 'hover-tint' : null
    const fade = (name: string) => `linear-gradient(90deg, transparent 0px, ${token(name as 'card') as string} ${FADE}px, ${token(name as 'card') as string} 100%)`
    // 由上往下叠：行的状态色、行下面的面
    return [...(state ? [state] : []), ...[...surfaceLayers(surface)].reverse()].map(fade).join(', ')
  }
  const hasTrailing = () => present(trailing()) || props.checked !== undefined
  /** 行本体宽与行尾槽左缘：操作的右沿钉在行尾槽左边一个间距处 */
  const bodyWidth = signal(0)
  const trailingLeft = signal(0)
  const gap = () => (compact() ? 8 : flush() ? 12 : 10)
  const actionsRight = () => (hasTrailing() ? Math.max(4, bodyWidth() - trailingLeft() + gap()) : 4)
  const padRight = () => (shown() && !hasTrailing() ? actionsWidth() + 8 : undefined)
  const contentPad = () => (shown() && hasTrailing() ? actionsWidth() + 8 : undefined)
  /** 抓手占的一格：内容从 lane 开始，减去行自己的左内边距和格子间距 */
  const laneWidth = () => {
    const pad = flush() ? 16 : compound() || compact() ? 8 : 10
    return Math.max(0, (order?.lane() ?? 0) - pad - gap())
  }
  /** 标题栏实际宽：标题放不下（会被截断）才挂全文提示，没截断的行悬停不弹和标题一样的提示（component-standard §6） */
  const titleWidth = signal(0)
  const titleTip = () => {
    const title = props.title
    if (!title) return undefined
    const width = titleWidth()
    return width > 0 && estimateTextWidth(title, TOUCH ? 16 : 13) * 1.1 <= width ? undefined : textTooltip(title)
  }
  const subtitleTip = () => {
    const subtitle = props.subtitle
    if (!subtitle) return undefined
    const width = titleWidth()
    return width > 0 && estimateTextWidth(subtitle, TOUCH ? 14 : 11) * 1.1 <= width ? undefined : textTooltip(subtitle)
  }
  return (
    <View
      class={`group group/row relative ${props.class ?? ''}`}
      onFocusIn={() => focusWithin.set(true)}
      onFocusOut={() => focusWithin.set(false)}
      onMouseEnter={() => {
        hovered.set(true)
        props.onHoverChange?.(true)
      }}
      onMouseLeave={() => {
        hovered.set(false)
        props.onHoverChange?.(false)
      }}
      onMouseMove={props.onPointerMove ? () => props.onPointerMove?.() : undefined}
    >
      <If when={order}>
        {/* 拖着整行时垫在下面的浮层底。一直在，只换透明度，拖动不增删节点 */}
        <View
          testID={props.testID ? `${props.testID}-float` : undefined}
          accessible={false}
          class={`absolute inset-0 rounded-(--r-menu-item) border border-foreground/10 ${TRANSITION.fade}`}
          classList={{ 'opacity-0': order?.lifted() !== true }}
          style={{ ...floatStyle(), pointerEvents: 'none' }}
        />
      </If>
      <View
        ref={(node) => {
          props.block(node)
          memory.ref(node)
          props.viewRef?.(node)
        }}
        role={pressable() ? (props.role ?? 'button') : undefined}
        focusable={props.focusable}
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel}
        accessibilityState={{ selected: props.selected === true || props.checked === true, current: props.current === true, disabled: props.disabled === true }}
        tooltip={compound() ? textTooltip(props.tooltip) : undefined}
        disabled={props.disabled}
        onPressDown={pressable() ? (e) => {
          props.area.down(e)
          if (presses() && floating() && present(actions())) pressed.set(true)
        } : undefined}
        onPressUp={() => pressed.set(false)}
        onPress={pressable() ? () => props.area.press(() => props.onPress?.()) : undefined}
        onContextMenu={props.onContextMenu ? (e) => props.onContextMenu?.(e) : undefined}
        onFocus={() => {
          memory.onFocus()
          props.onFocus?.()
        }}
        onBlur={() => {
          memory.onBlur()
          props.onBlur?.()
        }}
        class={`group/list-row relative flex-row ${flush() ? '' : 'rounded-(--r-menu-item)'} ${FOCUS_OUTLINE_INSET} ${pressable() ? (props.role === 'link' ? LINK_POINTER : POINTER) : ''}`}
        classList={{
          'opacity-40': props.disabled === true,
          'items-center': !compound() || compact() || fixed(),
          'items-start': compound() && !compact() && !fixed(),
          'gap-2.5': !compact() && !flush(),
          'gap-3': !compact() && flush(),
          'gap-2': compact(),
          'min-h-12': TOUCH && !compact() && !fixed() && !twoLine(),
          'min-h-16': TOUCH && !compact() && !fixed() && twoLine(),
          'px-2.5 py-2': !compound() && !compact() && !fixed(),
          // 手机上各模式左缘统一 10（标题行、复合行、紧凑行的文字落在同一条竖线上）；桌面保持各自的 10 / 8
          'px-2.5': (!compound() && fixed() && !compact()) || (TOUCH && (compact() || (compound() && fixed() && !flush()))),
          'px-2 py-2.5': compound() && !compact() && !fixed() && !flush() && !TOUCH,
          'px-2.5 py-2.5': compound() && !compact() && !fixed() && !flush() && TOUCH,
          // 贴边行：左右 --space-panel（16），头像左缘和栏头标题、搜索框左缘同一条竖线
          'px-(--space-panel) py-3': compound() && !compact() && !fixed() && flush(),
          'px-(--space-panel)': compound() && fixed() && flush() && !compact(),
          // 紧凑行的水平内边距不随定高变：同一列表里给不给 height，标题左缘都在同一条竖线上；定高的复合行同为 px-2
          'px-2': !TOUCH && (compact() || (compound() && fixed() && !flush())),
          'h-(--control-h-md)': !TOUCH && compact() && !fixed(),
          'h-11': TOUCH && compact() && !fixed(),
          'min-h-11': TOUCH && interactive() && !fixed(),
        }}
        style={{ paddingRight: padRight(), height: fixed() ? props.height : undefined }}
        hitSlop={touchSlop()}
        onLayout={(e) => bodyWidth.set(e.bounds.size.width)}
      >
        {/* 行的底只有这一层：选中、当前项、悬停、按下互相替换，不叠 */}
        <View
          testID={props.testID ? `${props.testID}-fill` : undefined}
          accessible={false}
          class={`absolute inset-0 ${flush() ? '' : 'rounded-(--r-menu-item)'} ${layer.class}`}
          // 拖起来时露出浮层的底，几页一个样，不看它是悬停还是选中
          classList={{ ...layer.classList(), 'opacity-0': order?.lifted() === true }}
          style={{ pointerEvents: 'none' }}
        />
        <If when={laneWidth() > 0}><View class="shrink-0" style={{ width: laneWidth() }} /></If>
        <If when={present(leading())}>
          <View class="shrink-0 items-center justify-center">
            {leading() as JSX.Element}
          </View>
        </If>
        <If
          when={compound()}
          else={
            <View class="flex-1 min-w-0 gap-0.5" style={{ paddingRight: contentPad() }} onLayout={(e) => titleWidth.set(e.bounds.size.width)}>
              <Text class={`truncate ${TEXT_SIZE.body}`} tooltip={titleTip()} classList={{ 'leading-5': !TOUCH && !twoLine(), 'leading-4.5': !TOUCH && twoLine(), 'text-popover-foreground': !strong(), 'text-menu-current-foreground': strong() }}>
                {props.title ?? ''}
              </Text>
              <If when={props.subtitle}>
                {(text) => <Text class={`truncate ${TOUCH ? TEXT_SIZE.small : `${TEXT_SIZE.caption} leading-4`}`} tooltip={subtitleTip()} classList={{
                  'text-muted-foreground': !strong() && !props.selected && !props.current,
                  'text-text-secondary': !strong() && (props.selected === true || props.current === true),
                  'text-menu-current-foreground': strong(),
                }}>{text()}</Text>}
              </If>
            </View>
          }
        >
          <View class="flex-1 min-w-0" style={{ paddingRight: contentPad() }}>
            {content() as JSX.Element}
            <If when={hasFooter()}>
              {/* 底部信息离正文 4、至少 20 高，和 ListPreview 的行间一致 */}
              <View
                testID={props.testID ? `${props.testID}-footer` : undefined}
                class="mt-1 min-h-5 flex-row items-center min-w-0"
                style={present(actions()) ? { paddingRight: actionsWidth() + 8, minHeight: footerMin() } : undefined}
                onLayout={(e) => footerHeight.set(e.bounds.size.height)}
              >
                {footer() as JSX.Element}
              </View>
            </If>
          </View>
        </If>
        <If when={present(trailing())}>
          <View
            testID={props.testID ? `${props.testID}-trailing` : undefined}
            class="shrink-0 flex-row items-center justify-end"
            style={{ width: props.trailingWidth ?? 16 }}
            onLayout={(e) => trailingLeft.set(e.bounds.origin.x)}
          >
            {trailing() as JSX.Element}
          </View>
        </If>
        <If when={props.checked !== undefined}>
          <View
            class="shrink-0 w-4 h-4 items-center justify-center"
            onLayout={(e) => {
              if (!present(trailing())) trailingLeft.set(e.bounds.origin.x)
            }}
          >
            <If when={props.checked}>
              <View testID={props.testID ? `${props.testID}-check` : undefined}><Icon name="check" size={14} color="selection-indicator" /></View>
            </If>
          </View>
        </If>
      </View>
      {/* 行尾操作：叠在行尾内容左侧，按 revealActions 悬停或常显（贴边行的选中竖条已按 ADR 0035 去掉） */}
      <If when={present(actions())}>
        <View
          class={`absolute flex-row items-center gap-1 ${TRANSITION.color}`}
          classList={{
            'opacity-0 pointer-events-none': hideActions(),
            'top-0 bottom-0': !hasFooter(),
          }}
          // 有底部信息时和它的最后一行按中线对齐：行的下内边距（贴边行 12，其余 10）加上两者高度差的一半
          style={{ right: actionsRight(), bottom: hasFooter() ? Math.max(0, (flush() ? 12 : 10) + (footerLine() - actionsHeight()) / 2) : undefined }}
          onLayout={(e) => {
            actionsWidth.set(e.bounds.size.width)
            if (hasFooter()) actionsHeight.set(e.bounds.size.height)
          }}
        >
          <If when={floating() && !hasFooter()}>
            <View accessibilityElementsHidden class="absolute top-0 bottom-0 right-0" style={{ left: -FADE, pointerEvents: 'none', backgroundImage: backdrop() }} />
          </If>
          {actions() as JSX.Element}
        </View>
      </If>
      <If when={present(handle())}>{handle() as JSX.Element}</If>
    </View>
  )
}

export type ListActionRowProps = {
  /** 标题，单行；放不下时截断，悬停看全文 */
  title: string
  /** 点整行、在行上按空格或回车（行尾操作除外） */
  onPress: () => void
  /** 行尾的独立操作（删除、移除）：一般是 `IconButton size="xs"`，读屏名带上是哪一行（「删除 有效会话」）；和行本体并排，不套在行按钮里 */
  action: JSX.Element
  /**
   * 按控件档位命名（component-standard §2）：sm 28、12pt（浮层里的紧凑列表，默认）；lg 36、13pt（同 ListRow 单行）。
   * `'md'` 是 lg 的旧名（已弃用，改用 lg），仍可用、效果相同
   * @default 'sm'
   */
  size?: 'sm' | 'lg' | 'md'
  /** 现在用着的这一项：铺 selected-tint 底，读屏念「已选中」 */
  selected?: boolean
  /** 不能点：标题降到 40%，不进 Tab 序列；行尾操作按它自己的 disabled */
  disabled?: boolean
  /** 读屏名；不给时读标题 */
  accessibilityLabel?: string
  /** 给行本体（按下、读屏、焦点都在它上面） */
  testID?: string
  /** 整行外层的布局类，不改颜色 */
  class?: string
}

/**
 * 带行尾操作的列表行（常用筛选：点行套用、行尾删除）：行本体铺满整行，悬停底、按下 selected-tint、内描焦点环都落在整行上；
 * 行尾操作压在行的右端、给它让出宽度，悬停到操作上时整行底不灭。按下不缩放（同 ListRow）；放在 ListBox 或浮层的 p-2 里。
 */
export function ListActionRow(props: ListActionRowProps) {
  const block = usePressBlock(() => props.disabled === true)
  /** 量到的操作宽：行本体的右内边距给它让位，文字不钻到删除钮底下 */
  const actionWidth = signal(24)
  /** lg 36 行；'md' 是它的弃用旧名 */
  const lg = () => props.size === 'lg' || props.size === 'md'
  /** 行本体宽：减去左内边距与给行尾操作让出的右边距是标题可用宽；放不下才挂全文提示（同 ListRow，2026-11-27 组件交互复评） */
  const bodyWidth = signal(0)
  const titleTip = () => {
    const available = bodyWidth() - (lg() ? 10 : 8) - (actionWidth() + 8)
    const size = TOUCH ? (lg() ? 16 : 14) : lg() ? 13 : 12
    return bodyWidth() > 0 && estimateTextWidth(props.title, size) * 1.1 <= available ? undefined : textTooltip(props.title)
  }
  return (
    <View
      class={`group relative ${props.class ?? ''}`}
      classList={{
        // 行高随密度种子：sm = control-h-sm（默认 28）、lg = control-h-lg（36）；高亮圆角同菜单项（ADR 0015）
        'h-(--control-h-sm)': !lg(),
        'h-(--control-h-lg)': lg(),
      }}
    >
      <View
        ref={block}
        role="button"
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel ?? props.title}
        accessibilityState={{ selected: props.selected === true, disabled: props.disabled === true }}
        disabled={props.disabled}
        onPress={() => props.onPress()}
        class={`group/list-row absolute inset-0 justify-center rounded-(--r-menu-item) ${FOCUS_OUTLINE_INSET} ${POINTER}`}
        classList={{ 'pl-2': !lg(), 'pl-2.5': lg(), 'opacity-40': props.disabled === true }}
        style={{ paddingRight: actionWidth() + 8 }}
        onLayout={(e) => bodyWidth.set(e.bounds.size.width)}
      >
        {/* 底只有这一层，悬停、按下、选中互相替换（同 ListRow） */}
        <View
          testID={props.testID ? `${props.testID}-fill` : undefined}
          accessible={false}
          class={`absolute inset-0 rounded-(--r-menu-item) ${TRANSITION.color}`}
          classList={{
            'bg-selected-tint': props.selected === true,
            'group-hover:bg-hover-tint': props.selected !== true && props.disabled !== true,
            'group-active/list-row:bg-selected-tint': props.selected !== true,
          }}
          style={{ pointerEvents: 'none' }}
        />
        <Text class="truncate text-popover-foreground" classList={{ [TEXT_SIZE.small]: !lg(), [TEXT_SIZE.body]: lg() }} tooltip={titleTip()}>
          {props.title}
        </Text>
      </View>
      <View
        class="absolute top-0 bottom-0 right-1 flex-row items-center"
        onLayout={(e) => actionWidth.set(e.bounds.size.width)}
      >
        {props.action}
      </View>
    </View>
  )
}
