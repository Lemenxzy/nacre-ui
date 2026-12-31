import { Text, View, createMotion, effect, signal, untracked } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { textTooltip } from './HelpTip'
import { fullText } from './fullText'
import { Chevron, Collapse, FOCUS_OUTLINE_INSET, MOTION, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH, iconSize } from './textSize'
import { touchSlopForHeight } from './style'
import { present, slot } from './slot'
import { SeparatedText } from './SeparatorDot'
import { usePressBlock } from './pressArea'

/**
 * 标题行的外观：
 * - `default`：12pt medium 前景色，内容里的小分组（质检结果、备注）
 * - `group`：12pt（caption）medium 次要色，列表的分组头（会话分组、通话分组、工具箱分类）：macOS 侧栏的分组标题，淡一档；
 *   配 `chevron="end"` 时展开态的箭头只在悬停 / 聚焦时出现，行首放分组图标（一行依次是图标、标题、圆点、条数）
 * - `subtle`：12pt 常规次要色，正文旁的次要说明行（智能回答的推理、来源、工具、引用）
 * - `section`：13pt semibold 前景色，箭头占 20 宽，面板分区头（右栏分区、快捷语分类）
 */
export type DisclosureVariant = 'default' | 'group' | 'subtle' | 'section'

export type DisclosureSize = 'xs' | 'sm' | 'md' | 'lg'

export type DisclosureProps = {
  /** 分组标题，单行截断；截断了才悬停看全文 */
  title: string
  /** 现在是不是展开着；由调用方存 */
  expanded: boolean
  /**
   * 展开后的内容。给了它，开合、缩进和标题下的间距都由组件管：从标题下面撑开，下面的内容跟着让位，收起时原路合上；第一次展开才挂载，收起后留着。
   * 不给时组件只画标题这一行，内容由调用方接在下面，用 `DisclosureContent` 的 `open` 开合、对齐
   */
  children?: JSX.Element
  /** 按下标题时调用，在这里切换 `expanded` */
  onPress: () => void
  /** 不能展开：淡到 40%，按下没有反应，不进 Tab 顺序；原因写在旁边 */
  disabled?: boolean
  /** 外观，默认 `default` */
  variant?: DisclosureVariant
  /**
   * 桌面标题行的定高与左右内边距，高度取同名控件高度 token（默认 xs 24 / sm 28 / md 32 / lg 36），lg 内边距 12，其余 8。
   * 不给时行高随内容、内边距由 `class` 定；手机不受影响（点击区另按 hitSlop 补足）
   */
  size?: DisclosureSize
  /** 箭头在行首（访达的展开三角，默认）还是行尾（附加说明行、面板分区头） */
  chevron?: 'start' | 'end'
  /** 标题前的图标或任意节点（图标 14，`muted-foreground`） */
  leading?: JSX.Element
  /**
   * 标题后的条数（等宽数字、说明色，读屏名带上它）：`group` 前面画一个分隔圆点，与标题同字同色，
   * 其余变体只写数字（12pt）。数变了，新数字从变化的方向滑入，和 Badge 一样，手机上直接换。不给不显示；要藏掉 0 由调用方传 undefined。testID 是 `<testID>-count`
   */
  count?: number
  /** 紧跟标题的其他小字（徽标、状态）；条数用 `count` */
  suffix?: JSX.Element
  /** 行尾右对齐的附加：状态图标、元信息文字；窄时先收缩它，在行尾箭头左边 */
  trailing?: JSX.Element
  /** 与标题同一行、在展开按钮之外的独立操作（清空、新建）：点它不切换展开 */
  actions?: JSX.Element
  /** 读屏名；不给时读标题 */
  accessibilityLabel?: string
  /** 悬停展开按钮时的提示（如「收起」/「展开」）；标题文字截断时仍悬停看全文 */
  tooltip?: string
  /** 拿到标题这颗按钮的节点。`actions` 里的「清空」按完自己收走时，键盘焦点交给它：`returnFocus={() => header}` */
  viewRef?: (node: ViewRef) => void
  /** 测试用的标识 */
  testID?: string
  /** 根节点的布局类（外边距、宽度） */
  class?: string
}

