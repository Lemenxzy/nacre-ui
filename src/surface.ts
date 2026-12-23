import { colorScheme, platform, signal, token, untracked } from 'nsh'
import type { ResizeHandleContext, ResizeHandleState } from 'nsh/base'
import { TRANSITION } from './motionTokens'
import { TOUCH } from './textSize'
import { touchPageOverride } from './touch/page'

/**
 * 看板指标卡、图表卡的触控默认表面（ADR 0009）。Card 和 StatCard 的圆角由 tileRadius() 跟随控件，触控默认 18。
 * 浅色：白卡放在 `plane` 上，不画线，0.5pt 发丝环 + 近处一层接触影 + 远处一层软投影；
 * 深色：投影看不见，`card` 比 `plane` 亮一档，加 1pt 亮边，上沿 1pt 内高光（光从上方来）。
 * 1pt 边框两种外观都在（浅色透明），选中态换描边色时不挪版面。
 * 投影、描边、底色必须在同一个 View 上（macOS 只有不透明底色能盖住盒内阴影）。
 */
export const TILE_SURFACE = TOUCH ? 'border border-transparent bg-card dark:border-foreground/10' : 'border border-border bg-card'
/**
 * 桌面（ADR 0028，参照 Panelo dashboard-pages-16 的 panel）：平面板——card 底 + 1pt border/70 发丝边，圆角 14，**不加投影、不加渐变**；
 * 层级靠线与留白，长时间看不累。手机仍是上面那套投影小卡（ADR 0009），本次只改桌面
 */
export const TILE_CLASS = TOUCH ? `rounded-2xl ${TILE_SURFACE}` : `rounded-xl ${TILE_SURFACE}`

const LIGHT_REST = '0 0 0 0.5px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.05), 0 10px 24px -10px rgba(20,30,40,0.13)'
const LIGHT_LIFTED = '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 4px rgba(0,0,0,0.06), 0 16px 32px -12px rgba(20,30,40,0.20)'
const DARK_REST = 'inset 0 1px 0 rgba(255,255,255,0.05)'
const DARK_LIFTED = 'inset 0 1px 0 rgba(255,255,255,0.08), 0 10px 24px -8px rgba(0,0,0,0.6)'

/** 小卡的投影；`lifted` 是可点小卡悬停时浮起的那一档（再配 `-translate-y-px`） */
/**
 * 表面种子（style.ts SurfaceSeed）：组件的阴影在运行时读它，setTheme 改不到写死的阴影串，所以单独一个信号。
 * lit：边 6%、顶部 0.5pt 内高光、深色顶部内发光、一层柔影；悬停不换阴影（ADR 0017）
 */
const surfaceSeed = signal<'standard' | 'lit'>('standard')
export function setSurface(seed: 'standard' | 'lit'): void {
  surfaceSeed.set(seed)
}
export const getSurface = (): 'standard' | 'lit' => surfaceSeed()

const LIT_LIGHT = 'inset 0 0.5px 0 rgba(255,255,255,0.85)'
const LIT_DARK = 'inset 0 0.5px 0 rgba(255,255,255,0.06), inset 0 6px 12px rgba(255,255,255,0.025)'
const LIT_EDGE = { light: 'rgba(0,0,0,0.06)', dark: 'rgba(255,255,255,0.06)' }

/** outline 卡在 lit 下：只加弱顶部内高光，边降到 6%；standard 下为空 */
export function outlineCardStyle(): Record<string, string> {
  if (surfaceSeed() !== 'lit') return {}
  const dark = colorScheme() === 'dark'
  return { boxShadow: dark ? 'inset 0 0.5px 0 rgba(255,255,255,0.06)' : 'inset 0 0.5px 0 rgba(255,255,255,0.85)', borderColor: dark ? LIT_EDGE.dark : LIT_EDGE.light }
}

// 手机数据页使用轻量单层外投影。系统玻璃在 glassControlStyle 提前返回。
function pageShadow(kind: 'tile' | 'float') {
  const blur = touchPageOverride(kind === 'tile' ? 'm-tile-shadow' : 'm-float-shadow')
  if (blur === undefined) return undefined
  if (!blur) return 'none'
  const dark = colorScheme() === 'dark'
  const color = kind === 'tile'
    ? dark ? 'rgba(0,0,0,0.16)' : 'rgba(43,62,92,0.08)'
    : dark ? 'rgba(0,0,0,0.33)' : 'rgba(43,62,92,0.14)'
  return `0 2px ${blur}px 0 ${color}`
}

