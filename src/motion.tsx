import { Easing, LayoutAnimation, View, batch, cleanup, createAnimatedValue, createMotion, effect, platform, reduceMotion, signal, untracked } from 'nsh'
import type { Accessor, AnimatedValue, JSX, KeyframeTiming, Motion, MotionChannel, MotionSpec, TimingConfig, ViewRef } from 'nsh'
import { Collapsible } from 'nsh/base'
import { ActivityContext, useActive } from './Activity'
import { Icon } from './Icon'
import type { ColorToken, IconName, IconProps } from './Icon'
import { DISTANCE, DURATION, EASE, FOLLOW, REDUCED, SCALE_FROM, STAGGER_MAX_ITEMS, STAGGER_STEP, TRANSITION, easeCss, resolveMotion, staggerDelay } from './motionTokens'
import type { MotionPlatform, MotionRecipeName, MotionSurface, ResolvedMotion } from './motionTokens'
import { iconSize } from './textSize'

export { BLUR, CONTENT_BLUR, DISTANCE, DRAG_CONTRACT, DURATION, EASE, SCALE_FROM, STAGGER_MAX_ITEMS, TRANSITION, easeCss, staggerDelay } from './motionTokens'
export type { MotionGrammar, MotionPlatform, MotionRecipeName, MotionSurface, ResolvedMotion } from './motionTokens'

/** 按语义配方取当前平台、当前偏好下的参数（组件不自己写时长、曲线） */
export function motionRecipe(name: MotionRecipeName, options: { surface?: MotionSurface; blur?: boolean } = {}): ResolvedMotion {
  return resolveMotion(name, { ...options, platform: platform.os as MotionPlatform, reduced: untracked(reduceMotion) })
}

/**
 * 弹簧只给要跟手、可打断的位移（选中块、拖放吸附）。除开关滑块（switch）外全部是临界阻尼、没有回弹，
 * 落位一律软落定（ADR 0027 §5）：crisp 约 250ms 停稳，crispFast 约 200ms，给退场与小件。原值 ζ 0.72、过冲 3.7%。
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
 * 按下缩放：0.97（图标按钮 0.95，PRESS_ICON），配 `TRANSITION.press`（150ms，无过冲）；ADR 0027 由 0.98 改。**只给独立的命令按钮**（Button / IconButton、工具钮、拨号键、发送）。
 * 下面这些按下只变底色（`active:` 底色 token），不缩放（ADR 0020，同 reui `active:not-aria-[haspopup]`、shadcn、macOS 原生控件）：
 * 弹浮层的触发器（选择框、下拉、筛选片、带 `expanded` 的按钮）、字段、行（列表 / 表格 / 侧栏 / 菜单）、卡片、标签、
 * 链接与文字按钮、媒体缩略图、分页、页签。缩放按比例作用，宽的东西缩 2% 也是好几 pt 的位移，读成整块被按进去。
 */
export const PRESS = 'motion-safe:active:scale-[0.97]'
/** 图标按钮按下缩得更多一点：小目标 0.97 看不出来（NSH「an icon button to 0.95」，ADR 0027） */
export const PRESS_ICON = 'motion-safe:active:scale-[0.95]'

/** 按弹簧把各通道从起点推到终点；打断时从当前位置带着速度接着走。透明度也走弹簧：约 140ms 首次到位，超出 0..1 的部分被截掉 */
export function springMotion(channels: { [C in MotionChannel]?: [number, number] }, name: SpringName = 'crisp', delay?: number): MotionSpec {
  const spec: MotionSpec = { keyframes: channels, spring: SPRING[name] }
  return delay ? { ...spec, delay } : spec
}

type Curve = [number, number, number, number]
const curve = (name: keyof typeof EASE) => [...EASE[name]] as Curve

/**
 * 用户要求减少动态效果时换成只淡的一份（组件标准 7.4）：去掉位移和缩放，80ms 淡入淡出，照样播。
 * 没有透明度的动效原样交回，由 NSH 直接落在终点。
 */