const TITLE: Record<DisclosureVariant, string> = {
  default: `${TEXT_SIZE.small} font-medium text-foreground`,
  group: `${TEXT_SIZE.caption} font-medium text-muted-foreground`,
  subtle: `${TEXT_SIZE.small} text-muted-foreground`,
  section: `${TEXT_SIZE.body} font-semibold text-foreground`,
}

const SIZE: Record<DisclosureSize, string> = {
  xs: 'h-(--control-h-xs) px-2',
  sm: 'h-(--control-h-sm) px-2',
  md: 'h-(--control-h-md) px-2',
  lg: 'h-(--control-h-lg) px-3',
}

/** 悬停底左右各往外伸 4，用负外边距抵消：箭头和标题仍对着内容的左缘，底色不贴着字 */
const BUTTON: Record<DisclosureVariant, string> = {
  default: 'py-0.5 px-1 -mx-1 rounded-sm',
  group: 'py-0.5 px-1 -mx-1 rounded-sm',
  subtle: 'py-1 px-1 -mx-1 rounded-sm',
  section: '-m-1 p-1 rounded-md',
}
/** 桌面不定高时标题行只有 20 高，上下各补 2 到 24（component-standard.md §2 点得到的最小范围） */
const ROW_SLOP = { top: 2, bottom: 2, left: 0, right: 0 }

/**
 * 展开收起的标题行：箭头 + 可选前置图标 + 标题 + 紧跟标题的小字 + 行尾附加，整段是一个展开按钮；`actions` 在按钮外、同一行。
 * 平常没有底，悬停整行铺 hover-tint、按下 selected-tint，打开着不留底；是行，按下不缩放。焦点环画在里面，禁用 40%。
 * 标题文字前面的箭头、leading 和间距就是正文的缩进（默认变体箭头在行首：桌面 18、手机 20）：展开的内容放进 `DisclosureContent`，
 * 传同样的 variant / chevron 和 leading 宽，与标题文字左缘对齐。
 * 手机上标题行可见高度照文字，不撑到 44：点击区由 hitSlop 上下补足，和组间距、行尾操作的中线不受影响。
 * 内容写在里面（`children`），撑开、合上由组件管；标题行旁边还排着别的东西、内容没法写在里面时，接在下面的 `DisclosureContent` 给 `open`。
 */