export function tileShadow(lifted = false): string {
  if (!TOUCH) return 'none'
  const shadow = pageShadow('tile')
  if (surfaceSeed() === 'lit') {
    // 光照主题保留内高光，调节投影只改变外侧的柔影。
    const dark = colorScheme() === 'dark'
    const inset = dark ? LIT_DARK : LIT_LIGHT
    const outer = shadow ?? (dark ? '0 8px 20px -8px rgba(0,0,0,0.24)' : '0 8px 20px -8px rgba(0,0,0,0.08)')
    return outer === 'none' ? inset : inset + ', ' + outer
  }
  if (shadow) return shadow
  if (colorScheme() === 'dark') return lifted ? DARK_LIFTED : DARK_REST
  return lifted ? LIGHT_LIFTED : LIGHT_REST
}

/**
 * 小卡的整套面：投影 + 上亮下暗的竖向渐变（参考视频：深色小卡顶 #1a191c → 底 #141316，光从上方来）。
 * 浅色渐变只差 2%（白 → #fafafb），读成纸面的受光，不读成灰；深色差一档，配上沿 1pt 高光。
 */
export function tileStyle(lifted = false): Record<string, string> {
  // 桌面平面板：只有类名里的发丝边，内联不叠投影与渐变（ADR 0028）
  if (!TOUCH) return { boxShadow: 'none' }
  const boxShadow = tileShadow(lifted)
  if (surfaceSeed() !== 'lit' && touchPageOverride('m-tile-shadow') !== undefined) return { boxShadow }
  return {
    boxShadow,
    ...(surfaceSeed() === 'lit' ? { borderColor: colorScheme() === 'dark' ? LIT_EDGE.dark : LIT_EDGE.light } : {}),
    // 渐变两端走 token（tile-top / tile-bottom）：换主题时跟着变，不写死颜色（ADR 0014）
    backgroundImage: `linear-gradient(180deg, ${token('tile-top') as string} 0%, ${token('tile-bottom') as string} 100%)`,
  }
}

/**
 * 浮层（菜单、下拉、组合框、弹出卡片、Toast）的形状：1pt 发丝描边 + 圆角，**浮层圆角只在这里定**——桌面外圆角 10（rounded-lg）、
 * 内容行内缩 4、行圆角 8（ADR 0027 §3，Panelo 的 popover / menu）；手机外圆角 14（rounded-xl）、内缩 6，同心 14 − 6 = 8。
 * 面（底色与投影）由 `floatStyle()` 给：桌面实底 `popover` + 两层近影（ADR 0028 第 9 条 B）；手机玻璃 `popover-glass` + 背景模糊、
 * 投影更远更软、上沿 0.5pt 高光（光从上方来）。FloatSurface、Popover 与 FloatingLayer 的 glass 面都取这一份，不另写圆角；
 * FloatingLayer 的 compact（工具条小浮层，`rounded-md` 8）与 panel（对话框档，`OVERLAY_CLASS` 14）不是这一档
 */
export const FLOAT_CLASS = TOUCH ? 'rounded-xl border border-foreground/10 overflow-hidden' : 'rounded-lg border border-foreground/10 overflow-hidden'
/** 浮层里行与行区的内缩：桌面 4（Panelo p-1），手机 6 */
export const FLOAT_INSET = TOUCH ? 'p-1.5' : 'p-1'

const FLOAT_LIGHT = 'inset 0 0.5px 0 rgba(255,255,255,0.7), 0 0 0 0.5px rgba(0,0,0,0.04), 0 2px 6px rgba(0,0,0,0.05), 0 16px 40px -12px rgba(0,0,0,0.22)'
const FLOAT_DARK = 'inset 0 0.5px 0 rgba(255,255,255,0.10), 0 2px 6px rgba(0,0,0,0.30), 0 16px 40px -12px rgba(0,0,0,0.70)'

/** 浮在内容上的按钮（图片两侧切换、回到底部、告警「更多」）：不透明 popover 底 + 0.5pt 环，投影走 floatShadow()；Button / IconButton 的 variant="float" */
export const FLOAT_CONTROL_CLASS = 'bg-popover border border-foreground/10 hover:bg-muted active:bg-secondary-hover'

