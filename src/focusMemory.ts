import { cleanup, context, inputModality, platform, signal, untracked } from 'nsh'
import { uiText } from '../text'
import { SurfaceScopeContext } from './Activity'
import type { SurfaceScope } from './Activity'
import { windowFocused } from './keyboardHolder'
import { activeOverlayWindow, rootWindow, useOverlayWindow } from './overlayWindow'
import type { OverlayWindow } from './overlayWindow'
import { TOUCH } from './textSize'

/** 能接键盘焦点的引用（ViewRef、InputRef 都是） */
export type Focusable = { focus(): void; blur?(): void }

/**
 * 此刻有键盘焦点的是谁：输入框（`field`），按钮、列表行、可按的卡片（`control`）。NSH 查不到「当前焦点在哪个视图」，得焦时记下、失焦时清掉。
 * 每个窗口一份：macOS 上切到别的窗口，原来那个窗口里的不报失焦，切回来也不再报得焦（FINDINGS 339）。
 * 只记一份的话，别的窗口的输入框一得焦就把这边的顶掉，命令面板关掉后焦点会还到那个窗口去
 */
type Held = {
  field: Focusable | null
  control: Focusable | null
  /** `field` 在哪块会收起的面里，页面上的没有 */
  surface?: SurfaceScope
  /** 替 `field` 再放一次焦点，光标不动 */
  again?: () => void
  /** 等着看哪个输入框得焦的 */
  watching: Set<() => void>
}
const windows = new WeakMap<OverlayWindow, Held>()
const heldIn = (window: OverlayWindow): Held => {
  const root = rootWindow(window)
  let held = windows.get(root)
  if (!held) windows.set(root, (held = { field: null, control: null, watching: new Set() }))
  return held
}
const memoryOf = (kind: 'field' | 'control', again?: (node: Focusable) => void) => {
  const held = heldIn(useOverlayWindow())
  const surface = SurfaceScopeContext()
  let mine: Focusable | null = null
  const forget = () => {
    if (!mine || held[kind] !== mine) return
    held[kind] = null
    // 卸掉的输入框和它所在的面不留着
    if (kind === 'field') held.surface = held.again = undefined
  }
  // 带着焦点被卸掉时平台不报失焦，在这里清
  cleanup(forget)
  return {
    ref: (node: Focusable) => { mine = node },
    onFocus: () => {
      if (!mine) return
      held[kind] = mine
      if (kind !== 'field') return
      held.surface = surface
      held.again = () => { if (mine) again?.(mine) }
      for (const fn of [...held.watching]) fn()
    },
    onBlur: forget,
  }
}

/** 这个窗口里有登记过的输入框得焦就叫一声，返回撤销函数 */
export function watchFields(window: OverlayWindow, fn: () => void): () => void {
  const { watching } = heldIn(window)
  watching.add(fn)
  return () => { watching.delete(fn) }
}

/**
 * 输入框接上登记，展开到 Input 上；自己还要用 ref、onFocus、onBlur 的，在里面各调一次，单行的 `selectTextOnFocus` 也要接。
 * 不登记的话，要替它再放一次焦点（`refocusField`）时找不到是谁，光标在、字打不进去（FINDINGS 336、451）
 */
export const fieldMemory = () => {
  const staying = signal(false)
  const memory = memoryOf('field', (node) => {
    staying.set(true)
    node.focus()
    requestAnimationFrame(() => staying.set(false))
  })
  return {
    ...memory,
    /** 平常是 false。再放一次焦点的那一拍是 true：正在编辑的单行框再得一次焦，光标默认会跑到末尾，写了它就留在原处 */
    get selectTextOnFocus() { return staying() },
  }
}

/** 列表行、可按的卡片接上登记，用法同 `fieldMemory`。换层的容器（PaneStack）推进去时要知道是从哪颗按进去的 */
export const controlMemory = () => memoryOf('control')

/** 这个窗口里此刻有键盘焦点的输入框，没有就是 null。`window` 从 `useOverlayWindow()` 拿，不给时是最近聚焦的那个窗口 */
export function focusedField(window: OverlayWindow = activeOverlayWindow()): Focusable | null {
  return heldIn(window).field
}

/**
 * 替此刻拿着焦点的输入框再放一次焦点，光标、选区不动。macOS 真窗口里输入框报了得焦，键盘却还留在浮层的小窗口里：
 * 浮层刚打开时（FINDINGS 451），点外面的输入框把浮层收起时（FINDINGS 336）。NSH 升级后这两处都不用再放，连同 `selectTextOnFocus` 一起删。
 * 别的平台没有这个缺口，不放：网页上点一下输入框，报得焦的当口写了 `selectTextOnFocus` 就成了全选，接着打的字把原文盖掉
 */
export function refocusField(window: OverlayWindow): void {
  if (platform.os !== 'macos') return
  const held = heldIn(window)
  if (held.field) held.again?.()
}

/** 同 `focusedField`，在 `surface` 这块面里、在它里面打开的浮层里的都不算 */
export function fieldOutside(window: OverlayWindow, surface: SurfaceScope): Focusable | null {
  const held = heldIn(window)
  for (let at = held.surface; at; at = at.outer) if (at === surface) return null
  return held.field
}

