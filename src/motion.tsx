import { Easing, LayoutAnimation, View, batch, cleanup, createMotion, effect, platform, reduceMotion, signal, untracked } from 'nsh'
import type { Accessor, AnimatedValue, JSX, KeyframeTiming, Motion, MotionChannel, MotionSpec, TimingConfig } from 'nsh'
import { Icon } from './Icon'
import type { ColorToken } from './Icon'
import { DISTANCE, DURATION, EASE, SCALE_FROM, STAGGER_STEP, easeCss, resolveMotion } from './motionTokens'
import type { MotionPlatform, MotionRecipeName, MotionSurface, ResolvedMotion } from './motionTokens'

export { BLUR, CONTENT_BLUR, DISTANCE, DRAG_CONTRACT, DURATION, EASE, SCALE_FROM, STAGGER_MAX_ITEMS, TRANSITION, easeCss, staggerDelay } from './motionTokens'
export type { MotionGrammar, MotionPlatform, MotionRecipeName, MotionSurface, ResolvedMotion } from './motionTokens'

/** 按语义配方取当前平台、当前偏好下的参数（组件不自己写时长、曲线） */
export function motionRecipe(name: MotionRecipeName, options: { surface?: MotionSurface; blur?: boolean } = {}): ResolvedMotion {
  return resolveMotion(name, { ...options, platform: platform.os as MotionPlatform, reduced: untracked(reduceMotion) })
}

/**
 * 弹簧只给要跟手、可打断的位移（选中块、拖放吸附）。除开关滑块（switch）外全部是临界阻尼、没有回弹（ADR 0027 §5；Panelo 全库没有一处过冲，
 * 落位一律软落定）：crisp 约 250ms 停稳，crispFast 约 200ms，给退场与小件。原值 ζ 0.72、过冲 3.7%。
 */
export const SPRING = {
  crisp: { stiffness: 620, damping: 50 },
  crispFast: { stiffness: 992, damping: 63 },
  /** 栏的开合（侧栏、右栏、列表栏）：临界阻尼 ζ 1.0，不过冲，约 300ms 停稳。大位移上 crisp 的 3.7% 过冲是 7–8pt 的回摆，读成抖（2026-11-20 逐帧实测） */
  glide: { stiffness: 380, damping: 39 },
  /**
   * 桌面开关的滑块（Switch）：唯一一根欠阻尼的弹簧（ζ 0.72，约 3.7% 过冲，即 crisp 改临界阻尼前的原值），滑块落位轻轻一弹，像系统开关。
   * 原先直接写在 Switch 的类名里（ease-spring-[620,36]），收进这里由 springEase 取
   */
  switch: { stiffness: 620, damping: 36 },
} as const

export type SpringName = keyof typeof SPRING

/** 弹簧的 Tailwind 曲线类（`ease-spring-[刚度,阻尼]`），从 SPRING 取值；组件不在类名里自己写弹簧参数（ui-motion 的 tw-spring） */
export const springEase = (name: SpringName): string => `ease-spring-[${SPRING[name].stiffness},${SPRING[name].damping}]`

/** 子项依次入场的间隔（只给实底上的少量内容；玻璃菜单不错峰，见 staggerDelay） */
export const STAGGER = STAGGER_STEP

/**
 * 按下缩放：0.97（图标按钮 0.95，PRESS_ICON），配 `TRANSITION.press`（100ms，无过冲）；ADR 0027 由 0.98 改。**只给独立的命令按钮**（Button / IconButton、工具钮、拨号键、发送）。
 * 下面这些按下只变底色（`active:` 底色 token），不缩放（ADR 0020，同 reui `active:not-aria-[haspopup]`、shadcn、macOS 原生控件）：
 * 弹浮层的触发器（选择框、下拉、筛选片、带 `expanded` 的按钮）、字段、行（列表 / 表格 / 侧栏 / 菜单）、卡片、标签、
 * 链接与文字按钮、媒体缩略图、分页、页签。缩放按比例作用，宽的东西缩 2% 也是好几 pt 的位移，读成整块被按进去。
 */
export const PRESS = 'motion-safe:active:scale-[0.97]'
/** 图标按钮按下缩得更多一点：小目标 0.97 看不出来（NSH「an icon button to 0.95」，Panelo 的 active:scale-95 同档，ADR 0027） */
export const PRESS_ICON = 'motion-safe:active:scale-[0.95]'

