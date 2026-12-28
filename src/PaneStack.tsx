import { View, cleanup, context, createMotion, effect, signal, untracked } from 'nsh'
import type { Accessor, JSX, MotionSpec } from 'nsh'
import { createEntryFocus, createLanding } from './entryFocus'
import { FirstField } from './firstField'
import { focusedControl } from './focusMemory'
import type { Focusable } from './focusMemory'
import { useOverlayWindow } from './overlayWindow'
import { DURATION, EASE, FOCUS_HOST, FOCUS_OUTLINE_PART_INSET, playFrom } from './motion'
import { SurfaceToneContext, surfaceOfClass } from './cardSurface'
import { TOUCH } from './textSize'

/** 下层跟着往左退的比例（iOS / macOS 推入的视差：上层整页滑入，下层只退三成） */
const PARALLAX = 0.3

export type PaneStackProps<T> = {
  /** 推上来的那一层的值；null / undefined 是只剩底层 */
  value: T | null | undefined
  /** 底层（列表）：一直挂着，推上去时只是藏起来，返回不用重建 */
  base: JSX.Element
  /**
   * 上层（详情），按 value 画；返回时退场动画播完才卸载。
   * settled 在推入播完后变 true：重的内容（长正文、Markdown）等它再挂，滑入那一帧只建骨架
   */
  children: (value: Accessor<T>, settled: Accessor<boolean>) => JSX.Element
  /**
   * 上层的底色：放在浮层里用默认的，放在内容区时给 bg-background
   * @default 'bg-popover'
   */
  surfaceClass?: string
  /** 根节点的布局类：两层都是绝对定位、不撑高，高度由这里给（flex-1、h-N） */
  class?: string
  /** 根节点的测试标识 */
  testID?: string
}

/** 推入的那一层里，栏头（PaneHeader）把标题报上来：焦点落在这一层上时读屏念它 */
export const PaneTitleContext = context<((title: Accessor<string>) => () => void) | undefined>(undefined)

/** 推入 / 返回：两处之间的移动，固定 240ms ease-in-out 停稳（弹簧的长尾要近 1s 才「播完」，重内容等不起） */
const slide = (from: number, to: number): MotionSpec => ({ keyframes: { translateX: [from, to] }, duration: DURATION.base, easing: [...EASE.between] as [number, number, number, number] })

/**
 * 同一块面板里的前进 / 返回（列表 → 详情）：上层从右缘整页滑入、盖住底层，底层同时往左退 30%；返回反过来，上层滑出右缘后卸载。
 * 只动位移（240ms ease-in-out），减少动态效果时直接到位。
 * 底层被盖住时仍保持布局（不 display:none）：返回时重新排几百行的那一帧会超过 120fps 门槛（通知中心实测 8–11ms → 1.5ms）；
 * 推入停稳后隐藏底层，键盘和读屏跳过。上层里重的内容等 settled 再挂。只换一小块内容用 Swap。
 *
 * 键盘焦点跟着层走：推进去时进上层第一个输入框，没有就落在上层这块面上，按一下 Tab 是它的第一个控件（通常是返回）；返回时回到推进去时按的那一颗。
 * 鼠标按的不动焦点
 */