/** 这个窗口里此刻有键盘焦点的输入框或控件；没有登记过的控件拿着焦点时是 null */
export function focusedControl(window: OverlayWindow): Focusable | null {
  const held = heldIn(window)
  return held.field ?? held.control
}

/**
 * 这个窗口里此刻谁也没拿着键盘焦点：点在空白处、一段字上，或者用鼠标按了按钮（真窗里焦点会离开，又不落到按钮上）。
 * 窗口的根有 `OverlayScope` 时照它说的，直接用的 nsh `Input` 也认得出；没有时只认得登记过的控件
 */
export function focusLoose(window: OverlayWindow): boolean {
  const held = windowFocused(window)
  return held === undefined ? focusedControl(window) === null : !held
}

/**
 * 按了自己就消失的那一段（删掉的一枚、清空钮、关闭钮）接上这两个监听：拆掉的那一刻键盘焦点还在里面，就交给 `to` 给的那个（组件标准 3.17）。
 * NSH 里拿着焦点的视图一拆，焦点就没了着落，下一次 Tab 从窗口开头走起。鼠标按的，焦点本来不在里面，不动；手机没有键盘焦点，不接
 */
export function passFocus(to: () => Focusable | null | undefined): { onFocusIn?: () => void; onFocusOut?: () => void } {
  return passFocusOut(to).own
}

type Within = { onFocusIn?: () => void; onFocusOut?: () => void }

/**
 * 同 `passFocus`，那一段里还能打开浮层时用（筛选条件的编辑器）：`own` 接在这一段上，`popup` 放进 `PopupFocus`，
 * Popover 替浮层里的内容转报。焦点在浮层里、连同触发器一起被收走时也交得出去
 */
export function passFocusOut(to: () => Focusable | null | undefined): { own: Within; popup: Within } {
  if (TOUCH) return { own: {}, popup: {} }
  const window = useOverlayWindow()
  // 两处分开记：浮层关上时，触发器先得到焦点、里面的内容后报离开
  const inside = { own: false, popup: false }
  let leftAt = 0
  // 里面的 × 先拆、这一段隔一下才拆的，先报了离开，焦点还没落到别处：也算在里面
  const dropped = () => Date.now() - leftAt < 60 && untracked(inputModality) !== 'pointer' && focusedControl(window) === null
  cleanup(() => {
    if (inside.own || inside.popup || dropped()) handFocus(window, to)
  })
  const watch = (part: keyof typeof inside): Within => ({
    onFocusIn: () => { inside[part] = true },
    onFocusOut: () => {
      inside[part] = false
      leftAt = Date.now()
    },
  })
  return { own: watch('own'), popup: watch('popup') }
}

export const PopupFocus = context<Within | undefined>(undefined)

/**
 * 把焦点交给同一个窗口里的 `to`。这一拍先给一次；同一下才换上来的控件，要等原生那边排好才接得住，隔一帧看没有谁拿到就再给，最多三次
 */
export function handFocus(window: OverlayWindow, to: () => Focusable | null | undefined): void {
  let left = 3
  const give = () => {
    to()?.focus()
    if (left-- > 0) requestAnimationFrame(() => { if (focusedControl(window) === null) give() })
  }
  setTimeout(give, 0)
}

/**
 * 按钮管好自己的键盘焦点（组件标准 3.17），Button、IconButton、ToolbarButton、InlineAction 共用。`off` 是该不该变灰，`heir` 是调用方给的 `returnFocus`：
 * - 按完自己变灰：样子、按下都照灰的来，但先不真的禁用，等焦点走开再禁用。NSH 里一禁用（只在 `accessibilityState` 里写也一样）焦点就被收走，
 *   下一次 Tab 从窗口开头走起；读屏因此改成念「不可用」（`spoken`）；
 * - 按完自己被收走：带着焦点被拆掉时，把焦点交给 `heir`。
 * 手机没有键盘焦点，变灰就禁用
 */
export function buttonFocus(off: () => boolean, heir: () => (() => Focusable | undefined) | undefined) {
  if (TOUCH) return { disabled: off, held: () => false, spoken: () => undefined, ref: (_: Focusable) => {}, onFocus: () => {}, onBlur: () => {} }
  const window = useOverlayWindow()
  const memory = controlMemory()
  const focused = signal(false)
  cleanup(() => {
    if (!untracked(focused)) return
    memory.onBlur()
    const to = heir()
    if (to) handFocus(window, to)
  })
  return {
    /** 真的禁用 */
    disabled: () => off() && !focused(),
    /** 该灰了，焦点还在上面 */
    held: () => off() && focused(),
    /** 接在 `accessibilityValue` 上：灰着、还没真的禁用时读屏念什么 */
    spoken: () => (off() && focused() ? { text: uiText('ui.common.unavailable') } : undefined),
    ref: memory.ref,
    onFocus: () => {
      focused.set(true)
      memory.onFocus()
    },
    onBlur: () => {
      focused.set(false)
      memory.onBlur()
    },
  }
}
