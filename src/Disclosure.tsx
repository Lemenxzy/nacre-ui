import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { textTooltip } from './HelpTip'
import { Chevron, FOCUS_RING, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH, iconSize } from './textSize'
import { touchSlopForHeight } from './style'
import { present, slot } from './slot'
import { SeparatedText } from './SeparatorDot'
import { usePressBlock } from './pressArea'

/**
 * 标题行的外观：
 * - `default`：12pt medium 前景色，内容里的小分组（质检结果、备注）
 * - `group`：12pt（caption）medium 次要色，列表的分组头（会话分组、通话分组、工具箱分类）：macOS 侧栏的分组标题，淡一档，整行不铺悬停底；
 *   配 `chevron="end"` 时展开态的箭头只在悬停 / 聚焦时出现，行首放分组图标（一行依次是图标、标题、圆点、条数）
 * - `subtle`：12pt 常规次要色，正文旁的次要说明行（智能回答的推理、来源、工具、引用）
 * - `section`：13pt semibold 前景色，箭头带 20pt 悬停底，面板分区头（右栏分区、快捷语分类）
 */
export type DisclosureVariant = 'default' | 'group' | 'subtle' | 'section'

export type DisclosureSize = 'xs' | 'sm' | 'md' | 'lg'

export type DisclosureProps = {
  /** 分组标题，单行截断；截断了才悬停看全文 */
  title: string
  expanded: boolean
  onPress: () => void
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
  /** 标题前的图标或任意节点（图标 13 / 14，`muted-foreground`） */
  leading?: JSX.Element
  /**
   * 标题后的条数（等宽数字、说明色，读屏名带上它）：`group` 前面画一个分隔圆点，与标题同字同色，
   * 其余变体只写数字（12pt）。不给不显示；要藏掉 0 由调用方传 undefined。testID 是 `<testID>-count`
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

const BUTTON: Record<DisclosureVariant, string> = {
  default: 'py-0.5 rounded-sm',
  group: 'py-0.5 rounded-sm',
  subtle: 'py-1 rounded-sm',
  // 点击区向四周外扩 4，与 20pt 箭头底同心
  section: '-m-1 p-1 rounded-md',
}

/**
 * 展开收起的标题行：箭头 + 可选前置图标 + 标题 + 紧跟标题的小字 + 行尾附加，整段是一个展开按钮；`actions` 在按钮外、同一行。
 * 没有底，按下文字淡到 70%（文字按钮不缩放），焦点环 2pt，禁用 40%；`section` 变体箭头带 20pt 悬停底。
 * 标题文字前面的箭头、leading 和间距就是正文的缩进（默认变体箭头在行首：桌面 18、手机 21）：展开的内容放进 `DisclosureContent`，
 * 传同样的 variant / chevron 和 leading 宽，与标题文字左缘对齐。
 * 手机上标题行可见高度照文字，不撑到 44：点击区由 hitSlop 上下补足，和组间距、行尾操作的中线不受影响。
 * 只管标题这一行，内容的开合由调用方用 `Collapsible` 或 `If` 接 `expanded`。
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
  /** 排出来的文字（截断时只到省略号前）与标题相同就是没截断，悬停不弹和自己一样的提示（component-standard §6）；拿不到排版结果时照旧给提示 */
  const laidOut = signal<string | null>(null)
  const truncated = () => laidOut() !== props.title
  // 手机：按量到的可见高补点击区到 44（布局不变高）
  const height = signal(0)
  const chevron = () => (
    <If
      when={variant() === 'section'}
      else={
        <View
          class={`shrink-0 ${TRANSITION.fade}`}
          classList={{ 'opacity-0 group-hover:opacity-100 group-focus:opacity-100': quietChevron() && props.expanded }}
        >
          <Chevron open={props.expanded} />
        </View>
      }
    >
      <View class={`shrink-0 w-5 h-5 items-center justify-center rounded-md ${TRANSITION.color} group-hover:bg-muted`}>
        <Chevron open={props.expanded} />
      </View>
    </If>
  )
  return (
    <View
      class={`shrink min-w-0 flex-row items-center gap-2 ${TRANSITION.color} ${!TOUCH && props.size ? SIZE[props.size] : ''} ${props.class ?? ''}`}
    >
      <View
        ref={block}
        role="button"
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel ?? (props.count === undefined ? props.title : `${props.title} ${props.count}`)}
        accessibilityState={{ expanded: props.expanded, disabled: props.disabled === true }}
        disabled={props.disabled}
        tooltip={textTooltip(props.tooltip)}
        onPress={() => props.onPress()}
        hitSlop={TOUCH && height() > 0 ? touchSlopForHeight(height()) : undefined}
        onLayout={TOUCH ? (e) => height.set(e.bounds.size.height) : undefined}
        class={`group grow shrink min-w-0 self-stretch flex-row items-center gap-1.5 ${BUTTON[variant()]} ${TRANSITION.fade} active:opacity-70 disabled:opacity-40 ${FOCUS_RING} ${POINTER}`}
      >
        <If when={props.chevron !== 'end'}>{chevron()}</If>
        <If when={present(leading())}>
          <View class="shrink-0">{leading() as JSX.Element}</View>
        </If>
        <Text
          class={`shrink min-w-0 truncate ${TITLE[variant()]}`}
          tooltip={truncated() ? textTooltip(props.title) : undefined}
          onTextLayout={(e) => laidOut.set(e.lines.map((line) => line.text).join(''))}
        >
          {props.title}
        </Text>
        <If when={props.count !== undefined}>
          {/* group 的条数前是分隔圆点：-ml-0.5 把行的 6 收成 4，圆点两侧一样宽 */}
          <If
            when={variant() === 'group'}
            else={
              <Text testID={props.testID ? `${props.testID}-count` : undefined} class={`shrink-0 tabular-nums ${TEXT_SIZE.small} text-muted-foreground`}>
                {String(props.count)}
              </Text>
            }
          >
            <SeparatedText testID={props.testID ? `${props.testID}-count` : undefined} leading class={`shrink-0 -ml-0.5 tabular-nums ${TITLE.group}`} parts={[props.count]} />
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
}