export function Disclosure(props: DisclosureProps) {
  const block = usePressBlock(() => props.disabled === true)
  const variant = () => props.variant ?? 'default'
  const leading = slot(() => props.leading)
  const suffix = slot(() => props.suffix)
  const trailing = slot(() => props.trailing)
  const actions = slot(() => props.actions)
  // 列表分组头箭头在行尾时：展开着只在悬停或聚焦时露出，收起时常显，提示下面还有内容
  const quietChevron = () => variant() === 'group' && props.chevron === 'end'
  const full = fullText(() => props.title)
  const digits = createMotion()
  let last = untracked(() => ({ title: props.title, count: props.count }))
  effect(() => {
    const now = props.count
    const before = last
    last = { title: props.title, count: now }
    // 列表格子复用时标题一起换了，不是同一组的数在变
    if (TOUCH || now === undefined || before.count === undefined || now === before.count || last.title !== before.title) return
    untracked(() => digits.play(now > before.count! ? MOTION.countUp : MOTION.countDown).catch(() => {}))
  })
  // 手机：按量到的可见高补点击区到 44（布局不变高）
  const height = signal(0)
  const leadingWidth = signal<number | undefined>(undefined)
  const owns = 'children' in props
  let title: ViewRef | undefined
  const chevron = () => (
    <If
      when={variant() === 'section'}
      else={
        <View
          class={`shrink-0 ${TRANSITION.fade}`}
          classList={{ 'opacity-0 group-hover:opacity-100 group-focus:opacity-100': quietChevron() && props.expanded }}
        >
          <Chevron expanded={props.expanded} />
        </View>
      }
    >
      <View class="shrink-0 w-5 h-5 items-center justify-center">
        <Chevron expanded={props.expanded} />
      </View>
    </If>
  )
  const heading = () => (
    <View
      class={`shrink min-w-0 flex-row items-center gap-2 ${TRANSITION.color} ${!TOUCH && props.size ? SIZE[props.size] : ''} ${owns ? '' : props.class ?? ''}`}
    >
      <View
        ref={(node) => {
          block(node)
          title = node
          props.viewRef?.(node)
        }}
        role="button"
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel ?? (props.count === undefined ? props.title : `${props.title} ${props.count}`)}
        accessibilityState={{ expanded: props.expanded, disabled: props.disabled === true }}
        disabled={props.disabled}
        tooltip={textTooltip(props.tooltip)}
        onPress={() => props.onPress()}
        hitSlop={TOUCH ? (height() > 0 ? touchSlopForHeight(height()) : undefined) : props.size ? undefined : ROW_SLOP}
        onLayout={TOUCH ? (e) => height.set(e.bounds.size.height) : undefined}
        class={`group grow shrink min-w-0 self-stretch flex-row items-center gap-1.5 ${BUTTON[variant()]} ${TRANSITION.color} ${props.disabled ? '' : 'hover:bg-hover-tint active:bg-selected-tint'} disabled:opacity-40 ${FOCUS_OUTLINE_INSET} ${POINTER}`}
      >
        <If when={props.chevron !== 'end'}>{chevron()}</If>
        <If when={present(leading())}>
          <View class="shrink-0" onLayout={owns ? (e) => leadingWidth.set(e.bounds.size.width) : undefined}>{leading() as JSX.Element}</View>
        </If>
        <Text
          class={`shrink min-w-0 truncate ${TITLE[variant()]}`}
          tooltip={full.tip()}
          onTextLayout={full.onTextLayout}
        >
          {props.title}
        </Text>
        <If when={props.count !== undefined}>
          {/* group 的条数前是分隔圆点：-ml-0.5 把行的 6 收成 4，圆点两侧一样宽 */}
          <If
            when={variant() === 'group'}
            else={
              <View class="shrink-0" style={digits.style}>
              <Text testID={props.testID ? `${props.testID}-count` : undefined} class={`shrink-0 tabular-nums ${TEXT_SIZE.small} text-muted-foreground`}>
                {String(props.count)}
              </Text>
              </View>
            }
          >
            <View class="shrink-0 -ml-0.5" style={digits.style}>
              <SeparatedText testID={props.testID ? `${props.testID}-count` : undefined} leading class={`tabular-nums ${TITLE.group}`} parts={[props.count]} />
            </View>
          </If>
        </If>
        <If when={present(suffix())}>
          <View class="shrink-0 flex-row items-center">{suffix() as JSX.Element}</View>
        </If>
        {/* 行尾附加先于标题收缩：标题只在附加缩到 0 后才截断 */}
        <View class="grow min-w-0 flex-row items-center justify-end gap-1.5" style={{ flexShrink: 1000 }}>
          <If when={present(trailing())}>{trailing() as JSX.Element}</If>
        </View>
        <If when={props.chevron === 'end'}>{chevron()}</If>
      </View>
      <If when={present(actions())}>
        <View class="shrink-0 flex-row items-center gap-1">{actions() as JSX.Element}</View>
      </If>
    </View>
  )
  if (!owns) return heading()
  /** 第一次展开才跑。外面再包一层组件时，传进来的可能是空的，那就不留上面那 4 的空 */
  const Body = () => {
    const content = slot(() => props.children)
    return <DisclosureContent variant={variant()} size={props.size} chevron={props.chevron} leading={present(leading()) ? leadingWidth() : undefined} class={present(content()) ? 'pt-1' : undefined}>{content() as JSX.Element}</DisclosureContent>
  }
  return <Collapse class={props.class} open={props.expanded} header={heading()} returnFocus={() => title}><Body /></Collapse>
}

/** 标题行里排在标题文字前面的宽度，也就是展开内容要缩进的量：桌面定高的行自己的左内边距，行首箭头（section 是 20 的底，其余是箭头本身：桌面 12、手机 14）+ 间距 6，
 *  有 leading 时再加 leading 宽 + 6；箭头在行尾时只剩内边距和 leading 那段 */
function disclosureIndent(variant: DisclosureVariant, size: DisclosureSize | undefined, chevron: 'start' | 'end', leading: number | undefined): number {
  const inset = TOUCH || !size ? 0 : size === 'lg' ? 12 : 8
  const arrow = chevron === 'end' ? 0 : (variant === 'section' ? 20 : iconSize(12)) + 6
  return inset + arrow + (leading !== undefined && leading > 0 ? leading + 6 : 0)
}

