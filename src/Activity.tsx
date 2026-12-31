import { Overlay, View, cleanup, computed, context, effect, keymap, lifecycle, signal, untracked } from 'nsh'
import type { Accessor, JSX, KeyBindingOptions, Signal } from 'nsh'
import { useOwnLayer } from './overlayWindow'
import { holdPage } from './pages'
import { TOUCH } from './textSize'

/** 所在的页面是否激活：壳把访问过的页面留着、切走时隐藏，隐藏的页面读到 false；不在任何页面里时为激活 */
export const ActivityContext = context<Accessor<boolean>>(() => true)

/** 当前是否激活，组件体里调用；返回的 accessor 随激活状态变 */
export function useActive(): Accessor<boolean> {
  return ActivityContext()
}

/**
 * 组件体里调用：激活时执行 `fn`，失活（或组件卸载）时执行它返回的清理。
 * 全局只有一份、最后登记的生效（标题、记录页动作），或绑在应用上而不是视图上（keymap）的东西用它包住，隐藏的页面就不会抢当前页面的
 */
export function whenActive(fn: () => void | (() => void)): void {
  const active = ActivityContext()
  effect(() => {
    if (!active()) return
    return untracked(fn)
  })
}

/**
 * 按 Esc 该收起的那一层：对话框、抽屉、气泡各自提供，里面的取最近的一层；不在任何一层里、抽屉此刻关不掉时是 undefined。
 * 给的是 accessor：抽屉能不能关会中途变，按下时再问。
 * 富文本编辑器有焦点时 Esc 到不了外面（FINDINGS 214），基于它的输入框截住 Esc 后调它，和在普通输入框里按 Esc 一样
 */
export const EscapeClose = context<Accessor<(() => void) | undefined>>(() => undefined)

/** 所在窗口是否有键盘焦点：应用在每个窗口的根提供；不提供时（单窗口、手机）为真 */
export const WindowFocusContext = context<Accessor<boolean>>(() => true)

type KeyHandler = (e: { keystroke: string }) => void

export interface WindowKeymap {
  bind(keystroke: string, handler: KeyHandler, options?: KeyBindingOptions): () => void
  bind(bindings: Record<string, KeyHandler>, options?: KeyBindingOptions): () => void
}

/** 会收起的面（抽屉、悬浮面板、气泡）提供给自己的内容 */
export type SurfaceScope = {
  /** 里面绑在窗口上的键跟着这块面走：开始收起就解除，又打开再绑上。返回解除的函数 */
  follow(bind: () => () => void): () => void
  /** 它或外面套着它的面正在收起 */
  leaving(): boolean
  /** 外面套着它的那块面 */
  outer: SurfaceScope | undefined
}
/** 最近的一块会收起的面；不在任何面里时是 undefined */
export const SurfaceScopeContext = context<SurfaceScope | undefined>(undefined)

/**
 * 组件体里调用，会收起的面建一个，`scope` 放进 `SurfaceScopeContext`，开始收起叫 `turn(true)`，又打开叫 `turn(false)`。
 * 面要等动画放完才卸下，光靠卸下来解除的话，那一小会儿里 ⌘⏎ 触发的还是它的提交，页面自己的收不到。外层的面收起，里面的也跟着解除
 */
export function createSurfaceScope(): { scope: SurfaceScope; turn: (leaving: boolean) => void } {
  const bound = new Set<{ bind: () => () => void; off?: () => void }>()
  const off = { own: false, outer: false }
  const leaving = () => off.own || off.outer
  const apply = () => {
    for (const one of bound) {
      if (!leaving()) one.off ??= one.bind()
      else {
        one.off?.()
        one.off = undefined
      }
    }
  }
  const turn = (who: keyof typeof off, on: boolean) => {
    off[who] = on
    apply()
  }
  const outer = SurfaceScopeContext()
  outer?.follow(() => {
    turn('outer', false)
    return () => turn('outer', true)
  })
  return {
    scope: {
      leaving,
      outer,
      follow(bind) {
        const one: { bind: () => () => void; off?: () => void } = { bind }
        bound.add(one)
        apply()
        const drop = () => {
          one.off?.()
          one.off = undefined
          bound.delete(one)
        }
        // 组件体、effect 里绑的不自己解除也行：跟着它们走
        cleanup(drop)
        return drop
      },
    },
    turn: (on) => turn('own', on),
  }
}

/**
 * 组件体里调用，得到一个绑键用的函数，传进去的是真正去绑的那一步：在会收起的面里，一开始收起就解除，又打开再绑上；不在里面就照常绑。
 * 面自己绑的（菜单的 Tab、方向键）排在自己的 Provider 外面，查不到自己，把 `surface` 传进来
 */
export function useSurfaceBind(surface: SurfaceScope | undefined = SurfaceScopeContext()): (bind: () => () => void) => () => void {
  return (bind) => (surface ? surface.follow(bind) : bind())
}