/** 只要浮层的投影（带悬停底色的圆形浮钮：内联底色会盖掉 hover: 类） */
export function floatShadow(): string {
  return pageShadow('float') ?? (colorScheme() === 'dark' ? FLOAT_DARK : FLOAT_LIGHT)
}

/** 浮层玻璃的背景模糊（浮层、手机玻璃条共用一份） */
const GLASS_BACKDROP = 'blur(24px) saturate(180%)'

/** 桌面浮层的实底投影（ADR 0028 第 9 条 B）：近处一层托起 + 中距一层软影，不要玻璃的上沿高光；比卡片高一档、比对话框低一档 */
// Panelo shadow-md：两层近影，最远 6px 模糊；深色同形加深
const SOLID_FLOAT_LIGHT = '0 2px 4px -1px rgba(0,0,0,0.06), 0 4px 6px -1px rgba(0,0,0,0.10)'
const SOLID_FLOAT_DARK = '0 2px 4px -1px rgba(0,0,0,0.30), 0 4px 6px -1px rgba(0,0,0,0.40)'

/**
 * 浮层的面。桌面一律**实底**（ADR 0028 第 9 条 B，参照 Panelo 的 popover：不透明底 + 发丝环 + 投影）：整族浮层一种表面、字永远清楚，
 * 也省掉每帧的背景模糊（120fps 门槛）。手机仍是玻璃（半透明 `popover-glass` + 模糊）；`solid` 让手机也用实底（日历这类大块内容）
 */
export function floatStyle(solid = false): Record<string, string> {
  if (!TOUCH) return { backgroundColor: token('popover') as string, boxShadow: colorScheme() === 'dark' ? SOLID_FLOAT_DARK : SOLID_FLOAT_LIGHT }
  return {
    backgroundColor: token(solid ? 'popover' : 'popover-glass') as string,
    backdropFilter: GLASS_BACKDROP,
    boxShadow: floatShadow(),
  }
}
/**
 * 手机上浮在内容上的玻璃控件（底部 tab 胶囊、输入胶囊、「+」圆钮）：iOS 26 起是系统 Liquid Glass，更早的系统退回
 * `floatStyle()` 的半透明底 + 背景模糊；投影同浮层一档。配 `ios={{ backdropMaterial: 'regular' }}` 与 `FLOAT_RING_CLASS`
 */
export function glassControlStyle(): Record<string, string> {
  // 系统玻璃上不能再铺 popover-glass：72% 的底色叠在 Liquid Glass 上面，整块成了奶白的实心胶囊，透不出底下的内容
  if (NATIVE_GLASS) return { glassEffect: 'regular' }
  return { ...floatStyle(), glassEffect: 'regular' }
}
/** iOS 26 起系统画 Liquid Glass（自带边缘高光与投影）；更早的系统和其他平台退回半透明底 + 背景模糊 */
const NATIVE_GLASS = platform.os === 'ios' && Number.parseFloat(platform.version) >= 26
/**
 * 玻璃控件里的选中块（底部 tab 胶囊的选中格）：iOS 26 起是叠在胶囊玻璃上的一块 clear Liquid Glass 透镜，带一点前景色调
 * 和胶囊分开；更早的系统和其他平台退回前景色 7% 的实底。配 `rounded-full`
 */
export function glassLensStyle(): Record<string, string> {
  const tint = colorScheme() === 'dark' ? LENS_DARK : LENS_LIGHT
  if (NATIVE_GLASS) return { glassEffect: 'clear', glassTintColor: tint }
  return { backgroundColor: tint }
}
const LENS_LIGHT = 'rgba(0,0,0,0.07)'
const LENS_DARK = 'rgba(255,255,255,0.07)'
/** 玻璃控件的 0.5pt 环（圆角由调用方给）；系统玻璃自带边缘，不再叠一圈 */
export const FLOAT_RING_CLASS = NATIVE_GLASS ? '' : 'border border-foreground/10'

/**
 * 手机上通栏的玻璃条（消息页顶栏、列表页吸顶区）：半透明 `popover-glass` + 背景模糊，不画分隔线也不投影，
 * 内容从底下滚过去时自己就分出层次。配 `ios={{ backdropMaterial: 'regular' }}`（最薄的材质压不住底下的字）
 */