/** 按弹簧把各通道从起点推到终点；打断时从当前位置带着速度接着走。透明度也走弹簧：约 140ms 首次到位，超出 0..1 的部分被截掉 */
export function springMotion(channels: { [C in MotionChannel]?: [number, number] }, name: SpringName = 'crisp', delay?: number): MotionSpec {
  const spec: MotionSpec = { keyframes: channels, spring: SPRING[name] }
  return delay ? { ...spec, delay } : spec
}

/**
 * 播一段动效，弹簧也从第一个关键帧起：NSH 的弹簧忽略起点、从通道当前值出发（MotionSpec.spring），
 * 入场类的弹簧（从右 16 滑入、从 0 淡入）直接 play 时通道已在终点，等于没动（2026-12-07 真窗口实测：推入 9ms 就「播完」）。
 * 这里先把各通道放到起点再起弹簧；不是弹簧或写成帧列表的照常 play
 */
export function playFrom(motion: Motion, spec: MotionSpec): Promise<{ finished: boolean }> {
  if (spec.spring && !Array.isArray(spec.keyframes)) {
    const channels = motion as unknown as Record<string, { set: (value: number) => void } | undefined>
    for (const [name, frames] of Object.entries(spec.keyframes)) {
      const from = frames?.[0]
      if (typeof from === 'number') channels[name]?.set(from)
    }
  }
  return motion.play(spec)
}

/** 图「画出来」（折线描出、圆环长出）：0 → 1 进度 600ms 软落定，chartKit 的 createDrawIn 与 DonutChart 首次出现用 */
export const DRAW_IN = { duration: 600, easing: [...EASE.soft] as [number, number, number, number] }

/** 页面区块出现（Reveal）的位移：上移 8 */
export const REVEAL_DISTANCE = 8

/** 定位消息的描边：淡入 120、停 1200、淡出 600 */
export const LOCATE_MS = { in: 120, hold: 1200, out: 600, total: 120 + 1200 + 600 } as const

