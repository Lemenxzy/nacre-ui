import { Text, View } from 'nsh'
import type { JSX, PressEvent, ViewRef } from 'nsh'
import { controlGap, controlHeight, controlIcon, controlPadding } from './controlMetrics'
import { touchSlopForHeight } from './style'
import { Icon } from './Icon'
import type { ColorToken, IconName, IconRender } from './Icon'
import { FOCUS_OUTLINE, FOCUS_OUTLINE_INVERSE, PRESS, POINTER } from './motion'
import { actionTooltip } from './HelpTip'
import type { TooltipContent } from './HelpTip'
import { fullText } from './fullText'
import { atRest } from './atRest'
import { PRESS_TRANSITION_STYLE, TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { slot } from './slot'
import { reportTriggerBusy } from './triggerBusy'
import { usePressBlock } from './pressArea'
import { buttonFocus } from './focusMemory'

/** 同 IconRender（Icon.tsx），先有的名字留着 */
export type ToolbarIconRender = IconRender

export type ToolbarButtonProps = {
  /** 读屏名称和按钮文字。桌面端只显示图标时，悬停可查看名称。 */
  label: string
  /** 图标：库图标名，或自带图标的渲染函数 */
  icon?: IconName | ToolbarIconRender
  /** 文字图形（表情），代替图标居中显示；读屏名仍是 label */
  children?: JSX.Element
  /**
   * 显示方式：labeled 图形 + 文字（快捷键跟在文字后）；icon 只显示图标或 children 里的文字图形，宽 = 高。桌面端纯图标悬停显示 label，表情和拨号键保留读屏名。
   * 不叫 variant：variant 已经表示有没有底（toolbar / control）
   * @default 'labeled'
   */
  display?: 'labeled' | 'icon'
  /**
   * 已弃用，改用 `display="icon"`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 display 为准。
   * @deprecated 用 `display="icon"`
   */
  compact?: boolean
  /** 切换态（自动翻译开着、加粗生效）：底色常亮、前景加深，读屏报「已按下」 */
  pressed?: boolean
  /** 开着时换的图标（静音 `volume` → `volume-off`）：开关只靠换底色不够，图标也要说明现在是哪种状态 */
  pressedIcon?: IconName
  /** 弹浮层的触发器报给读屏的展开态；给了就不做按下缩放（ADR 0020） */
  expanded?: boolean
  /** 快捷键（`⌘/`），文字后淡一档显示；只图标时在悬停提示里 */
  shortcut?: string
  /** 自定义悬停提示，禁用时写原因。传 null 关闭提示。不给时，只图标的显示名称和快捷键，带文字的只在放不下时显示全文。 */
  tooltip?: TooltipContent | null
  /** 不能按：淡到 40%，按下没有反应，不进 Tab 顺序；原因写进 `tooltip` */
  disabled?: boolean
  /**
   * xs 24 / sm 28（默认）/ md 32；keypad 桌面 40、触控 44 高的拨号键：悬停时显底、children 放数字（title 字号、等宽数字），
   * 宽度不定，由 class 给（flex-1 均分一行）
   */
  size?: 'xs' | 'sm' | 'md' | 'keypad'
  /** default 白卡与浮层上（静止无底）；inverse 主色实底上，静止描一道细边，悬停、按下和主按钮同色 */
  surface?: 'default' | 'inverse'
  /**
   * toolbar（默认）静止无底、按下极淡底，给不常看的工具；control 是关键状态的切换（通话中的静音、保持），
   * 静止就有可见底（背景色底 + 描边），开着翻成主色实底，一眼分得清开关。inverse 表面上两者相同（细边 / 白底）
   */
  variant?: 'toolbar' | 'control'
  /** 根节点的布局类（flex-1、外边距），不改颜色 */
  class?: string
  /** 根节点（Tab 焦点邻居、交还焦点） */
  viewRef?: (node: ViewRef) => void
  /** 按完自己就收走的（删掉一行、清空、换层）：收走那一刻键盘焦点还在它上面，就交给这个，例如顶上来的那一行的删除钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点 */
  returnFocus?: () => { focus(): void } | undefined
  /** 得到焦点时调用 */
  onFocus?: () => void
  /** 失去焦点时调用 */
  onBlur?: () => void
  /** 按下时调用，带按下事件（读修饰键） */
  onPress?: (event: PressEvent) => void
  /** 测试用的标识 */
  testID?: string
}

/** keypad 桌面 40、触控 44：拨号键是整块触控面，比控件档高（键距 8、键高 44，同 iOS 电话） */
const HEIGHT = { xs: 'h-(--control-h-xs)', sm: 'h-(--control-h-sm)', md: 'h-(--control-h-md)', keypad: '' } as const
/** 只图标时宽 = 高；拨号键的宽由 class 给 */
const WIDTH = { xs: 'w-(--control-h-xs)', sm: 'w-(--control-h-sm)', md: 'w-(--control-h-md)', keypad: '' } as const
/** 工具栏的文字按钮沿用小一档的左右留白。拨号键的图标和圆角跟随 lg。 */
const controlSize = (size: NonNullable<ToolbarButtonProps['size']>) => size === 'keypad' ? 'lg' : size
const RADIUS = { xs: 'rounded-(--r-control-xs)', sm: 'rounded-(--r-control-sm)', md: 'rounded-(--r-control-md)', keypad: 'rounded-(--r-control-lg)' } as const

/**
 * 工具栏按钮：图标 + 文字（可只留图标）、切换态、快捷键提示。只有悬停极淡底，不改光标；
 * 命令按钮按下缩到 0.98，弹浮层的触发器（给了 expanded）不缩放（ADR 0020）。
 */
export function ToolbarButton(props: ToolbarButtonProps) {
  reportTriggerBusy(() => false, () => props.label)
  const off = () => props.disabled === true
  const block = usePressBlock(off)
  const focus = buttonFocus(off, () => props.returnFocus)
  const size = () => props.size ?? 'sm'
  // 键盘字先判断有没有再放：读一次缓存，判断与渲染用同一份（slot.ts）
  const children = slot(() => props.children)
  const inverse = () => props.surface === 'inverse'
  const on = () => props.pressed === true
  const icon = () => (on() && props.pressedIcon ? props.pressedIcon : props.icon)
  const full = fullText(() => props.label)
  // display 优先，没给时兼容已弃用的 compact
  const iconOnly = () => (props.display ?? (props.compact ? 'icon' : 'labeled')) === 'icon'
  const keypad = () => size() === 'keypad'
  const control = () => props.variant === 'control' && !inverse() && !keypad()
  const plain = () => !inverse() && !keypad() && !control()
  // plain 开态：selected-tint 底 + 前景换选中标记色（底色以外的第二路指示，同 IconButton 开态）
  const fg = (): ColorToken =>
    inverse() ? (on() ? 'primary' : 'primary-foreground') : keypad() ? 'foreground' : control() ? (on() ? 'primary-foreground' : 'foreground') : on() ? 'selection-indicator' : 'muted-foreground'
  const metrics = () => controlSize(size())
  const height = () => keypad() ? (TOUCH ? Math.max(44, controlHeight('md')) : controlHeight('lg') + 4) : controlHeight(metrics())
  const glyph = () => {
    if (size() === 'xs') return controlIcon('xs', iconOnly() ? 14 : 12)
    return controlIcon(metrics(), iconOnly() || keypad() ? 16 : 14)
  }
  const padding = () => {
    if (size() === 'xs') return controlPadding('xs', 6)
    if (keypad()) return controlPadding('lg', 8)
    return controlPadding(size() === 'md' ? 'sm' : 'xs')
  }
  // getter：渲染函数只跑一次，在自己的 JSX 里读 size / color 才跟着切换态与只图标变
  const iconState = {
    get size() {
      return glyph()
    },
    get color() {
      return fg()
    },
  }
  /** 底色和它的悬停、按下。开着、关着都占同样的边宽，切换时按钮不会宽窄变化 */
  const look = () => {
    if (inverse()) return on() ? 'bg-primary-foreground border border-primary-foreground' : 'border border-primary-foreground/25 hover:bg-primary-hover active:bg-primary-pressed'
    if (control()) return on() ? 'bg-primary border border-transparent hover:bg-primary-hover active:bg-primary-pressed' : 'bg-background border border-border hover:bg-secondary-hover active:bg-secondary-pressed'
    return on() ? 'bg-selected-tint' : 'hover:bg-hover-tint active:bg-selected-tint'
  }
  const state = () => ({
    ...(props.pressed === undefined ? {} : { pressed: on() }),
    ...(props.expanded === undefined ? {} : { expanded: props.expanded }),
    disabled: focus.disabled(),
  })
  return (
    <View
      role="button"
      testID={props.testID}
      ref={(node) => {
        block(node)
        focus.ref(node)
        props.viewRef?.(node)
      }}
      onFocus={() => {
        focus.onFocus()
        props.onFocus?.()
      }}
      onBlur={() => {
        focus.onBlur()
        props.onBlur?.()
      }}
      accessibilityLabel={props.label}
      accessibilityState={state()}
      accessibilityValue={focus.spoken()}
      // 只图标的给名称；表情、拨号键本身就是可读的字，有快捷键才给；带文字的放不下才给
      tooltip={actionTooltip(props, iconOnly() ? !!props.icon || !!props.shortcut : full.truncated())}
      // 按完自己变灰的，焦点走开之前先不设（同 Button）
      disabled={focus.disabled()}
      onPress={(e) => {
        if (!focus.held()) props.onPress?.(e)
      }}
      hitSlop={TOUCH ? touchSlopForHeight(height()) : undefined}
      style={{
        ...PRESS_TRANSITION_STYLE,
        height: keypad() ? height() : undefined,
        gap: Math.max(2, controlGap(metrics(), 4)),
        paddingHorizontal: iconOnly() ? undefined : padding(),
      }}
      class={`group flex-row items-center justify-center ${TRANSITION.press} ${props.expanded === undefined && !props.disabled ? PRESS : ''} disabled:opacity-40 ${inverse() ? FOCUS_OUTLINE_INVERSE : FOCUS_OUTLINE} ${HEIGHT[size()]} ${RADIUS[size()]} ${iconOnly() ? WIDTH[size()] : ''} ${props.disabled ? atRest(look()) : look()} ${props.class ?? ''} ${POINTER}`}
      classList={{ 'opacity-40': focus.held() }}
    >
      <If when={typeof icon() === 'string' ? icon() as IconName : undefined}>{(name) => <Icon name={name()} size={glyph()} color={fg()} />}</If>
      <If when={typeof props.icon === 'function'}>{(props.icon as ToolbarIconRender)(iconState)}</If>
      <If when={children() !== undefined && children() !== null && children() !== ''}>
        {/* 「*」在字体里画在上半行，拨号键里往下放 2 才和数字居中在一条线上 */}
        <Text class={TEXT_SIZE.title} style={keypad() && children() === '*' ? { top: 2 } : undefined} classList={{ 'tabular-nums': keypad(), 'text-foreground': keypad() && !inverse(), 'text-primary-foreground': keypad() && inverse() }}>
          {children() as JSX.Element}
        </Text>
      </If>
      <If when={!iconOnly()}>
        <Text
          onTextLayout={full.onTextLayout}
          class={`shrink min-w-0 truncate ${TEXT_SIZE.small} font-medium`}
          classList={{
            'text-muted-foreground': plain() && !on(),
            'text-foreground': (plain() && on()) || (control() && !on()),
            'text-primary-foreground': (control() && on()) || (inverse() && !on()),
            'text-primary': inverse() && on(),
          }}
        >
          {props.label}
        </Text>
        {/* 快捷键提示只在桌面画：手机没有键盘快捷键 */}
        <If when={!TOUCH && props.shortcut}>
          <Text class={`${TEXT_SIZE.caption} tabular-nums`} classList={{ 'text-muted-foreground': !inverse(), 'text-primary-foreground': inverse() }}>
            {props.shortcut}
          </Text>
        </If>
      </If>
    </View>
  )
}