/**
 * 组件体里调用：同 `keymap.bind`，但处理函数只在所在窗口有焦点时执行。
 * 应用根（主窗口）里绑的键在每个窗口都会触发，另开窗口聚焦时按的键不该动主窗口的就用它绑。
 * 在抽屉、悬浮面板、气泡里绑的，面一开始收起就解除，不等动画放完；直接用 `keymap.bind` 绑的要到卸下才解除
 */
export function useWindowKeymap(): WindowKeymap {
  const focused = WindowFocusContext()
  const follow = useSurfaceBind()
  const own = (fn: KeyHandler): KeyHandler => (e) => {
    if (untracked(focused)) fn(e)
  }
  return {
    bind(keys: string | Record<string, KeyHandler>, handler?: KeyHandler | KeyBindingOptions, options?: KeyBindingOptions) {
      return follow(() => typeof keys === 'string'
        ? keymap.bind(keys, own(handler as KeyHandler), options)
        : keymap.bind(Object.fromEntries(Object.entries(keys).map(([k, fn]) => [k, own(fn)])), handler as KeyBindingOptions | undefined))
    },
  }
}

/**
 * 保活的页面（参照 React 19 的 `<Activity>`）：子树留着（状态、滚动位置都在），里面的 `useActive` / `whenActive` 读到失活；嵌套时外层失活，里面也失活。
 * 失活时不从排版里拿掉：叠在原位（绝对定位铺满）、`visibility: hidden` 不画、不接指针、读屏跳过。原先用 `display: none`，
 * 切回来时整页（几千个节点）要重新排版，那一帧 20–35ms，连掉 2–4 帧，图标栏底色的淡入正好起在这一帧上，读成抖动
 * （2026-12-02 tests/perf/rail.test.tsx 实测，120fps 硬门槛）
 *
 * **约定：失活的页面仍在排版里。** 页面里会定时变的东西（计时、「3 分钟前」、轮询来的数字）在后台每变一次，整页都要在后台重排，
 * 撞上前台的动画就掉帧（会话页每秒一跳的计时约 676 个操作，2026-12-02 --trace 查出）。定时刷新用 `useClock`（后台自动停）；
 * 自己写的定时器、轮询用 `useActive()` / `whenActive` 在失活时停下
 */
export function Activity(props: { active: boolean; class?: string; testID?: string; children?: JSX.Element }) {
  const parent = ActivityContext()
  const active = computed(() => parent() && props.active)
  const page = holdPage(useOwnLayer(), active)
  return (
    <View
      ref={(node) => page.view.set(node)}
      onLayout={page.moved}
      testID={props.testID}
      class={props.class}
      classList={{ 'absolute inset-0': !active() }}
      accessibilityElementsHidden={!active()}
      style={{ visibility: active() ? 'visible' : 'hidden', pointerEvents: active() ? undefined : 'none' }}
    >
      <ActivityContext.Provider value={active}>{props.children}</ActivityContext.Provider>
      {/* 只有外层移动时（收起侧栏）onLayout 不报；贴着它的浮层会报。零尺寸，不画也不接指针 */}
      <If when={!TOUCH}>
        <Overlay class="w-0 h-0" style={{ pointerEvents: 'none' }} anchor={page.view()} placement="top" align="start" onPosition={page.moved} />
      </If>
    </View>
  )
}

/** 同一间隔共用一个定时器（毫秒 → 当前时间与订阅数） */
const clocks = new Map<number, { now: Signal<number>; subscribers: number; timer: ReturnType<typeof setInterval> | undefined }>()

/**
 * 每隔 `intervalMs`（默认 1 秒）跳一次的当前时间（毫秒），给计时、相对时间这类定时刷新用；组件体里调用，卸载时退订，没人用就停表。
 * 所在页面失活（Activity 保活、隐藏）或窗口进了后台时停在离开前的那一刻，切回前台立刻追上当前时间：失活的页面仍在排版里，
 * 后台每跳一次都会整页重排（见 Activity 的约定）。不在任何 Activity 里时一直走
 */
export function useClock(intervalMs = 1000): Accessor<number> {
  let clock = clocks.get(intervalMs)
  if (!clock) {
    clock = { now: signal<number>(Date.now()), subscribers: 0, timer: undefined }
    clocks.set(intervalMs, clock)
  }
  const entry = clock
  entry.subscribers += 1
  if (!entry.timer) {
    entry.now.set(Date.now())
    // 窗口看不见时也停：每跳一次都会提交界面，引擎随后做一次整堆 GC
    entry.timer = setInterval(() => {
      if (untracked(lifecycle) !== 'background') entry.now.set(Date.now())
    }, intervalMs)
  }
  effect(() => {
    if (lifecycle() !== 'background') untracked(() => entry.now.set(Date.now()))
  })
  cleanup(() => {
    entry.subscribers -= 1
    if (entry.subscribers === 0 && entry.timer) {
      clearInterval(entry.timer)
      entry.timer = undefined
    }
  })
  const active = ActivityContext()
  let shown = untracked(entry.now)
  return computed(() => {
    const time = entry.now()
    if (active()) shown = time
    return shown
  })
}