export const MOTION = {
  /** 定位到某条消息：气泡外的描边淡入、停住、淡出，一段走完；减少动态效果时也播（只有透明度在变） */
  get locate(): MotionSpec {
    const { in: fadeIn, hold, total } = LOCATE_MS
    return {
      keyframes: [{ opacity: 0, offset: 0 }, { opacity: 1, offset: fadeIn / total }, { opacity: 1, offset: (fadeIn + hold) / total }, { opacity: 0, offset: 1 }],
      duration: total,
      easing: 'linear',
      ignoreReduceMotion: true,
    }
  },
  /** 页面区块依次出现（Reveal）：上移 8 + 淡入，360ms 软落定；错开由调用方给 delay */
  get reveal(): MotionSpec { return { keyframes: { opacity: [0, 1], translateY: [REVEAL_DISTANCE, 0] }, duration: 360, easing: [...EASE.soft] as [number, number, number, number] } },
  /** 新消息进场（Panelo 的消息进场）：上移 4 + 淡入，300ms 减速，不缩放、只做进场 */
  get rise(): MotionSpec { return { keyframes: { opacity: [0, 1], translateY: [DISTANCE.message, 0] }, duration: 300, easing: [...EASE.enter] as [number, number, number, number] } },
  /** 对话里的新气泡从下方淡入。文字和图片保持原尺寸、原清晰度。 */
  get bubble(): MotionSpec { return { keyframes: { opacity: [0, 1], translateY: [DISTANCE.bubble, 0] }, duration: DURATION.base, easing: [...EASE.soft] as [number, number, number, number] } },
  /** 新的一行到位（Panelo 的 arrive）：从上 2 落下 + 淡入，200ms 减速，只做进场 */
  get rowIn(): MotionSpec { return { keyframes: { opacity: [0, 1], translateY: [-DISTANCE.row, 0] }, duration: DURATION.normal, easing: [...EASE.enter] as [number, number, number, number] } },
  /** 同一面板里前进（进详情、下一级）：新内容从右 16 滑入 + 淡入；临界阻尼不过冲，横移带回摆读成抖 */
  get paneForward() { return springMotion({ opacity: [0, 1], translateX: [DISTANCE.pane, 0] }, 'glide') },
  /** 返回上一层：从左 16 滑入，方向与前进相反，空间上「退回来」 */
  get paneBack() { return springMotion({ opacity: [0, 1], translateX: [-DISTANCE.pane, 0] }, 'glide') },
  /** 开关类图标换态（收藏变实心、置顶、静音、复制成功）：新图标从 0.5 放大 + 淡入，200ms（Panelo 的图标互换，曲线 0.2,0,0,1），没有回弹 */
  get toggle(): MotionSpec { return { keyframes: { opacity: [0, 1], scale: [SCALE_FROM.toggle, 1] }, duration: DURATION.normal, easing: [...EASE.swap] as [number, number, number, number] } },
  /** 状态刚接通（上线成功）：状态点后面一圈同色光晕从 1 扩到 2.6 并淡出，600ms 减速，只播一次；减少动态效果时直接落在透明 */
  get ripple(): MotionSpec { return { keyframes: { opacity: [0.45, 0], scale: [1, 2.6] }, duration: 600, easing: [...EASE.enter] as [number, number, number, number] } },
  /** 切 tab 后的内容、依次出现的少量条目：上移 4 + 淡入，200ms 减速；第 i 项延迟 i × STAGGER，只在进场加延迟 */
  fadeUp(index = 0): MotionSpec { return { keyframes: { opacity: [0, 1], translateY: [DISTANCE.content, 0] }, duration: DURATION.normal, easing: [...EASE.enter] as [number, number, number, number], ...(index ? { delay: index * STAGGER } : {}) } },
  /** 对话框卡片：进 200ms 软落定（0.96 → 1，无过冲），退 150ms（→ 0.98）；ADR 0027，Panelo dialog。原先是 crisp 弹簧（约 380ms、过冲 3.7%） */
  get popIn(): MotionSpec { return { keyframes: { opacity: [0, 1], scale: [0.96, 1] }, duration: 200, easing: [...EASE.soft] as [number, number, number, number] } },
  get popOut(): MotionSpec { return { keyframes: { opacity: [1, 0], scale: [1, 0.98] }, duration: 150, easing: [...EASE.exit] as [number, number, number, number] } },
  /** 命令面板：0.98 → 1、下落 6 + 淡入，200ms 软落定 */
  get paletteIn(): MotionSpec { return { keyframes: { opacity: [0, 1], scale: [0.98, 1], translateY: [-6, 0] }, duration: 200, easing: [...EASE.soft] as [number, number, number, number] } },
  /** 遮罩：与它托着的卡片同时起止（200 / 150） */
  get fadeIn(): MotionSpec { return { keyframes: { opacity: [0, 1] }, duration: 200, easing: [...EASE.enter] as [number, number, number, number] } },
  get fadeOut(): MotionSpec { return { keyframes: { opacity: [1, 0] }, duration: 150, easing: [...EASE.exit] as [number, number, number, number] } },
  /** 从上方进出（Toast、横幅、告警卡）：进 250ms 软落定、下落 12，退 150ms、上移 6；不缩放（Panelo toast） */
  get dropIn(): MotionSpec { return { keyframes: { opacity: [0, 1], translateY: [-12, 0] }, duration: 250, easing: [...EASE.soft] as [number, number, number, number] } },
  get dropOut(): MotionSpec { return { keyframes: { opacity: [1, 0], translateY: [0, -6] }, duration: 150, easing: [...EASE.enter] as [number, number, number, number] } },
  /** 徽标出现：0.96 + 淡入 120ms（Björk / codex 2026-11-24：入场不从小于 0.9 弹出，计数是信息不是庆祝） */
  badgeIn: { keyframes: { opacity: [0, 1], scale: [0.96, 1] }, duration: 120, easing: 'easeOut' } satisfies MotionSpec,
  /** 徽标归零：80ms 淡出 + 0.96（原先借用对话框的 popOut 长弹簧，退场比进场还慢） */
  badgeOut: { keyframes: { opacity: [1, 0], scale: [1, 0.96] }, duration: 80, easing: 'easeIn' } satisfies MotionSpec,
  /** 计数变化：新数字滑入 4pt + 淡入，150ms 软落定；增加从下往上、减少从上往下（数字像计数器那样滚一格） */
  get countUp(): MotionSpec { return { keyframes: { opacity: [0, 1], translateY: [4, 0] }, duration: DURATION.fast, easing: [...EASE.soft] as [number, number, number, number] } },
  get countDown(): MotionSpec { return { keyframes: { opacity: [0, 1], translateY: [-4, 0] }, duration: DURATION.fast, easing: [...EASE.soft] as [number, number, number, number] } },
  /** 筛选胶囊出现：0.95 + 淡入，200ms 软落定（ADR 0027，参照 Panelo dashboard-pages-14 的条件胶囊） */
  get chipIn(): MotionSpec { return { keyframes: { opacity: [0, 1], scale: [0.95, 1] }, duration: DURATION.normal, easing: [...EASE.soft] as [number, number, number, number] } },
  /** 同一浮层里进下一步（字段 → 值）：从右 8 滑入 + 淡入，150ms ease-out；返回从左（Panelo 两步筛选器） */
  get stepForward(): MotionSpec { return { keyframes: { opacity: [0, 1], translateX: [8, 0] }, duration: DURATION.fast, easing: [...EASE.enter] as [number, number, number, number] } },
  get stepBack(): MotionSpec { return { keyframes: { opacity: [0, 1], translateX: [-8, 0] }, duration: DURATION.fast, easing: [...EASE.enter] as [number, number, number, number] } },
  /** 状态刚越过告警线（会话等待超时）：左右轻晃一次（±3pt，240ms），只在越线那一刻播、不循环；常驻的告警态靠图标与颜色 */
  get nudge(): MotionSpec { return { keyframes: { translateX: [0, -3, 3, -1.5, 0] }, duration: DURATION.base, easing: 'easeInOut' } },
  /** 进行中的 AI、呼入中：图标缓慢呼吸，直到卸载；循环动画限 30 帧省电 */
  breathe: { keyframes: { opacity: [1, 0.35] }, duration: 900, easing: 'easeInOut', iterations: 'infinite', direction: 'alternate', frameRate: 30 } satisfies MotionSpec,
  /** AI 图标：换状态时从当前姿态过渡到新队形（enter），工作状态匀速循环（loop，首尾队形相同），完成、失败只播一次（once）；都限 30 帧省电 */
  aiMark: {
    enter: { duration: DURATION.base, easing: Easing.bezier(...EASE.soft), frameRate: 30 } satisfies TimingConfig,
    loop: (duration: number): KeyframeTiming => ({ duration, easing: Easing.linear, iterations: 'infinite', frameRate: 30 }),
    once: (duration: number): TimingConfig => ({ duration, easing: Easing.linear, frameRate: 30 }),
  },
  /** 进行中的文字：亮光匀速扫过，2 秒一轮、限 30 帧；值是一轮的进度，首尾都在文字外 */
  textSweep: { duration: 2000, easing: Easing.linear, iterations: 'infinite', frameRate: 30 } satisfies KeyframeTiming,
  /** AI 生成中的流光：一道光带从左外起步、一口气扫到右外，接着下一轮（Notion AI 的等待态）；不限帧：30 帧下横扫的光带会顿；起步就在走，请求很快返回也能看到；index 错开起步，几块连成斜着走的波 */
  shimmer(from: number, to: number, index = 0): MotionSpec { return { keyframes: { translateX: [from, to] }, duration: 1200, easing: [...EASE.between] as [number, number, number, number], iterations: 'infinite', ...(index ? { delay: index * STAGGER } : {}) } },
  /** 等 AI 填写的字段：底边一道细光，从左外扫到右外，index 错开起步 */
  shimmerEdge(from: number, to: number, index = 0): MotionSpec { return { keyframes: { translateX: [from, to] }, duration: 1300, easing: [...EASE.sweep] as [number, number, number, number], iterations: 'infinite', ...(index ? { delay: index * STAGGER } : {}) } },
}