export function glassBarStyle(): Record<string, string> {
  return { backgroundColor: token('popover-glass') as string, backdropFilter: GLASS_BACKDROP }
}

/**
 * 手机顶部的滚动边缘（iOS 26 的 scroll edge effect）：不画通栏底，内容从浮动玻璃胶囊底下滚过去时，顶上那一截模糊 + 淡淡铺底色，
 * 到 `solidUntil`（0–1，占这块高度的比例）以下渐隐成透明。铺在胶囊后面、绝对定位盖住状态栏到胶囊下沿；不接触摸（pointerEvents: none）
 */
export function scrollEdgeStyle(solidUntil = 0.5): Record<string, string> {
  const stop = `${Math.round(Math.min(1, Math.max(0, solidUntil)) * 100)}%`
  return {
    backgroundColor: token('popover-glass') as string,
    backdropFilter: GLASS_BACKDROP,
    maskImage: `linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) ${stop}, rgba(0,0,0,0) 100%)`,
    pointerEvents: 'none',
  }
}

// 单层向下的软影，负扩散收掉两侧，不再叠分界线（组件标准 §6「浮起用投影，分隔用 border，二者不叠」）。
// 浅色同 Whale 的 shadow-scroll-below（DESIGN.md「吸顶」）；深色同形，黑影加深到 50% 才看得出
const STUCK_LIGHT = '0 4px 8px -4px rgba(0,0,0,0.10)'
const STUCK_DARK = '0 4px 8px -4px rgba(0,0,0,0.50)'

/**
 * 吸顶组头（列表里按天分组的日期头）钉在顶部、内容从它下面滚过时的投影：交代「这层浮在内容上」，不和第一行合在一起。单层软影，不带分界线。
 * 只在吸住时给，组头停在原位时不画（不然每组之间都多一道影）。配组头自身的不透明底
 */
export function stuckShadow(): string {
  return colorScheme() === 'dark' ? STUCK_DARK : STUCK_LIGHT
}

const TRAY_LIGHT = '0 -0.5px 0 rgba(0,0,0,0.06), 0 -12px 32px -12px rgba(0,0,0,0.16)'
const TRAY_DARK = '0 -0.5px 0 rgba(255,255,255,0.08), 0 -12px 32px -12px rgba(0,0,0,0.60)'

/** 手机底部托盘（输入行展开「+」/ 表情面板时整块升起的圆角抽屉）：向上的柔和投影 + 上沿 0.5pt 分界，配 `rounded-t-[28px] bg-plane dark:bg-card` */
export function trayShadow(): string {
  return colorScheme() === 'dark' ? TRAY_DARK : TRAY_LIGHT
}


/**
 * 提示的面（2026-12-02 用户：纯黑太重、不像 macOS）：`tooltip` 底——浅色是略透明的深灰，深色是比浮层亮一档的中性灰，
 * 深色加一圈 0.5pt 白 12% 的发丝环交代边缘（深灰压在深色内容上会糊在一起）；不加投影。字用 `tooltip-foreground`（TOOLTIP_TEXT_CLASS）
 */
export function tipStyle(): Record<string, string> {
  return { backgroundColor: token('tooltip') as string, ...(colorScheme() === 'dark' ? { boxShadow: '0 0 0 0.5px rgba(255,255,255,0.12)' } : {}) }
}

/**
 * 有遮罩的模态对话框：不透明 `popover`（里面要长时间读写，底色不随背后内容变），圆角 14（ADR 0027 §3），最远的一档投影：单层远影，不加上沿高光。
 * 层级：plane → tile → float → overlay。
 */
export const OVERLAY_CLASS = 'rounded-xl bg-popover border border-foreground/10'

const OVERLAY_LIGHT = '0 25px 50px -12px rgba(0,0,0,0.25)'
const OVERLAY_DARK = '0 25px 50px -12px rgba(0,0,0,0.70)'

export function overlayStyle(): Record<string, string> {
  return { boxShadow: colorScheme() === 'dark' ? OVERLAY_DARK : OVERLAY_LIGHT }
}

