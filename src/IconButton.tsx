import { TOUCH } from './textSize'
import { ACTION_RADIUS, controlHeight, controlHitSlop, controlIcon } from './controlMetrics'
import { useEdgeHang } from './edgeSlot'

/** 方形图标钮四周都补：可见 28 / 36 的钮点击区到 44 见方 */
function squareSlop(size: 'xs' | 'sm' | 'md' | 'lg') {
  const slop = controlHitSlop(size)
  return slop ? { ...slop, left: slop.top, right: slop.top } : undefined
}
import { View, createMotion, effect, signal, untracked } from 'nsh'
import type { PressEvent, ViewRef } from 'nsh'
import { Icon } from './Icon'
import type { ColorToken, IconName, IconRender } from './Icon'
import { FOCUS_RING, FOCUS_RING_INVERSE, MOTION, PRESS_ICON, POINTER } from './motion'
import { actionTooltip } from './HelpTip'
import type { TooltipContent } from './HelpTip'
import { FLOAT_CONTROL_CLASS, floatShadow, focusShadow, pressedShadow, primaryShadow } from './surface'
import { PRESS_TRANSITION_STYLE, TRANSITION } from './motionTokens'
import { usePressBlock } from './pressArea'

export type IconButtonProps = {
  /** 库图标名，或自带图标的渲染函数（应用自己的图标集，拿到尺寸与颜色） */
  icon: IconName | IconRender
  /** 读屏名称，也是桌面端默认的悬停提示。 */
  label: string
  /** 自定义悬停提示（禁用原因、补充说明）。传 null 关闭提示，例如按钮打开的菜单正在显示时。 */
  tooltip?: TooltipContent | null
  /** 快捷键（`⌃⌘S`），在悬停提示里排在文案右侧、淡一档；不要拼进 label / tooltip */
  shortcut?: string | null
  /** 按下 / 打开态：底色常亮、图标变 foreground；切换时图标 0.8 → 1 弹一下（MOTION.toggle，确认生效） */
  pressed?: boolean
  /** 开态换的图标（收藏 `star` → `star-filled`、置顶）：开关类图标钮开态用实心，不只靠换色（component-standard §15 D9） */
  pressedIcon?: IconName
  /** 控制展开的按钮（侧栏开合、右栏开合）报给读屏的展开态 */
  expanded?: boolean
  disabled?: boolean
  /** 进行中：图标换成转圈，不可再点（刷新） */
  loading?: boolean
  /** loading 时替换转圈的图标，拿到尺寸与颜色。不传就是转圈 */
  loadingIcon?: IconRender
  iconColor?: ColorToken
  /** 带按下事件（读修饰键：⌥ 点击） */
  onPress?: (event: PressEvent) => void
  testID?: string
  /** 右上角 6pt 的 brand 提示点（有新结果待看，如导出完成）；不带数字，数字用 Badge */
  dot?: boolean
  /** 2xs / xs / sm（默认）/ md / lg：桌面 16 / 24 / 28 / 32 / 36，手机 20 / 28 / 36 / 44 / 50。手机小图标按钮向外补足 44pt 点击区 */
  size?: '2xs' | 'xs' | 'sm' | 'md' | 'lg'
  /** 不进 Tab 顺序（工具栏里由方向键走的项、悬停才出现的钮） */
  focusable?: boolean
  viewRef?: (node: ViewRef) => void
  onFocus?: () => void
  onBlur?: () => void
  /** ghost 无底（默认）；primary 主色实底（发送）；secondary 浅灰实底；float 浮在内容上（图片两侧切换），不透明底 + 浮层投影 */
  variant?: 'ghost' | 'primary' | 'secondary' | 'float'
  /** 圆形（输入区的 +、Copilot 发送），默认圆角方形 */
  round?: boolean
  /** 根节点的布局类（外边距、self），不改颜色 */
  class?: string
  /**
   * 放在哪一层（只对 ghost 生效）：card 白卡与浮层（hover-tint / selected-tint，默认）；chrome 窗口材质上（标题栏，chrome-*）；
   * inverse 主色实底上（提醒气泡），图标与焦点环取 primary-foreground；
   * media 叠在任意图片上（缩略图的移除钮），圆形半透明深底压住各种图，深色模式反过来
   */
  surface?: 'card' | 'chrome' | 'inverse' | 'media'
}

/**
 * 命令按钮按下变底色并缩到 0.95（PRESS_ICON）；弹层触发器只变底色，行内小钮只降透明度。
 * 打开态不再挂 hover：NSH 的 hover 是替换底色，挂着会让打开态悬停时反而变浅。
 */