/** 用弹簧把一个动画值推到 `to`；减少动态效果时直接落位（AnimatedValue 不会自己判断） */
export function springTo(value: AnimatedValue, to: number, name: SpringName = 'crisp'): void {
  if (untracked(reduceMotion)) {
    value.set(to)
    return
  }
  value.spring(to, SPRING[name]).catch(() => {})
}

/**
 * 下一次布局变化的动画，在改状态之前调用；用户要求减少动效时不做。
 * - spatial：面板开合、侧栏收放，glide 弹簧
 * - resize：分栏变宽或变窄时只移动现有视图，换行的控件不保留淡出副本
 * - content：列表增删（被挤开的行）、展开收起，crispFast 弹簧
 */
export function animateLayout(kind: 'spatial' | 'content' | 'resize' = 'content'): void {
  if (untracked(reduceMotion)) return
  LayoutAnimation.configureNext({
    duration: kind === 'content' ? 310 : 300,
    create: kind === 'resize' ? undefined : { type: 'easeOut', property: 'opacity', duration: 150 },
    update: { type: 'spring', ...SPRING[kind === 'content' ? 'crispFast' : 'glide'] },
    delete: kind === 'resize' ? undefined : { type: 'easeIn', property: 'opacity', duration: 100 },
  })
}

/** 挂载时播一次 `spec` 的容器 */
export function Enter(props: { spec: MotionSpec; class?: string; testID?: string; children?: JSX.Element }) {
  const motion = createMotion({ enter: props.spec })
  return (
    <View testID={props.testID} class={props.class} style={motion.style}>
      {props.children}
    </View>
  )
}

