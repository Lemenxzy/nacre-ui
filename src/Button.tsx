import { Text, View, announce, cleanup, colorScheme, computed, effect, signal, untracked } from 'nsh'
import type { JSX, PressEvent, ViewRef } from 'nsh'
import { Icon } from './Icon'
import { hasDangerAction } from './dangerAction'
import type { ColorToken, IconName, IconRender } from './Icon'
import { Chevron, FOCUS_OUTLINE, IconSwap, LINK_POINTER, PRESS, POINTER } from './motion'
import { RenderedIcon } from './RenderedIcon'
import { useActive } from './Activity'
import { RaisedEdge } from './RaisedEdge'
import { FLOAT_CONTROL_CLASS, RAISED_CLASS, RAISED_HOVER_CLASS, floatShadow, pressedShadow, primaryShadow, raisedShadow } from './surface'
import { textTooltip } from './HelpTip'
import type { TooltipContent } from './HelpTip'
import { fullText, plainText } from './fullText'
import { PRESS_TRANSITION_STYLE, TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { ACTION_RADIUS, controlHitSlop, controlIcon, controlPadding } from './controlMetrics'
import { useEdgeHang } from './edgeSlot'
import { touchSlopForHeight } from './style'
import { slot } from './slot'
import { atRest } from './atRest'
import { takeValueAnchor } from './selectAnchor'
import { reportTriggerBusy } from './triggerBusy'
import { SafeButton } from './firstField'
import { usePressBlock } from './pressArea'
import { buttonFocus } from './focusMemory'
import { uiText } from '../text'

/**
 * subtle：次要文字操作（查看、收起、编辑），muted 字，悬停加深并加下划线，不画底；float：浮在内容上（回到底部、告警「更多」），不透明底 + 浮层投影。
 * destructive 只为兼容留着，新代码写 `tone="destructive"`，两种写法画出来一样
 */
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'plain' | 'subtle' | 'float' | 'destructive' | 'link' | 'accent'
/** xs 24 / sm 28（默认）/ md 32 / lg 36（component-standard.md §2）；inline 不占高也不留边距，嵌在一行字里的文字按钮（12pt） */
export type ButtonSize = 'inline' | 'xs' | 'sm' | 'md' | 'lg'
/**
 * 语义色调：warning 浅黄底深黄字（话后小记、要尽快处理的提醒动作）；destructive 配 primary 是红色实底（挂断），配其它变体是浅红底红字（删除）。
 * 行尾和批量操作的删除用 ghost：平常只有红字、不铺底，成排出现时不抢眼；停上去出 10% 的浅红底和一圈红边，按下红边加深，底不再加深，行变深了字也看得清
 * `'danger'` 是 destructive 的旧名（已弃用，改用 destructive），仍可用、效果相同
 */
export type ButtonTone = 'warning' | 'destructive' | 'danger'

export type ButtonProps = {
  /** 按钮外观，默认 secondary，主要操作用 primary。 */
  variant?: ButtonVariant
  /** 尺寸档，默认 sm；inline 用来嵌在一行文字内。 */
  size?: ButtonSize
  /** 语义色调，只改颜色、不改形状；只认语义，不开放任意颜色类 */
  tone?: ButtonTone
  /**
   * 主色字，只配 ghost：表格、列表行尾的文字操作（查看、编辑）。平常只有字，停上去出一层淡底和一圈主色边，按下边再深一档，和危险色的 ghost 同一套。和 `tone` 一起给时按 `tone`
   */
  ink?: 'brand'
  /** 禁用后停止响应按压，并向读屏报告禁用状态。 */
  disabled?: boolean
  /** 提交中：转圈盖在字上，有图标的换掉图标；期间不可再点，宽度不变 */
  loading?: boolean
  /**
   * 操作后留在原处、没有别的成功提示时用。每次开始前设回 false，这次成功才设为 true，失败照常显示错误。
   * 按一下当场就做完、中间没有 loading 的，给成功了几次：每加一次打一回勾（同一下里先设 false 再设 true，等于没变）。
   * 等 loading 结束才打勾、读出「完成」，1.5 秒后恢复。按钮文字和读屏名不变
   */
  done?: boolean | number
  /** loading 时替换转圈的图标，拿到尺寸与颜色。不传就是转圈 */
  loadingIcon?: IconRender
  /** 带按下事件（读修饰键：⌥ 点击） */
  onPress?: (event: PressEvent) => void
  /** 胶囊（全圆角） */
  round?: boolean
  /** 按钮根节点的测试标识。 */
  testID?: string
  /** 文字自己的 testID（测试读按钮上的动态文字） */
  labelTestID?: string
  /**
   * 文字自己的字号与颜色类（字号带行高），给标题式按钮（TitleSelect）用：字号要落在文字这一层，
   * 子元素再套一层大字号的 Text 会被外层的行高夹住、下伸部（g、y）被裁掉
   */
  labelClass?: string
  /** 辅助技术读出的动作名称。 */
  accessibilityLabel?: string
  /** 补充宽度、伸缩等布局类。 */
  class?: string
  /** 内容怎么排：center（默认）；start 靠左，给被 class 撑宽（flex-1）、文字是一句话的按钮（话后小记倒计时），居中会让文字随长度左右漂 */
  align?: 'center' | 'start'
  /** 文字前的图标：库图标名，或自带图标的渲染函数（应用自己的图标集，拿到尺寸与前景色）；提交中换成 loader */
  icon?: IconName | IconRender
  /** 文字后的图标（展开的 chevron 等） */
  trailingIcon?: IconName
  /** 图标颜色，默认跟变体的前景色 */
  iconColor?: ColorToken
  /** 悬停提示，被禁用时写原因。不给时，按钮的字放不下、出了省略号，悬停显示全文；传 null 一律不显示 */
  tooltip?: TooltipContent | null
  /** 快捷键，排在提示右侧 */
  shortcut?: string | null
  /** 控制展开的按钮（展开 / 收起）报给读屏的展开态 */
  expanded?: boolean
  /** 所在的对话框打开时，焦点先落在它上面：给危险确认里的「取消」，回车不会误执行。里面有输入框时还是先进输入框 */
  autoFocus?: boolean
  /** 根节点（交还焦点用） */
  viewRef?: (node: ViewRef) => void
  /** 按完自己就收走的（删掉一行、清空、换层）：收走那一刻键盘焦点还在它上面，就交给这个，例如顶上来的那一行的删除钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点 */
  returnFocus?: () => { focus(): void } | undefined
  /** 打开 / 按下态：它打开的菜单开着时，停在按下那一档的底色；没有底的 subtle 换成正文色（component-standard.md §3 打开） */
  pressed?: boolean
  /** 按钮中展示的文字或自定义内容。 */
  children?: JSX.Element
}

/** components.md §1：主按钮跟品牌主色（ADR 0016）；危险是浅红底红字；link 给外部链接和信息卡里的轻量去处（「定位原话」），配 size="inline" */
const VARIANTS: Record<ButtonVariant, string> = {
  // 悬停照 reui cn-button-variant-*（components.md Button）
  // 桌面用 primary，和勾上的方框、开着的开关同一个颜色（component-standard §4.8）；手机用实心主色 primary-solid，它的开关、勾选也是这一套
  primary: TOUCH ? 'bg-primary-solid text-primary-solid-foreground' : 'bg-primary text-primary-foreground hover:bg-primary-hover',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover',
  // outline 是 macOS 的凸起按钮：不画 1pt 硬线，0.5pt 环 + 接触影（surface.ts raised）
  outline: `${RAISED_CLASS} ${RAISED_HOVER_CLASS} text-foreground`,
  ghost: 'text-foreground hover:bg-hover-tint',
  // 和 ghost 只差图标的颜色；行内尺寸没有内边距，不铺底，见 INLINE_PLAIN
  plain: 'text-foreground hover:bg-hover-tint',
  subtle: 'text-muted-foreground hover:text-foreground hover:underline',
  float: `${FLOAT_CONTROL_CLASS} text-popover-foreground`,
  destructive: 'bg-destructive/10 text-destructive-text hover:bg-destructive/20',
  // 静止就带下划线：中性主题下 brand-text 近黑，不画线时和 ghost 分不开（2026-11-26 组件交互评审）
  link: 'text-brand-text underline hover:text-foreground',
  // 「全部会话 ›」这类去处（macOS「显示全部」）：强调色常规字重，悬停加下划线、不加底；不留水平内边距，字和箭头贴着内容右缘，
  // 箭头小一档、紧贴文字。悬停出灰底、加粗、箭头隔开是网页按钮的样子（2026-12-03 用户截图）
  accent: 'text-brand-text hover:underline',
}

/** 行内尺寸的 plain：夹在一行字里，没有内边距，悬停加下划线、按下换字色 */
const INLINE_PLAIN = { rest: 'text-foreground hover:underline', active: 'active:text-muted-foreground', open: 'text-foreground' }
/**
 * 按下的样子，每种外观都要写，漏写过不了类型检查：缩放在「减少动态效果」下不播，那时只剩它（ADR 0027）。
 * 桌面比悬停再深一档，次要和描边与「打开」同一档；手机没有悬停，取悬停那一档（antd-mobile / Vant / Konsta 都是按下加深 8–10%，只靠缩放太弱）。
 * 没有底的字按下换字色，不降透明度：变淡以后字不到 4.5:1，也和禁用分不开（component-standard.md §3 按下）
 */
const ACTIVE: Record<ButtonVariant, string> = {
  // 手机主按钮按下变暗（iOS）：不用 primary-pressed，深色下那是更浅的紫，按到实心主色上会闪一下
  primary: TOUCH ? 'active:bg-primary-solid-pressed' : 'active:bg-primary-pressed',
  secondary: TOUCH ? 'active:bg-secondary-hover' : 'active:bg-secondary-pressed',
  outline: TOUCH ? 'active:bg-raised-hover' : 'active:bg-raised-pressed',
  // 27% 是上限：再深，浅色里的红字就不到 4.5:1（theme-import 校验）
  destructive: TOUCH ? 'active:bg-destructive/20' : 'active:bg-destructive/27',
  ghost: 'active:bg-selected-tint',
  // 写在 FLOAT_CONTROL_CLASS 里，和别的浮钮同一套
  float: '',
  plain: 'active:bg-selected-tint',
  // 桌面悬停时已经是正文色，按下退回次要色；手机没有悬停，按下提到正文色
  subtle: TOUCH ? 'active:text-foreground' : 'active:text-muted-foreground',
  link: TOUCH ? 'active:text-foreground' : 'active:text-muted-foreground',
  accent: 'active:text-foreground',
}

/**
 * 尺寸由结构 token 决定（ADR 0015，src/style.ts）：高、左右内边距、图标与文字间距随风格种子（圆角、密度）变；
 * 字号仍是固定档（small / body）
 */
const SIZES: Record<ButtonSize, string> = {
  inline: `${TEXT_SIZE.caption} gap-1`,
  xs: `h-(--control-h-xs) px-(--control-px-xs) gap-(--control-gap-xs) ${TEXT_SIZE.small}`,
  // 手机 sm 是 36 高的常规按钮（iOS 中号按钮），字用正文 16；xs 28 高是 14；点击区由 controlHitSlop 补到 44
  sm: `h-(--control-h-sm) px-(--control-px-sm) gap-(--control-gap-sm) ${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.small}`,
  md: `h-(--control-h-md) px-(--control-px-md) gap-(--control-gap-md) ${TEXT_SIZE.body}`,
  lg: `h-(--control-h-lg) px-(--control-px-lg) gap-(--control-gap-lg) ${TEXT_SIZE.body}`,
}

/**
 * 打开态（`pressed`：弹着浮层、开关开着）：按下那一档常亮，和指针悬停分得开（component-standard §3；2026-11-26 组件交互评审）。
 * 每种外观都要写，漏写过不了类型检查。常亮时不能靠变淡表示：字会不到 4.5:1。
 * NSH 的 hover 是替换底色，不能和静止底同时写，所以整串替换
 */
const OPEN: Record<ButtonVariant, string> = {
  // 手机实底按下是变暗，常亮不合适；那里弹出的是底部面板，按钮保持原样
  primary: TOUCH ? VARIANTS.primary : 'bg-primary-pressed text-primary-foreground',
  secondary: 'bg-secondary-pressed text-secondary-foreground',
  outline: 'bg-raised-pressed text-foreground',
  destructive: `${TOUCH ? 'bg-destructive/20' : 'bg-destructive/27'} text-destructive-text`,
  ghost: 'bg-selected-tint text-foreground',
  float: 'bg-secondary-hover border border-foreground/10 text-popover-foreground',
  plain: 'bg-selected-tint text-foreground',
  // 没有底：次要文字提到正文色；链接和强调色的字没有更深的一档，开合看箭头和浮层
  subtle: 'text-foreground',
  link: VARIANTS.link,
  accent: VARIANTS.accent,
}

/** 一种语气色：平常（带悬停、按下）、打开、loader 与图标的颜色 */
type Look = { rest: string; open: string; fg: ColorToken }
/** 浅黄底到 28% 为止，再深字就不到 4.5:1（theme-import 校验）；悬停停在 22%，给按下留一档 */
const WARNING: Look = {
  rest: `bg-warning/15 text-warning-text ${TOUCH ? 'active:bg-warning/22' : 'hover:bg-warning/22 active:bg-warning/28'}`,
  open: `${TOUCH ? 'bg-warning/22' : 'bg-warning/28'} text-warning-text`,
  fg: 'warning-text',
}
/** 手机危险实底用 destructive-solid：深色保持饱和红配白字，按下换深一档的红 */
const SOLID_DESTRUCTIVE: Look = TOUCH
  ? { rest: 'bg-destructive-solid text-destructive-solid-foreground active:bg-destructive-solid-pressed', open: 'bg-destructive-solid text-destructive-solid-foreground', fg: 'destructive-solid-foreground' }
  : { rest: 'bg-destructive text-destructive-foreground hover:bg-destructive-hover active:bg-destructive-pressed', open: 'bg-destructive-pressed text-destructive-foreground', fg: 'destructive-foreground' }
/** 色调：solid 给 primary（实底），soft 给其余变体（ghost 的危险色另有一套，见 EDGED_DESTRUCTIVE）；tone="destructive" 的 soft 和 variant="destructive" 是同一个样子 */
const TONES: Record<Exclude<ButtonTone, 'danger'>, { solid: Look; soft: Look }> = {
  warning: { solid: WARNING, soft: WARNING },
  destructive: { solid: SOLID_DESTRUCTIVE, soft: { rest: `${VARIANTS.destructive} ${ACTIVE.destructive}`, open: OPEN.destructive, fg: 'destructive-text' } },
}
/**
 * ghost 的危险色给行尾和批量操作用（component-standard.md 3.28）：平常没有底，停上去以后底保持 10%，按下和打开靠 1pt 的边。
 * 行自己会变深，底再叠到 20%、27%，红字就不到 4.5:1。
 */
const EDGED_DESTRUCTIVE: Look = { rest: `text-destructive-text ${TOUCH ? '' : 'hover:bg-destructive/10'}`, open: 'bg-destructive/10 text-destructive-text', fg: 'destructive-text' }
/** 边的颜色，和能点的有色标签同两档（Tag.tsx SOFT_EDGE）；手机没有悬停，只有按下那一档 */
const EDGE_REACT = `${TOUCH ? '' : 'group-hover/edge:border-destructive/25 '}group-active/edge:border-destructive/45`
/** 行尾的普通操作：和 EDGED_DESTRUCTIVE 同一套，换成主色。字用 brand-text-selected，压在打开着的行上也够 4.5∶1 */
const EDGED_BRAND: Look = { rest: `text-brand-text-selected ${TOUCH ? '' : 'hover:bg-brand/10'}`, open: 'bg-brand/10 text-brand-text-selected', fg: 'brand-text-selected' }
const BRAND_REACT = `${TOUCH ? '' : 'group-hover/edge:border-brand/25 '}group-active/edge:border-brand/45`
/** 旧名 danger 归到 destructive */
const toneOf = (props: ButtonProps) => (props.tone === 'danger' ? 'destructive' : props.tone)
/** 色调实底只有 destructive 有（warning 没有实底前景 token，退回浅底） */
const solidTone = (props: ButtonProps) => toneOf(props) === 'destructive' && (props.variant ?? 'secondary') === 'primary'
const inked = (props: ButtonProps) => props.ink === 'brand' && props.variant === 'ghost' && !props.tone
const edged = (props: ButtonProps) => inked(props) || (toneOf(props) === 'destructive' && props.variant === 'ghost')
// 操作色和错误、涨跌分开。旧主题沿用上面的配方。手机 ghost 不增加按下底色。
const ACTION_SOLID: Look = {
  rest: `bg-danger-action text-danger-action-foreground ${TOUCH ? '' : 'hover:bg-danger-action-hover'} active:bg-danger-action-pressed`,
  open: `${TOUCH ? 'bg-danger-action' : 'bg-danger-action-pressed'} text-danger-action-foreground`,
  fg: 'danger-action-foreground',
}
const ACTION_SOFT: Look = {
  rest: `bg-danger-action/10 text-danger-action-text ${TOUCH ? '' : 'hover:bg-danger-action/15 hover:text-danger-action-deep'} active:bg-danger-action/20 active:text-danger-action-deep`,
  open: 'bg-danger-action/20 text-danger-action-deep',
  fg: 'danger-action-text',
}
// 深色的 10% → 15% 在卡片和确认气泡上都不到 0.025。只换桌面深色的次按钮。
const ACTION_SOFT_DARK: Look = {
  rest: 'bg-danger-action/10 text-danger-action-text hover:bg-danger-action/18 hover:text-danger-action-deep active:bg-danger-action/23 active:text-danger-action-deep',
  open: 'bg-danger-action/28 text-danger-action-deep',
  fg: 'danger-action-text',
}
const ACTION_GHOST: Look = {
  rest: `text-danger-action-text dark:text-danger-action-deep ${TOUCH ? '' : 'hover:bg-danger-action/10 hover:text-danger-action-deep'}`,
  open: 'bg-danger-action/10 text-danger-action-deep',
  fg: 'danger-action-text',
}
const ACTION_EDGE = `${TOUCH ? '' : 'group-hover/edge:border-danger-action/25 '}group-active/edge:border-danger-action/45`
const toneLook = (props: ButtonProps): Look | undefined => {
  const tone = toneOf(props)
  if (inked(props)) return EDGED_BRAND
  if ((tone === 'destructive' || (!tone && props.variant === 'destructive')) && hasDangerAction()) {
    if (edged(props)) return ACTION_GHOST
    if (solidTone(props)) return ACTION_SOLID
    return !TOUCH && colorScheme() === 'dark' ? ACTION_SOFT_DARK : ACTION_SOFT
  }
  return edged(props) ? EDGED_DESTRUCTIVE : tone && TONES[tone][solidTone(props) ? 'solid' : 'soft']
}

/**
 * 图标与 loader 的颜色（图片跟不了文字色，按变体取 token）：实底变体跟前景；outline / ghost / secondary 的图标退一档用 muted-foreground，
 * 文字仍是 foreground——图标是标签的注脚，不和字抢（ADR 0027）
 */
const SPINNER: Record<ButtonVariant, ColorToken> = {
  primary: TOUCH ? 'primary-solid-foreground' : 'primary-foreground',
  secondary: 'muted-foreground',
  outline: 'muted-foreground',
  ghost: 'muted-foreground',
  plain: 'foreground',
  subtle: 'muted-foreground',
  float: 'muted-foreground',
  destructive: 'destructive-text',
  link: 'brand-text',
  accent: 'brand-text',
}

/** 圆角按档取 token（默认种子：24 → 8，≥ 28 → 10，component-standard.md §2；胶囊种子取高的一半） */
const RADII: Record<ButtonSize, string> = { inline: 'rounded-sm', ...ACTION_RADIUS }

/** 有立体的变体：主按钮上沿高光 + 短投影，outline 凸起；其余是填充 / 无底，不加 */
const SHADOW: Partial<Record<ButtonVariant, () => { boxShadow: string }>> = {
  primary: () => ({ boxShadow: primaryShadow() }),
  outline: () => ({ boxShadow: raisedShadow() }),
  float: () => ({ boxShadow: floatShadow() }),
}

/** 按下时的投影：外投影收掉、换内阴影（surface.ts pressedShadow）；没有投影的变体不需要 */
const PRESSED_SHADOW: Partial<Record<ButtonVariant, () => { boxShadow: string }>> = {
  primary: () => ({ boxShadow: pressedShadow('primary') }),
  outline: () => ({ boxShadow: pressedShadow('raised') }),
  float: () => ({ boxShadow: pressedShadow('raised') }),
}

/** 图标尺寸是数字（Icon 的 size），运行时从 token 读，随主题实时变 */
const iconToken = (size: ButtonSize): number => (size === 'inline' ? 12 : controlIcon(size))

/** 文字按钮：链接、subtle（查看、收起、编辑这类次要文字操作）、行内尺寸。按下换字色，不缩放（ADR 0020） */
const textual = (props: ButtonProps) => props.variant === 'link' || props.variant === 'subtle' || props.variant === 'accent' || props.size === 'inline'
/** accent 去掉水平内边距、图文间距收到 2：尺寸档只留高度与字号 */
const sizeClass = (props: ButtonProps) => (props.variant === 'accent' && props.size !== 'inline' && !TOUCH ? `${SIZES[props.size ?? 'sm'].replace(/\bpx-\S+|\bgap-\S+/g, '')} gap-0.5` : SIZES[props.size ?? 'sm'])
const isVerticalChevron = (name?: IconName) => name === 'chevron-down' || name === 'chevron-up'
/** 文字后的图标：下拉箭头全库 12，展开时翻过来的朝上箭头一样大（component-standard.md §2）；accent 的行尾箭头小一档，跟着文字走 */
const trailingSize = (props: ButtonProps, size: number) =>
  isVerticalChevron(props.trailingIcon) ? Math.min(12, size) : props.variant === 'accent' ? Math.max(10, size - 2) : size
/** 手机 inline 的可见高：caption 一行（12 / 16） */
const INLINE_TOUCH_LINE = 16
/** 静止没有底色的变体：放在内容边缘的槽位里时把贴边一侧的内边距挂出去（edgeSlot.ts） */
const BARE: readonly ButtonVariant[] = ['ghost', 'plain', 'subtle', 'link', 'accent']
/** 按下缩放只给命令按钮：弹浮层的触发器（给了 expanded）与文字按钮不缩放（motion.tsx PRESS） */
const scales = (props: ButtonProps) => props.expanded === undefined && !textual(props)
/** 底色、字色和它们的悬停、按下。色调自带一整套；打开时整串换成常亮的样子，不再叠按下 */
const surface = (props: ButtonProps) => {
  const variant = props.variant ?? 'secondary'
  const tone = toneLook(props)
  if (tone) return props.pressed ? tone.open : tone.rest
  if (variant === 'plain' && props.size === 'inline') return props.pressed ? INLINE_PLAIN.open : `${INLINE_PLAIN.rest} ${INLINE_PLAIN.active}`
  return props.pressed ? OPEN[variant] : `${VARIANTS[variant]} ${ACTIVE[variant]}`
}
/** 行内链接的焦点环往下多让 2：环和下划线之间留缝，不然两头叠在一起。负外边距抵消，行高不变 */
const linkRoom = (props: ButtonProps) => (props.size === 'inline' && props.variant === 'link' ? 'pb-0.5 -mb-0.5' : '')
/** 桌面行内尺寸只有 16 高，上下各补 4 到 24（component-standard.md §2 点得到的最小范围） */
const INLINE_SLOP = { top: 4, bottom: 4, left: 0, right: 0 }

/** 做完了的勾亮多久 */
const DONE_MS = 1500

/** 加载中、禁用时不响应悬停和按下（atRest.ts） */
const idle = (props: ButtonProps) => props.loading === true || props.disabled === true
const settled = (props: ButtonProps, own: string) => (idle(props) ? atRest(own) : own)
/** 靠边反应的 ghost（EDGED_DESTRUCTIVE、EDGED_BRAND）的边：平常透明，叠在按钮里面，不占内边距，几种状态一样大 */
const edgeColor = (props: ButtonProps) => inked(props)
  ? (props.pressed === true ? 'border-brand/45' : `border-transparent ${idle(props) ? '' : BRAND_REACT}`)
  : !hasDangerAction()
    ? (props.pressed ? 'border-destructive/45' : `border-transparent ${idle(props) ? '' : EDGE_REACT}`)
    : (props.pressed ? 'border-danger-action/45' : `border-transparent ${idle(props) ? '' : ACTION_EDGE}`)

// 只朝下的按钮不用建动画。朝上一律把同一枚下箭头转半圈，避免 1 倍屏上两张图的边缘不同。
function TrailingChevron(props: { name: IconName; size: number; color: ColorToken }) {
  const first = untracked(() => props.name)
  const turned = computed((was: boolean | undefined) => was || props.name === 'chevron-up')
  return (
    <If when={turned()} else={<Icon name="chevron-down" size={props.size} color={props.color} />}>
      {() => {
        const up = signal(first === 'chevron-up')
        const arrow = <Chevron rest="down" expanded={up()} size={props.size} color={props.color} />
        effect(() => up.set(props.name === 'chevron-up'))
        return arrow
      }}
    </If>
  )
}

export function Button(props: ButtonProps) {
  // 在 DropdownMenu selectLike 的触发器里：把自己与宽报给菜单，浮层左沿贴着按钮（下拉对齐铁规）。
  // 只支持 xs–lg、非 accent 的按钮：inline、accent 没有左内边距，开发期提示并退回 align
  const offeredAnchor = takeValueAnchor()
  const unsupportedAnchor = offeredAnchor !== undefined && (props.size === 'inline' || props.variant === 'accent')
  if (unsupportedAnchor) console.warn('[nacre-ui] DropdownMenu selectLike 只支持 xs–lg 尺寸、非 accent 的 Button 触发器；这枚按钮退回 align')
  const valueAnchor = unsupportedAnchor ? undefined : offeredAnchor
  reportTriggerBusy(() => props.loading === true, () => props.accessibilityLabel ?? text())
  const offerFocus = untracked(() => props.autoFocus) ? SafeButton() : undefined
  // 在行尾槽位里（触控端卡片标题行尾、重试行尾）且贴着右缘：无底按钮静止时看到的边是文字，右内边距挂出去让文字对齐内容右缘
  const edgeHang = useEdgeHang()
  // 手机 inline：可见只有一行字高，不撑高所在行；点击区由 hitSlop 向四周补到 44（宽按实际量）
  const inlineWidth = signal(0)
  const inlineSlop = () => {
    const box = touchSlopForHeight(INLINE_TOUCH_LINE)
    const side = Math.max(0, Math.ceil((44 - inlineWidth()) / 2))
    return { top: box?.top ?? 0, bottom: box?.bottom ?? 0, left: side, right: side }
  }
  const touchInline = TOUCH && props.size === 'inline'
  const hang = () => {
    const size = props.size ?? 'sm'
    if (size === 'inline' || props.tone || !BARE.includes(props.variant ?? 'secondary')) return {}
    if (props.variant === 'accent' && !TOUCH) return {}
    return edgeHang.style(controlPadding(size))
  }
  // 字段式（行尾上下箭头）：值撑满、箭头贴到行尾，按钮至少是菜单要的宽，菜单行尾的勾对着箭头
  const fieldLike = () => valueAnchor !== undefined && props.trailingIcon === 'chevrons-up-down'
  const iconSize = () => iconToken(props.size ?? 'sm')
  const spinnerColor = () => toneLook(props)?.fg ?? SPINNER[props.variant ?? 'secondary']
  const iconColor = () => (props.loading ? undefined : props.iconColor) ?? spinnerColor()
  // getter：渲染函数只跑一次，在自己的 JSX 里读 size / color 才跟着尺寸与色调变
  const iconState = (loading: boolean) => ({
    get size() {
      return iconSize()
    },
    get color() {
      return loading ? spinnerColor() : props.iconColor ?? spinnerColor()
    },
  })
  // warning 浅底没有立体：primary + warning 不带主按钮的高光投影
  /**
   * 静止投影；持续按下（pressed，打开浮层、切换钮开着）时换成「按下内凹」的投影——macOS 凸起按钮被按住的样子，
   * 和更深一档的底一起表示「开着」，不靠颜色深浅单独区分（2026-11-26 组件交互评审；不加描边、竖条这类额外装饰）
   */
  const shadow = () => {
    if (props.tone && !solidTone(props)) return undefined
    const variant = props.variant ?? 'secondary'
    return (props.pressed && PRESSED_SHADOW[variant]) || SHADOW[variant]
  }
  const radius = () => (props.round ? 'rounded-full' : RADII[props.size ?? 'sm'])
  /** 描边按钮的 1pt 边（RaisedEdge）：和 SHADOW.outline 同条件，换了语气色的不画 */
  const raisedEdge = () => !(props.tone && !solidTone(props)) && (props.variant ?? 'secondary') === 'outline'
  // 文字先判断有没有再放：读一次缓存，判断与渲染用同一份（slot.ts）
  const children = slot(() => props.children)
  const hasLabel = () => { const c = children(); return c !== undefined && c !== null && c !== '' }
  const text = () => plainText(children())
  const full = fullText(text)
  /** 调用方没管提示时，字放不下就给全文 */
  const tip = () => (props.tooltip === undefined && full.truncated() ? text() : props.tooltip)
  /** `boxed`：外面包了一层（加载时要整个藏起来），撑满由外层管 */
  const label = (boxed = false) => (
    <Text
      testID={props.labelTestID}
      onTextLayout={text() === undefined ? undefined : full.onTextLayout}
      style={valueAnchor && fieldLike() ? { minWidth: valueAnchor.valueMinWidth() } : undefined}
      class={props.size === 'inline' ? 'shrink min-w-0 truncate' : `shrink min-w-0 truncate tabular-nums ${props.variant === 'accent' ? '' : 'font-medium'} ${fieldLike() && !boxed ? 'flex-1' : ''} ${props.labelClass ?? ''}`}
    >
      {children() as JSX.Element}
    </Text>
  )
  /** 值留宽：按最长的选项占位，换值时箭头不动。占位垫在字的上面、自己没有高度；地方不够时和字一起让，字出省略号，不压到箭头和后面的计数 */
  const holdsValue = () => valueAnchor !== undefined && !fieldLike()
  const room = () => <If when={holdsValue()}><View style={{ width: valueAnchor!.valueMinWidth(), height: 0 }} /></If>
  const ticked = signal(false)
  if ('done' in props) {
    const active = useActive()
    // 从一整行数据里取值的，别的字段刷新也会重算：值真的变了才算数，不然亮着的勾会提前收走
    const done = computed(() => Number(props.done ?? 0))
    const busy = computed(() => props.loading === true)
    // 已经打过勾的是哪一次。忙完再记下这一次，免得重试失败又亮上次的勾
    let seen = untracked(done)
    effect(() => {
      const now = done()
      if (!now) seen = 0
      if (!now || busy() || now === seen) {
        ticked.set(false)
        return
      }
      seen = now
      // 页面切走以后才做完的，不念、回来也不补
      if (!untracked(active)) return
      ticked.set(true)
      // 只在亮勾时读一次，切换语言不打断计时
      untracked(() => announce(uiText('ui.common.done')))
      const timer = setTimeout(() => ticked.set(false), DONE_MS)
      cleanup(() => clearTimeout(timer))
    })
  }
  /** 盖在字上、或换掉图标的那一枚：转圈，做完了是勾 */
  const busyName = (): IconName | undefined => (props.loading ? (props.loadingIcon ? undefined : 'loader') : ticked() ? 'check' : undefined)
  const leadName = (): IconName | undefined => busyName() ?? (!props.loading && typeof props.icon === 'string' ? props.icon : undefined)
  /** 按钮上有应用自己画的图标：三样叠在同一格里交接 */
  const drawnIcons = (cover: boolean, appear = false) => (
    <View class="shrink-0" accessible={false} style={{ pointerEvents: 'none' }}>
      <IconSwap testID={props.testID && `${props.testID}-icon`} name={cover ? busyName() : leadName()} appear={appear} size={iconSize()} color={iconColor()} />
      {!cover && <RenderedIcon draw={!covered() && typeof props.icon === 'function' ? props.icon : undefined} state={iconState(false)} appear={appear} />}
      <RenderedIcon draw={props.loading ? props.loadingIcon : undefined} state={iconState(true)} appear={appear} silent />
    </View>
  )
  const drawn = ('loading' in props || 'done' in props) && ('loadingIcon' in props || untracked(() => typeof props.icon === 'function'))
  const leadIcon = () => drawn ? drawnIcons(false) : (
    <>
      <If when={leadName()}>{(name) => <IconSwap testID={props.testID && `${props.testID}-icon`} name={name()} size={iconSize()} color={iconColor()} />}</If>
      <If when={!props.loading && !ticked() && typeof props.icon === 'function'}>{(props.icon as IconRender)(iconState(false))}</If>
    </>
  )
  const trailing = (name: () => IconName) => (
    <If when={isVerticalChevron(name())} else={<Icon name={name()} size={trailingSize(props, iconSize())} color={iconColor()} />}>
      <TrailingChevron name={name()} size={trailingSize(props, iconSize())} color={iconColor()} />
    </If>
  )
  const off = () => props.disabled === true && props.loading !== true
  const block = usePressBlock(off)
  const focus = buttonFocus(off, () => props.returnFocus)
  /**
   * 没有图标的按钮：转圈盖在字上，字和行尾的箭头留着占宽、只是看不见。平时不给转圈留空位，「保存」和旁边的「取消」一样紧凑，
   * 加载前后宽度不变、字也不挪（component-standard 3.8）。字淡出、转圈长出来，做完转圈换成勾、再换回字；请求很快回来时从眼下的样子接着走，不闪
   */
  const covered = () => props.loading === true || ticked()
  const coverFade = () => (covered() ? `opacity-0 ${TRANSITION.cover}` : `opacity-100 ${TRANSITION.uncover}`)
  // 盖着的那一格第一次转圈时才挂，之后留着：转圈、勾、空着来回换都由 IconSwap 接
  const early = untracked(covered)
  const lid = signal(early)
  effect(() => { if (covered()) lid.set(true) })
  const coveredContents = () => (
    <>
      <View class={`shrink min-w-0 ${coverFade()}`}>{room()}{label(true)}</View>
      <If when={props.trailingIcon}>
        {(name) => <View class={`shrink-0 ${coverFade()}`}>{trailing(name)}</View>}
      </If>
      <If when={lid()}>
        <View accessible={false} class="absolute inset-0 items-center justify-center" style={{ pointerEvents: 'none' }}>
          {drawn ? drawnIcons(true, !early) : <IconSwap testID={props.testID && `${props.testID}-icon`} name={busyName()} appear={!early} size={iconSize()} color={iconColor()} />}
        </View>
      </If>
    </>
  )
  return (
    <View
      role="button"
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      // 加载中只报 busy、忽略按下，不设 disabled：禁用的控件拿不住键盘焦点（组件标准「键盘焦点不能丢」）。
      // 调用方常把 loading 和 disabled 一起传，所以 loading 优先。也不整体变淡：转圈已经说明在忙，淡到 70% 主按钮的字不到 4.5:1
      // 按完自己变灰的，焦点走开之前也不设（buttonFocus）
      disabled={focus.disabled()}
      accessibilityState={{ busy: props.loading === true, ...(props.expanded === undefined ? {} : { expanded: props.expanded }), ...(props.pressed === undefined ? {} : { pressed: props.pressed }) }}
      accessibilityValue={focus.spoken()}
      hitSlop={props.size === 'inline' ? (TOUCH ? inlineSlop() : INLINE_SLOP) : TOUCH ? controlHitSlop(props.size ?? 'sm') : undefined}
      tooltip={textTooltip(tip(), 'bottom', props.shortcut)}
      ref={(node) => {
        block(node)
        focus.ref(node)
        props.viewRef?.(node)
        valueAnchor?.onTrigger(node)
        offerFocus?.(node)
      }}
      onLayout={
        valueAnchor || touchInline || edgeHang.onLayout
          ? (e) => {
              if (valueAnchor) valueAnchor.onWidth(e.bounds.size.width)
              if (touchInline) inlineWidth.set(e.bounds.size.width)
              edgeHang.onLayout?.(e.bounds)
            }
          : undefined
      }
      onPress={(e) => {
        if (props.loading || focus.held()) return
        props.onPress?.(e)
      }}
      onFocus={focus.onFocus}
      onBlur={focus.onBlur}
      style={{ ...PRESS_TRANSITION_STYLE, ...hang(), ...shadow()?.(), ...(fieldLike() ? { minWidth: valueAnchor!.fieldMinWidth() } : {}) }}
      activeStyle={props.disabled || props.loading || !shadow() ? undefined : PRESSED_SHADOW[props.variant ?? 'secondary']?.()}
      class={`${settled(props, `flex-row items-center disabled:opacity-40 ${props.align === 'start' ? 'justify-start' : 'justify-center'} ${radius()} ${TRANSITION.press} ${scales(props) ? PRESS : ''} ${FOCUS_OUTLINE} ${surface(props)} ${sizeClass(props)} ${linkRoom(props)}`)} ${edged(props) ? 'group/edge' : ''} ${props.class ?? ''} ${props.variant === 'link' ? LINK_POINTER : POINTER}`}
      classList={{ 'opacity-40': focus.held() }}
    >
      <If when={('loading' in props || 'done' in props) && !props.icon && hasLabel()} else={<>
        {leadIcon()}
        <If when={hasLabel()}>{holdsValue() ? <View class="shrink min-w-0">{room()}{label()}</View> : label()}</If>
        <If when={props.trailingIcon}>
          {(name) => (
            <If when={fieldLike()} else={trailing(name)}>
              <View testID={props.testID ? `${props.testID}-trailing` : undefined} class="shrink-0" onLayout={(e) => valueAnchor!.onTrail(e.bounds.origin.x, e.bounds.size.width)}>
                <Icon name={name()} size={trailingSize(props, iconSize())} color={iconColor()} />
              </View>
            </If>
          )}
        </If>
      </>}>
        {coveredContents()}
      </If>
      <If when={raisedEdge()}>
        <RaisedEdge radius={radius()} />
      </If>
      <If when={props.pressed && toneLook(props) === ACTION_SOFT_DARK}>
        <View style={{ pointerEvents: 'none' }} class={`absolute inset-0 border ${radius()} border-danger-action/45`} />
      </If>
      <If when={edged(props)}>
        <View
          testID={props.testID === undefined ? undefined : `${props.testID}-edge`}
          accessible={false}
          class={`absolute inset-0 border ${radius()} ${TRANSITION.color} ${edgeColor(props)}`}
          style={{ pointerEvents: 'none' }}
        />
      </If>
    </View>
  )
}