/*
 * 线的体系（全库只有这一套，2026-12-01）。粗细只有两种：1pt（所有静止的线）和 1.5pt（键盘焦点环、选中的强调边）；输入框聚焦另有 2pt 的淡光晕。
 *
 *   角色            颜色 token / 值                         用在哪
 *   结构线          border（浅 #e5e5e5，深 白 10%）          区域分隔、卡片与小卡的边、表格行线与列线、工具栏与页签栏底线、Divider、侧栏卡环
 *   控件线          input（浅同 border，深 白 15%）          输入框、选择框、搜索框、勾选框、单选圈；白底按钮、选择框、分段选中块的环取同一明度（黑 10% / 白 15%）
 *   浮层边          foreground/10                            菜单、浮层、提示、对话框、Toast、抽屉、浮钮
 *   强调边          foreground / primary                     选中的卡片与缩略图、勾选后的框
 *   出错            destructive                              出错的字段
 *   焦点            ring（输入框是 border-ring + ring/20 光晕）  键盘焦点
 *   图形标记        control-border                           滑条滑块、时间线空心点这类要 3:1 的小图形，不是线
 *
 * 浅色下前三种在白底上是同一个明度（约黑 10%），所以整屏的线是一个轻重；深色下控件线比结构线亮一档，输入框从卡面上分得出来。
 * 不写 border/70、border/60、foreground/[0.08] 这类近似值：要更轻就不画线，要更重就换角色。
 */
/*
 * 控件的立体（不是表面层级，是控件自己的凸凹，照 macOS 控件）：
 * raised：凸起的按钮、分段选中块、下拉触发器——1pt 发丝环（border 的 80%）+ 一层 0 1 2 5% 的近影，不加上沿高光（ADR 0027 §3，Panelo dashboard-pages-9 的白底按钮）；
 * 输入框——见下面 FIELD_*：四边同色描边（不用内阴影：box-shadow 会盖掉聚焦光晕；不用上沿换色：圆角会丢）；
 * primary：主按钮——平的色块 + 一层近影，不加上沿高光（dp-9：高光在深色下尤其重）。
 * 深色投影看不见：raised 换成上沿亮边。
 */
const RAISED_LIGHT = '0 0 0 1px rgba(0,0,0,0.10), 0 1px 2px rgba(0,0,0,0.05)'
// 深色外圈 1pt 12% 白：0.5pt 10% 时凸起（描边按钮）与平的次按钮底只差一档、几乎分不开（评分 B9）
const RAISED_DARK = '0 0 0 1px rgba(255,255,255,0.15), 0 1px 2px rgba(0,0,0,0.3)'
const PRIMARY_LIGHT = '0 1px 2px rgba(0,0,0,0.10)'
const PRIMARY_DARK = '0 1px 2px rgba(0,0,0,0.3)'

/**
 * 按下：只把外投影收掉（凸起的留发丝环），不换内阴影；「按进去」由 PRESS 的缩放与底色变深交代（dp-9）。
 * 只给带投影的控件（主按钮、凸起、浮钮）用，配 `activeStyle`
 */
const PRIMARY_PRESSED_LIGHT = '0 0 0 0 rgba(0,0,0,0)'
const PRIMARY_PRESSED_DARK = '0 0 0 0 rgba(0,0,0,0)'
const RAISED_PRESSED_LIGHT = '0 0 0 1px rgba(0,0,0,0.10)'
const RAISED_PRESSED_DARK = '0 0 0 1px rgba(255,255,255,0.15)'

export function pressedShadow(kind: 'primary' | 'raised'): string {
  const dark = colorScheme() === 'dark'
  if (kind === 'primary') return dark ? PRIMARY_PRESSED_DARK : PRIMARY_PRESSED_LIGHT
  return dark ? RAISED_PRESSED_DARK : RAISED_PRESSED_LIGHT
}

