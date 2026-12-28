import { Text, View, colorScheme, signal, token } from 'nsh'
import { SurfaceToneContext } from './cardSurface'
import { RowSelectedContext } from './rowState'
import type { ContextMenuEvent, JSX, ViewRef } from 'nsh'
import { FOCUS_RING_INSET, LINK_POINTER, POINTER } from './motion'
import { estimateTextWidth, textTooltip } from './HelpTip'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { touchSlopForHeight } from './style'
import { present, slot } from './slot'
import { PressAreaContext, createPressArea, usePressBlock } from './pressArea'
import type { PressArea } from './pressArea'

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
  /** 自适应高度的复合行底部信息，例如快捷键。行尾操作与它并排，悬停和聚焦都不会改变上方正文的可用宽度。 */
  footer?: JSX.Element
  /** 头像、状态点、图标。标题模式按整行垂直居中；复合模式（content）贴顶，和首行对齐 */
  leading?: JSX.Element
  /** 勾选、计数、状态：固定宽的 lane，不随内容挤动文字；在主点击区之内 */
  trailing?: JSX.Element
  /**
   * trailing 那条 lane 的宽
   * @default 16
   */
  trailingWidth?: number
  /**
   * 独立操作（编辑、删除、排序）：一般是 `IconButton`。渲染在主点击区之外、同一行的右端，按下不触发行的 onPress，
   * 各自是 Tab 停靠点；默认悬停或行内有焦点时才显现（revealActions）。悬停才显现时浮在内容上、垫与行同色的底（底色取容器的 SurfaceToneContext），内容不让位、不重排；
   * 常显（always、手机）时主点击区给它让出宽度，文字不钻到按钮底下
   */
  actions?: JSX.Element
  /** 桌面端操作何时显现：hover（默认，悬停或行内有焦点时）/ always（常显）；手机常显 */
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
  /** 持久选中（多选、当前打开的项）：中性 selected-tint 底（ADR 0028：选中不带品牌色，颜色只给状态），读屏念「已选中」 */
  selected?: boolean
  /**
   * 需要整行贴边时使用。无圆角，不内缩，行间分隔由调用方画。
   * 选中是比 selected-tint 浅一档的中性底（row-selected），不加左缘竖条（ADR 0035）
   */
  flush?: boolean
  /** 临时高亮（业务定位、键盘在建议列表里移到的当前项）：读屏念「当前项」；样子看 currentTone */
  current?: boolean
  /**
   * current 的样子。subtle（默认）：highlight 淡底，只做业务定位，和 selected 同时给时按 selected 画。
   * strong：menu-current 淡品牌底（不加内环，同菜单当前行），行是建议列表里唯一的键盘当前项指示时用（行不拿焦点、没有焦点环可依靠）；
   * 不被 selected 盖住，标题与副文案换 menu-current-foreground，复合模式（content）里的文字与图标由调用方按 current 换成 menu-current-foreground
   */
  currentTone?: 'subtle' | 'strong'
  disabled?: boolean
  /** 没有 onPress 也要进 Tab 序列时给 true；给了 onPress 默认就是停靠点 */
  focusable?: boolean
  /**
   * button（默认，有 onPress 时）/ link（打开外部页面）
   * @default 'button'
   */
  role?: 'button' | 'link'
  onPress?: () => void
  /**
   * 按下就选中的主从列表（左列表右详情）：不画按下底。按下底叠在悬停底上比选中底深一档，松手又回落到选中底，切换时闪一下灰；
   * 这类行按下立刻变选中，选中底本身就是反馈
   */
  selectOnPress?: boolean
  /** 右键 / Shift+F10：在 e.pagePosition 弹菜单；落在 actions 上的右键不会到这里 */
  onContextMenu?: (e: ContextMenuEvent) => void
  /** 悬停进出整行（含 actions）：content 里只在悬停时显现的次要控件用它；行尾独立操作直接放 actions */
  onHoverChange?: (hovered: boolean) => void
  /** 主点击区拿到 / 失去键盘焦点 */
  onFocus?: () => void
  onBlur?: () => void
  /** 主点击区的 ref（滚到可见、程序聚焦） */
  viewRef?: (node: ViewRef) => void
  /** 悬停提示（复合模式用；标题模式自动给标题提示） */
  tooltip?: string
  /** 读屏名；不给时读屏念行内文字 */
  accessibilityLabel?: string
  /** 给主点击区（按下、读屏、焦点都在它上面） */
  testID?: string
}