/** 挂在 `Presence` 下、随滚动频繁出没的小浮层（回到底部胶囊）：只淡入淡出，进 150 / 退 100，播完才卸载 */
export function PopLayer(props: { leave: Leave; class?: string; testID?: string; children?: JSX.Element }) {
  const motion = createMotion({ enter: { keyframes: { opacity: [0, 1] }, duration: 150, easing: 'easeOut' } })
  effect(() => {
    if (!props.leave.leaving()) return
    motion.play({ keyframes: { opacity: [1, 0] }, duration: 100, easing: 'easeIn' }).then(props.leave.done, props.leave.done)
  })
  return (
    <View testID={props.testID} class={props.class} style={motion.style}>
      {props.children}
    </View>
  )
}

/** 折叠区的箭头：收起朝右，展开顺时针转 90° 朝下；临界阻尼（glide）不回摆——crisp 的 3.7% 过冲在 90° 上是约 3° 的回摆 */
export function Chevron(props: { open: boolean; size?: number; color?: ColorToken }) {
  const motion = createMotion({ initial: { rotate: untracked(() => props.open) ? 90 : 0 } })
  let first = true
  effect(() => {
    const to = props.open ? 90 : 0
    if (first) {
      first = false
      return
    }
    untracked(() => springTo(motion.rotate, to, 'glide'))
  })
  return (
    <View style={motion.style}>
      <Icon name="chevron-right" size={props.size ?? 12} color={props.color ?? 'muted-foreground'} />
    </View>
  )
}

/** Swap 的入场方式：up 切 tab 后从下 6 淡入（默认）；forward / back 同一面板里前进 / 返回换层，从右 / 左 16 滑入；toggle 开关图标换态弹一下 */
export type SwapMotion = 'up' | 'forward' | 'back' | 'toggle' | 'next' | 'prev'

const SWAP_SPEC: Record<SwapMotion, () => MotionSpec> = {
  up: () => MOTION.fadeUp(),
  forward: () => MOTION.paneForward,
  back: () => MOTION.paneBack,
  toggle: () => MOTION.toggle,
  next: () => MOTION.stepForward,
  prev: () => MOTION.stepBack,
}

/**
 * 换上来的内容：`value` 变了就按 `motion` 播一次入场；首次挂载不播，减少动态效果时直接到位（createMotion 自己判断）。
 * - 切 tab / 分段：默认 `up`
 * - 面板里前进 / 返回（列表 → 详情、详情 → 二级页、PaneHeader 的 back）：`motion` 随方向给 `forward` / `back`，不要瞬切（component-standard §15 D8）
 * - 开关图标（收藏、置顶）：`toggle`，IconButton 的 `pressed` 自带
 * `motion` 可以是函数，在 `value` 变的那一刻读（方向由这次导航决定）
 */
export function Swap(props: { value: unknown; motion?: SwapMotion | (() => SwapMotion); class?: string; testID?: string; children?: JSX.Element }) {
  const motion = createMotion()
  let first = true
  effect(() => {
    props.value
    if (first) {
      first = false
      return
    }
    untracked(() => {
      const kind = typeof props.motion === 'function' ? props.motion() : props.motion ?? 'up'
      playFrom(motion, SWAP_SPEC[kind]()).catch(() => {})
    })
  })
  return (
    <View testID={props.testID} class={props.class} style={motion.style}>
      {props.children}
    </View>
  )
}

