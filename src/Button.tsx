import { Text, View, signal } from 'nsh'
import type { JSX, PressEvent, ViewRef } from 'nsh'
import { Icon } from './Icon'
import type { ColorToken, IconName, IconRender } from './Icon'
import { FOCUS_RING, LINK_POINTER, PRESS, POINTER } from './motion'
import { FLOAT_CONTROL_CLASS, RAISED_CLASS, RAISED_HOVER_CLASS, floatShadow, focusShadow, pressedShadow, primaryShadow, raisedShadow } from './surface'
import { textTooltip } from './HelpTip'
import type { TooltipContent } from './HelpTip'
import { PRESS_TRANSITION_STYLE, TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH, iconSize as renderedIconSize } from './textSize'
import { ACTION_RADIUS, controlHitSlop, controlIcon, controlPadding } from './controlMetrics'
import { useEdgeHang } from './edgeSlot'
import { touchSlopForHeight } from './style'
import { slot } from './slot'
import { takeValueAnchor } from './selectAnchor'
import { usePressBlock } from './pressArea'

/** subtle：次要文字操作（查看、收起、编辑），muted 字、悬停加深，不画底；float：浮在内容上（回到底部、告警「更多」），不透明底 + 浮层投影 */
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'plain' | 'subtle' | 'float' | 'destructive' | 'link' | 'accent'
/** xs 24 / sm 28（默认）/ md 32 / lg 36（component-standard.md §2）；inline 不占高也不留边距，嵌在一行字里的文字按钮（12pt） */
export type ButtonSize = 'inline' | 'xs' | 'sm' | 'md' | 'lg'
/**
 * 语义色调：warning 浅黄底深黄字（话后小记、要尽快处理的提醒动作）；destructive 配 primary 是红色实底（挂断），配其它变体同 variant="destructive"。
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
  /** 禁用后停止响应按压，并向读屏报告禁用状态。 */
  disabled?: boolean
  /** 提交中：文字前转 loader，期间不可再点（components.md Button「载」） */
  loading?: boolean
  /** loading 时替换 loader 的图标，拿到尺寸与颜色；占同一个图标槽，文字不移位。不传就是 loader */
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
  /** 悬停提示（文字按钮一般不需要；被禁用时说明原因可以用） */
  tooltip?: TooltipContent | null
  /** 快捷键，排在提示右侧 */
  shortcut?: string | null
  /** 控制展开的按钮（展开 / 收起）报给读屏的展开态 */
  expanded?: boolean
  /** 根节点（交还焦点用） */
  viewRef?: (node: ViewRef) => void
  /** 打开 / 按下态：它打开的菜单开着时底色常亮（component-standard.md §3 打开） */
  pressed?: boolean
  /** 按钮中展示的文字或自定义内容。 */
  children?: JSX.Element
}

/** components.md §1：主按钮跟品牌主色（ADR 0016）；危险是浅红底红字；link 给外部链接和信息卡里的轻量去处（「定位原话」），配 size="inline" */
const VARIANTS: Record<ButtonVariant, string> = {
  // 悬停照 reui cn-button-variant-*（components.md Button）
  // 手机用实心主色 primary-solid（深色下紫色皮肤是饱和色配白字，青色与中性皮肤是近白底配深字），桌面仍是 primary
  primary: TOUCH ? 'bg-primary-solid text-primary-solid-foreground' : 'bg-primary text-primary-foreground hover:bg-primary-hover',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover',
  // outline 是 macOS 的凸起按钮：不画 1pt 硬线，0.5pt 环 + 接触影（surface.ts raised）
  outline: `${RAISED_CLASS} ${RAISED_HOVER_CLASS} text-foreground`,
  ghost: 'text-foreground hover:bg-hover-tint active:bg-selected-tint',
  plain: 'text-foreground',
  subtle: 'text-muted-foreground hover:text-foreground',
  float: `${FLOAT_CONTROL_CLASS} text-popover-foreground`,
  destructive: 'bg-destructive/10 text-destructive-text hover:bg-destructive/20',
  // 静止就带下划线：中性主题下 brand-text 近黑，不画线时和 ghost 分不开（2026-11-26 组件交互评审）
  link: 'text-brand-text underline',
  // 「全部会话 ›」这类去处（macOS「显示全部」）：强调色常规字重，悬停不加底，按下变淡（textual）；不留水平内边距，字和箭头贴着内容右缘，
  // 箭头小一档、紧贴文字。悬停出灰底、加粗、箭头隔开是网页按钮的样子（2026-12-03 用户截图）
  accent: 'text-brand-text',
}