/**
 * 列表容器：内缩 6、行与行间隔 2——行的选中 / 悬停底不贴容器边，相邻两行选中也分得开（和菜单同规：外圆角 14 − 6 = 行圆角 8）。
 * 一般的内缩行放在 ListBox 中。虚拟列表由每个单元格留出行外间距。
 */
export function ListBox(props: { class?: string; testID?: string; children?: JSX.Element }) {
  return (
    <View testID={props.testID} class={`p-1.5 gap-0.5 ${props.class ?? ''}`}>
      {props.children}
    </View>
  )
}

/** 浮起操作左侧渐隐的宽 */
const FADE = 16

/**
 * 列表行（选人、下拉、弹层列表、通知、搜索结果、管理列表）：标题模式上下 8，单行 36，两行 52（行间 2）；标题与副文案各自单行省略，标题悬停看全文。
 * 复合模式（content）放任意内容，leading 贴顶。actions 是行尾独立操作，压在行右端、不在主点击区里。
 * 底色由行管：悬停 hover-tint、按下与选中 selected-tint（中性，ADR 0028）、当前项 highlight（currentTone="strong" 时 menu-current 淡品牌底），不接受外部颜色；
 * 焦点用内描；按下只加深底色、不缩放（同菜单行，component-standard.md §3、ADR 0020）
 */
export function ListRow(props: ListRowProps) {
  // 选中态往下传给行内文字（Highlight 的命中段换选中底上的字色）；行里置灰的控件登记到 area，按它们不执行整行（pressArea.ts）。
  // 插槽在 RowBody 里取，取的时候才在 Provider 之下
  const area = createPressArea()
  // 自己置灰、又放在可按的卡片里：登记给外面那层，要在 Provider 之上取
  const block = usePressBlock(() => props.disabled === true)
  return (
    <RowSelectedContext.Provider value={() => props.selected === true}>
      <PressAreaContext.Provider value={area}>
        <RowBody {...props} area={area} block={block} />
      </PressAreaContext.Provider>
    </RowSelectedContext.Provider>
  )
}