export function reducedFade(spec: MotionSpec, reduced: boolean = untracked(reduceMotion)): MotionSpec {
  if (!reduced || Array.isArray(spec.keyframes) || spec.keyframes.opacity === undefined) return spec
  return { keyframes: { opacity: spec.keyframes.opacity }, duration: REDUCED.duration, easing: curve(REDUCED.easing), ignoreReduceMotion: true }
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

/**
 * 从头播一段入场：先把各通道放到起点。格子复用、内容先排好再露出来时用它，配方带延迟也不会先闪出终点的样子；
 * 刚挂上的照常用 `createMotion({ enter })`
 */
export function playEnter(motion: Motion, spec: MotionSpec): Promise<{ finished: boolean }> {
  if (!Array.isArray(spec.keyframes) && !(untracked(reduceMotion) && !spec.ignoreReduceMotion)) {
    const channels = motion as unknown as Record<string, { set: (value: number) => void } | undefined>
    for (const [name, frames] of Object.entries(spec.keyframes)) channels[name]?.set(Number(frames?.[0]))
  }
  return motion.play(spec)
}

/**
 * 从眼下的样子接着播到 `spec` 的终点，每个通道从此刻的值走过去（组件标准 7.2）。退场都用它：进场还没播完就关掉，也不会先闪成全显。
 * `play` 是从第一个关键帧起的。弹簧本来就从当前值出发；减少动态效果时没换成淡入淡出的那些直接落位，照常 play
 */
export function playOn(motion: Motion, spec: MotionSpec): Promise<unknown> {
  const { keyframes, duration, easing, delay } = spec
  if (spec.spring || Array.isArray(keyframes) || (untracked(reduceMotion) && !spec.ignoreReduceMotion)) return motion.play(spec)
  return Promise.all((Object.keys(keyframes) as MotionChannel[]).map((name) => motion[name].timing(Number(keyframes[name]?.at(-1)), { duration, easing, delay })))
}

/** 页面区块出现（Reveal）的位移：上移 8 */
export const REVEAL_DISTANCE = 8

/** 定位消息的描边：淡入 120、停 1200、淡出 600。`highlighted="flash"` 播完它自己就看不见了，过 `total` 再收回，早了会从中间断掉 */
export const LOCATE_MS = { in: 120, hold: 1200, out: 600, total: 120 + 1200 + 600 } as const

const ROW_DROP = { delay: 60, duration: 280 } as const
const ROW_TRAVEL_MAX = 420

/**
 * 自动打开的节拍：新行落稳（`settle`）后停 `hold` 再打开，内容没准备好就等，从行出现算起最多等 `limit`；
 * 空状态用 `out` 退掉，之后 `total` 全部播完
 */
export const OPEN_BEATS = { settle: ROW_DROP.delay + ROW_DROP.duration, hold: 450, limit: 1200, out: DURATION.quick, total: DURATION.quick + 360 + 7 * 40 } as const

/** 行被挤开、往回补各用多久：进来一行 240，走掉一行 240，有行越过去时 260 */
const SHIFT_MS = { make: DURATION.base, close: DURATION.base, pass: 260 } as const
export type ShiftKind = keyof typeof SHIFT_MS

/** 三次贝塞尔在时间 `t`（0..1）走到哪 */
function bezierAt([x1, y1, x2, y2]: Curve, t: number): number {
  const axis = (a: number, b: number, u: number) => 3 * a * u * (1 - u) ** 2 + 3 * b * u ** 2 * (1 - u) + u ** 3
  let low = 0
  let high = 1
  for (let i = 0; i < 20; i++) {
    const mid = (low + high) / 2
    if (axis(x1, x2, mid) < t) low = mid
    else high = mid
  }
  return axis(y1, y2, low)
}

export type RowShift = {
  /** 写进行的 `transform` */
  transform: readonly { translateY: AnimatedValue }[]
  /** 行的位置刚变了：从原来的地方（离新位置 `from`）走过来。还在走的那一段照旧走完，两段相加，中途不跳 */
  by: (from: number, kind: ShiftKind) => void
  /** 此刻离新位置还有多远 */
  offset: () => number
  /** 立即到位 */
  settle: () => void
}

/**
 * 列表增删时让一行从旧位置走到新位置。只动位移，不重排；增删可以叠着来。减少动态效果时直接到位。
 * 换位置和调 `by` 要在同一批更新里，不然会先闪到新位置
 */
export function createRowShift(): RowShift {
  const lanes = Array.from({ length: 3 }, () => ({ value: createAnimatedValue(0), from: 0, at: 0, duration: 0 }))
  let next = 0
  const left = (lane: (typeof lanes)[number]) => {
    const passed = lane.duration ? (performance.now() - lane.at) / lane.duration : 1
    return passed < 1 ? lane.from * (1 - bezierAt(curve('soft'), passed)) : 0
  }
  const settle = () => {
    for (const lane of lanes) {
      if (lane.duration === 0) continue
      lane.duration = 0
      lane.value.set(0)
    }
  }
  return {
    transform: lanes.map((lane) => ({ translateY: lane.value })),
    by(from, kind) {
      if (!from || untracked(reduceMotion)) return
      const lane = lanes[next]!
      next = (next + 1) % lanes.length
      Object.assign(lane, { from: from + left(lane), at: performance.now(), duration: SHIFT_MS[kind] })
      lane.value.set(lane.from)
      lane.value.timing(0, { duration: lane.duration, easing: curve('soft') }).catch(() => {})
    },
    offset: () => lanes.reduce((sum, lane) => sum + left(lane), 0),
    settle,
  }
}

/** 数字滚完要多久：一次变几位时，最晚起步的那位正好在布局预算里走完 */
export const DIGITS_MS = DURATION.layoutBudget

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
  get reveal(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateY: [REVEAL_DISTANCE, 0] }, duration: 360, easing: [...EASE.soft] as Curve }) },
  /** 新消息进场：上移 4 + 淡入，300ms 减速，不缩放、只做进场 */
  get rise(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateY: [DISTANCE.message, 0] }, duration: 300, easing: [...EASE.enter] as Curve }) },
  /** 对话里的新气泡从下方淡入。文字和图片保持原尺寸、原清晰度。 */
  get bubble(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateY: [DISTANCE.bubble, 0] }, duration: DURATION.base, easing: [...EASE.soft] as Curve }) },
  /** 新的一行到位：从上 2 落下 + 淡入，200ms 减速，只做进场 */
  get rowIn(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateY: [-DISTANCE.row, 0] }, duration: DURATION.normal, easing: [...EASE.enter] as Curve }) },
  /** 实时到达的行：等别的行先让开（60），从上 8 落下 + 淡入，280ms 软落定。首屏、滚动复用、重拉的行不播 */
  get rowDrop(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateY: [-DISTANCE.bubble, 0] }, duration: ROW_DROP.duration, delay: ROW_DROP.delay, easing: curve('soft') }) },
  /** 行原地出现、消失，不挪位置：平铺的搜索结果里只用这一对，分组标题出现也用 `rowFade` */
  get rowFade(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1] }, duration: DURATION.fast, easing: curve('enter') }) },
  get rowFadeOut(): MotionSpec { return reducedFade({ keyframes: { opacity: [1, 0] }, duration: DURATION.micro, easing: curve('exit') }) },
  /** 行离开这个列表、落点不在眼前：原地缩到 0.98 + 淡出，160ms */
  get rowLeave(): MotionSpec { return reducedFade({ keyframes: { opacity: [1, 0], scale: [1, 0.98] }, duration: 160, easing: curve('exit') }) },
  /** 行挪到另一组：副本摆在落点上，从离落点 `from` 的地方走回来，路越长越久（260 + 0.35/pt，300 到 420ms），软落定 */
  rowTravel(from: number): MotionSpec { return { keyframes: { translateY: [from, 0] }, duration: Math.min(ROW_TRAVEL_MAX, Math.max(300, 260 + Math.abs(from) * 0.35)), easing: curve('soft') } },
  /** 要去的组收着：副本摆在组标题上，从离它 `from` 的地方走过去，缩到 0.96 + 淡出，300ms */
  rowSink(from: number): MotionSpec { return reducedFade({ keyframes: { translateY: [from, 0], opacity: [1, 0], scale: [1, 0.96] }, duration: 300, easing: curve('soft') }) },
  /** 落点在看不见的地方：走到列表边上淡掉，420ms */
  rowPass(distance: number): MotionSpec { return reducedFade({ keyframes: { translateY: [0, distance], opacity: [1, 0] }, duration: ROW_TRAVEL_MAX, easing: curve('soft') }) },
  /** 行的副本到位后淡出，露出底下真正的行，内容的差别交叉淡化 */
  get rowHandOver(): MotionSpec { return reducedFade({ keyframes: { opacity: [1, 0] }, duration: DURATION.fast, easing: curve('state') }) },
  /** 有人来了：主色圆环从头像往外荡开，1 → 1.7 + 淡出，900ms；第二圈晚 320。只播一次，减少动态效果时不出 */
  halo(index = 0): MotionSpec { return { keyframes: { opacity: [0.7, 0], scale: [1, 1.7] }, duration: 900, delay: 220 + index * 320, easing: curve('enter') } },
  /** 刚落进来的行铺的一层中性淡底：停 600，再用 1400 褪掉。只有透明度，减少动态效果时照播 */
  get rowTint(): MotionSpec { return { keyframes: [{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0, offset: 1 }], duration: 2000, easing: 'easeOut', ignoreReduceMotion: true } },
  /** 最后一行离开后空状态出现：等行走完（220）再淡入，200ms */
  get emptyIn(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1] }, duration: DURATION.normal, delay: 220, easing: curve('enter') }) },
  /** 分段亮一下：淡入 180、停到 450、淡出，共 900ms。只有透明度，减少动态效果时照播 */
  get segmentFlash(): MotionSpec { return { keyframes: [{ opacity: 0, offset: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 1 }], duration: 900, easing: 'linear', ignoreReduceMotion: true } },
  /** 分段右上角的圆点：从 0 放大，200ms；减少动态效果时直接出现 */
  get segmentDot(): MotionSpec { return { keyframes: { scale: [0, 1] }, duration: DURATION.normal, easing: curve('soft') } },
  /** 面板自动打开（用户没有点，内容自己换上来）：空状态先退，120ms 淡出 + 0.985；下面几段在它退完以后播 */
  get openEmptyOut(): MotionSpec { return reducedFade({ keyframes: { opacity: [1, 0], scale: [1, 0.985] }, duration: DURATION.quick, easing: curve('exit') }) },
  /** 不再能按的操作从标题栏淡掉，120ms */
  get actionsOut(): MotionSpec { return reducedFade({ keyframes: { opacity: [1, 0] }, duration: DURATION.quick, easing: curve('exit') }) },
  /** 自动打开：标题栏淡入 150 */
  get openHeader(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1] }, duration: DURATION.fast, easing: curve('enter') }) },
  /** 自动打开：消息从下 8 浮上来 + 淡入，360ms，一条比一条晚 40 */
  openMessage(index = 0): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateY: [DISTANCE.bubble, 0] }, duration: 360, delay: index * 40, easing: curve('soft') }) },
  /** 自动打开：输入区、侧栏里的内容晚 120 淡入 200 */
  get openLate(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1] }, duration: DURATION.normal, delay: DURATION.quick, easing: curve('enter') }) },
  /** 自动打开：侧栏整块从右 16 滑入 + 淡入，300ms */
  get openPanel(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateX: [DISTANCE.pane, 0] }, duration: DURATION.layoutBudget, easing: curve('soft') }) },
  /** 同一面板里前进（进详情、下一级）：新内容从右 16 滑入 + 淡入；临界阻尼不过冲，横移带回摆读成抖 */
  get paneForward(): MotionSpec { return reducedFade(springMotion({ opacity: [0, 1], translateX: [DISTANCE.pane, 0] }, 'glide')) },
  /** 返回上一层：从左 16 滑入，方向与前进相反，空间上「退回来」 */
  get paneBack(): MotionSpec { return reducedFade(springMotion({ opacity: [0, 1], translateX: [-DISTANCE.pane, 0] }, 'glide')) },
  /** 开关类图标换态（收藏变实心、置顶、静音、复制成功）：新图标从 0.5 放大 + 淡入，200ms（曲线 0.2,0,0,1），没有回弹 */
  get toggle(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], scale: [SCALE_FROM.toggle, 1] }, duration: DURATION.normal, easing: [...EASE.swap] as Curve }) },
  /** 开关类图标离开：缩回 0.5 并淡出，和换上来的那一下对称 */
  get toggleOut(): MotionSpec { return reducedFade({ keyframes: { opacity: [1, 0], scale: [1, SCALE_FROM.toggle] }, duration: DURATION.fast, easing: curve('exit') }) },
  /** 换图标，旧的先走：缩到 0.6 淡出，100，起步就快——两个图形叠着的时候最短，不糊成一团 */
  get iconOut(): MotionSpec { return reducedFade({ keyframes: { opacity: [1, 0], scale: [1, 0.6] }, duration: DURATION.brief, easing: curve('enter') }) },
  /** 换图标，新的随后：晚 FOLLOW 起步，从 0.5 放大淡入，200，不回弹 */
  get iconIn(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], scale: [SCALE_FROM.toggle, 1] }, duration: DURATION.normal, easing: curve('swap'), delay: FOLLOW }) },
  /** 状态刚接通（上线成功）：状态点后面一圈同色光晕从 1 扩到 2.6 并淡出，600ms 减速，只播一次；减少动态效果时直接落在透明 */
  get ripple(): MotionSpec { return { keyframes: { opacity: [0.45, 0], scale: [1, 2.6] }, duration: 600, easing: [...EASE.enter] as Curve } },
  /** 切 tab 后的内容、依次出现的少量条目：上移 4 + 淡入，200ms 减速；第 i 项晚 i × 22，最多错开四项，再往后的和第四项一起，300 以内都停下来；只在进场加延迟 */
  fadeUp(index = 0): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateY: [DISTANCE.content, 0] }, duration: DURATION.normal, easing: [...EASE.enter] as Curve, ...(index ? { delay: staggerDelay(index) } : {}) }) },
  /** 对话框卡片：进 200ms 软落定（0.96 → 1，无过冲），退 150ms（→ 0.98）；ADR 0027。原先是 crisp 弹簧（约 380ms、过冲 3.7%） */
  get popIn(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], scale: [0.96, 1] }, duration: 200, easing: [...EASE.soft] as Curve }) },
  get popOut(): MotionSpec { return reducedFade({ keyframes: { opacity: [1, 0], scale: [1, 0.98] }, duration: 150, easing: [...EASE.exit] as Curve }) },
  /** 命令面板：0.98 → 1、下落 6 + 淡入，200ms 软落定 */
  get paletteIn(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], scale: [0.98, 1], translateY: [-6, 0] }, duration: 200, easing: [...EASE.soft] as Curve }) },
  /** 遮罩：与它托着的卡片同时起止（200 / 150） */
  get fadeIn(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1] }, duration: 200, easing: [...EASE.enter] as Curve }) },
  get fadeOut(): MotionSpec { return reducedFade({ keyframes: { opacity: [1, 0] }, duration: 150, easing: [...EASE.exit] as Curve }) },
  /** 从上方进出（Toast、横幅、告警卡）：进 250ms 软落定、下落 12，退 150ms、上移 6；不缩放 */
  get dropIn(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateY: [-12, 0] }, duration: 250, easing: [...EASE.soft] as Curve }) },
  get dropOut(): MotionSpec { return reducedFade({ keyframes: { opacity: [1, 0], translateY: [0, -6] }, duration: 150, easing: [...EASE.enter] as Curve }) },
  /** 徽标出现：0.96 + 淡入 120ms（Björk / codex 2026-11-24：入场不从小于 0.9 弹出，计数是信息不是庆祝） */
  get badgeIn(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], scale: [0.96, 1] }, duration: 120, easing: 'easeOut' }) },
  /** 徽标归零：80ms 淡出 + 0.96（原先借用对话框的 popOut 长弹簧，退场比进场还慢） */
  get badgeOut(): MotionSpec { return reducedFade({ keyframes: { opacity: [1, 0], scale: [1, 0.96] }, duration: 80, easing: 'easeIn' }) },
  /** @deprecated 改用 `Digits`：只滚变了的那几位，两头接着走 */
  get countUp(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateY: [4, 0] }, duration: DURATION.fast, easing: curve('soft') }) },
  /** @deprecated 改用 `Digits` */
  get countDown(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateY: [-4, 0] }, duration: DURATION.fast, easing: curve('soft') }) },
  /** 数字滚一格，新的那位：从 `from`（增加在下方、减少在上方）滑进来加淡入，200 软落定；和换图标一样，比旧的晚 FOLLOW 起步，不然头两帧叠成一团。一次变几位时一位比一位晚 22，最多错开四位 */
  digitIn(from: number, index = 0): MotionSpec { return { keyframes: { opacity: [0, 1], translateY: [from, 0] }, duration: DURATION.normal, easing: curve('soft'), delay: staggerDelay(index) + FOLLOW } },
  /** 数字滚一格，旧的那位：往另一头滑走加淡出，100，和换图标的旧图标一样快 */
  digitOut(to: number, index = 0): MotionSpec { return { keyframes: { opacity: [1, 0], translateY: [0, to] }, duration: DURATION.brief, easing: curve('enter'), delay: staggerDelay(index) } },
  /** 筛选胶囊出现：0.95 + 淡入，200ms 软落定（ADR 0027） */
  get chipIn(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], scale: [0.95, 1] }, duration: DURATION.normal, easing: [...EASE.soft] as Curve }) },
  /** 同一浮层里进下一步（字段 → 值）：从右 8 滑入 + 淡入，150ms ease-out；返回从左 */
  get stepForward(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateX: [8, 0] }, duration: DURATION.fast, easing: [...EASE.enter] as Curve }) },
  get stepBack(): MotionSpec { return reducedFade({ keyframes: { opacity: [0, 1], translateX: [-8, 0] }, duration: DURATION.fast, easing: [...EASE.enter] as Curve }) },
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
  shimmer(from: number, to: number, index = 0): MotionSpec { return { keyframes: { translateX: [from, to] }, duration: 1200, easing: [...EASE.between] as Curve, iterations: 'infinite', ...(index ? { delay: index * STAGGER } : {}) } },
  /** 等 AI 填写的字段：底边一道细光，从左外扫到右外，index 错开起步 */
  shimmerEdge(from: number, to: number, index = 0): MotionSpec { return { keyframes: { translateX: [from, to] }, duration: 1300, easing: [...EASE.sweep] as Curve, iterations: 'infinite', ...(index ? { delay: index * STAGGER } : {}) } },
}

