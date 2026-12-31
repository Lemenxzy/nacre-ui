import { context } from 'nsh'
import type { Signal } from 'nsh'
import { rootWindow } from './overlayWindow'
import type { OverlayWindow } from './overlayWindow'

/**
 * 每个窗口的键盘此刻归谁。NSH 查不到焦点在哪个视图上（FINDINGS 75、130、150），等接口的确认（气泡、对话框）却要知道自己还拿不拿着：
 * 拿着，收起时才把焦点还给按钮、失败时才把焦点放到确认钮上；用户已经在别处打字时再动焦点，就是抢。
 *
 * 只靠它自己的面报焦点进出，不靠别处的控件来登记，所以直接用的 nsh/base 输入框、代码里的 `ref.focus()` 都认得出。
 * 焦点离开了面，可能是别处拿走了，也可能是没人拿着（按钮变成不可点、点了空白处）：由窗口的根（`OverlayScope`）分辨。
 * 没有 `OverlayScope` 的窗口分不出：等的时候把焦点停在一个地方（气泡是占位，对话框是卡片），离开它就当别处拿走了，宁可不还焦点，也不抢。
 * 气泡不管有没有 `OverlayScope` 都停到占位上，原因见 Popover 里的占位
 */
type Keyboard = {
  holder: KeyboardSurface | 'elsewhere' | null
  /** 焦点在不在这个窗口里；没有 `OverlayScope` 时不知道 */
  inWindow: boolean | undefined
}

const keyboards = new WeakMap<OverlayWindow, Keyboard>()
const keyboardOf = (window: OverlayWindow): Keyboard => {
  const root = rootWindow(window)
  const existing = keyboards.get(root)
  if (existing) return existing
  const created: Keyboard = { holder: null, inWindow: undefined }
  keyboards.set(root, created)
  return created
}

/** 这个窗口里此刻有没有谁拿着键盘焦点。窗口的根没有 `OverlayScope` 时不知道，返回 undefined */
export const windowFocused = (window: OverlayWindow): boolean | undefined => keyboardOf(window).inWindow

/** 确认所在的面。`entered`、`left` 接在它的 onFocusIn、onFocusOut 上 */
export type KeyboardSurface = {
  /** 窗口的根有 `OverlayScope`，分得出「别处拿走了」和「没人拿着」 */
  scoped: boolean
  /** 用户刚操作过它：之前去过别处也不算了 */
  claim(): void
  entered(): void
  left(): void
  /** 键盘归它：焦点在里面，或离开之后没有别处拿走 */
  holds(): boolean
}

function keyboardSurface(window: OverlayWindow): KeyboardSurface {
  const keyboard = keyboardOf(window)
  const surface: KeyboardSurface = {
    scoped: keyboard.inWindow !== undefined,
    claim: () => {
      if (keyboard.holder !== surface) keyboard.holder = null
    },
    entered: () => {
      keyboard.holder = surface
    },
    left: () => {
      if (keyboard.holder !== surface) return
      keyboard.holder = null
      // 窗口的根比里面的面晚一步收到焦点离开。认定之后不再改：输入框里按回车会让它失去焦点，那也不等于键盘又归气泡了。
      // 给 1 毫秒不给 0：到期就是现在的定时器会让 `nsh test` 少等一步，按下「取消」返回时遮罩可能还在（FINDINGS 340）
      setTimeout(() => {
        if (keyboard.holder === null && keyboard.inWindow !== false) keyboard.holder = 'elsewhere'
      }, 1)
    },
    holds: () => keyboard.holder === surface || (keyboard.holder === null && keyboard.inWindow === false),
  }
  return surface
}

/** 窗口的根报焦点进出。面自己的 `entered` 先到，走到这里还没人认领就是别处拿走了 */
export function windowFocusChanged(window: OverlayWindow, inside: boolean): void {
  const keyboard = keyboardOf(window)
  keyboard.inWindow = inside
  if (inside && keyboard.holder === null) keyboard.holder = 'elsewhere'
}

/** 点了表格的行，键盘就归表格。NSH 0.11.0 起表格自己会报焦点进入；更早的版本不报（FINDINGS 211），由表格说一声 */
export function keyboardTaken(window: OverlayWindow): void {
  keyboardOf(window).holder = 'elsewhere'
}

/** Popover、Dialog 交给外面那个等接口的确认的几件事 */
export type ConfirmSurface = {
  /** 它开了之后，本窗口没有再开别的浮层 */
  onTop: () => boolean
  /** 键盘归它 */
  holds: () => boolean
  /** 点了确认，开始等接口：从这时起键盘归它，直到别处拿走 */
  claim: () => void
  /** 收起的动画还没放完 */
  closing: () => boolean
}
/** 等接口的确认提供，里面的 Popover、Dialog 填上自己；后填的算数 */
export const ConfirmSurfaceSlot = context<Signal<ConfirmSurface | undefined> | undefined>(undefined)

/**
 * Popover、Dialog 组件体里调用：承载等接口的确认时填上自己，返回的 `entered`、`left` 接在面的焦点进出上。
 * 不承载的返回 undefined，不登记：焦点进到里面的气泡，外层也会收到进入，登记了就把键盘从气泡那里认走了。
 * `park` 是点了确认、开始等接口时把焦点停到哪；`scoped` 为 true 时分得出焦点去了哪，可以不停
 */
export function useConfirmSurface(window: OverlayWindow, onTop: () => boolean, park: (scoped: boolean) => void, closing: () => boolean = () => false): KeyboardSurface | undefined {
  const slot = ConfirmSurfaceSlot()
  if (!slot) return undefined
  const keyboard = keyboardSurface(window)
  slot.set({
    onTop,
    holds: () => onTop() && keyboard.holds(),
    claim: () => {
      keyboard.claim()
      park(keyboard.scoped)
    },
    closing,
  })
  return keyboard
}