/**
 * 换内容（语法 swap，ADR 0019）：`value` 的 key 变了，旧内容先离场（80ms），再换上新内容入场（150ms）。
 * - 默认纯淡化；`effect="blur"` 申请 4pt 内容模糊（平台不支持、玻璃面上、减少动态效果时自动退成纯淡化；macOS 目前不支持，FINDINGS 74）。
 * - 连续切换 A→B→C 只演到最新的 C，不排队；同 key 的数据更新原地刷新，不播。首次挂载不播。
 * - 离场期间旧内容不接指针；减少动态效果时直接换。
 * - 不缩放、不位移：位置不变的东西不假装从哪里来（视频 dock-menu 逐帧：模糊代替位移）。
 */
export function ContentSwap<T>(props: {
  value: T
  /** 内容身份；不给时用 value 本身 */
  keyOf?: (value: T) => unknown
  effect?: 'fade' | 'blur'
  surface?: MotionSurface
  class?: string
  testID?: string
  children: (shown: Accessor<T>) => JSX.Element
}) {
  const keyOf = (value: T) => (props.keyOf ? props.keyOf(value) : value)
  const shown = signal<T>(untracked(() => props.value))
  const hidden = signal(false)
  let pending = untracked(() => props.value)
  let txn = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  const recipe = () => motionRecipe('content.swap', { surface: props.surface, blur: props.effect === 'blur' })
  effect(() => {
    const next = props.value
    pending = next
    untracked(() => {
      if (!hidden() && Object.is(keyOf(next), keyOf(shown()))) {
        if (next !== shown()) shown.set(next)
        return
      }
      if (reduceMotion()) {
        clearTimeout(timer)
        txn++
        batch(() => {
          shown.set(next)
          hidden.set(false)
        })
        return
      }
      if (hidden()) return // 离场中：计时到了换成最新的 pending
      hidden.set(true)
      const id = ++txn
      timer = setTimeout(() => {
        if (id !== txn) return
        batch(() => {
          shown.set(pending)
          hidden.set(false)
        })
      }, recipe().exit.duration)
    })
  })
  cleanup(() => {
    clearTimeout(timer)
    txn++
  })
  const style = () => {
    const r = recipe()
    const t = hidden() ? r.exit : r.enter
    return {
      opacity: hidden() ? 0 : 1,
      ...(r.blur ? { filter: `blur(${hidden() ? r.blur : 0}px)` } : {}),
      transitionProperty: r.blur ? 'opacity, filter' : 'opacity',
      transitionDuration: t.duration,
      transitionTimingFunction: easeCss(t.easing) as `cubic-bezier(${string})`,
      pointerEvents: (hidden() ? 'none' : 'auto') as 'none' | 'auto',
    }
  }
  return (
    <View testID={props.testID} class={props.class} style={style()} accessibilityState={{ busy: hidden() }}>
      <Each of={[shown()]} key={(value) => keyOf(value)}>
        {(value) => props.children(value)}
      </Each>
    </View>
  )
}

/** 键盘焦点环（tokens.md §3「焦点」：ring 不透明 1.5pt，对底色 ≥ 3:1）；只在键盘导航时出现，鼠标点击不出 */
export const FOCUS_RING = 'focus-visible:ring-[1.5px] focus-visible:ring-ring'
/**
 * 控件的指针（ADR 0040 第 4 条，取代 ADR 0023）：按钮、菜单行、页签、分段、勾选 / 单选 / 开关 / 滑条、可点的卡片与行都用**默认箭头**，
 * 禁用的控件也不换光标（禁止符号只给「正在进行的操作被禁止」）——NSH Design Guides「Pointer conventions」、macOS 原生控件同样。
 * 常量保留为空串，作为「这是可按的元素」的标记（ui-detail 护栏据此认出可按元素），链接改用 LINK_POINTER
 */