/**
 * 手机没有悬停：按下的反馈只靠缩放太弱（antd-mobile / Vant / Konsta 都是按下加深 8–10%），
 * 触控端给有底的变体补按下态底色，取各自悬停那一档；文字变体照旧 70% 透明度
 */
const TOUCH_ACTIVE: Partial<Record<ButtonVariant, string>> = {
  // 手机主按钮按下变暗（iOS）：不用 primary-hover，深色下那是更浅的紫，按到实心主色上会闪一下
  primary: 'active:opacity-80',
  secondary: 'active:bg-secondary-hover',
  outline: 'active:bg-raised-hover',
  destructive: 'active:bg-destructive/20',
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
 * 打开 / 按下态的底：比悬停再深一档常亮，打开浮层时和指针悬停分得开（component-standard §3；原先等于悬停档，2026-11-26 组件交互评审）。
 * NSH 的 hover 是替换底色，不能和静止底同时写，所以整串替换
 */
const PRESSED: Partial<Record<ButtonVariant, string>> = {
  secondary: 'bg-secondary-pressed text-secondary-foreground',
  outline: 'bg-raised-pressed text-foreground',
  ghost: 'bg-selected-tint text-foreground',
  accent: 'text-brand-text opacity-70',
  float: `${FLOAT_CONTROL_CLASS} bg-muted text-popover-foreground`,
}

/** 色调：solid 给 primary（实底），soft 给其余有底的变体；fg 是 loader / 图标色 */
const TONES: Record<Exclude<ButtonTone, 'danger'>, { solid: string; soft: string; solidFg: ColorToken; softFg: ColorToken }> = {
  warning: { solid: 'bg-warning/15 text-warning-text hover:bg-warning/25', soft: 'bg-warning/15 text-warning-text hover:bg-warning/25', solidFg: 'warning-text', softFg: 'warning-text' },
  // 手机危险实底用 destructive-solid：深色保持饱和红配白字，按下变暗
  destructive: TOUCH
    ? { solid: 'bg-destructive-solid text-destructive-solid-foreground active:opacity-80', soft: VARIANTS.destructive, solidFg: 'destructive-solid-foreground', softFg: 'destructive-text' }
    : { solid: 'bg-destructive text-destructive-foreground hover:bg-destructive-hover', soft: VARIANTS.destructive, solidFg: 'destructive-foreground', softFg: 'destructive-text' },
}
/** 旧名 danger 归到 destructive */
const toneOf = (props: ButtonProps) => (props.tone === 'danger' ? 'destructive' : props.tone)
/** 色调实底只有 destructive 有（warning 没有实底前景 token，退回浅底） */
const solidTone = (props: ButtonProps) => toneOf(props) === 'destructive' && (props.variant ?? 'secondary') === 'primary'
const toneClass = (props: ButtonProps) => { const tone = toneOf(props); return tone ? TONES[tone][solidTone(props) ? 'solid' : 'soft'] : undefined }
const toneFg = (props: ButtonProps): ColorToken | undefined => { const tone = toneOf(props); return tone ? TONES[tone][solidTone(props) ? 'solidFg' : 'softFg'] : undefined }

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

/** 文字按钮：链接、subtle（查看、收起、编辑这类次要文字操作）、行内尺寸。按下 70% 透明度，不缩放（ADR 0020） */
const textual = (props: ButtonProps) => props.variant === 'link' || props.variant === 'subtle' || props.variant === 'accent' || props.size === 'inline'
/** accent 去掉水平内边距、图文间距收到 2：尺寸档只留高度与字号 */
const sizeClass = (props: ButtonProps) => (props.variant === 'accent' && props.size !== 'inline' && !TOUCH ? `${SIZES[props.size ?? 'sm'].replace(/\bpx-\S+|\bgap-\S+/g, '')} gap-0.5` : SIZES[props.size ?? 'sm'])
/** accent 的行尾箭头小一档，跟着文字走，不和字等大 */
/** 文字后的图标：下拉箭头全库 12（component-standard.md §2）；accent 比按钮图标小一档 */
const trailingSize = (props: ButtonProps, size: number) =>
  props.trailingIcon === 'chevron-down' ? Math.min(12, size) : props.variant === 'accent' ? Math.max(10, size - 2) : size
/** 手机 inline 的可见高：caption 一行（12 / 16） */
const INLINE_TOUCH_LINE = 16
/** 静止没有底色的变体：放在内容边缘的槽位里时把贴边一侧的内边距挂出去（edgeSlot.ts） */
const BARE: readonly ButtonVariant[] = ['ghost', 'plain', 'subtle', 'link', 'accent']
/** 按下缩放只给命令按钮：弹浮层的触发器（给了 expanded）与文字按钮不缩放（motion.tsx PRESS） */
const scales = (props: ButtonProps) => props.expanded === undefined && !textual(props)

export function Button(props: ButtonProps) {
  // 在 DropdownMenu selectLike 的触发器里：把自己与宽报给菜单，浮层左沿贴着按钮（下拉对齐铁规）。
  // 只支持 xs–lg、非 accent 的按钮：inline、accent 没有左内边距，开发期提示并退回 align
  const offeredAnchor = takeValueAnchor()
  const unsupportedAnchor = offeredAnchor !== undefined && (props.size === 'inline' || props.variant === 'accent')
  if (unsupportedAnchor) console.warn('[nacre-ui] DropdownMenu selectLike 只支持 xs–lg 尺寸、非 accent 的 Button 触发器；这枚按钮退回 align')
  const valueAnchor = unsupportedAnchor ? undefined : offeredAnchor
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
  const iconColor = () => (props.loading ? undefined : props.iconColor) ?? toneFg(props) ?? SPINNER[props.variant ?? 'secondary']
  // getter：渲染函数只跑一次，在自己的 JSX 里读 size / color 才跟着尺寸与色调变
  const iconState = {
    get size() {
      return iconSize()
    },
    get color() {
      return iconColor()
    },
  }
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
  // 文字先判断有没有再放：读一次缓存，判断与渲染用同一份（slot.ts）
  const children = slot(() => props.children)
  const hasLabel = () => { const c = children(); return c !== undefined && c !== null && c !== '' }
  const label = (offset?: () => number | undefined) => (
    <Text
      testID={props.labelTestID}
      style={{ ...(offset ? { left: offset() } : {}), ...(valueAnchor ? { minWidth: valueAnchor.valueMinWidth() } : {}) }}
      class={props.size === 'inline' ? 'shrink min-w-0 truncate' : `shrink min-w-0 truncate tabular-nums ${props.variant === 'accent' ? '' : 'font-medium'} ${fieldLike() && !offset ? 'flex-1' : ''} ${props.labelClass ?? ''}`}
    >
      {children() as JSX.Element}
    </Text>
  )
  const leadIcon = () => (
    <>
      <If when={props.loading ? (props.loadingIcon ? undefined : 'loader') : typeof props.icon === 'string' ? props.icon : undefined}>
        {(name) => <Icon name={name()} size={iconSize()} color={iconColor()} />}
      </If>
      <If when={!props.loading && typeof props.icon === 'function'}>{(props.icon as IconRender)(iconState)}</If>
      <If when={props.loading && props.loadingIcon}>{props.loadingIcon!(iconState)}</If>
    </>
  )
  const block = usePressBlock(() => props.disabled === true || props.loading === true)
  const loadingContents = () => {
    const slotLeft = signal(0)
    const labelLeft = signal(0)
    const slotSize = () => renderedIconSize(iconSize())
    // 图标槽和行间距始终参与布局。空闲时把这段空间平分到文字两边；左对齐时全部留在行尾。
    const offset = () => props.loading ? undefined : (slotLeft() - labelLeft()) / (props.align === 'start' ? 1 : 2)
    return (
      <>
        <View accessible={false} style={{ width: slotSize(), height: slotSize() }} onLayout={(e) => slotLeft.set(e.bounds.origin.x)}>
          <If when={props.loading && !props.loadingIcon}><Icon name="loader" size={iconSize()} color={iconColor()} /></If>
          <If when={props.loading && props.loadingIcon}>{props.loadingIcon!(iconState)}</If>
        </View>
        <View class="shrink min-w-0" onLayout={(e) => labelLeft.set(e.bounds.origin.x)}>{label(offset)}</View>
        <If when={props.trailingIcon}>
          {(name) => <View style={{ left: offset() }}><Icon name={name()} size={iconSize()} color={iconColor()} /></View>}
        </If>
      </>
    )
  }
  return (
    <View
      role="button"
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel}
      disabled={props.disabled === true || props.loading === true}
      accessibilityState={{ busy: props.loading === true, ...(props.expanded === undefined ? {} : { expanded: props.expanded }), ...(props.pressed === undefined ? {} : { pressed: props.pressed }) }}
      hitSlop={TOUCH ? (props.size === 'inline' ? inlineSlop() : controlHitSlop(props.size ?? 'sm')) : undefined}
      tooltip={textTooltip(props.tooltip, 'bottom', props.shortcut)}
      // 提交中不走禁用的 40% 淡出：按钮还是「正在做这件事」，只是不能再点
      classList={{ 'disabled:opacity-40': props.loading !== true, 'disabled:opacity-70': props.loading === true }}
      ref={(node) => {
        block(node)
        props.viewRef?.(node)
        valueAnchor?.onTrigger(node)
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
      onPress={(e) => props.onPress?.(e)}
      style={{ ...PRESS_TRANSITION_STYLE, ...hang(), ...shadow()?.(), ...(fieldLike() ? { minWidth: valueAnchor!.fieldMinWidth() } : {}) }}
      focusVisibleStyle={shadow() ? { boxShadow: focusShadow(shadow()!().boxShadow) } : undefined}
      activeStyle={props.disabled || props.loading || !shadow() ? undefined : PRESSED_SHADOW[props.variant ?? 'secondary']?.()}
      class={`flex-row items-center ${props.align === 'start' ? 'justify-start' : 'justify-center'} ${props.round ? 'rounded-full' : RADII[props.size ?? 'sm']} ${TRANSITION.press} ${scales(props) ? PRESS : ''} ${textual(props) && !props.disabled && !props.loading ? 'active:opacity-70' : ''} ${FOCUS_RING} ${toneClass(props) ?? ((props.pressed && PRESSED[props.variant ?? 'secondary']) || VARIANTS[props.variant ?? 'secondary'])} ${TOUCH && !props.tone && !props.pressed ? TOUCH_ACTIVE[props.variant ?? 'secondary'] ?? '' : ''} ${sizeClass(props)} ${props.class ?? ''} ${props.variant === 'link' ? LINK_POINTER : POINTER}`}
    >
      <If when={'loading' in props && !props.icon && hasLabel()} else={<>
        {leadIcon()}
        <If when={hasLabel()}>{label()}</If>
        <If when={props.trailingIcon}>
          {(name) => (
            <If when={fieldLike()} else={<Icon name={name()} size={trailingSize(props, iconSize())} color={iconColor()} />}>
              <View testID={props.testID ? `${props.testID}-trailing` : undefined} class="shrink-0" onLayout={(e) => valueAnchor!.onTrail(e.bounds.origin.x, e.bounds.size.width)}>
                <Icon name={name()} size={trailingSize(props, iconSize())} color={iconColor()} />
              </View>
            </If>
          )}
        </If>
      </>}>
        {loadingContents()}
      </If>
    </View>
  )
}
