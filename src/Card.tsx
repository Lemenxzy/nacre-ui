import { Text, View, signal, token, untracked } from 'nsh'
import type { Bounds, ContextMenuEvent, JSX, PressEvent, ViewRef } from 'nsh'
import { fullText } from './fullText'
import { touchCardPadding, touchPageValue, touchTextStyle } from './touch/page'
import { controlHeight, themedGap, themedRadius, tileRadius } from './controlMetrics'
import { TILE_CLASS, outlineCardStyle, tileStyle } from './surface'
import { TEXT_SIZE, TOUCH } from './textSize'
import { present, slot } from './slot'
import { createEdgeSlot, slotIn } from './edgeSlot'
import { CardSurface, StateLayerContext, SurfaceToneContext } from './cardSurface'
import { textTooltip } from './HelpTip'
import { FOCUS_OUTLINE, FOCUS_OUTLINE_FRAMED, LINK_POINTER, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import type { StateLayer, SurfaceTone } from './cardSurface'
import { PressAreaContext, createPressArea, usePressBlock } from './pressArea'
import type { PressArea } from './pressArea'
import { controlMemory } from './focusMemory'

export type CardVariant = 'tile' | 'outline' | 'muted' | 'dashed'
export type CardSize = 'md' | 'sm' | 'xs'

export type CardProps = {
  /**
   * `tile`：`plane` 上的看板小卡，桌面带细描边，手机带投影。
   * `outline`：白底上的同层分组，带描边。
   * `muted`：说明和空数据框，浅灰底、没有边。
   * `dashed`：「新建」那张：虚线框、没有底色，内容居中，和其他卡排在一起。
   * 圆角桌面都是 14；手机 tile、muted、dashed 18，outline 24
   * @default 'outline'
   */
  variant?: CardVariant
  /**
   * 内边距：桌面 `md` 21、`sm` 16、`xs` 12 × 8；手机 16、12、8 × 4，手机 md 可用 m-card-inset 调整。`xs` 给一两行字的紧凑状态卡
   * @default 'md'
   */
  size?: CardSize
  /**
   * outline 的描边与底色；success 标出需要关注的状态
   * @default 'neutral'
   */
  tone?: 'neutral' | 'success'
  /**
   * outline 默认随语气染底，secondary 用中性底强调描边，inverse 用主色实底
   * @default 'default'
   */
  surface?: 'default' | 'secondary' | 'inverse'
  /**
   * 当前项（打开着的那张、正在播的录音、定位到的那条记录）：整张再铺一层淡底，边和内容不动。可按的卡片读屏念「已选中」
   * @default false
   */
  selected?: boolean
  /** 给有名称的分组（例如热线）标注读屏名，子控件保留各自的角色。可按的卡片一定要给：名称、状态和关键数字连成一句 */
  accessibilityLabel?: string
  /** 子元素之间的间距，md 默认桌面 13、触控 12，sm 8、xs 2，flush 时 0 */
  gap?: number
  /**
   * 不加内边距：内容自带行内边距时用（折叠行 DisclosureRow、列表行、通栏分隔的行），只要外框、底色与圆角。
   * 行要裁进圆角时再加 `class="overflow-hidden"`
   * @default false
   */
  flush?: boolean
  /** 外框的布局类（宽度、外边距、flex），不改颜色。可按的卡片里内容怎么排写 contentClass */
  class?: string
  /** 内容怎么排，例如 `justify-between`、`flex-row items-center`。不可按的卡片写在 class 里也一样 */
  contentClass?: string
  /** 固定高：同一排、同一片的卡片一样高。不给就随内容 */
  height?: number
  /** 只换描边的颜色，标出要处理的那张（严重、提醒）；选中、悬停时照样画，加上、去掉时内容不挪位置。只靠颜色看不出来，卡片里还要有文字或图标 */
  borderTone?: 'success' | 'warning' | 'destructive'
  /** 随状态切换的布局类；标出当前项用 `selected`，不在这里换底色 */
  classList?: Record<string, boolean | null | undefined>
  /**
   * 整张可按：悬停、按下有底色，Tab 能停，回车和空格执行。内容里放库的控件各管各的，按它们不会触发这里，禁用、加载中也一样；
   * 自己写的 `View disabled` 不在此列（按下会落到卡片上），改用库的控件或放进 actions。
   * 点卡片弹气泡：放进 `Popover` 的 trigger，把它给的 `press` 传进来
   */
  onPress?: () => void
  /** 双击才打开的卡片（单击只把焦点移过来），键盘回车照样执行；手机没有双击，点一下就执行。和 onPress 一起给时，单击走 onPress */
  onDoublePress?: () => void
  /**
   * 可按时的角色：button（默认）/ link（打开外部页面）
   * @default 'button'
   */
  role?: 'button' | 'link'
  /**
   * 卡片弹出的内容开着（`Popover` 的 `open()`）：底色停在按下那一档，读屏念「已展开」
   * @default false
   */
  expanded?: boolean
  /**
   * 不能按：内容 40%，不响应按下和 Tab。为什么不能按写在卡里。actions 和右键照常，要一起停用就给 actions 里的控件也传 disabled
   * @default false
   */
  disabled?: boolean
  /**
   * 右键：在 `e.pagePosition` 弹菜单，落在 actions 上、卡片不能按时也一样。网页、Windows、Linux、Android 上焦点在卡片时按 Shift+F10 也会来，
   * macOS 没有这个键；只给它、没给 onPress 的卡片 Tab 停不上去。所以菜单里的操作在 actions 里也要有入口（「更多」）
   */
  onContextMenu?: (e: ContextMenuEvent) => void
  /**
   * 右上角的独立操作（「更多」、开关）：和内容的第一行对齐，按它不触发整张卡，读屏和 Tab 里是单独一项。
   * 第一行会被它压住，把第一行写进 header，右边会自动让出位置
   */
  actions?: JSX.Element
  /** actions 离上边和右边多远。不给时等于卡片的内边距，flush 是 8；flush 时内容自己排内边距，这里给同一个数，操作才和内容对齐 */
  actionsInset?: number
  /** 内容的第一行（名称、状态），右边让出 actions 的宽；没有 actions 时和写在 children 最前面一样 */
  header?: JSX.Element
  /** 悬停提示：点了会发生什么，或者点不了的原因。手机没有悬停，原因还要写在卡里 */
  tooltip?: string
  /** 主按压区拿到焦点 */
  onFocus?: () => void
  /** 主按压区失去焦点 */
  onBlur?: () => void
  /** 焦点进到卡片里：主按压区、内容里的控件、角上的操作都算，在它们之间移动不重复触发 */
  onFocusIn?: () => void
  /** 焦点离开整张卡片 */
  onFocusOut?: () => void
  /** 拿外框节点：滚动到可见（reveal）、量位置。可按的卡片给的是主按压区，可以让它获得焦点 */
  viewRef?: (node: ViewRef) => void
  /** 外框尺寸变化：按卡宽决定内容排法（图表刻度、放不下时换下拉） */
  onLayout?: (event: { bounds: Bounds }) => void
  /** 根节点的测试标识。可按的卡片给主按压区（按下、读屏、焦点都在它上面），外框是 `${testID}-frame` */
  testID?: string
  /** 卡里的内容，竖排 */
  children?: JSX.Element
}

const PADDING: Record<CardSize, string> = { md: TOUCH ? 'p-4' : 'p-(--space-section)', sm: TOUCH ? 'p-3' : 'p-(--space-panel)', xs: TOUCH ? 'px-2 py-1' : 'px-3 py-2' }
const GAP: Record<CardSize, number> = { md: TOUCH ? 12 : 13, sm: 8, xs: 2 }

/**
 * 卡片：页面里所有「一块内容装在一个圆角框里」的唯一写法，不再手写 `rounded-* bg-card border p-*`。
 * 层级见 ADR 0009：plane → tile → float → overlay；outline 是白底上的同层分组，不浮起。
 *
 * 给了 onPress、onDoublePress、onContextMenu 或 actions，就变成外框加主按压区：actions 和主按压区并排，不套在按钮里，
 * 读屏才分得开（同 ListRow）。悬停、按下、选中和能点的 StatCard 一样：整张铺 hover-tint、selected-tint，叠在卡面上，不换掉卡面自己的底，边不动；
 * 主色实底的换成 primary-hover、primary-pressed
 */
export function Card(props: CardProps) {
  // 卡片里禁用的控件登记到 area，按它们不打开卡片（pressArea.ts）。插槽在 CardBody 里取，取的时候才在 Provider 之下
  const area = createPressArea()
  // 自己禁用、又放在另一张可按的卡片里：登记给外面那层，要在 Provider 之上取
  const block = usePressBlock(() => props.disabled === true)
  return (
    <PressAreaContext.Provider value={area}>
      <CardBody {...props} area={area} block={block} />
    </PressAreaContext.Provider>
  )
}

function CardBody(props: CardProps & { area: PressArea; block: (node: ViewRef) => void }) {
  const variant = () => props.variant ?? 'outline'
  const size = (): CardSize => props.size ?? 'md'
  const outline = () => {
    if (props.surface === 'inverse') return 'bg-primary border-primary'
    if (props.surface === 'secondary') return props.tone === 'success' ? 'bg-secondary border-success/60' : 'bg-secondary border-border'
    if (props.tone === 'success') return 'bg-success/10 border-success/40'
    return 'bg-card border-border'
  }
  /** 卡面的颜色 token（给 SurfaceToneContext）：成功色的淡底和 tile 的渐变取最接近的 card */
  const tone = (): SurfaceTone => {
    if (variant() === 'muted') return TOUCH ? 'muted' : 'fill-subtle'
    if (variant() === 'tile') return 'card'
    if (props.surface === 'inverse') return 'primary'
    if (props.surface === 'secondary') return 'secondary'
    return 'card'
  }
  const frame = () => {
    if (variant() === 'tile') return TILE_CLASS
    if (variant() === 'dashed') return 'border border-dashed border-control-border'
    if (variant() === 'muted') return TOUCH ? 'bg-muted' : 'bg-fill-subtle'
    return `border ${outline()}`
  }
  const radius = () => {
    if (variant() === 'tile' || variant() === 'dashed') return tileRadius()
    if (!TOUCH) return themedRadius(14)
    if (variant() === 'muted') return themedRadius(18)
    return themedRadius(size() === 'xs' ? 10 : 24)
  }
  const bordered = () => variant() !== 'muted'
  /** 描边里面那一层的圆角，和外框同心 */
  const innerRadius = () => Math.max(0, radius() - (bordered() ? 1 : 0))
  const gap = () => props.gap ?? (props.flush ? 0 : themedGap(GAP[size()]))
  const standardOutline = () => variant() === 'outline' && size() !== 'xs' && (props.tone ?? 'neutral') === 'neutral' && (props.surface ?? 'default') === 'default'
  const padding = () => (props.flush ? '' : PADDING[size()])
  const inset = () => (size() === 'md' && !props.flush ? touchCardPadding() : {})
  /** dashed 没有底色，用的是它下面那一层的面 */
  const under = SurfaceToneContext()
  const frameStyle = () => ({
    borderRadius: radius(), height: props.height,
    ...(TOUCH && size() !== 'xs' ? { borderCurve: 'continuous' as const } : {}),
    ...(variant() === 'tile' ? tileStyle() : standardOutline() ? outlineCardStyle() : {}),
    // 写进内联样式：卡面自己的内联描边会盖掉类名
    ...(props.borderTone && bordered() ? { borderColor: token(props.borderTone) as string } : {}),
  })
  /** muted 平时没有描边：直接加一圈会把内容往里挤 1，另画一层，不占位置 */
  const innerEdge = () => (
    <If when={bordered() ? undefined : props.borderTone}>
      {(edgeTone) => <View testID={props.testID ? `${props.testID}-edge` : undefined} class="absolute inset-0 border" style={{ borderColor: token(edgeTone()) as string, borderRadius: radius(), pointerEvents: 'none' }} />}
    </If>
  )
  // 贴着右缘的图标钮把透明的内边距挂出去，图标和内容、开关的右缘是同一条竖线（edgeSlot.ts）
  const edge = createEdgeSlot()
  const actions = slotIn(edge, () => props.actions)
  const header = slot(() => props.header)
  const pressable = () => props.onPress !== undefined || props.onDoublePress !== undefined
  const interactive = () => pressable() || props.onContextMenu !== undefined || present(actions())
  const lit = () => props.selected === true || props.expanded === true
  const live = () => pressable() && props.disabled !== true && !lit()
  /** 主色实底上的淡底看不出来，换成主色自己的悬停、按下 */
  const solid = () => variant() === 'outline' && props.surface === 'inverse'
  /** 悬停、按下、选中铺在卡面上的那一层，互相替换。里面垫着卡片底色的小块（头像上状态点的外圈）照着它再画一份 */
  const layer: StateLayer = {
    surface: untracked(() => (variant() === 'dashed' ? under : tone())),
    class: TRANSITION.color,
    classList: () => ({
      'bg-selected-tint': lit() && !solid(),
      'group-hover/card:bg-hover-tint': live() && !solid(),
      'group-active/card-main:bg-selected-tint': live() && !solid() && !props.area.dead(),
      'bg-primary-pressed': lit() && solid(),
      'group-hover/card:bg-primary-hover': live() && solid(),
      'group-active/card-main:bg-primary-pressed': live() && solid() && !props.area.dead(),
    }),
  }
  const content = () => (
    // 卡片色的面（outline 默认底、tile）：里面的手机多行输入框退成浅灰实底，不和卡同色
    <CardSurface.Provider value={variant() === 'tile' || (variant() === 'outline' && (props.tone ?? 'neutral') === 'neutral' && (props.surface ?? 'default') === 'default')}>
      <SurfaceToneContext.Provider value={variant() === 'dashed' ? under : tone()}>
        <StateLayerContext.Provider value={layer}>
          <If when={present(header())}>
            <View style={{ paddingRight: present(actions()) ? actionsWidth() + 8 + corner() - (props.flush ? 0 : edgeInset()) : undefined }}>{header() as JSX.Element}</View>
          </If>
          {props.children}
        </StateLayerContext.Provider>
      </SurfaceToneContext.Provider>
    </CardSurface.Provider>
  )
  const layout = () => `${variant() === 'dashed' ? 'items-center justify-center' : ''} ${props.contentClass ?? ''}`
  const actionsWidth = signal(0)
  let main: ViewRef | undefined
  const memory = controlMemory()
  const press = (e: PressEvent) => {
    // 0 是键盘和读屏，2 是双击。三连击只算一次
    if (!props.onDoublePress) props.onPress?.()
    else if (e.clickCount === 0 || e.clickCount === 2 || TOUCH) props.onDoublePress()
    else if (e.clickCount === 1) props.onPress ? props.onPress() : main?.focus()
  }
  /** 卡片自己的左右内边距；actions 默认离右边这么远 */
  const edgeInset = () => (size() === 'xs' ? (TOUCH ? 8 : 12) : TOUCH ? (size() === 'md' ? 16 : 12) : Number.parseFloat(String(token(size() === 'md' ? 'space-section' : 'space-panel'))))
  const corner = () => props.actionsInset ?? (props.flush ? 8 : edgeInset())
  /** actions 离上边多远：xs 的上下内边距比左右小 4 */
  const cornerTop = () => (size() === 'xs' && !props.flush && props.actionsInset === undefined ? edgeInset() - 4 : corner())
  return (
    <If
      when={interactive()}
      else={
        <View
          testID={props.testID}
          accessibilityLabel={props.accessibilityLabel}
          ref={(node) => props.viewRef?.(node)}
          onLayout={props.onLayout ? (e) => props.onLayout?.(e) : undefined}
          onFocusIn={props.onFocusIn ? () => props.onFocusIn?.() : undefined}
          onFocusOut={props.onFocusOut ? () => props.onFocusOut?.() : undefined}
          class={`${frame()} ${padding()} ${layout()} ${props.class ?? ''}`}
          classList={props.classList}
          style={{ gap: gap(), ...frameStyle(), ...inset() }}
        >
          {innerEdge()}
          {/* 单独一层：直接写在卡上会把卡自己的底换掉 */}
          <If when={props.selected}>
            <View testID={props.testID ? `${props.testID}-selected` : undefined} class="absolute inset-0 bg-selected-tint" style={{ borderRadius: innerRadius(), pointerEvents: 'none' }} />
          </If>
          {content()}
        </View>
      }
    >
      <View
        testID={props.testID ? `${props.testID}-frame` : undefined}
        onLayout={props.onLayout ? (e) => props.onLayout?.(e) : undefined}
        onFocusIn={props.onFocusIn ? () => props.onFocusIn?.() : undefined}
        onFocusOut={props.onFocusOut ? () => props.onFocusOut?.() : undefined}
        // 挂在外框上：落在角上的操作、不能按的卡面上都会到这里（主按压区禁用时不接右键）
        onContextMenu={props.onContextMenu ? (e) => props.onContextMenu?.(e) : undefined}
        class={`group group/card relative ${frame()} ${props.class ?? ''}`}
        classList={props.classList}
        style={frameStyle()}
      >
        <View
          ref={(node) => {
            main = node
            memory.ref(node)
            props.block(node)
            props.viewRef?.(node)
          }}
          testID={props.testID}
          role={pressable() ? (props.role ?? 'button') : undefined}
          focusable={pressable() ? true : undefined}
          accessibilityLabel={props.accessibilityLabel}
          accessibilityState={{ selected: props.selected, expanded: props.expanded, disabled: props.disabled === true }}
          tooltip={textTooltip(props.tooltip)}
          disabled={props.disabled}
          onPressDown={pressable() ? (e) => props.area.down(e) : undefined}
          onPress={pressable() ? (e) => props.area.press(() => press(e)) : undefined}
          onFocus={() => {
            memory.onFocus()
            props.onFocus?.()
          }}
          onBlur={() => {
            memory.onBlur()
            props.onBlur?.()
          }}
          class={`group/card-main grow shrink basis-auto min-h-0 overflow-hidden ${padding()} ${layout()} ${bordered() ? FOCUS_OUTLINE_FRAMED : FOCUS_OUTLINE} ${pressable() ? (props.role === 'link' ? LINK_POINTER : POINTER) : ''}`}
          classList={{ 'opacity-40': props.disabled === true }}
          style={{ gap: gap(), borderRadius: innerRadius(), ...inset() }}
        >
          <View testID={props.testID ? `${props.testID}-fill` : undefined} accessible={false} class={`absolute inset-0 ${layer.class}`} classList={layer.classList()} style={{ borderRadius: innerRadius(), pointerEvents: 'none' }} />
          {content()}
        </View>
        {innerEdge()}
        <If when={present(actions())}>
          {/* 高 20 = 第一行文字的行高，里面居中：28 的按钮、20 的开关都和第一行同一条中线 */}
          <View
            class="absolute h-5 flex-row items-center gap-1"
            style={{ top: cornerTop(), right: corner() }}
            onLayout={(e) => {
              edge.measure(e.bounds)
              actionsWidth.set(e.bounds.size.width)
            }}
          >
            {actions() as JSX.Element}
          </View>
        </If>
      </View>
    </If>
  )
}

export type SectionHeaderProps = {
  /** 标题，单行，放不下截断，悬停看全文 */
  title: string
  /** 标题下一行说明，12 muted */
  hint?: string
  /** 标题前的图标，muted-foreground；`default` 给 14，`caption` 给 12 */
  icon?: JSX.Element
  /** 标题后面紧跟的小字或徽标（条数） */
  extra?: JSX.Element
  /** 右侧操作（按钮、开关、状态），和标题那一行居中对齐 */
  action?: JSX.Element
  /**
   * 读屏标题层级：页面 1、栏 2、区块 3、卡内小节 4
   * @default 3（caption 为 4）
   */
  level?: number
  /**
   * `default`：区块标题，13 号半粗、前景色。
   * `caption`：卡片里的小节标题（录音、转写、处理记录），12 号中粗、说明色，和右栏分组头（Disclosure group）同一种字；说明写在标题下一行。
   * 挂上后再换，外观和读屏层级一起换
   * @default 'default'
   */
  variant?: 'default' | 'caption'
  /**
   * 旧写法，取值和 `variant` 一样；两个都给时以 variant 为准
   * @deprecated 用 `variant`
   */
  size?: 'default' | 'caption'
  /** 根节点的布局类（外边距、宽度） */
  class?: string
  /** 根节点的测试标识 */
  testID?: string
}

/**
 * 区块标题：13 semibold 标题 + 可选 12 muted 说明 + 右侧操作。卡片外（设置分区）和卡片内（图表卡、右栏分区）同一个，
 * 字号字重不再各写各的。标题行高至少 28（与按钮 sm 同高），操作放得下。
 */
export function SectionHeader(props: SectionHeaderProps) {
  // 触控端行尾槽：操作区里贴着右缘的无底按钮把右内边距挂出去，文字对齐内容右缘（edgeSlot.ts）；只包操作这一个插槽，桌面不提供
  const edge = TOUCH ? createEdgeSlot() : undefined
  const measureEdge = edge ? (e: { bounds: Bounds }) => edge.measure(e.bounds) : undefined
  const row = () => ({ minHeight: controlHeight('sm', 28) })
  const caption = () => (props.variant ?? props.size) === 'caption'
  const full = fullText(() => props.title)
  // 两种尺寸外壳不同：换尺寸时插槽跟着重建一份，不把同一棵子树挪到新外壳里
  const icon = slot(() => (caption(), props.icon))
  const extra = slot(() => (caption(), props.extra))
  const action = slotIn(edge, () => (caption(), props.action))
  return (
    <If
      when={caption()}
      else={
        // 操作和标题那一行居中对齐：标题行和操作的最小高相同，有说明时都从顶上排起，说明在标题下面自己一行
        <View testID={props.testID} style={row()} class={`flex-row gap-3 ${props.hint ? 'items-start' : 'items-center'} ${props.class ?? ''}`}>
          <View class="flex-1 min-w-0" style={{ gap: touchPageValue('m-label-gap', 2) }}>
            <View style={row()} class="flex-row items-center gap-1.5">
              <If when={present(icon())}>{icon() as JSX.Element}</If>
              {/* 窄了先让 extra（计数、说明）让位，标题最后才截：原先反过来，标题被挤成「Satis…」而「Evaluations 0」完整（2026-12-03 用户截图） */}
              <Text role="header" style={touchTextStyle('section')} accessibilityLevel={props.level ?? 3} tooltip={full.tip()} onTextLayout={full.onTextLayout} class={`truncate ${TEXT_SIZE.body} font-semibold text-foreground`} classList={{ 'shrink-0': present(extra()), shrink: !present(extra()) }}>{props.title}</Text>
              <If when={present(extra())}>
                <View class="shrink min-w-0 flex-row overflow-hidden">{extra() as JSX.Element}</View>
              </If>
            </View>
            <If when={props.hint}>{(hint) => <Text style={touchTextStyle('supporting')} class={`${TEXT_SIZE.small} text-muted-foreground`}>{hint()}</Text>}</If>
          </View>
          <If when={present(action())}>
            <View style={row()} class="shrink-0 flex-row items-center gap-2" onLayout={measureEdge}>{action() as JSX.Element}</View>
          </If>
        </View>
      }
    >
      {/* 卡内小节：不占 28 的行高，紧贴下面的内容；操作（如有）居中对齐标题行，说明在下一行 */}
      <View testID={props.testID} class={`gap-0.5 ${props.class ?? ''}`}>
        <View class="flex-row items-center gap-1.5">
          <If when={present(icon())}>{icon() as JSX.Element}</If>
          <Text role="header" accessibilityLevel={props.level ?? 4} tooltip={full.tip()} onTextLayout={full.onTextLayout} class={`truncate ${TEXT_SIZE.caption} font-medium text-muted-foreground`} classList={{ 'shrink-0': present(extra()), shrink: !present(extra()) }}>{props.title}</Text>
          <If when={present(extra())}>
            <View class="shrink min-w-0 flex-row overflow-hidden">{extra() as JSX.Element}</View>
          </If>
          <If when={present(action())}>
            <View class="ml-auto shrink-0 flex-row items-center gap-2" onLayout={measureEdge}>{action() as JSX.Element}</View>
          </If>
        </View>
        <If when={props.hint}>{(hint) => <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{hint()}</Text>}</If>
      </View>
    </If>
  )
}