/** 标题行里排在标题文字前面的宽度，也就是展开内容要缩进的量：行首箭头（section 是 20 的底，其余是箭头本身：桌面 12、手机 15）+ 间距 6，
 *  有 leading 时再加 leading 宽 + 6；箭头在行尾时只剩 leading 那段 */
function disclosureIndent(variant: DisclosureVariant, chevron: 'start' | 'end', leading: number | undefined): number {
  const arrow = chevron === 'end' ? 0 : (variant === 'section' ? 20 : iconSize(12)) + 6
  return arrow + (leading !== undefined && leading > 0 ? leading + 6 : 0)
}

export type DisclosureContentProps = {
  /** 和上面 Disclosure 的 variant 一致，默认 `default` */
  variant?: DisclosureVariant
  /** 和上面 Disclosure 的 chevron 一致，默认 `start` */
  chevron?: 'start' | 'end'
  /** 上面 Disclosure 有 leading 时传它的宽（图标传图标尺寸，手机按 `iconSize(n)`）；量不到宽的任意节点不要用这里对齐 */
  leading?: number
  class?: string
  testID?: string
  children?: JSX.Element
}

/** Disclosure 展开后的内容：按 variant、箭头位置和 leading 宽缩进到标题文字的左缘，不再手写 `pl-4.5` */
export function DisclosureContent(props: DisclosureContentProps) {
  return (
    <View testID={props.testID} class={props.class} style={{ paddingLeft: disclosureIndent(props.variant ?? 'default', props.chevron ?? 'start', props.leading) }}>
      {props.children}
    </View>
  )
}

export type DisclosureRowProps = {
  expanded: boolean
  onPress: () => void
  disabled?: boolean
  /** 读屏名；不给时读屏念行内文字 */
  accessibilityLabel?: string
  testID?: string
  /** 根节点的布局类 */
  class?: string
  /** 行的内容（时间、标签、状态、摘要），由调用方排；展开后的详情放在行外 */
  children?: JSX.Element
}

/**
 * 整行可点、点开看详情的记录行（通话记录卡的头）：内边距 10 / 8、行间 4，圆角 10 与外面的卡同心。
 * 透明底：悬停 hover-tint、按下 selected-tint；是行，按下不缩放（component-standard.md §3）；焦点环 2pt；禁用 40%。
 * 行里自己放 chevron（`chevron-right` / `chevron-down`，`muted-foreground`）。
 */
export function DisclosureRow(props: DisclosureRowProps) {
  const block = usePressBlock(() => props.disabled === true)
  return (
    <View
      ref={block}
      role="button"
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ expanded: props.expanded, disabled: props.disabled === true }}
      disabled={props.disabled}
      onPress={() => props.onPress()}
      class={`${TOUCH ? 'min-h-12 justify-center px-3 py-2.5' : 'px-2.5 py-2'} gap-1 rounded-lg ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint disabled:opacity-40 ${FOCUS_RING} ${props.class ?? ''} ${POINTER}`}
    >
      {props.children}
    </View>
  )
}
