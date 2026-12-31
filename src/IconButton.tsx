import { TOUCH } from './textSize'
import { ACTION_RADIUS, controlHeight, controlHitSlop, controlIcon } from './controlMetrics'
import { useEdgeHang } from './edgeSlot'

/** 方形图标钮四周都补：可见 28 / 36 的钮点击区到 44 见方 */
function squareSlop(size: 'xs' | 'sm' | 'md' | 'lg') {
  const slop = controlHitSlop(size)
  return slop ? { ...slop, left: slop.top, right: slop.top } : undefined
}
import { View, createMotion, effect, reduceMotion, signal, untracked } from 'nsh'
import type { PressEvent, ViewRef } from 'nsh'
import type { ColorToken, IconName, IconRender } from './Icon'
import { FOCUS_OUTLINE, FOCUS_OUTLINE_INVERSE, IconSwap, MOTION, PRESS_ICON, POINTER } from './motion'
import { RenderedIcon } from './RenderedIcon'
import { actionTooltip } from './HelpTip'
import type { TooltipContent } from './HelpTip'
import { FLOAT_CONTROL_CLASS, floatShadow, pressedShadow, primaryShadow } from './surface'
import { PRESS_TRANSITION_STYLE, TRANSITION } from './motionTokens'
import { atRest } from './atRest'
import { useSurfaceFill } from './cardSurface'
import { noticeDot } from './noticeDot'
import { reportTriggerBusy } from './triggerBusy'
import { usePressBlock } from './pressArea'
import { buttonFocus } from './focusMemory'