const BOX: Record<NonNullable<IconButtonProps['size']>, string> = { '2xs': TOUCH ? 'w-5 h-5' : 'w-4 h-4', xs: 'w-(--control-h-xs) h-(--control-h-xs)', sm: 'w-(--control-h-sm) h-(--control-h-sm)', md: 'w-(--control-h-md) h-(--control-h-md)', lg: 'w-(--control-h-lg) h-(--control-h-lg)' }
/** 手机端（触控档 28 / 36 / 44 / 50 的盒子）图标放大到 18 / 20 / 20 / 22，2xs 行内钮 16 */
// 纯图标按钮比文字旁的图标大一档，保留各端原有的差值。
const ICON_EXTRA = TOUCH ? { xs: 4, sm: 4, md: 2, lg: 2 } : { xs: 2, sm: 2, md: 0, lg: 2 }
/** 圆角只看高：24 → 8，≥ 28 → 10（component-standard.md §2） */
/** media 的小叉：16 的圆里图标 10，不顶满 */
const MEDIA_GLYPH: Partial<Record<NonNullable<IconButtonProps['size']>, number>> = { '2xs': 10, xs: 12 }
// 2xs 嵌在行内，取内层圆角。
const RADIUS = { '2xs': TOUCH ? 'rounded-(--r-pill)' : 'rounded-(--r-control-inner-xs)', ...ACTION_RADIUS }

