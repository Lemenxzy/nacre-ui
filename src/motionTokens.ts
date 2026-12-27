/**
 * 动效 token 与语义配方（ADR 0019，tokens.md §7）。纯数据，不依赖 nsh：组件选「语义配方」，不自己写时长、曲线、弹簧。
 *
 * 五类语法（四端统一）：
 * - presence 出现 / 消失：一个对象进入或离开界面（浮层、Toast、徽标）
 * - morph 变形：同一个对象改几何形态，内容不缩放。现在没有组件用（账号菜单 2026-11-24 改成直接出现、收起淡出，ADR 0020）
 * - swap 换内容：同一位置换内容身份（层级切换、分段内容）
 * - move 移动：同一个对象换位置或给别人让位（选中块、列表补位）；子类「跟手 → 释放收敛」见 DRAG_CONTRACT
 * - feedback 反馈：确认输入、表达交互状态（按下、悬停、焦点）
 *
 * 分层：语义配方 → 平台参数（现在只有 macOS 校准过）→ 能力与用户偏好（减少动态效果最高优先）。
 * iOS / Android / Windows 的原生导航、sheet、键盘、系统返回由平台自己动，不套这里的配方。
 */

export type MotionGrammar = 'presence' | 'morph' | 'swap' | 'move' | 'feedback'
export type MotionPlatform = 'macos' | 'windows' | 'ios' | 'android' | 'web' | 'linux'
/** 渲染上下文：玻璃（半透明 + 背景模糊）上不做内容模糊、不错峰 */
export type MotionSurface = 'solid' | 'glass'

/** 时长（ms）。layoutBudget 是布局变化的体验预算，不是弹簧的停稳时间 */
export const DURATION = {
  none: 0,
  micro: 80,
  fast: 150,
  normal: 200,
  /** 移到位：选中底滑到新的一项、图标互换（NSH Design Guides 的 `base` 240ms） */
  base: 240,
  /** 菜单收起：直接出现的菜单只做这一段淡出（ADR 0020 第 4 条）。`popup.menu` 配方（GrowMenu）与 `popupMotion('menu')` 的类名共用这一个值，不各写一份 */
  menuExit: 110,
  layoutBudget: 300,
} as const

/** 曲线：进入减速、离开加速、颜色 / 状态平滑；按下不过冲（ADR 0020：过冲的按下读成「揉一下」） */
export const EASE = {
  enter: [0, 0, 0.2, 1],
  exit: [0.4, 0, 1, 1],
  state: [0.4, 0, 0.2, 1],
  press: [0, 0, 0.2, 1],
  /** 软落定：开头快、尾段很长，入场无过冲（Panelo 的 cubic-bezier(0.23, 1, 0.32, 1)，NSH 指南的 soft settle 同族；ADR 0027） */
  soft: [0.23, 1, 0.32, 1],
  /** 两个位置之间的移动（选中底滑动）：ease-in-out（NSH Design Guides「ease-in-out between two places」） */
  between: [0.4, 0, 0.2, 1],
  /** 图标互换（Panelo 的 cubic-bezier(0.2, 0, 0, 1)）：起步就快、收得干净 */
  swap: [0.2, 0, 0, 1],
  /** 字段底边细光横扫：两端慢、中间快 */
  sweep: [0.45, 0, 0.4, 1],
} as const
export const easeCss = (name: keyof typeof EASE) => `cubic-bezier(${EASE[name].join(', ')})`

/** 内容模糊（换内容的增强项）只有一档；不动画背景模糊半径 */
export const BLUR = { content: 4 } as const

/**
 * 平台能不能画内容视图上的 `filter: blur`（支持 ≠ 允许 ≠ 已验证）。没登记的平台当不支持。
 * macOS：NSH 只实现了 filter 里的投影与颜色矩阵，内容模糊不画（2026-11-24 真窗口 + 系统截图实测，FINDINGS 74）
 */
export const CONTENT_BLUR: Partial<Record<MotionPlatform, boolean>> = { macos: false }

/** 转圈、骨架脉动这类不结束的动画限 30 帧：NSH 的 animate-* 类名没有上限，会按屏幕最高刷新率一直出帧，用它们时在 style 里配上这个 */
export const LOOP_STYLE = { animationFrameRate: 30 } as const