export const POINTER = ''
/** 链接（URL、网页、邮箱：离开应用去外部资源）的指针：手形。只有 role="link" 的元素用它（NSH「Button means application action; Link means external resource」） */
export const LINK_POINTER = 'cursor-pointer'
/** 主色实底上的控件（提醒气泡）：焦点色就是底色，环改用底上的前景色 */
export const FOCUS_RING_INVERSE = 'focus-visible:ring-[1.5px] focus-visible:ring-primary-foreground'
/** 贴着裁切边的整行（滚动区里通栏的行、reveal 裁切区里的项）用内描：外环会被容器裁掉左右两侧 */
export const FOCUS_RING_INSET = 'focus-visible:ring-[1.5px] focus-visible:ring-inset focus-visible:ring-ring'
/** 分段、页签与文字提示的紧凑边界。底色与文字之间保留 1pt 的键盘内环。 */
export const FOCUS_RING_COMPACT = 'focus-visible:ring-[1.5px] focus-visible:ring-inset focus-visible:ring-ring'

type Placement = 'top' | 'bottom' | 'left' | 'right'

/**
 * base Popover / HoverCard 的进退场。popupClass 末尾拼 `transition`，再传 `starting` / `ending`。
 * 进场是短的 ease-out（不用弹簧）：下拉是高频交互，弹簧约 380ms 才停稳，加上玻璃面每帧重算背景模糊，打开读成「卡」（2026-11-20 用户反馈）；
 * emil-animations：浮层 150–200ms ease-out、从 0.95 以上缩放。退场 `ease-exit` 150ms。原点按 placement 给：Popover 没有指向触发器的原点变量。
 * - menu（下拉、筛选、Cascader、格式菜单）：**不做进场**，直接出现（高频菜单即时出现，设计选择）；退场 110ms 淡出。
 *   实测（ADR 0020 第 4 条）：比 150ms 进场稳定快约 100ms，与普通按钮按下同一量级；开发宿主上进场会卡一下（FINDINGS 77），release 运行时没复现。
 *   焦点照旧立刻给，打开后马上按 ↓ ⏎ 进菜单
 * - card（内容卡：通知、下载中心、转接、待办便签…）：200ms，scale 0.97 + 2pt
 * transition 只动透明 / 变换；motion-safe 让「减少动态效果」时不做。
 */
export function popupMotion(kind: 'menu' | 'card' | 'hint', placement: Placement = 'bottom'): { transition: string; starting: string; ending: string } {
  const origin = { bottom: 'origin-top', top: 'origin-bottom', left: 'origin-right', right: 'origin-left' }[placement]
  const slide = { bottom: '-translate-y-0.5', top: 'translate-y-0.5', left: 'translate-x-0.5', right: '-translate-x-0.5' }[placement]
  if (kind === 'menu') return { transition: `motion-safe:transition-opacity ${origin}`, starting: '', ending: `opacity-0 duration-[${DURATION.menuExit}ms] ease-exit` }
  // 提示（Panelo tooltip）：SCALE_FROM.hint（0.95）+ 透明 ↔ 1，进出都是 DURATION.fast 标准缓动 (.4,0,.2,1)，从自身中心缩放（popup.hint）；
  // 缩放与时长从 token 拼类名，改 token 就改了用户看到的提示动画
  if (kind === 'hint') {
    const from = `opacity-0 scale-[${SCALE_FROM.hint}]`
    return { transition: `motion-safe:transition duration-[${DURATION.fast}ms] ease-ui origin-center`, starting: from, ending: from }
  }
  return {
    transition: `motion-safe:transition duration-200 ease-out ${origin}`,
    starting: `opacity-0 scale-[0.97] ${slide}`,
    // 退场比进场快约 25%（进 200 / 退 150）
    ending: 'opacity-0 scale-[0.97] duration-150 ease-exit',
  }
}

/** `Presence` 交给子组件的离场信号：`leaving` 为真时播退场，播完调 `done` 才真正卸载 */
export type Leave = { leaving: Accessor<boolean>; done: () => void }

/**
 * 像 `If`，但 `when` 变空时先让子组件播完退场再卸载（值在两个非空之间切换时原地更新，不播）；
 * 退场期间子组件拿到的仍是最后一个值，退场途中又有值则重新挂载。用户要求减少动效时直接卸载。
 */