export function IconButton(props: IconButtonProps) {
  const block = usePressBlock(() => props.disabled === true || props.loading === true)
  const chrome = () => props.surface === 'chrome'
  const inverse = () => props.surface === 'inverse'
  const media = () => props.surface === 'media'
  const card = () => !chrome() && !inverse() && !media()
  const pressed = () => props.pressed === true
  const variant = () => props.variant ?? 'ghost'
  const ghost = () => variant() === 'ghost'
  const size = () => props.size ?? 'sm'
  const inline = () => ghost() && size() === '2xs' && !media() && props.expanded === undefined
  const glyph = () => {
    const s = size()
    if (ghost() && media() && MEDIA_GLYPH[s]) return MEDIA_GLYPH[s]!
    return s === '2xs' ? (TOUCH ? 16 : 12) : controlIcon(s) + ICON_EXTRA[s]
  }
  const icon = () => (pressed() && props.pressedIcon ? props.pressedIcon : props.icon)
  // 在行尾槽位里且贴着右缘（edgeSlot.ts）：无底图标钮静止时看到的边是图标，盒子比图标多出的右半边挂出去
  const edgeHang = useEdgeHang()
  const hang = () => {
    if (!ghost() || !card()) return {}
    const box = size() === '2xs' ? (TOUCH ? 20 : 16) : controlHeight(size() as 'xs' | 'sm' | 'md' | 'lg')
    return edgeHang.style(Math.max(0, Math.floor((box - glyph()) / 2)))
  }
  // 无底图标钮悬停时图标从 muted-foreground 提到 foreground；图标是着色的图片，跟不了 hover: 类，用信号
  const hovered = signal(false)
  // 开关换态的弹一下：只在 pressed 真的变了时播，首次挂载不播；减少动态效果时 createMotion 不播。
  // 弹层触发器（给了 expanded）不播：打开弹层不是开关换态，和图标栏的通知、设置同一种反馈（2026-12-02 用户：工具箱与通知的点击不一样）
  const toggleMotion = createMotion()
  let lastPressed: boolean | undefined
  effect(() => {
    const now = props.pressed
    if (lastPressed !== undefined && now !== undefined && now !== lastPressed && untracked(() => props.expanded === undefined)) untracked(() => toggleMotion.play(MOTION.toggle).catch(() => {}))
    lastPressed = now
  })
  /** 窗口材质上的无底图标钮（顶栏）：按下只缩图标到 0.9、不缩整颗钮——与图标栏的项同一种按下反馈 */
  const chromeGlyphPress = () => ghost() && chrome() && !props.loading
  // getter：渲染函数只跑一次，在自己的 JSX 里读 size / color 才跟着按下态变
  const iconState = {
    get size() {
      return glyph()
    },
    get color() {
      return color()
    },
  }
  const touchPrimary = () => TOUCH && variant() === 'primary'
  const color = (): ColorToken => {
    if (props.iconColor) return props.iconColor
    // 手机主色钮禁用（发送钮没内容时）：iOS 是浅灰圆底 + 灰箭头，不是整块变淡
    if (variant() === 'primary' && TOUCH && props.disabled && props.loading !== true) return 'text-tertiary'
    if (variant() === 'primary') return TOUCH ? 'primary-solid-foreground' : 'primary-foreground'
    if (variant() === 'secondary') return 'secondary-foreground'
    if (variant() === 'float') return 'foreground'
    if (inverse()) return 'primary-foreground'
    if (media()) return 'background'
    // 开关开着（pressed 且不是浮层触发器）：图标换选中标记色，除了 selected-tint 底再给一路指示（component-standard §3）；浮层触发器开着、悬停：foreground
    if (pressed()) return card() && props.expanded === undefined ? 'selection-indicator' : 'foreground'
    return hovered() && !props.disabled ? 'foreground' : 'muted-foreground'
  }
  return (
    <View
      role="button"
      testID={props.testID}
      accessibilityLabel={props.label}
      accessibilityState={{
        ...(props.pressed === undefined ? {} : { pressed: props.pressed }),
        ...(props.expanded === undefined ? {} : { expanded: props.expanded }),
        busy: props.loading === true,
      }}
      tooltip={actionTooltip(props, true)}
      disabled={props.disabled === true || props.loading === true}
      focusable={props.focusable}
      ref={(node) => {
        block(node)
        props.viewRef?.(node)
      }}
      onFocus={props.onFocus ? () => props.onFocus?.() : undefined}
      onBlur={props.onBlur ? () => props.onBlur?.() : undefined}
      hitSlop={size() === '2xs' ? (TOUCH ? 12 : 4) : TOUCH ? squareSlop(size() as 'xs' | 'sm' | 'md' | 'lg') : undefined}
      onPress={(e) => props.onPress?.(e)}
      onLayout={edgeHang.onLayout ? (e) => edgeHang.onLayout!(e.bounds) : undefined}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      style={{ ...PRESS_TRANSITION_STYLE, ...hang(), ...(variant() === 'primary' ? { boxShadow: primaryShadow() } : variant() === 'float' ? { boxShadow: floatShadow() } : {}) }}
      focusVisibleStyle={variant() === 'primary' ? { boxShadow: focusShadow(primaryShadow()) } : variant() === 'float' ? { boxShadow: focusShadow(floatShadow()) } : undefined}
      activeStyle={props.disabled || props.loading ? undefined : variant() === 'primary' ? { boxShadow: pressedShadow('primary') } : variant() === 'float' ? { boxShadow: pressedShadow('raised') } : undefined}
      class={`group relative items-center justify-center ${TRANSITION.press} ${inline() ? 'active:opacity-70' : props.expanded === undefined && !chromeGlyphPress() ? PRESS_ICON : ''} ${ghost() && inverse() ? FOCUS_RING_INVERSE : FOCUS_RING} ${BOX[size()]} ${props.round === true || (ghost() && media()) ? 'rounded-full' : RADIUS[size()]} ${props.class ?? ''} ${POINTER}`}
      classList={{
        'disabled:opacity-40': props.loading !== true && !(touchPrimary() && props.disabled),
        'disabled:opacity-70': props.loading === true,
        'bg-primary hover:bg-primary-hover': variant() === 'primary' && !TOUCH,
        'bg-primary-solid active:opacity-80': touchPrimary() && !(props.disabled && props.loading !== true),
        'bg-foreground/[0.06]': touchPrimary() && props.disabled === true && props.loading !== true,
        'bg-secondary hover:bg-secondary-hover': variant() === 'secondary',
        [FLOAT_CONTROL_CLASS]: variant() === 'float',
        'bg-selected-tint': ghost() && pressed() && card(),
        'bg-chrome-press': ghost() && pressed() && chrome(),
        'bg-primary-foreground/25': ghost() && pressed() && inverse(),
        'hover:bg-hover-tint': ghost() && !pressed() && card(),
        'active:bg-selected-tint': ghost() && !pressed() && card() && !inline(),
        'hover:bg-chrome-hover': ghost() && !pressed() && chrome(),
        'active:bg-chrome-press': ghost() && !pressed() && chrome() && !inline(),
        'hover:bg-primary-foreground/15': ghost() && !pressed() && inverse(),
        'active:bg-primary-foreground/25': ghost() && !pressed() && inverse() && !inline(),
        'bg-foreground/55 hover:bg-foreground/70 active:bg-foreground/80': ghost() && media(),
      }}
    >
      <View testID={props.testID ? `${props.testID}-glyph` : undefined} style={toggleMotion.style}>
        <View class={chromeGlyphPress() ? `${TRANSITION.state} group-active:scale-90` : ''} style={chromeGlyphPress() ? { transitionProperty: 'transform' } : undefined}>
          <If when={props.loading ? (props.loadingIcon ? undefined : 'loader') : typeof icon() === 'string' ? icon() as IconName : undefined}>{(name) => <Icon name={name()} size={glyph()} color={color()} />}</If>
          <If when={!props.loading && typeof props.icon === 'function'}>{(props.icon as IconRender)(iconState)}</If>
          <If when={props.loading && props.loadingIcon}>{props.loadingIcon!(iconState)}</If>
        </View>
      </View>
      <If when={props.dot}>
        <View class="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-brand-strong" />
      </If>
      {/* 压在图片上（media）：焦点环外圈 ring、内贴一圈 background，双色环在任何图片上都看得见（同 MediaButton；单色 ring 在中灰图上只有 1.4:1） */}
      <If when={ghost() && media()}>
        <View class="absolute inset-0 rounded-full border border-background opacity-0 group-focus-visible:opacity-100" style={{ pointerEvents: 'none' }} />
      </If>
    </View>
  )
}