/** 错峰：默认 0；允许时每项 22ms，最多 4 项（总延迟封顶 66ms），玻璃面上为 0 */
export const STAGGER_STEP = 22
export const STAGGER_MAX_ITEMS = 4
export function staggerDelay(index: number, surface: MotionSurface = 'solid'): number {
  if (surface === 'glass') return 0
  return Math.min(index, STAGGER_MAX_ITEMS - 1) * STAGGER_STEP
}

/** 位移距离（pt）与缩放起点 */
/** pane：同一面板里前进 / 返回换层（详情 ↔ 列表、二级页）的横移；只移 16，不整屏推，面板窄时整屏推读成跳页 */
/** 取 Panelo 的位移刻度：小显现 2–4，浮层 4，换步 8，Toast 12，面板 16–24；位移只是方向提示，不是「飞进来」 */
export const DISTANCE = { popup: 4, content: 4, message: 4, bubble: 8, row: 2, toast: 12, pane: 16 } as const
/** toggle：开关类图标（收藏、置顶、静音）换态时从 0.8 弹回，确认「这一下生效了」；hint：提示从 0.95 缩放出现（Panelo tooltip） */
export const SCALE_FROM = { dialog: 0.96, badge: 0.96, card: 0.97, press: 0.97, toggle: 0.5, hint: 0.95 } as const

/** 一段固定时长的过渡：进 / 出各自的时长与曲线 */
export type Timing = { duration: number; easing: keyof typeof EASE; delay?: number }
export type FadeRecipe = { grammar: MotionGrammar; enter: Timing; exit: Timing; scaleFrom?: number; distance?: number }

/**
 * macOS 的语义配方（首个校准过的平台 profile）。名字是语义，四端共用；以后的平台只换数值。
 * 弹簧（SPRING，motion.tsx）只给空间关系与可打断的运动：选中块、列表补位、面板开合、释放吸附。
 */
export const MACOS_RECIPES = {
  /** 菜单直接出现、不做进场（高频菜单即时出现，设计选择；实测见 ADR 0020 第 4 条），退场 110 淡出（DURATION.menuExit，与 popupMotion('menu') 同一个值） */
  'popup.menu': { grammar: 'presence', enter: { duration: DURATION.none, easing: 'enter' }, exit: { duration: DURATION.menuExit, easing: 'exit' } },
  // 内容卡浮层：0.97 + 淡入 + 朝触发器 4pt，进 180 软落定、出 120（ADR 0027 §5；Panelo 的 popover 150、定制件用软落定）
  'popup.card': { grammar: 'presence', enter: { duration: 180, easing: 'soft' }, exit: { duration: 120, easing: 'exit' }, scaleFrom: SCALE_FROM.card, distance: DISTANCE.popup },
  // 提示：与 Panelo 的 tooltip 一致——0.95 + 透明 ↔ 1，进出都是 150ms 标准缓动，从中心缩放（2026-12-02 用户定：反色、手感照模板）
  'popup.hint': { grammar: 'presence', enter: { duration: DURATION.fast, easing: 'state' }, exit: { duration: DURATION.fast, easing: 'state' }, scaleFrom: SCALE_FROM.hint },
  'badge': { grammar: 'presence', enter: { duration: 120, easing: 'enter' }, exit: { duration: DURATION.micro, easing: 'exit' }, scaleFrom: SCALE_FROM.badge },
  'layer.float': { grammar: 'presence', enter: { duration: DURATION.fast, easing: 'enter' }, exit: { duration: 100, easing: 'exit' } },
  'content.swap': { grammar: 'swap', enter: { duration: DURATION.fast, easing: 'enter' }, exit: { duration: DURATION.micro, easing: 'exit' } },
  'feedback.color': { grammar: 'feedback', enter: { duration: DURATION.fast, easing: 'state' }, exit: { duration: DURATION.fast, easing: 'state' } },
} as const satisfies Record<string, FadeRecipe>

export type MotionRecipeName = keyof typeof MACOS_RECIPES

/**
 * 反馈语法的过渡类（Tailwind 的 transition 时长与曲线只能写在类名里，统一成这四个，组件不再自己写 duration-*）：
 * - COLOR：底色、边框颜色（120ms ease-out，NSH 的悬停淡入，ADR 0027 第 4 条）。只挂在 View 上：Text 的颜色过渡在 NSH 上变色那一帧要 5–36ms（FINDINGS 142），文字直接换色
 * - PRESS：按下（颜色 + 缩放，150ms 减速、无过冲（Panelo：150ms ease-out），配 PRESS；只给独立的命令按钮，见 motion.tsx PRESS）
 * - FADE：显隐（150ms ease-ui，只动透明度）
 * - STATE：颜色 + 透明度 + 变换一起的状态切换（150ms ease-ui）
 */