export function raisedShadow(): string {
  return colorScheme() === 'dark' ? RAISED_DARK : RAISED_LIGHT
}
/** 选中块：白底 + 1pt 发丝环 + 一层近影（Panelo 分段：bg-card shadow-xs ring-1）；深色只留环。键盘内环由页签绘制。 */
const SEGMENTED_LIGHT = '0 0 0 1px rgba(0,0,0,0.10), 0 1px 2px rgba(0,0,0,0.05)'
const SEGMENTED_DARK = '0 0 0 1px rgba(255,255,255,0.15)'
export function segmentedShadow(): string {
  return colorScheme() === 'dark' ? SEGMENTED_DARK : SEGMENTED_LIGHT
}
export function primaryShadow(): string {
  return colorScheme() === 'dark' ? PRIMARY_DARK : PRIMARY_LIGHT
}
/**
 * 带内联投影的控件（主按钮、凸起、浮钮）的键盘焦点：内联 boxShadow 会盖掉 Tailwind 的 ring（同是 box-shadow），
 * 焦点环必须拼进同一条 boxShadow，配 `focusVisibleStyle` 用（评分系列 B 第三轮：这些控件 Tab 过去看不到焦点环）
 */
export function focusShadow(shadow: string): string {
  return `0 0 0 1.5px ${token('ring') as string}, ${shadow}`
}

/** 业务高亮的底色：从别处定位到某一行、某张卡时的短暂闪烁，或勾选中的卡；和选中同一档淡色，何时去掉由调用方定 */
export const HIGHLIGHT_TINT_CLASS = 'bg-selected-tint'

/** 分栏拖动条里的指示线（`ResizablePanelGroup` 的 `handleClass`）：始终是栏边界那根 1pt 发丝线，「能拖」交给居中的小胶囊（`splitThumbClass`） */
export const SPLIT_HANDLE_CLASS = 'w-px bg-border'

/**
 * 拖动把手的灰色小胶囊，照 macOS / iPadOS 的分栏 grip：4pt 粗、圆角满、中性灰，静止不显示；
 * 悬停 24、按下 32、拖动 48 逐级变长，长度与颜色随 TRANSITION.state 渐变（2026-12-10 用户嫌整条品牌色长线难看）。
 * 长度用 scale-y 缩放固定 48 高的胶囊：过渡只走颜色、透明度、变换，改 h-* 是硬切
 */
const GRIP = `w-1 h-12 rounded-full ${TRANSITION.state}`
const GRIP_STATE: Record<ResizeHandleState, string> = {
  idle: 'scale-y-0 opacity-0 bg-control-border',
  hovered: 'scale-y-50 bg-control-border',
  pressed: 'scale-y-[0.667] bg-muted-foreground',
  dragging: 'scale-y-100 bg-muted-foreground',
}

/** 自己接指针的把手（知道自己处在哪一态）里的胶囊，竖放；横线上的把手自己转 90° */
export function splitGripClass(state: ResizeHandleState): string {
  return `${GRIP} ${GRIP_STATE[state]}`
}

/**
 * `ResizablePanelGroup` 的 `handleThumbClass`：悬停、按下靠拖动带的 group-hover / group-active，各把手各自响应；
 * group-active 分不出按下与拖动，拖动由 `renderHandle` 报的状态传进来（同一时刻只有被拖的那根处在 active）。
 * 横向分栏的胶囊由 NSH 转成横放，一个类名两个方向通用
 */
export function splitThumbClass(dragging: boolean): string {
  const active = dragging ? 'group-active:scale-y-100' : 'group-active:scale-y-[0.667]'
  return `${GRIP} ${GRIP_STATE.idle} group-hover:scale-y-50 group-hover:opacity-100 group-active:opacity-100 group-active:bg-muted-foreground ${active}`
}

/** 分栏组里有没有把手在拖：在 `renderHandle` 里调 `track`，`dragging()` 交给 `splitThumbClass` */
export function createSplitDrag(): { dragging: () => boolean; track: (handle: ResizeHandleContext) => void } {
  const index = signal<number | null>(null)
  return {
    dragging: () => index() !== null,
    track(handle) {
      if (handle.state === 'dragging') index.set(handle.index)
      else if (untracked(index) === handle.index) index.set(null)
    },
  }
}

/** 凸起控件的底与环：白（深色亮一档）、无 1pt 硬线；配 `style={{ boxShadow: raisedShadow() }}` */
export const RAISED_CLASS = 'bg-raised'
/** 凸起控件的悬停（不透明 token，深浅自动翻转） */
export const RAISED_HOVER_CLASS = 'hover:bg-raised-hover'