export type DisclosureContentProps = {
  /**
   * 开着没有，和标题的 `expanded` 写同一个值：撑开、合上都有动画，收起后内容留着。不给就一直显示，挂不挂由外面定。
   * 收起时这一块高是 0、仍在布局里：和标题的间距写成这里的 `pt-*`，不要靠外层的 `gap-*`，不然收起后会多出一份
   */
  open?: boolean
  /** 和上面 Disclosure 的 variant 一致，默认 `default` */
  variant?: DisclosureVariant
  /** 上面 Disclosure 给了 size 时传同一个：定高的行自己有左右内边距，内容要跟着缩 */
  size?: DisclosureSize
  /** 和上面 Disclosure 的 chevron 一致，默认 `start` */
  chevron?: 'start' | 'end'
  /** 上面 Disclosure 有 leading 时传它的宽（图标传图标尺寸，手机按 `iconSize(n)`）；量不到宽的任意节点不要用这里对齐 */
  leading?: number
  /** 给了 `open` 时用：收起那一刻焦点还在内容里，就交给它，通常是标题那颗按钮（`viewRef` 拿到的）。不给，下一次 Tab 从窗口开头走起 */
  returnFocus?: () => ViewRef | undefined
  /** 布局类（间距、宽度）；左缩进由组件算，不要再写 */
  class?: string
  /** 测试用的标识 */
  testID?: string
  /** 展开后的内容 */
  children?: JSX.Element
}

/** Disclosure 展开后的内容：按 variant、箭头位置和 leading 宽缩进到标题文字的左缘，不再手写 `pl-4.5` */
export function DisclosureContent(props: DisclosureContentProps) {
  const body = () => (
    <View testID={props.testID} class={props.class} style={{ paddingLeft: disclosureIndent(props.variant ?? 'default', props.size, props.chevron ?? 'start', props.leading) }}>
      {props.children}
    </View>
  )
  if (!('open' in props)) return body()
  return <Collapse open={props.open !== false} returnFocus={props.returnFocus}>{body()}</Collapse>
}

export type DisclosureRowProps = {
  /** 现在是不是展开着；由调用方存 */
  expanded: boolean
  /** 按下这一行时调用，在这里切换 `expanded` */
  onPress: () => void
  /** 不能展开：淡到 40%，按下没有反应，不进 Tab 顺序 */
  disabled?: boolean
  /** 展开的内容还在取：向读屏报忙，仍然可以按（再按一下收起） */
  loading?: boolean
  /** 读屏名；不给时读屏念行内文字 */
  accessibilityLabel?: string
  /** 测试用的标识 */
  testID?: string
  /** 拿到这一行的节点：展开内容收起时，焦点从里面交回给它（`Collapse` 的 `returnFocus`） */
  viewRef?: (node: ViewRef) => void
  /** 根节点的布局类 */
  class?: string
  /** 行的内容（时间、标签、状态、摘要），由调用方排；展开后的详情放在行外 */
  children?: JSX.Element
}

/**
 * 整行可点、点开看详情的记录行（通话记录卡的头）：内边距 10 / 8、行间 4，圆角 8。贴着卡片边的，把圆角写成卡片圆角减去边宽（14 的卡写 `rounded-[13px]`），角上才同心。
 * 透明底：悬停 hover-tint、按下 selected-tint；是行，按下不缩放（component-standard.md §3）；焦点环画在里面；禁用 40%。
 * 行里自己放 chevron（`chevron-right` / `chevron-down`，`muted-foreground`）。
 */
export function DisclosureRow(props: DisclosureRowProps) {
  const block = usePressBlock(() => props.disabled === true)
  return (
    <View
      ref={(node) => {
        block(node)
        props.viewRef?.(node)
      }}
      role="button"
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ expanded: props.expanded, disabled: props.disabled === true, ...(props.loading === undefined ? {} : { busy: props.loading }) }}
      disabled={props.disabled}
      onPress={() => props.onPress()}
      class={`${TOUCH ? 'min-h-12 justify-center px-3 py-2.5' : 'px-2.5 py-2'} gap-1 rounded-md ${TRANSITION.color} ${props.disabled ? '' : 'hover:bg-hover-tint active:bg-selected-tint'} disabled:opacity-40 ${FOCUS_OUTLINE_INSET} ${props.class ?? ''} ${POINTER}`}
    >
      {props.children}
    </View>
  )
}