export function Presence<T>(props: { when: T | null | undefined | false; children: (value: Accessor<NonNullable<T>>, leave: Leave) => JSX.Element }) {
  const shown = signal<NonNullable<T> | null>(untracked(() => props.when) || null)
  const leaving = signal(false)
  effect(() => {
    const value = props.when
    if (value && untracked(leaving)) {
      // 退场动画会停在透明：原地复用会留下一层看不见、仍挡点击的模态，所以卸掉后下一拍重挂、重播进场
      batch(() => {
        leaving.set(false)
        shown.set(null)
      })
      Promise.resolve().then(() => {
        const latest = untracked(() => props.when)
        if (latest && untracked(shown) === null) shown.set(latest)
      })
      return
    }
    if (value) {
      batch(() => {
        leaving.set(false)
        shown.set(value)
      })
      return
    }
    if (untracked(shown) === null) return
    if (untracked(reduceMotion)) shown.set(null)
    else leaving.set(true)
  })
  const leave: Leave = {
    leaving,
    done: () => {
      if (!untracked(leaving)) return
      batch(() => {
        leaving.set(false)
        shown.set(null)
      })
    },
  }
  return <If when={shown()}>{(value) => props.children(value, leave)}</If>
}

/**
 * 列表版的 `Presence`：`source` 里消失的项先留在 `items()` 原位、`leaving(key)` 为真，子组件播完退场调 `done(key)` 才移除
 * （移除时其余项用布局动画补位）。退场途中又回到 `source` 的项重新挂载。减少动态效果时直接移除。
 */
export function presenceList<T>(source: Accessor<readonly T[]>, keyOf: (item: T) => string): {
  items: Accessor<T[]>
  leaving: (key: string) => boolean
  done: (key: string) => void
} {
  const shown = signal<T[]>([...untracked(source)])
  const gone = signal<ReadonlySet<string>>(new Set())
  const sync = (next: readonly T[]) =>
    untracked(() => {
      const keys = new Set(next.map(keyOf))
      const returning = [...gone()].filter((key) => keys.has(key))
      if (returning.length > 0) {
        // 同 Presence：退场停在透明的项不原地复用，先移除，下一拍按最新的 source 重挂、重播进场
        batch(() => {
          shown.update((list) => list.filter((item) => !returning.includes(keyOf(item))))
          gone.update((set) => new Set([...set].filter((key) => !returning.includes(key))))
        })
        Promise.resolve().then(() => sync(untracked(source)))
        return
      }
      if (reduceMotion()) {
        batch(() => {
          shown.set([...next])
          gone.set(new Set())
        })
        return
      }
      const merged = [...next]
      const leavingKeys = new Set<string>()
      shown().forEach((item, index) => {
        const key = keyOf(item)
        if (keys.has(key)) return
        leavingKeys.add(key)
        merged.splice(Math.min(index, merged.length), 0, item)
      })
      batch(() => {
        shown.set(merged)
        gone.set(leavingKeys)
      })
    })
  effect(() => sync(source()))
  return {
    items: shown,
    leaving: (key) => gone().has(key),
    done: (key) => {
      if (!untracked(gone).has(key)) return
      animateLayout()
      batch(() => {
        shown.update((list) => list.filter((item) => keyOf(item) !== key))
        gone.update((set) => new Set([...set].filter((k) => k !== key)))
      })
    },
  }
}

/**
 * 侧栏收起时会被裁掉 / 盖住的文字层：赶在宽度收窄之前消失，展开时等宽度让出来再出现。
 * - 收起：80ms 减速淡出、不延迟。宽度弹簧（glide）前 100ms 就收掉大半，原先 200ms 加速淡出时文字在最窄的那段几乎还是实的，
 *   被栏的右缘裁成半个字（2026-11-27 用户审查，component-standard §15 D8「先藏会被裁的内容」）
 * - 展开：150ms 减速淡入、不延迟——侧栏宽度现在一次切换到位（ADR 0028，FINDINGS 125），没有要等的宽度动画
 * 模糊 4pt 是增强项：NSH 在 macOS 上不画内容模糊（FINDINGS 74），现在实际只有淡出；减少动态效果时不模糊（component-standard.md §7）。
 */
export function underlayFade(hidden: boolean): Record<string, string | number> {
  const blur = !reduceMotion()
  const fade = hidden
    ? { opacity: 0, transitionDuration: DURATION.micro, transitionDelay: 0, transitionTimingFunction: easeCss('enter') }
    : { opacity: 1, transitionDuration: DURATION.fast, transitionDelay: 0, transitionTimingFunction: easeCss('enter') }
  return { ...fade, filter: `blur(${hidden && blur ? 4 : 0}px)`, transitionProperty: blur ? 'opacity, filter' : 'opacity' }
}