/*
 * 输入类控件的框：1pt `input` 描边（ADR 0027：和卡片、白底按钮、选择框同一条浅线——同屏的边界只有一种轻重，不再是 3:1 的深灰框）（四边同色：NSH 圆角边框四边颜色不同时圆角画不出来）、field 底；聚焦时描边换成 `ring`（点缀色）+ 2pt 20% 光晕。
 * 圆角取 r-control-sm（结构 token，ADR 0015，随圆角种子变）。FIELD_INPUT 给直接是 <Input> 的；FIELD_BOX 给里面套着 Input 的外框（用 focus-within）。出错态由调用方换描边色，所以有出错态的用 *_BASE（不带描边色）。
 */
const FIELD_FOCUS = 'focus:border-ring focus:ring-2 focus:ring-ring/20'
const FIELD_FOCUS_WITHIN = 'focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20'
/**
 * 手机端的输入框是「井」：浅灰实底（muted）、静止时描边透明，聚焦才换回 field 底 + 点缀色描边与光晕
 * （iOS 搜索栏与表单、antd-mobile、Vant、Material filled 的共同做法；桌面那种 1pt 深灰框在手机上显得重，2026-11-27 手机组件评审）。
 * 标签在框外、占位文字在框内，组件身份不靠描边识别；出错仍是红描边。
 */
const FIELD_FILL = TOUCH ? 'bg-muted focus-within:bg-field' : 'bg-field'
const FIELD_FILL_INPUT = TOUCH ? 'bg-muted focus:bg-field' : 'bg-field'
/** 静止描边色：桌面 input（与卡片边同一条浅线），手机透明（实底已经交代出框） */
export const FIELD_IDLE_BORDER = TOUCH ? 'border-transparent' : 'border-input'
export const FIELD_INPUT = `rounded-(--r-control-sm) border ${FIELD_IDLE_BORDER} ${FIELD_FILL_INPUT} ${TRANSITION.color} ${FIELD_FOCUS}`
export const FIELD_BOX = `rounded-(--r-control-sm) border ${FIELD_IDLE_BORDER} ${FIELD_FILL} ${TRANSITION.color} ${FIELD_FOCUS_WITHIN}`
export const FIELD_INPUT_BASE = `rounded-(--r-control-sm) border ${FIELD_FILL_INPUT} ${TRANSITION.field} focus:ring-2 focus:ring-ring/20`
export const FIELD_BOX_BASE = `rounded-(--r-control-sm) border ${FIELD_FILL} ${TRANSITION.field} focus-within:ring-2 focus-within:ring-ring/20`
/** 框的形状与聚焦光晕，不含圆角与边色：TextField 按高度取圆角（≤ 28 → 8，≥ 32 → 10）、按 invalid 取边色与光晕色 */
export const FIELD_BOX_BASE_SHAPE = `border ${FIELD_FILL} ${TRANSITION.color} focus-within:ring-2`

/**
 * token 颜色换成带透明度的 rgba（box-shadow 里用）：token 返回 `#rrggbb` / `#rrggbbaa`，直接拼透明度后缀成 10 位 hex
 * NSH 会整条拒收 boxShadow（评分系列 B 第六轮），所以在这里换算
 */
export function withAlpha(color: string, alpha: number): string {
  const hex = color.replace('#', '')
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hex)) return color
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return `rgba(${r},${g},${b},${alpha})`
}

/**
 * 出错控件聚焦时的外环：2pt、destructive 65%。实色红环叠红边太刺眼（2026-11-24 用户），25% 光晕对底只有 1.5:1、
 * 聚焦看不出（评分系列 B 第七轮，WCAG 1.4.11）；65% 浅底约 3.4:1、深底约 3.1:1
 */
export const INVALID_HALO_ALPHA = 0.65

/**
 * 两个 token 颜色按比例混成实色（sRGB，同「top 以 amount 不透明度叠在 base 上」的结果）：要淡底又不想靠半透明叠色时用
 * （NSH 读不到系统的「减少透明度」，FINDINGS #158）。认不出的格式原样返回 base
 */
export function mixHex(base: string, top: string, amount: number): string {
  const parse = (c: string) => {
    const hex = c.replace('#', '')
    return /^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hex) ? [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) : undefined
  }
  const a = parse(base)
  const b = parse(top)
  if (!a || !b) return base
  return `#${a.map((v, i) => Math.round(v * (1 - amount) + b[i] * amount).toString(16).padStart(2, '0')).join('')}`
}