export const TRANSITION = {
  /** 悬停底色淡入：120ms ease-out（NSH「Hover brings a translucent wash in (120ms ease-out)」，ADR 0027 第 4 条） */
  color: 'transition-colors duration-[120ms] ease-out',
  /** 输入类控件的焦点：边框颜色与外圈光晕（ring 是阴影，不在 transition-colors 里）同一时长一起渐变。
   *  只过渡颜色时光晕先瞬间亮出、边框再慢慢跟上，两步变化读成一下抖动（2026-12-02 用户：聚焦时有一点点抖） */
  field: 'transition duration-[120ms] ease-out',
  press: 'transition duration-150 ease-press',
  fade: 'transition-opacity duration-150 ease-ui',
  state: 'transition duration-150 ease-ui',
} as const

/**
 * `TRANSITION.press` 的属性范围：类名只有裸 `transition`（含阴影），写不了属性列表（FINDINGS 70），
 * 用内联 `transitionProperty` 收窄到颜色、透明度、变换（内联样式盖在类上，时长与曲线仍取类名）。
 * 阴影不过渡：焦点环（ring / focusShadow）立刻出现，不跟着按下的 150ms 淡入。和 `TRANSITION.press` 一起用。
 */
export const PRESS_TRANSITION_STYLE = { transitionProperty: 'colors, opacity, transform' } as const

/** 同组上一条的下角与下一条气泡一起落定。 */
export const BUBBLE_JOIN_TRANSITION = {
  transitionProperty: 'clip-path',
  transitionDuration: DURATION.base,
  transitionTimingFunction: easeCss('soft') as `cubic-bezier(${string})`,
} as const

/** 减少动态效果：换内容最多 80ms 纯淡化，其余直接落位；循环停止 */
export const REDUCED: Timing = { duration: DURATION.micro, easing: 'state' }

/** 平台 → 配方表。还没校准的平台先用 macOS 的数值（ADR 0019：移动端落地时按当时平台规范校准，不直接复制） */
const PROFILES: Partial<Record<MotionPlatform, Record<MotionRecipeName, FadeRecipe>>> = { macos: MACOS_RECIPES }

export type ResolvedMotion = FadeRecipe & {
  /** 换内容时是否叠内容模糊（申请了 blur，且不在玻璃上、没开减少动态效果） */
  blur: number
  /** 这个配方在当前平台是否校准过 */
  calibrated: boolean
}

/**
 * 按语义取参数：配方 → 平台 → 能力与偏好。`blur` 只是申请，玻璃面与减少动态效果会把它关掉。
 * 组件只传意图（名字、表面、要不要模糊），平台由调用方（motion.tsx）读 `platform.os` 传入。
 */
export function resolveMotion(
  name: MotionRecipeName,
  options: { platform?: MotionPlatform; surface?: MotionSurface; blur?: boolean; reduced?: boolean } = {},
): ResolvedMotion {
  const profile = PROFILES[options.platform ?? 'macos']
  const recipe: FadeRecipe = (profile ?? MACOS_RECIPES)[name]
  const reduced = options.reduced === true
  return {
    ...recipe,
    enter: reduced ? REDUCED : recipe.enter,
    exit: reduced ? { duration: 0, easing: 'exit' } : recipe.exit,
    scaleFrom: reduced ? undefined : recipe.scaleFrom,
    distance: reduced ? undefined : recipe.distance,
    blur: options.blur && !reduced && options.surface !== 'glass' && CONTENT_BLUR[options.platform ?? 'macos'] === true ? BLUR.content : 0,
    calibrated: profile !== undefined,
  }
}

/**
 * move 的子类「跟手 → 释放收敛」（契约，移动端手势落地时实现）：
 * tracking（跟手，不加缓动，不经业务 JS 逐帧更新）→ released（继承释放速度）→ settling（弹簧吸附 / 回退 / 完成）→ completed | cancelled。
 * 阈值、方向与提交行为由具体控件决定；原生能提供的（NavStack 返回、sheet 拖拽、下拉刷新）交给原生。
 */
export const DRAG_CONTRACT = ['tracking', 'released', 'settling', 'completed', 'cancelled'] as const