/** 用弹簧把一个动画值推到 `to`；减少动态效果时直接落位（AnimatedValue 不会自己判断） */
export function springTo(value: AnimatedValue, to: number, name: SpringName = 'crisp'): void {
  if (untracked(reduceMotion)) {
    value.set(to)
    return
  }
  value.spring(to, SPRING[name]).catch(() => {})
}

/** 选中块滑动途中放大到这一档再落回，像 iOS 26 tab 栏被拎起来的那块玻璃 */
const LENS_LIFT = 1.1

/**
 * 手机底部导航的选中块滑到新的一格（`x`）：弹簧移过去，途中放大一点再落回；减少动态效果时直接落位。
 * 返回取消函数，放进 effect 的清理里
 */
export function slideLens(lens: Motion, x: number): () => void {
  if (untracked(reduceMotion)) {
    lens.translateX.set(x)
    return () => {}
  }
  springTo(lens.translateX, x)
  springTo(lens.scale, LENS_LIFT, 'crispFast')
  const settle = setTimeout(() => springTo(lens.scale, 1), DURATION.quick)
  return () => clearTimeout(settle)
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

export type EnterProps = {
  /** 挂载时播的那一段，取 `MOTION` 里的配方 */
  spec: MotionSpec
  /** 布局类 */
  class?: string
  /** 测试用的标识 */
  testID?: string
  /** 跟着这一段入场的内容 */
  children?: JSX.Element
}

/** 挂载时播一次 `spec` 的容器 */
export function Enter(props: EnterProps) {
  const motion = createMotion({ enter: props.spec })
  return (
    <View testID={props.testID} class={props.class} style={motion.style}>
      {props.children}
    </View>
  )
}

export type PopLayerProps = {
  /** 外层 `Presence` 给的离场信号 */
  leave: Leave
  /** 布局类和表面类 */
  class?: string
  /** 测试用的标识 */
  testID?: string
  /** 浮层里的内容 */
  children?: JSX.Element
}

/** 挂在 `Presence` 下、随滚动频繁出没的小浮层（回到底部胶囊）：只淡入淡出，进 150 / 退 100，播完才卸载 */
export function PopLayer(props: PopLayerProps) {
  const motion = presenceMotion(props.leave, {
    enter: reducedFade({ keyframes: { opacity: [0, 1] }, duration: 150, easing: 'easeOut' }),
    exit: () => reducedFade({ keyframes: { opacity: [1, 0] }, duration: 100, easing: 'easeIn' }),
  })
  return (
    <View testID={props.testID} class={props.class} style={motion.style}>
      {props.children}
    </View>
  )
}

export type ChevronProps = {
  /** 展开着。收起、展开各朝哪边由 `rest` 定 */
  expanded?: boolean
  /** @deprecated 改用 `expanded` */
  open?: boolean
  /**
   * 图标尺寸，按图标的档位取
   * @default 12
   */
  size?: number
  /**
   * 颜色 token 名
   * @default 'muted-foreground'
   */
  color?: ColorToken
  /**
   * 收起时朝哪边：`right` 朝右，展开转 90° 朝下（内容接在这一行下面）；`down` 朝下，展开转 180° 朝上（按钮上的「更多」「收起」）
   * @default 'right'
   */
  rest?: 'right' | 'down'
}

/** 折叠区的箭头：收起朝右，展开顺时针转 90° 朝下。和撑开的内容用同一根弹簧（`COLLAPSE_SPRING`），一起动、一起停，不回摆。开合一律转，不换成另一个图标 */
export function Chevron(props: ChevronProps) {
  const expanded = () => props.expanded ?? props.open ?? false
  const down = () => props.rest === 'down'
  const angle = () => (expanded() ? (down() ? 180 : 90) : 0)
  const motion = createMotion({ initial: { rotate: untracked(angle) } })
  let last = untracked(angle)
  effect(() => {
    const to = angle()
    if (reduceMotion()) motion.rotate.set(to)
    else if (to !== last) springTo(motion.rotate, to, COLLAPSE_SPRING)
    last = to
  })
  return (
    <View style={motion.style}>
      <Icon name={down() ? 'chevron-down' : 'chevron-right'} size={props.size ?? 12} color={props.color ?? 'muted-foreground'} />
    </View>
  )
}

/** Swap 的入场方式：up 从下 4 淡入（默认，只为兼容留着，换页签、换内容用 ContentSwap）；forward / back 同一面板里前进 / 返回换层，从右 / 左 16 滑入；toggle 开关图标换态弹一下 */
export type SwapMotion = 'up' | 'forward' | 'back' | 'toggle' | 'next' | 'prev'

const SWAP_SPEC: Record<SwapMotion, () => MotionSpec> = {
  up: () => MOTION.fadeUp(),
  forward: () => MOTION.paneForward,
  back: () => MOTION.paneBack,
  toggle: () => MOTION.toggle,
  next: () => MOTION.stepForward,
  prev: () => MOTION.stepBack,
}

export type SwapProps = {
  /** 内容身份：变了就播一次入场 */
  value: unknown
  /**
   * 从哪边进来；给函数时在 `value` 变的那一刻读
   * @default 'up'
   */
  motion?: SwapMotion | (() => SwapMotion)
  /** 布局类 */
  class?: string
  /** 测试用的标识 */
  testID?: string
  /** 随 `value` 换的内容 */
  children?: JSX.Element
}

/**
 * 换上来的内容：`value` 变了就按 `motion` 播一次入场；首次挂载不播，减少动态效果时只淡 80ms。
 * - 面板里前进 / 返回（列表 → 详情、详情 → 二级页、PaneHeader 的 back）：`motion` 随方向给 `forward` / `back`，不要瞬切（component-standard §15 D8）
 * - 开关图标（收藏、置顶）：`toggle`，IconButton 的 `pressed` 自带
 * `motion` 可以是函数，在 `value` 变的那一刻读（方向由这次导航决定）
 */
export function Swap(props: SwapProps) {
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
 * 画勾：勾从左往右画出来，240；取消时整个淡出 100，淡完再把裁切收回去，不倒着擦。画到一半又取消、又勾上，都从眼下的样子接着走。
 * 裁切给包着图标的那一层 View（`drawStyle`），淡出给图标自己（`drawFade`），两样一起用。减少动态效果时不画，直接换
 */
export function drawStyle(on: boolean): Record<string, string | number> {
  if (reduceMotion()) return {}
  return on
    ? { clipPath: 'inset(0px 0px 0px 0px)', transitionProperty: 'clip-path', transitionDuration: DURATION.base, transitionDelay: 0, transitionTimingFunction: easeCss('state') }
    : { clipPath: 'inset(0px 100% 0px 0px)', transitionProperty: 'clip-path', transitionDuration: 1, transitionDelay: DURATION.brief, transitionTimingFunction: 'linear' }
}
/** 勾上时也用 80 变实：平时这一小截还裁着，看不出来；取消到一半又勾上，从眼下的深浅接着变，不一下跳满 */
export const drawFade = (on: boolean): string => (on ? `opacity-100 transition-opacity duration-[${DURATION.micro}ms] ease-out` : `opacity-0 transition-opacity duration-[${DURATION.brief}ms] ease-exit`)

/** 翻到后一页是 1，前一页是 -1，停着是 0 */
export type CalendarTurn = 1 | -1 | 0

/**
 * 翻页（日历换月）：内容一换，那几行先放到翻过来的那一侧 8、淡到四成，下一帧滑回原位变实，200 软落定。不从全透明起，免得中间空一帧。第一行是表头，不动。
 * 给每一行写同一串类；只有六七行在动，不逐格动。开始滑之后再翻直接到位，不排队。
 * 减少动态效果时别给 1、-1：平台把样式过渡整个跳过，会先画一帧四成淡、再跳回来
 */
export const turnRows = (from: CalendarTurn): string =>
  from === 0
    ? `opacity-100 translate-x-0 transition duration-[${DURATION.normal}ms] ease-[cubic-bezier(${EASE.soft.join(',')})]`
    : `opacity-40 first:opacity-100 ${from > 0 ? 'translate-x-2' : '-translate-x-2'} first:translate-x-0`

/** 折叠撑开、合上，和标题上的箭头：不回弹，300 以内停稳（剩不到半个像素）。和列表增删（`animateLayout('content')`）是同一根 */
const COLLAPSE_SPRING: SpringName = 'crispFast'

/** 质量 1、初速度 0 的阻尼弹簧。沿用同一份刚度和阻尼，避免跨一帧异步回读动画值。 */
function revealProgress(seconds: number) {
  const { damping, stiffness } = SPRING[COLLAPSE_SPRING]
  const a = damping / 2
  const d = Math.sqrt(Math.max(0, a * a - stiffness))
  if (!d) return 1 - (1 + a * seconds) * Math.exp(-a * seconds)
  const slow = a - d, fast = a + d
  return 1 - (fast * Math.exp(-slow * seconds) - slow * Math.exp(-fast * seconds)) / (2 * d)
}

/** FINDINGS 513：Web 的原生 reveal 开始后无法取消。只更新裁切高度，保留正文节点和焦点。 */
function WebReveal(props: { open: boolean; revealed: boolean; children?: JSX.Element }) {
  const height = signal<number | undefined>(untracked(() => props.open) ? undefined : 0)
  const natural = signal(0)
  effect(() => {
    const open = props.open
    const current = untracked(height)
    if (reduceMotion() || (open && (props.revealed || current === undefined))) {
      height.set(open ? undefined : 0)
      return
    }
    const target = open ? natural() : 0
    const from = current ?? untracked(natural)
    if (from === target) {
      height.set(open && target ? undefined : target)
      return
    }
    const start = performance.now()
    const tick = () => {
      const elapsed = performance.now() - start
      const now = from + (target - from) * revealProgress(elapsed / 1000)
      if (elapsed >= DURATION.layoutBudget || Math.abs(now - target) < 0.25) {
        height.set(open ? undefined : 0)
        return
      }
      height.set(now)
      frame = requestAnimationFrame(tick)
    }
    let frame = requestAnimationFrame(tick)
    cleanup(() => cancelAnimationFrame(frame))
  })
  return (
    <View class="overflow-hidden shrink-0" style={{ height: height(), pointerEvents: props.open ? undefined : 'none' }} accessibilityElementsHidden={!props.open}>
      <If when={props.open || height() !== 0}>
        <View class="shrink-0" onLayout={(e) => natural.set(e.bounds.size.height)}>{props.children}</View>
      </If>
    </View>
  )
}

export type CollapseProps = {
  /** 开着没有，由调用方存 */
  open: boolean
  /** 一直显示的那一行（标题、记录行），排在内容上面；不给就只有内容 */
  header?: JSX.Element
  /** 开合的内容：第一次展开才挂载，收起后留着，再展开时是最新的。收起后里面的快捷键、计时跟着停，和切走的页面一样 */
  children?: JSX.Element
  /** 收起时焦点还在内容里，就交给它：通常是标题那颗按钮。不给，下一次 Tab 从窗口开头走起 */
  returnFocus?: () => ViewRef | undefined
  /** 最外层的布局类 */
  class?: string
  /** 测试用的标识，挂在最外层 */
  testID?: string
}

/**
 * 撑开、合上：内容从标题行下面长出来，字同时淡入；合上时原路收回、同时淡出。
 * 内容放在裁切区里，下面的东西跟着让位，不会叠字。折叠标题、记录行、点开才有的说明都用它，不再各写一份 `Collapsible`。
 * 首次挂载就开着的不播；开到一半又合上，从眼下的高度往回走；减少动态效果时高度直接到位
 */
export function Collapse(props: CollapseProps) {
  const early = untracked(() => props.open)
  const mounted = signal(early)
  // 内容先透明地挂上，下一帧才变实，淡入才有起点
  const lit = signal(early)
  const outer = useActive()
  let focused = false
  // FINDINGS 514：移除淡入类仍可能继续过渡。把过渡限于颜色，先让正文完全可见，键盘才能在同一帧操作文末的控件。焦点离开后也不重播。
  const revealed = signal(false)
  const focusIn = () => {
    focused = true
    if (platform.os === 'web' && props.open) {
      revealed.set(true)
      lit.set(true)
    }
  }
  effect(() => {
    if (!props.open) {
      revealed.set(false)
      lit.set(false)
      if (focused) untracked(() => props.returnFocus?.()?.focus())
      return
    }
    mounted.set(true)
    if (!outer() || reduceMotion()) {
      lit.set(true)
      return
    }
    const frame = requestAnimationFrame(() => lit.set(true))
    cleanup(() => cancelAnimationFrame(frame))
  })
  const body = (
    <If when={mounted()}>
      <ActivityContext.Provider value={() => outer() && props.open}>
        {/* 正在收的几百毫秒里内容还挂着：整块设成不可用，Tab 直接跳过，不会按到看不见的按钮 */}
        <View class={`${reduceMotion() ? '' : revealed() ? TRANSITION.color : TRANSITION.fade} ${lit() ? 'opacity-100' : 'opacity-0'}`} accessibilityState={{ disabled: !props.open }} onFocusIn={focusIn} onFocusOut={() => { focused = false }}>{props.children}</View>
      </ActivityContext.Provider>
    </If>
  )
  if (platform.os === 'web') {
    return <View testID={props.testID} class={props.class}>{props.header}<WebReveal open={props.open} revealed={revealed()}>{body}</WebReveal></View>
  }
  return (
    <Collapsible
      testID={props.testID}
      class={props.class}
      open={props.open}
      reveal
      revealSpring={SPRING[COLLAPSE_SPRING]}
      content={body}
    >
      {props.header}
    </Collapsible>
  )
}

/** 同一个位置换东西时叠着的几层：现在的一层，和还没走完的旧的 */
export type SwapStack<T> = {
  /** 从下到上；`still` 是直接换上来的，不播进场 */
  layers: Accessor<readonly { id: number; value: T; still?: boolean }[]>
  /** 现在是哪一层 */
  now: Accessor<number>
  /** 换成 `value`。它还在往外走就让它掉头，不再叠一份新的；`still` 时直接换，旧的当场撤 */
  swap: (value: T, still?: boolean) => void
  /** 走完了，撤掉这一层 */
  drop: (id: number) => void
}

/** `undefined` 是空着的一格：没有东西可退，换的时候直接撤 */
export function swapStack<T>(first: T): SwapStack<T> {
  const layers = signal<readonly { id: number; value: T; still?: boolean }[]>([{ id: 0, value: first }])
  const now = signal(0)
  let last = 0
  return {
    layers,
    now,
    swap(value, still = false) {
      const list = untracked(layers)
      const top = list.find((layer) => layer.id === untracked(now))
      if (top?.value === value && !still) return
      const back = still || value === undefined ? undefined : list.find((layer) => layer.value === value)
      batch(() => {
        if (back) {
          layers.set(list.filter((layer) => layer.value !== undefined))
          now.set(back.id)
          return
        }
        last += 1
        layers.set([...(still ? [] : list.filter((layer) => layer.value !== undefined)), { id: last, value, still }])
        now.set(last)
      })
    },
    drop(id) {
      if (untracked(now) !== id) layers.update((list) => list.filter((layer) => layer.id !== id))
    },
  }
}

/** 停稳时各通道的值 */
const atRest = (name: MotionChannel) => (name === 'opacity' || name.startsWith('scale') ? 1 : 0)
const channelsOf = (spec: MotionSpec) => (Array.isArray(spec.keyframes) ? [] : Object.keys(spec.keyframes)) as MotionChannel[]

/** 其中一层怎么来、怎么走、走到一半怎么掉头：都从眼下的样子接着播。走完把自己撤掉 */
export function layerMotion<T>(stack: SwapStack<T>, id: number, recipe: { enter?: MotionSpec; leave: () => MotionSpec; back: () => MotionSpec }): Motion {
  const motion = createMotion({ enter: recipe.enter })
  let here = true
  let turns = 0
  /** 往外走时动过的通道。回来的配方可能不写它（空心换实心只淡），一起放回原处，不然停稳了还是小的 */
  let moved: MotionChannel[] = []
  effect(() => {
    const on = stack.now() === id
    if (on === here) return
    here = on
    untracked(() => {
      const turn = ++turns
      const done = () => { if (!here && turn === turns) stack.drop(id) }
      const spec = on ? recipe.back() : recipe.leave()
      if (!on) {
        moved = [...new Set([...moved, ...channelsOf(spec)])]
        playOn(motion, spec).then(done, done)
        return
      }
      const rest = Object.fromEntries(moved.map((name) => [name, [atRest(name)]]))
      moved = []
      playOn(motion, { ...spec, delay: 0, keyframes: { ...rest, ...spec.keyframes } }).then(done, done)
    })
  })
  cleanup(() => { turns += 1 })
  return motion
}

export type IconSwapProps = Omit<IconProps, 'name'> & {
  /** 图标名；不给就空着，旧的照样退场，位置留着 */
  name?: IconName
  /**
   * 挂上来的第一枚也播进场：这一枚是用户刚按出来的（按钮上的转圈）
   * @default false
   */
  appear?: boolean
  /** 测试用的标识：换过以后挂在外面这一层，里面每一枚是 `${testID}-${图标名}`。没换过时只有一个图标，没有这一层 */
  testID?: string
}

/** 空心、实心是一对的，外形叠得上：空心那枚原地不动，只让实心的长出来、缩回去 */
const isPair = (a?: IconName, b?: IconName) => a !== undefined && b !== undefined && (a === `${b}-filled` || b === `${a}-filled`)

/**
 * 同一个位置换图标（复制变对勾、播放变暂停、图标变转圈）：旧的先缩小淡出，新的随后放大淡入（`MOTION.iconOut`、`iconIn`），不回弹。
 * 空心换实心（收藏、置顶）时空心的原地不动，实心的从中间长出来盖上；换回去，实心的缩回去、露出空心的。
 * 换成空的（`name` 不给）只有旧的退场，再换回来只有新的进场；转圈停了、紧跟着打勾，也是转圈走、勾来，不是硬切。
 * 首次挂载不播（要播给 `appear`）；只变大小、颜色时原地更新；换得快时从眼下的样子接着走。没换过的只画一个图标，不多占视图。减少动态效果时只淡 80ms
 */
export function IconSwap(props: IconSwapProps) {
  const active = useActive()
  const appear = untracked(() => props.appear === true)
  const stack = swapStack<IconName | undefined>(untracked(() => props.name))
  const swapped = signal(appear)
  let reduced = untracked(reduceMotion)
  let seen = untracked(() => ({ name: props.name, color: props.color }))
  let latest = seen
  let queued = false
  let gone = false
  /** 这一次换的是同一个图形的空心、实心 */
  let pair = false
  /** 换下去那一刻的颜色：往外走时不跟着变 */
  let parting: ColorToken | undefined
  const swap = () => {
    queued = false
    if (gone) return
    if (latest.name !== seen.name) {
      pair = isPair(latest.name, seen.name)
      parting = seen.color
      const still = !untracked(active)
      batch(() => {
        if (!still) swapped.set(true)
        stack.swap(latest.name, still)
      })
    }
    seen = latest
  }
  // 同一下里换了几回只算最后一回：按钮的转圈停了、紧跟着打勾，中间不闪过原来的图标
  effect(() => {
    latest = { name: props.name, color: props.color }
    // 切走时连正在进场的那层一起换成静止图标。切回来时，待执行的微任务也不会重播。
    const previous = reduced
    reduced = reduceMotion()
    if (!active() || (reduced && !previous)) {
      seen = latest
      stack.swap(latest.name, true)
      return
    }
    if (queued) return
    queued = true
    queueMicrotask(swap)
  })
  cleanup(() => { gone = true })
  const size = () => iconSize(props.size ?? 16)
  const box = () => ({ width: size(), height: size() })
  const named = () => props.accessibilityLabel !== undefined && props.name !== undefined
  return (
    <If when={swapped()} else={<If when={stack.layers()[0]!.value} else={<View class={props.class} style={box()} />}>{(name) => <Icon {...props} name={name()} />}</If>}>
      <View testID={props.testID} class={props.class} style={box()} accessible={named()} accessibilityLabel={named() ? props.accessibilityLabel : undefined}>
        <Each of={stack.layers()} key={(layer) => layer.id}>
          {(layer) => {
            const { id, value: name, still } = untracked(layer)
            if (!name) return null
            const solid = name.endsWith('-filled')
            const own = signal<ColorToken | undefined>(undefined)
            const come = () => (!pair ? MOTION.iconIn : solid ? MOTION.toggle : MOTION.fadeIn)
            const motion = layerMotion(stack, id, {
              enter: still || (id === 0 && !appear) ? undefined : come(),
              leave: () => {
                own.set(parting ?? 'foreground')
                return !pair ? MOTION.iconOut : solid ? MOTION.toggleOut : MOTION.fadeOut
              },
              back: () => {
                own.set(undefined)
                return come()
              },
            })
            return (
              <View testID={props.testID && `${props.testID}-${name}`} class="absolute inset-0" style={motion.style}>
                <Icon name={name} size={props.size} color={own() ?? props.color} />
              </View>
            )
          }}
        </Each>
      </View>
    </If>
  )
}

export type ContentSwapProps<T> = {
  /** 当前内容 */
  value: T
  /** 内容身份；不给时用 value 本身 */
  keyOf?: (value: T) => unknown
  /**
   * 换的时候加不加 4pt 模糊；平台不支持时自动只淡
   * @default 'fade'
   */
  effect?: 'fade' | 'blur'
  /** 放在玻璃面上时给 `glass`：不做模糊 */
  surface?: MotionSurface
  /** 这一次要不要直接换、不播：换的是另一个对象（切到别的会话）时返回 true */
  instant?: (from: T, to: T) => boolean
  /** 换上新内容的那一刻调用；直接换的也调 */
  onSwap?: (value: T) => void
  /** 布局类 */
  class?: string
  /** 测试用的标识 */
  testID?: string
  /** 画内容：收到正在显示的那一份（离场期间还是旧的） */
  children: (shown: Accessor<T>) => JSX.Element
}

/**
 * 换内容（语法 swap，ADR 0019）：`value` 的 key 变了，旧内容先离场（80ms），再换上新内容入场（150ms）。
 * - 默认纯淡化；`effect="blur"` 申请 4pt 内容模糊（平台不支持、玻璃面上、减少动态效果时自动退成纯淡化；macOS 目前不支持，FINDINGS 74）。
 * - 连续切换 A→B→C 只演到最新的 C，不排队；同 key 的数据更新原地刷新，不播。首次挂载不播。
 * - 离场期间旧内容不接指针；减少动态效果时直接换。
 * - 不缩放、不位移：位置不变的东西不假装从哪里来（视频 dock-menu 逐帧：模糊代替位移）。
 */
export function ContentSwap<T>(props: ContentSwapProps<T>) {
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
      if (props.instant?.(shown(), next)) {
        clearTimeout(timer)
        txn++
        batch(() => {
          shown.set(next)
          hidden.set(false)
        })
        props.onSwap?.(next)
        return
      }
      if (hidden()) return // 离场中：计时到了换成最新的 pending
      // 平台把样式过渡整个跳过，先藏再显只会多闪一帧空的
      if (reduceMotion()) return shown.set(next)
      hidden.set(true)
      const id = ++txn
      timer = setTimeout(() => {
        if (id !== txn) return
        batch(() => {
          shown.set(pending)
          hidden.set(false)
        })
        props.onSwap?.(pending)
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
      // 只在离场时写。平时写成 'auto' 的话，它放进表格单元格后，同一格里别的按钮和悬停都收不到指针（FINDINGS 93）
      pointerEvents: hidden() ? ('none' as const) : undefined,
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

/**
 * 控件的指针（ADR 0040 第 4 条，取代 ADR 0023）：按钮、菜单行、页签、分段、勾选 / 单选 / 开关 / 滑条、可点的卡片与行都用**默认箭头**，
 * 禁用的控件也不换光标（禁止符号只给「正在进行的操作被禁止」）——NSH Design Guides「Pointer conventions」、macOS 原生控件同样。
 * 常量保留为空串，作为「这是可按的元素」的标记（ui-detail 护栏据此认出可按元素），链接改用 LINK_POINTER
 */
export const POINTER = ''
/** 链接（URL、网页、邮箱：离开应用去外部资源）的指针：手形。只有 role="link" 的元素用它（NSH「Button means application action; Link means external resource」） */
export const LINK_POINTER = 'cursor-pointer'
/**
 * 键盘焦点环（组件标准 3F）：1.5pt 不透明 `ring`，对底 ≥ 3:1，只在键盘导航时出现，鼠标点击不出。
 *
 * 一律用 `outline` 画。`ring-*` 是零模糊阴影，NSH 在 macOS 上会化开成五六级（ADR 0118）；`outline` 在真窗 2x 下一步到位，
 * 不占布局，圆角自己跟着控件外扩，也不会被控件自己的 `overflow-hidden` 和内联投影盖掉。
 *
 * 控件贴着滚动区或裁切容器的边（不到 2pt）时，NSH 在 macOS 上把外环收到控件边缘里面画，四边都完整；容器自己有圆角时，角上仍会缺一点，要留 3pt（2026-12-25 真窗实测）。
 *
 * 颜色平时就给好，聚焦时只加线宽：只在聚焦时给颜色的话，挂着颜色过渡的控件会从黑色渐变到环色，先闪一下黑。
 */
const OUTSIDE = 'outline-offset-1 focus-visible:outline-[1.5px]'
const INSIDE = '-outline-offset-[1.5px] focus-visible:outline-[1.5px]'
/** 画在外面：1pt 底色细缝 + 1.5pt 环，主色按钮的环和按钮同色时靠这道缝分开 */
export const FOCUS_OUTLINE = `outline-ring ${OUTSIDE}`
/** 拿焦点的是 1pt 描边里面的那一层（可按的 Card）：多让 1，环照样隔着细缝画在描边外面 */
export const FOCUS_OUTLINE_FRAMED = 'outline-ring outline-offset-2 focus-visible:outline-[1.5px]'
/** 出错的控件：环跟着换危险色，不让焦点色盖掉出错 */
export const FOCUS_OUTLINE_INVALID = `outline-destructive ${OUTSIDE}`
/** 放在主色实底上的控件（提醒气泡里的按钮、开关）：焦点色和底分不开，换成底上的前景色 */
export const FOCUS_OUTLINE_INVERSE = `outline-primary-foreground ${OUTSIDE}`
/** 画在里面：分段里的单项、贴着裁切边的行，外环会被容器裁掉 */
export const FOCUS_OUTLINE_INSET = `outline-ring ${INSIDE}`
/** 侧栏里的行：画在里面，用侧栏自己的焦点色 */
export const FOCUS_OUTLINE_SIDEBAR = `outline-sidebar-ring ${INSIDE}`
/** 自己就是主色实底、又贴着裁切边的行（侧栏里的来电入口）：画在里面，用底上的前景色 */
export const FOCUS_OUTLINE_INVERSE_INSET = `outline-primary-foreground ${INSIDE}`

/**
 * 焦点在外层的点击区、看得见的是里面一小块时（勾选框、开关的轨道、手机工具栏的图标），环跟着看得见的那块走：
 * 拿焦点的外层挂 `FOCUS_HOST`，里面那块挂 `FOCUS_OUTLINE_PART*`。
 */
export const FOCUS_HOST = 'group/focus'
export const FOCUS_OUTLINE_PART = 'outline-ring outline-offset-1 group-focus-visible/focus:outline-[1.5px]'
export const FOCUS_OUTLINE_PART_INSET = 'outline-ring -outline-offset-[1.5px] group-focus-visible/focus:outline-[1.5px]'
export const FOCUS_OUTLINE_PART_INVERSE = 'outline-primary-foreground outline-offset-1 group-focus-visible/focus:outline-[1.5px]'

/** @deprecated 改用 `FOCUS_OUTLINE` */
export const FOCUS_RING = FOCUS_OUTLINE
/** @deprecated 改用 `FOCUS_OUTLINE_INVERSE` */
export const FOCUS_RING_INVERSE = FOCUS_OUTLINE_INVERSE
/** @deprecated 改用 `FOCUS_OUTLINE_INSET` */
export const FOCUS_RING_INSET = FOCUS_OUTLINE_INSET
/** @deprecated 改用 `FOCUS_OUTLINE_INSET` */
export const FOCUS_RING_COMPACT = FOCUS_OUTLINE_INSET

type Placement = 'top' | 'bottom' | 'left' | 'right'

/**
 * base Popover / HoverCard 的进退场。popupClass 末尾拼 `transition`，再传 `starting` / `ending`。
 * 进场是短的 ease-out（不用弹簧）：下拉是高频交互，弹簧约 380ms 才停稳，加上玻璃面每帧重算背景模糊，打开读成「卡」（2026-11-20 用户反馈）；
 * emil-animations：浮层 150–200ms 减速、从 0.95 以上缩放。原点按 placement 给：Popover 没有指向触发器的原点变量。
 * - menu（下拉、筛选、Cascader、格式菜单）：**不做进场**，直接出现（高频菜单即时出现，设计选择）；退场 110ms 淡出。
 *   实测（ADR 0020 第 4 条）：比 150ms 进场稳定快约 100ms，与普通按钮按下同一量级；开发宿主上进场会卡一下（FINDINGS 77），release 运行时没复现。
 *   焦点照旧立刻给，打开后马上按 ↓ ⏎ 进菜单
 * - card（内容卡：通知、下载中心、转接、待办便签…）：取配方 `popup.card`，从 0.97 + 朝触发器 4pt 软落定，进 180、退 120。
 *   没有原生起止类的浮层（FloatingLayer）用 `cardMotion`，数值同一份
 * transition 只动透明 / 变换。减少动态效果时不缩放、不位移，只淡 80ms（组件标准 7.4）。
 */
export function popupMotion(kind: 'menu' | 'card' | 'hint', placement: Placement = 'bottom'): { transition: string; starting: string; ending: string } {
  const origin = { bottom: 'origin-top', top: 'origin-bottom', left: 'origin-right', right: 'origin-left' }[placement]
  if (reduceMotion()) {
    const fade = `duration-[${REDUCED.duration}ms] ease-ui`
    return { transition: `transition-opacity ${fade}`, starting: kind === 'menu' ? '' : 'opacity-0', ending: `opacity-0 ${fade}` }
  }
  if (kind === 'menu') return { transition: `transition-opacity ${origin}`, starting: '', ending: `opacity-0 duration-[${DURATION.menuExit}ms] ease-exit` }
  // 提示：SCALE_FROM.hint（0.95）+ 透明 ↔ 1，标准缓动 (.4,0,.2,1)，从自身中心缩放；出现 DURATION.fast，消失快一点，DURATION.brief（popup.hint）；
  // 缩放与时长从 token 拼类名，改 token 就改了用户看到的提示动画
  if (kind === 'hint') {
    const from = `opacity-0 scale-[${SCALE_FROM.hint}]`
    return { transition: `transition duration-[${DURATION.fast}ms] ease-ui origin-center`, starting: from, ending: `${from} duration-[${DURATION.brief}ms]` }
  }
  const { enter, exit, scaleFrom, distance = 0 } = cardRecipe()
  const from = `opacity-0 scale-[${scaleFrom}]`
  // 位移按 4pt 一格写成类名：DISTANCE.popup 是 4，就是 translate 1
  const step = distance / 4
  const slide = { bottom: `-translate-y-${step}`, top: `translate-y-${step}`, left: `translate-x-${step}`, right: `-translate-x-${step}` }[placement]
  return {
    transition: `transition duration-[${enter.duration}ms] ease-[cubic-bezier(${EASE[enter.easing].join(',')})] ${origin}`,
    starting: `${from} ${slide}`,
    ending: `${from} duration-[${exit.duration}ms] ease-exit`,
  }
}

const cardRecipe = () => resolveMotion('popup.card', { platform: platform.os as MotionPlatform })

/** 内容卡浮层的进退场，给自己播动画的浮层用（FloatingLayer 停靠、跟着选区走，没有原生浮层的起止类）；数值和 `popupMotion('card')` 是同一份配方 */
export function cardMotion(placement: Placement = 'bottom'): { enter: MotionSpec; exit: MotionSpec; origin: string } {
  const { enter, exit, scaleFrom = 1, distance = 0 } = cardRecipe()
  const from = placement === 'bottom' || placement === 'right' ? -distance : distance
  const slide = placement === 'bottom' || placement === 'top' ? { translateY: [from, 0] as [number, number] } : { translateX: [from, 0] as [number, number] }
  return {
    enter: reducedFade({ keyframes: { opacity: [0, 1], scale: [scaleFrom, 1], ...slide }, duration: enter.duration, easing: curve(enter.easing) }),
    exit: reducedFade({ keyframes: { opacity: [1, 0], scale: [1, scaleFrom] }, duration: exit.duration, easing: curve(exit.easing) }),
    origin: { bottom: 'center top', top: 'center bottom', left: 'right center', right: 'left center' }[placement],
  }
}

/**
 * `Presence` 交给子组件的离场信号：`leaving` 为真时播退场，播完调 `done` 才真正卸载。
 * 退到一半又打开时，新的一份从 `keep` 拿到上一份正在动的那个动画，从当时的样子接着进。用 `presenceMotion` 就不用自己管
 */
export type Leave = { leaving: Accessor<boolean>; done: () => void; keep?: (make: () => Motion) => Motion }

export type PresenceProps<T> = {
  /** 有值就挂上，变空就播退场再卸载 */
  when: T | null | undefined | false
  /** 画内容：收到当前的值，和离场信号 */
  children: (value: Accessor<NonNullable<T>>, leave: Leave) => JSX.Element
}

/**
 * 像 `If`，但 `when` 变空时先让子组件播完退场再卸载（值在两个非空之间切换时原地更新，不播）；退场期间子组件拿到的仍是最后一个值。
 * 退到一半又打开：换上新的一份，里面的状态从头来，画面从退到的地方接着进，不闪（`leave.keep`）。
 * 用户要求减少动态效果时，进退场配方自己换成只淡 80ms 的一份。
 */
export function Presence<T>(props: PresenceProps<T>) {
  const initial = untracked(() => props.when) || null
  const value = signal(initial as NonNullable<T>)
  const mounted = signal(initial !== null)
  // 换一个号就是换一份：旧的卸掉、新的挂上在同一批里，中间没有空的一帧
  const turn = signal(0)
  const leaving = signal(false)
  // 这一份里的几个动画，按创建的先后排；退到一半又打开时，新的一份接着用它们
  let motions: Motion[] = []
  effect(() => {
    const next = props.when
    untracked(() => {
      if (next) {
        batch(() => {
          if (leaving()) turn.update((n) => n + 1)
          else if (!mounted()) motions = []
          leaving.set(false)
          value.set(next)
          mounted.set(true)
        })
      } else if (mounted() && !leaving()) {
        leaving.set(true)
      }
    })
  })
  const done = () => {
    if (!untracked(leaving)) return
    batch(() => {
      leaving.set(false)
      mounted.set(false)
    })
  }
  return (
    <Each of={mounted() ? [turn()] : []} key={(n) => n}>
      {(n) => {
        const mine = untracked(n)
        const current = () => mine === turn()
        let at = 0
        const keep = (make: () => Motion) => (motions[at++] ??= make())
        // 旧的一份播完时，换上来的那份可能又在退场：只认自己这一份的
        return props.children(value, { leaving: () => current() && leaving(), done: () => { if (untracked(current)) done() }, keep })
      }}
    </Each>
  )
}

/**
 * 挂在 `Presence` 下的进退场：挂上播 `enter`，离场播 `exit`，播完卸载。进到一半就关、退到一半又打开，都从当时的透明度和缩放接着走。
 * 一个浮层分几块动时（遮罩和卡片），每块各调一次，不管卸载的那几块给 `holds: false`。
 */
export function presenceMotion(leave: Leave | undefined, spec: { enter?: MotionSpec; exit: () => MotionSpec; holds?: boolean }): Motion {
  const { enter, exit, holds = true } = spec
  let kept = true
  const make = () => {
    kept = false
    return createMotion({ enter })
  }
  const motion = leave?.keep ? leave.keep(make) : make()
  if (kept) {
    // 退场动过、进场没写的通道一起放回去：退场的第一帧就是停着的样子
    const back = untracked(exit)
    const rest = Array.isArray(back.keyframes) ? {} : Object.fromEntries(Object.entries(back.keyframes).map(([name, frames]) => [name, [Number(frames?.[0])]]))
    playOn(motion, enter ? { ...enter, keyframes: { ...rest, ...enter.keyframes } } : { ...back, keyframes: rest }).catch(() => {})
  }
  effect(() => {
    if (!leave?.leaving()) return
    const playing = untracked(() => playOn(motion, exit()))
    if (holds) playing.then(leave.done, leave.done)
    else playing.catch(() => {})
  })
  return motion
}

/**
 * 列表版的 `Presence`：`source` 里消失的项先留在 `items()` 原位、`leaving(key)` 为真，子组件播完退场调 `done(key)` 才移除
 * （移除时其余项用布局动画补位）。退场途中又回到 `source` 的项重新挂载。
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
 * 只淡，不加模糊：macOS 上模糊不走过渡，一步变糊（FINDINGS 74）。
 */
export function underlayFade(hidden: boolean): Record<string, string | number> {
  return { opacity: hidden ? 0 : 1, transitionProperty: 'opacity', transitionDuration: hidden ? DURATION.micro : DURATION.fast, transitionDelay: 0, transitionTimingFunction: easeCss('enter') }
}