export type IconButtonProps = {
  /** 库图标名，或自带图标的渲染函数（应用自己的图标集，拿到尺寸与颜色） */
  icon: IconName | IconRender
  /** 读屏名称，也是桌面端默认的悬停提示。 */
  label: string
  /** 自定义悬停提示（禁用原因、补充说明）。传 null 关闭提示，例如按钮打开的菜单正在显示时。 */
  tooltip?: TooltipContent | null
  /** 快捷键（`⌃⌘S`），在悬停提示里排在文案右侧、淡一档；不要拼进 label / tooltip */
  shortcut?: string | null
  /** 开着时底色常亮。图标换了由 IconSwap 交接，没换才播 MOTION.toggle，控制面板开合时不弹 */
  pressed?: boolean
  /** 开态换的图标（收藏 `star` → `star-filled`、置顶）：开关类图标钮开态用实心，不只靠换色（component-standard §15 D9） */
  pressedIcon?: IconName
  /** 控制展开的按钮（侧栏开合、右栏开合）报给读屏的展开态 */
  expanded?: boolean
  /** 不能按：淡到 40%，按下没有反应，不进 Tab 顺序；原因写进 `tooltip` */
  disabled?: boolean
  /** 进行中：图标换成转圈，不可再点（刷新） */
  loading?: boolean
  /** loading 时替换转圈的图标，拿到尺寸与颜色。不传就是转圈 */
  loadingIcon?: IconRender
  /** 图标的颜色，给了就一直是它；不给时跟着 `variant` 和按下状态走 */
  iconColor?: ColorToken
  /** 带按下事件（读修饰键：⌥ 点击） */
  onPress?: (event: PressEvent) => void
  /** 测试用的标识 */
  testID?: string
  /** 右上角 6pt 的提示点（有新结果待看，如导出完成），和图标隔一圈钮自己的底；`2xs` 上 4pt。不带数字，数字用 Badge */
  dot?: boolean
  /** 2xs / xs / sm（默认）/ md / lg：桌面 16 / 24 / 28 / 32 / 36，手机 20 / 28 / 36 / 44 / 50。手机小图标按钮向外补足 44pt 点击区 */
  size?: '2xs' | 'xs' | 'sm' | 'md' | 'lg'
  /** 给 false 就不进 Tab 顺序：工具栏里由方向键走的项、悬停才出现的钮 */
  focusable?: boolean
  /** 拿到这个按钮的节点，用来把焦点交还给它 */
  viewRef?: (node: ViewRef) => void
  /** 按完自己就收走的（删掉一行、清空、换层）：收走那一刻键盘焦点还在它上面，就交给这个，例如顶上来的那一行的删除钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点 */
  returnFocus?: () => { focus(): void } | undefined
  /** 得到焦点时调用 */
  onFocus?: () => void
  /** 失去焦点时调用 */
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
 * 命令按钮按下变底色并缩到 0.95（PRESS_ICON）；弹层触发器和行内小钮（2xs）只变底色。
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

/** 提示点的大小、外圈宽和离盒子右上角的距离：压着图标的右上角，圆钮上也不出边 */
const DOT: Record<NonNullable<IconButtonProps['size']>, { dot: number; gap: number; inset: number }> = {
  '2xs': { dot: 4, gap: 1, inset: TOUCH ? 3 : 2 },
  xs: { dot: 6, gap: 2, inset: 4 },
  sm: { dot: 6, gap: 2, inset: TOUCH ? 6 : 4 },
  md: { dot: 6, gap: 2, inset: TOUCH ? 9 : 5 },
  lg: { dot: 6, gap: 2, inset: TOUCH ? 11 : 6 },
}

export function IconButton(props: IconButtonProps) {
  const block = usePressBlock(() => disabled())
  const chrome = () => props.surface === 'chrome'
  const inverse = () => props.surface === 'inverse'
  const media = () => props.surface === 'media'
  const card = () => !chrome() && !inverse() && !media()
  const pressed = () => props.pressed === true
  const variant = () => props.variant ?? 'ghost'
  const ghost = () => variant() === 'ghost'
  const size = () => props.size ?? 'sm'
  reportTriggerBusy(() => props.loading === true, () => props.label)
  /** 调用方常把 loading 和 disabled 一起传，loading 优先：禁用的控件拿不住键盘焦点（组件标准「键盘焦点不能丢」） */
  const disabled = () => props.disabled === true && props.loading !== true
  const focus = buttonFocus(disabled, () => props.returnFocus)
  const inline = () => ghost() && size() === '2xs' && !media() && props.expanded === undefined
  const glyph = () => {
    const s = size()
    if (ghost() && media() && MEDIA_GLYPH[s]) return MEDIA_GLYPH[s]!
    return s === '2xs' ? (TOUCH ? 16 : 12) : controlIcon(s) + ICON_EXTRA[s]
  }
  const icon = () => props.loading ? props.loadingIcon || 'loader' : pressed() && props.pressedIcon ? props.pressedIcon : props.icon
  const named = () => { const now = icon(); return typeof now === 'string' ? now : undefined }
  const own = () => { const now = icon(); return !props.loading && typeof now === 'function' ? now : undefined }
  const drawn = ('loading' in props || 'pressedIcon' in props) && ('loadingIcon' in props || untracked(() => typeof props.icon === 'function'))
  // 在行尾槽位里且贴着右缘（edgeSlot.ts）：无底图标钮静止时看到的边是图标，盒子比图标多出的右半边挂出去
  const edgeHang = useEdgeHang()
  const hang = () => {
    if (!ghost() || !card()) return {}
    const box = size() === '2xs' ? (TOUCH ? 20 : 16) : controlHeight(size() as 'xs' | 'sm' | 'md' | 'lg')
    return edgeHang.style(Math.max(0, Math.floor((box - glyph()) / 2)))
  }
  // 无底图标钮悬停时图标从 muted-foreground 提到 foreground；图标是着色的图片，跟不了 hover: 类，用信号
  const hovered = signal(false)
  // 弹层触发器（给了 expanded）不播：打开弹层不是开关换态，和图标栏的通知、设置同一种反馈（2026-12-02 用户：工具箱与通知的点击不一样）
  // 调用方也会直接换 icon。图标变了只让 IconSwap 播，免得空心轮廓跟着缩
  const toggleMotion = createMotion()
  let lastPressed: boolean | undefined
  let lastIcon: IconButtonProps['icon'] | undefined
  let popping = false
  effect(() => {
    const now = props.pressed
    const next = icon()
    // 自己画的图标多半写在属性里，每取一次就是一个新函数：都是自己画的就当没换
    const same = next === lastIcon || (typeof next === 'function' && typeof lastIcon === 'function')
    const toggle = lastPressed !== undefined && now !== undefined && now !== lastPressed && same
    lastPressed = now
    lastIcon = next
    untracked(() => {
      if (!same && popping) toggleMotion.reset()
      // 上一下还没弹完又按：接着弹完，不从头再来一遍
      if (!toggle || popping || props.expanded !== undefined) return
      popping = true
      const end = () => { popping = false }
      toggleMotion.play(MOTION.toggle).then(end, end)
    })
  })
  /** 加载中、禁用时不响应悬停和按下（atRest.ts） */
  const still = () => props.loading === true || disabled()
  const settled = (own: string) => (still() ? atRest(own) : own)
  /** 窗口材质上的无底图标钮（顶栏）：按下只缩图标到 0.9、不缩整颗钮——与图标栏的项同一种按下反馈 */
  const chromeGlyphPress = () => ghost() && chrome() && !props.loading
  const scaleGlyph = () => chromeGlyphPress() && !reduceMotion()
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
  /** 自己的底：静止、悬停、按下；打开着停在按下那一档，和文字按钮一套（Button 的 OPEN）。手机没有悬停，次按钮按下取悬停那一档；主色实底弹的是底部面板，打开着保持原样 */
  const fill = (): string => {
    if (variant() === 'primary') {
      if (TOUCH) return disabled() ? 'bg-foreground/[0.06]' : 'bg-primary-solid active:bg-primary-solid-pressed'
      return pressed() ? 'bg-primary-pressed' : 'bg-primary hover:bg-primary-hover active:bg-primary-pressed'
    }
    if (variant() === 'secondary') {
      if (pressed()) return 'bg-secondary-pressed'
      return TOUCH ? 'bg-secondary active:bg-secondary-hover' : 'bg-secondary hover:bg-secondary-hover active:bg-secondary-pressed'
    }
    if (variant() === 'float') return pressed() ? 'bg-secondary-hover border border-foreground/10' : FLOAT_CONTROL_CLASS
    if (media()) return 'bg-foreground/55 hover:bg-foreground/70 active:bg-foreground/80'
    if (inverse()) return pressed() ? 'bg-primary-foreground/25' : 'hover:bg-primary-foreground/15 active:bg-primary-foreground/25'
    if (chrome()) return pressed() ? 'bg-chrome-press' : 'hover:bg-chrome-hover active:bg-chrome-press'
    return pressed() ? 'bg-selected-tint' : 'hover:bg-hover-tint active:bg-selected-tint'
  }
  const shape = () => (props.round === true || (ghost() && media()) ? 'rounded-full' : RADIUS[size()])
  const ground = useSurfaceFill()
  /** 提示点外圈的底：所在的面，再叠上钮自己的底，悬停、按下跟着换 */
  const dotGround = () => ground(ghost() && inverse() ? 'primary' : ghost() && chrome() ? 'chrome' : undefined)
  const dotFill = () => settled(fill()).split(' ').filter((name) => name.includes('bg-')).map((name) => name.replace(/^(hover|active):/, 'group-$1:')).join(' ')
  const dotBox = (grow: number) => {
    const { inset, dot } = DOT[size()]
    return { top: inset - grow, right: inset - grow, width: dot + grow * 2, height: dot + grow * 2 }
  }
  /** 品牌色的点在主色底和图片上看不见，换成图标那一色 */
  const dotColor = () => (variant() === 'primary' || (ghost() && inverse()) ? (TOUCH ? 'bg-primary-solid-foreground' : 'bg-primary-foreground') : ghost() && media() ? 'bg-background' : noticeDot(pressed(), !still()))
  const color = (): ColorToken => {
    if (props.iconColor) return props.iconColor
    // 手机主色钮禁用（发送钮没内容时）：iOS 是浅灰圆底 + 灰箭头，不是整块变淡
    if (variant() === 'primary' && TOUCH && disabled()) return 'text-tertiary'
    if (variant() === 'primary') return TOUCH ? 'primary-solid-foreground' : 'primary-foreground'
    if (variant() === 'secondary') return 'secondary-foreground'
    if (variant() === 'float') return 'foreground'
    if (inverse()) return 'primary-foreground'
    if (media()) return 'background'
    // 开关开着（pressed 且不是浮层触发器）：图标换选中标记色，除了 selected-tint 底再给一路指示（component-standard §3）；浮层触发器开着、悬停：foreground
    if (pressed()) return card() && props.expanded === undefined ? 'selection-indicator' : 'foreground'
    return hovered() && !disabled() && !props.loading ? 'foreground' : 'muted-foreground'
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
      accessibilityValue={focus.spoken()}
      tooltip={actionTooltip(props, true)}
      // 加载中只报 busy、忽略按下，不设 disabled；按完自己变灰的，焦点走开之前也不设（同 Button）
      disabled={focus.disabled()}
      focusable={props.focusable}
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
      hitSlop={size() === '2xs' ? (TOUCH ? 12 : 4) : TOUCH ? squareSlop(size() as 'xs' | 'sm' | 'md' | 'lg') : undefined}
      onPress={(e) => {
        if (props.loading || focus.held()) return
        props.onPress?.(e)
      }}
      onLayout={edgeHang.onLayout ? (e) => edgeHang.onLayout!(e.bounds) : undefined}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      style={{ ...PRESS_TRANSITION_STYLE, ...hang(), ...(variant() === 'primary' ? { boxShadow: pressed() ? pressedShadow('primary') : primaryShadow() } : variant() === 'float' ? { boxShadow: pressed() ? pressedShadow('raised') : floatShadow() } : {}) }}
      activeStyle={disabled() || props.loading ? undefined : variant() === 'primary' ? { boxShadow: pressedShadow('primary') } : variant() === 'float' ? { boxShadow: pressedShadow('raised') } : undefined}
      class={`${settled(`group relative items-center justify-center ${TRANSITION.press} ${!inline() && props.expanded === undefined && !chromeGlyphPress() ? PRESS_ICON : ''} ${ghost() && inverse() ? FOCUS_OUTLINE_INVERSE : FOCUS_OUTLINE} ${BOX[size()]} ${shape()}`)} ${props.class ?? ''} ${settled(fill())} ${POINTER}`}
      classList={{ 'disabled:opacity-40': !(touchPrimary() && disabled()), 'opacity-40': focus.held() }}
    >
      <View testID={props.testID ? `${props.testID}-glyph` : undefined} style={toggleMotion.style}>
        <View class={scaleGlyph() ? `${TRANSITION.state} group-active:scale-90` : ''} style={scaleGlyph() ? { transitionProperty: 'transform' } : undefined}>
          <If when={drawn} else={<If when={named()} else={(props.icon as IconRender)(iconState)}>{(name) => <IconSwap name={name()} size={glyph()} color={color()} />}</If>}>
            {/* 有应用自己画的图标：三样叠在同一格里交接 */}
            <View accessible={false}>
              <IconSwap name={named()} size={glyph()} color={color()} />
              <RenderedIcon draw={own()} state={iconState} />
              <RenderedIcon draw={props.loading ? props.loadingIcon : undefined} state={iconState} silent />
            </View>
          </If>
        </View>
      </View>
      <If when={props.dot}>
        <If when={!(ghost() && media())}>
          {/* 外圈按钮的形状裁：圆钮上它会鼓出边外 */}
          <View class={`absolute inset-0 overflow-hidden ${shape()}`} style={{ pointerEvents: 'none' }}>
            <View class="absolute rounded-full overflow-hidden" style={{ ...dotBox(DOT[size()].gap), ...dotGround() }}>
              <View class={`absolute inset-0 ${TRANSITION.color} ${dotFill()}`} />
            </View>
          </View>
        </If>
        <View testID={props.testID ? `${props.testID}-dot` : undefined} class={`absolute rounded-full ${dotColor()}`} style={{ ...dotBox(0), pointerEvents: 'none' }} />
      </If>
      {/* 压在图片上（media）：环和钮之间那道 1pt 细缝里露的是图片，填成 background，双色环在任何图片上都看得见（同 MediaButton；单色 ring 在中灰图上只有 1.4:1） */}
      <If when={ghost() && media()}>
        <View class="absolute -inset-px rounded-full border border-background opacity-0 group-focus-visible:opacity-100" style={{ pointerEvents: 'none' }} />
      </If>
    </View>
  )
}
