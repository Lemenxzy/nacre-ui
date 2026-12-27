import { context, effect, untracked } from 'nsh'
import type { Accessor, Context } from 'nsh'
import { WindowFocusContext } from './Activity'

/** 一个窗口里确认框、右键菜单和提示的宿主；从 `useOverlayWindow()` 拿，原样传给 `confirmDialog({ window })` 等 */
export type OverlayWindow = { readonly main: boolean }
export type OverlayTarget = OverlayWindow | 'main'

type Slot = 'menu' | 'toast'
type Host = OverlayWindow & {
  closed: boolean
  slots: Record<Slot, number>
  focused: Accessor<boolean>
  requestFocus?: () => void
  onClose: Set<() => void>
  /** 开着的模态层（Dialog），后开的在后 */
  layers: Host[]
  /** 模态层的宿主属于哪个窗口；窗口自己的宿主是 undefined */
  root?: Host
}

const createHost = (main: boolean, requestFocus?: () => void): Host => ({ main, closed: false, slots: { menu: 0, toast: 0 }, focused: () => false, requestFocus, onClose: new Set(), layers: [] })

export const mainOverlayWindow: OverlayWindow = createHost(true)
const main = mainOverlayWindow as Host
const hosts = new Set<Host>([main])
/** 最近一次有键盘焦点的窗口 */
let active: Host = main
/** 最近一次换焦点之后，指针又进入的窗口。macOS 上右键没聚焦的窗口不会让它聚焦，菜单要看指针；新窗口开在静止的指针下不报进入，所以换焦点时清掉 */
let pointer: Host | undefined

export const OverlayWindowContext: Context<OverlayWindow> = context<OverlayWindow>(mainOverlayWindow)

/** 组件体里调用：所在窗口的宿主。等完请求才弹确认的流程先拿好它，用户中途切了窗口也弹在发起的窗口 */
export function useOverlayWindow(): OverlayWindow {
  return OverlayWindowContext()
}

/** 事件处理函数里调用：此刻最近聚焦的窗口。拿不到组件上下文的 .ts 流程在等请求之前先取，之后传给 `window` */
export function activeOverlayWindow(): OverlayWindow {
  return active
}

export function openOverlayWindow(requestFocus?: () => void): OverlayWindow {
  const host = createHost(false, requestFocus)
  hosts.add(host)
  return host
}

export function closeOverlayWindow(window: OverlayWindow): void {
  const host = window as Host
  host.closed = true
  hosts.delete(host)
  // 焦点可能在这个窗口卸载之前就到了下一个窗口
  if (active === host) active = [...hosts].find((other) => !other.main && untracked(other.focused)) ?? main
  if (pointer === host) pointer = undefined
  for (const fn of [...host.onClose]) fn()
  host.onClose.clear()
}

export function pointerEntered(window: OverlayWindow): void {
  if (!(window as Host).closed) pointer = window as Host
}

/** 宿主组件体里调用：登记本窗口能画哪一类浮层，并跟着窗口焦点更新「最近聚焦的窗口」；返回撤销函数 */
export function mountOverlaySlot(window: OverlayWindow, slot: Slot): () => void {
  const host = window as Host
  host.slots[slot] += 1
  if (slot === 'menu') {
    const focused = WindowFocusContext()
    host.focused = focused
    effect(() => {
      if (!focused() || host.closed) return
      active = host
      pointer = undefined
    })
  }
  return () => {
    host.slots[slot] -= 1
  }
}

const usable = (host: Host | undefined, slot: Slot): host is Host => host !== undefined && !host.closed && host.slots[slot] > 0

/** 没指定窗口时用最近聚焦的窗口，它没挂对应宿主就用主窗口。指定的窗口已经关了返回 null，调用方按取消处理 */
export function overlayTarget(target: OverlayTarget | undefined, slot: Slot): OverlayWindow | null {
  if (target === 'main') return main
  if (target) return (target as Host).closed ? null : usable(target as Host, slot) ? target : main
  return usable(active, slot) ? active : main
}

/** 右键菜单的窗口：没指定时用指针所在的窗口；那个窗口没聚焦、焦点在应用的另一个窗口时让它聚焦，菜单和随后的确认才收得到键盘 */
export function menuTarget(target: OverlayTarget | undefined): OverlayWindow | null {
  if (target || !usable(pointer, 'menu')) return overlayTarget(target, 'menu')
  const host = pointer
  if (host !== active) {
    if (!untracked(host.focused) && [...hosts].some((other) => other !== host && untracked(other.focused))) host.requestFocus?.()
    active = host
  }
  return host
}

/**
 * Dialog 组件体里调用：在它的模态层里另开一个宿主。模态层压着页面级的宿主，对话框里弹的右键菜单和气泡确认要画在这一层，
 * 否则点上去落到遮罩。`leave` 在退场开始时调，之后弹的回到下面一层；`close` 在卸载时调，没回答的按取消处理
 */
export function openPopupLayer(window: OverlayWindow): { host: OverlayWindow; enter(): () => void; close(): void } {
  const parent = window as Host
  const layer = createHost(false)
  layer.root = parent.root ?? parent
  const leave = () => {
    parent.layers = parent.layers.filter((other) => other !== layer)
  }
  return {
    host: layer,
    enter() {
      parent.layers = [...parent.layers, layer]
      return leave
    },
    close() {
      leave()
      closeOverlayWindow(layer)
    },
  }
}

/** 这个窗口里右键菜单和气泡确认该画在哪：最上面的模态层，没有就是窗口自己 */
export const popupLayer = (window: OverlayWindow): OverlayWindow => (window as Host).layers.at(-1) ?? window

/** 宿主所在的窗口：对话框的模态层另有一个宿主，但和它底下的页面是同一个窗口 */
export const rootWindow = (window: OverlayWindow): OverlayWindow => (window as Host).root ?? window

/** 模态层提供给自己的内容，值是它的 `openPopupLayer().host`。内容里 `useOverlayWindow()` 拿到的仍是窗口 */
export const OwnLayerContext: Context<OverlayWindow | undefined> = context<OverlayWindow | undefined>(undefined)

/** 组件体里调用：这里的内容画在哪一层，从这里弹的右键菜单和气泡确认也画在这一层。对话框里又另开了窗口的，归那个窗口 */
export function useOwnLayer(): OverlayWindow {
  const window = useOverlayWindow()
  const layer = OwnLayerContext()
  return layer && rootWindow(layer) === rootWindow(window) ? layer : window
}

/** 每个窗口各一份状态，窗口关闭时调 `onClose`。主窗口那份一开始就建好，不跟着宿主组件卸载：换壳、重新登录后没回答的确认还在 */
export function perOverlayWindow<T>(create: () => T, onClose: (state: T) => void): (window: OverlayWindow) => T {
  const states = new Map<OverlayWindow, T>([[mainOverlayWindow, create()]])
  return (window) => {
    const existing = states.get(window)
    if (existing) return existing
    const state = create()
    states.set(window, state)
    onOverlayWindowClose(window, () => {
      states.delete(window)
      onClose(state)
    })
    return state
  }
}

/** 某个窗口关闭时调用一次；返回撤销函数 */
export function onOverlayWindowClose(window: OverlayWindow, fn: () => void): () => void {
  const host = window as Host
  host.onClose.add(fn)
  return () => host.onClose.delete(fn)
}