function RowBody(props: ListRowProps & { area: PressArea; block: (node: ViewRef) => void }) {
  const content = slot(() => props.content)
  const leading = slot(() => props.leading)
  const trailing = slot(() => props.trailing)
  const actions = slot(() => props.actions)
  const footer = slot(() => props.footer)
  const compound = () => content() !== undefined
  const twoLine = () => !compound() && !!props.subtitle
  /** md 紧凑定高行；'sm' 是它的弃用旧名 */
  const compact = () => props.size === 'md' || props.size === 'sm'
  /** 显式行高优先于 size：md 的 32 只在没给 height 时生效 */
  const fixed = () => props.height !== undefined
  const hasFooter = () => compound() && !compact() && !fixed() && present(footer())
  /** 触控端定高低于 44 的可交互行：布局照给的高，点击区由 hitSlop 上下补到 44（component-standard 触控命中下限） */
  const touchSlop = () => (TOUCH && props.height !== undefined && interactive() ? touchSlopForHeight(props.height) : undefined)
  const pressable = () => !!props.onPress
  const interactive = () => pressable() || present(actions()) || props.onContextMenu !== undefined
  /** 量到的操作宽：主点击区右内边距给它让位 */
  const actionsWidth = signal(0)
  const actionsHeight = signal(0)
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
  const shown = () => !hasFooter() && present(actions()) && !hideActions() && !floating()
  const surface = SurfaceToneContext()
  /** 浮起操作下面的底：行当前的状态色叠在行下面的面上（SurfaceToneContext），左侧 FADE 内从透明渐到实色 */
  const backdrop = () => {
    colorScheme()
    const state = strong() ? 'menu-current' : props.selected === true ? (flush() ? 'row-selected' : 'selected-tint') : props.current === true ? 'highlight' : hovered() ? 'hover-tint' : null
    const fade = (name: string) => `linear-gradient(90deg, transparent 0px, ${token(name as 'card') as string} ${FADE}px, ${token(name as 'card') as string} 100%)`
    // 由上往下叠：行的状态色、行下面的面、窗口底（面是半透明的 fill-subtle 时靠它垫实）
    return [state, surface, surface === 'background' ? null : 'background'].filter((x): x is string => x !== null).map(fade).join(', ')
  }
  const hasTrailing = () => present(trailing())
  /** 行本体宽与行尾槽左缘：操作的右沿钉在行尾槽左边一个间距处 */
  const bodyWidth = signal(0)
  const trailingLeft = signal(0)
  const gap = () => (compact() ? 8 : flush() ? 12 : 10)
  const actionsRight = () => (hasTrailing() ? Math.max(4, bodyWidth() - trailingLeft() + gap()) : 4)
  const padRight = () => (shown() && !hasTrailing() ? actionsWidth() + 8 : undefined)
  const contentPad = () => (shown() && hasTrailing() ? actionsWidth() + 8 : undefined)
  const strong = () => props.current === true && props.currentTone === 'strong'
  const flush = () => props.flush === true
  /** 标题栏实际宽：标题放不下（会被截断）才挂全文提示，没截断的行悬停不弹和标题一样的提示（component-standard §6） */
  const titleWidth = signal(0)
  const titleTip = () => {
    const title = props.title
    if (!title) return undefined
    const width = titleWidth()
    return width > 0 && estimateTextWidth(title, TOUCH ? 16 : 13) * 1.1 <= width ? undefined : textTooltip(title)
  }
  return (
    <View
      class={`group relative ${TRANSITION.color}`}
      classList={{
        'rounded-(--r-menu-item)': !flush(),
        'bg-menu-current': strong(),
        'bg-selected-tint': props.selected === true && !strong() && !flush(),
        'bg-row-selected': props.selected === true && !strong() && flush(),
        'bg-highlight': props.selected !== true && props.current === true && !strong(),
        'hover:bg-hover-tint': props.selected !== true && props.current !== true && interactive() && props.disabled !== true,
        'opacity-40': props.disabled === true,
      }}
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
    >
      <View
        ref={(node) => {
          props.block(node)
          props.viewRef?.(node)
        }}
        role={pressable() ? (props.role ?? 'button') : undefined}
        focusable={props.focusable}
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel}
        accessibilityState={{ selected: props.selected === true, current: props.current === true, disabled: props.disabled === true }}
        tooltip={compound() ? textTooltip(props.tooltip) : undefined}
        disabled={props.disabled}
        onPressDown={pressable() ? (e) => props.area.down(e) : undefined}
        onPress={pressable() ? () => props.area.press(() => props.onPress?.()) : undefined}
        onContextMenu={props.onContextMenu ? (e) => props.onContextMenu?.(e) : undefined}
        onFocus={props.onFocus ? () => props.onFocus?.() : undefined}
        onBlur={props.onBlur ? () => props.onBlur?.() : undefined}
        class={`flex-row ${flush() ? '' : 'rounded-(--r-menu-item)'} ${TRANSITION.color} ${FOCUS_RING_INSET} ${pressable() ? (props.role === 'link' ? LINK_POINTER : POINTER) : ''}`}
        classList={{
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
          'px-2 py-2.5': compound() && !compact() && !fixed() && !flush() && !TOUCH && !hasFooter(),
          'px-2 pt-2 pb-1': hasFooter() && !flush() && !TOUCH,
          'px-2.5 py-2.5': compound() && !compact() && !fixed() && !flush() && TOUCH,
          // 贴边行：左右 --space-panel（16），头像左缘和栏头标题、搜索框左缘同一条竖线
          'px-(--space-panel) py-3': compound() && !compact() && !fixed() && flush(),
          'px-(--space-panel)': compound() && fixed() && flush() && !compact(),
          // 紧凑行的水平内边距不随定高变：同一列表里给不给 height，标题左缘都在同一条竖线上；定高的复合行同为 px-2
          'px-2': !TOUCH && (compact() || (compound() && fixed() && !flush())),
          'h-(--control-h-md)': !TOUCH && compact() && !fixed(),
          'h-11': TOUCH && compact() && !fixed(),
          'min-h-11': TOUCH && interactive() && !fixed(),
          'active:bg-selected-tint': pressable() && props.selected !== true && props.selectOnPress !== true && !props.area.dead(),
        }}
        style={{ paddingRight: padRight(), height: fixed() ? props.height : undefined }}
        hitSlop={touchSlop()}
        onLayout={(e) => bodyWidth.set(e.bounds.size.width)}
      >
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
                {(text) => <Text class={`truncate ${TOUCH ? TEXT_SIZE.small : `${TEXT_SIZE.caption} leading-4`}`} classList={{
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
              <View
                class="flex-row items-center min-w-0"
                style={present(actions()) ? { paddingRight: actionsWidth() + 8, minHeight: actionsHeight() } : undefined}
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
      </View>
      {/* 行尾操作：叠在行尾内容左侧，按 revealActions 悬停或常显（贴边行的选中竖条已按 ADR 0035 去掉） */}
      <If when={present(actions())}>
        <View
          class={`absolute flex-row items-center gap-1 ${TRANSITION.color}`}
          classList={{
            'opacity-0 pointer-events-none': hideActions(),
            'top-0 bottom-0': !hasFooter(),
            'bottom-1': hasFooter() && !flush() && !TOUCH,
            'bottom-2.5': hasFooter() && !flush() && TOUCH,
            'bottom-3': hasFooter() && flush(),
          }}
          style={{ right: actionsRight() }}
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
    </View>
  )
}

export type ListActionRowProps = {
  title: string
  onPress: () => void
  /** 行尾的独立操作（删除、移除）：一般是 `IconButton size="xs"`；和行本体并排，不套在行按钮里 */
  action: JSX.Element
  /**
   * 按控件档位命名（component-standard §2）：sm 28、12pt（浮层里的紧凑列表，默认）；lg 36、13pt（同 ListRow 单行）。
   * `'md'` 是 lg 的旧名（已弃用，改用 lg），仍可用、效果相同
   * @default 'sm'
   */
  size?: 'sm' | 'lg' | 'md'
  selected?: boolean
  disabled?: boolean
  /** 读屏名；不给时读标题 */
  accessibilityLabel?: string
  testID?: string
  /** 根节点的布局类 */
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
      class={`relative rounded-(--r-menu-item) ${TRANSITION.color} ${props.class ?? ''}`}
      classList={{
        // 行高随密度种子：sm = control-h-sm（默认 28）、lg = control-h-lg（36）；高亮圆角同菜单项（ADR 0015）
        'h-(--control-h-sm)': !lg(),
        'h-(--control-h-lg)': lg(),
        'bg-selected-tint': props.selected === true,
        'hover:bg-hover-tint': props.selected !== true && props.disabled !== true,
        'opacity-40': props.disabled === true,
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
        class={`absolute inset-0 justify-center rounded-(--r-menu-item) ${TRANSITION.color} ${FOCUS_RING_INSET} ${POINTER}`}
        classList={{ 'pl-2': !lg(), 'pl-2.5': lg(), 'active:bg-selected-tint': props.selected !== true }}
        style={{ paddingRight: actionWidth() + 8 }}
        onLayout={(e) => bodyWidth.set(e.bounds.size.width)}
      >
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