export function PaneStack<T>(props: PaneStackProps<T>) {
  const width = signal(0)
  const top = signal<T | null>(untracked(() => props.value ?? null))
  const settled = signal(untracked(() => props.value != null))
  const baseMotion = createMotion()
  const topMotion = createMotion()
  let seq = 0
  let open = untracked(top) !== null
  let moving = false

  // 焦点（组件标准 3.17、3.21）。落在这块面上、不落在返回钮上：连按两下回车，第二下不会把刚推进来的一层又关掉（3.18）
  const landing = createLanding()
  /** 返回时原来那颗已经不在了，落在底层这块面上 */
  const home = createLanding()
  const entry = createEntryFocus(() => landing)
  const window = useOverlayWindow()
  const inside = { base: false, top: false }
  /** 上层带着焦点拆掉了（减少动态效果时马上就拆），这时 `inside.top` 说不准 */
  let dropped = false
  /** 从哪颗推进去的 */
  let from: Focusable | null = null
  let frame = 0
  cleanup(() => cancelAnimationFrame(frame))
  const handOver = (push: boolean) => {
    if (TOUCH) return
    cancelAnimationFrame(frame)
    if (push) {
      inside.top = dropped = false
      from = inside.base ? focusedControl(window) : null
      if (inside.base) entry.enter()
      return
    }
    entry.cancel()
    landing.cancel()
    if (!inside.top) return
    const back = from
    // 等底层重新显示出来再给
    frame = requestAnimationFrame(() => {
      // 这一拍里别处已经拿走了焦点
      if (!inside.top && !dropped) return
      back?.focus()
      // 那颗不在了就没有反应。真窗里「焦点进来了」要晚一两帧才报
      let left = 3
      const check = () => {
        if (inside.base) return
        if (left-- > 0) frame = requestAnimationFrame(check)
        else home.focus()
      }
      check()
    })
  }
  const titles = signal<readonly Accessor<string>[]>([])
  const reportTitle = (title: Accessor<string>) => {
    titles.set([...untracked(titles), title])
    return () => titles.set(untracked(titles).filter((one) => one !== title))
  }
  const ring = () => <View class={`absolute inset-1 rounded-lg ${FOCUS_OUTLINE_PART_INSET}`} style={{ pointerEvents: 'none' }} />

  const move = async (push: boolean) => {
    const id = ++seq
    const w = width() || 380
    // 动画中反向操作，从屏幕上的位置接着走，避免退回起点闪一下。
    const start = push ? w : 0
    const from = moving ? await topMotion.translateX.getValue().catch(() => start) : start
    if (id !== seq) return
    moving = true
    const to = push ? 0 : w
    playFrom(baseMotion, slide((from - w) * PARALLAX, (to - w) * PARALLAX)).catch(() => {})
    await playFrom(topMotion, slide(from, to)).catch(() => {})
    if (id !== seq) return
    moving = false
    if (push) settled.set(true)
    else top.set(null)
  }
  effect(() => {
    const next = props.value ?? null
    untracked(() => {
      if (next !== null) top.set(next)
      // 同层改选只替换内容，保留在途推入的完成回调。
      if (open === (next !== null)) return
      open = next !== null
      if (open) settled.set(false)
      handOver(open)
      void move(open)
    })
  })
  return (
    <View testID={props.testID} class={`relative overflow-hidden ${props.class ?? ''}`} onLayout={(e) => width.set(e.bounds.size.width)}>
      <View
        ref={home.ref}
        class={`absolute inset-0 ${FOCUS_HOST}`}
        focusable={home.focusable()}
        onBlur={home.left}
        onFocusIn={() => { inside.base = true }}
        onFocusOut={() => { inside.base = false }}
        style={{
          ...baseMotion.style,
          pointerEvents: top() !== null ? 'none' : undefined,
          visibility: settled() && props.value != null ? 'hidden' : 'visible',
        }}
        accessibilityElementsHidden={top() !== null}
      >
        {props.base}
        {ring()}
      </View>
      <If when={top()}>
        {(value) => {
          cleanup(() => { dropped = inside.top })
          return (
            <View
              ref={landing.ref}
              class={`absolute inset-0 ${props.surfaceClass ?? 'bg-popover'} ${FOCUS_HOST}`}
              focusable={landing.focusable()}
              role={landing.focusable() ? 'region' : undefined}
              accessibilityLabel={landing.focusable() ? titles().at(-1)?.() : undefined}
              onFocus={() => entry.surfaceFocused(true)}
              onBlur={() => {
                entry.surfaceFocused(false)
                landing.left()
              }}
              onFocusIn={() => {
                inside.top = true
                entry.arrived()
              }}
              onFocusOut={() => { inside.top = false }}
              style={topMotion.style}
            >
              <SurfaceToneContext.Provider value={surfaceOfClass(props.surfaceClass ?? 'bg-popover')}>
                <FirstField.Provider value={entry.register}>
                  <PaneTitleContext.Provider value={reportTitle}>{props.children(value as Accessor<T>, settled)}</PaneTitleContext.Provider>
                </FirstField.Provider>
              </SurfaceToneContext.Provider>
              {ring()}
              {/* 往回滑的途中里面不再接点击，也不漏给底层：连点两下「返回」只退一级 */}
              <If when={props.value == null}><View class="absolute inset-0" focusable={false} onPress={() => {}} /></If>
            </View>
          )
        }}
      </If>
    </View>
  )
}
