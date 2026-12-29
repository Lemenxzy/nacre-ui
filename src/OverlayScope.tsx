import { View, cleanup, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { WindowFocusContext } from './Activity'
import { windowFocusChanged } from './keyboardHolder'
import { OverlayWindowContext, closeOverlayWindow, mainOverlayWindow, openOverlayWindow, pointerEntered } from './overlayWindow'
import { TOUCH } from './textSize'

export type OverlayScopeProps = {
  /** 主窗口的根用它，默认 false。主窗口的宿主一直在，只是登记指针进出 */
  main?: boolean
  /** 本窗口是否有键盘焦点（`() => win.state()?.focused !== false`），确认框和提示据此选窗口；不传时沿用外层已提供的 */
  focused?: () => boolean
  /** 右键没聚焦的窗口时调用，让这个窗口聚焦（`win.focus()`），菜单才收得到键盘 */
  onFocusRequest?: () => void
  /** 根节点的布局类，不给时是 `flex-1` */
  class?: string
  /** 测试用的标识 */
  testID?: string
  /** 窗口的内容；同时放一个 `ContextMenuHost`，要在本窗口出提示再放一个 `ToastHost` */
  children?: JSX.Element
}

/**
 * 多窗口应用里包在每个窗口的根：里面触发的确认框、右键菜单和提示显示在这个窗口。
 * 单窗口应用可以不用；用 `<OverlayScope main>` 包上，等接口的确认、抽屉收起时才分得出用户是去了别处还是只点了空白处（分不出时当去了别处，不还焦点）。
 * 窗口关闭（本组件卸载）时，这个窗口里没回答的确认按取消处理，菜单的 Promise 完成，没收起的提示移到主窗口
 */
export function OverlayScope(props: OverlayScopeProps) {
  const host = untracked(() => props.main) ? mainOverlayWindow : openOverlayWindow(() => props.onFocusRequest?.())
  if (!host.main) cleanup(() => closeOverlayWindow(host))
  const focused = untracked(() => props.focused) ?? WindowFocusContext()
  windowFocusChanged(host, false)
  return (
    <View testID={props.testID} class={props.class ?? 'flex-1'} onMouseEnter={TOUCH ? undefined : () => pointerEntered(host)} onFocusIn={() => windowFocusChanged(host, true)} onFocusOut={() => windowFocusChanged(host, false)}>
      <WindowFocusContext.Provider value={focused}>
        <OverlayWindowContext.Provider value={host}>{props.children}</OverlayWindowContext.Provider>
      </WindowFocusContext.Provider>
    </View>
  )
}
