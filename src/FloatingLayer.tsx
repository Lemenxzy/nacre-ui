import { Overlay, effect } from 'nsh'
import type { Align, Bounds, JSX, Point, ViewRef } from 'nsh'
import { MOTION, cardMotion, presenceMotion } from './motion'
import type { Leave } from './motion'
import type { PopoverPlacement } from './Popover'
import { SurfaceScopeContext } from './Activity'
import { FloatSurface } from './FloatSurface'
import { createLeaveFocus } from './leaveFocus'
import { closeOnce, leavingPointer } from './leaveGuard'
import { OVERLAY_CLASS, overlayStyle } from './surface'
import { SurfaceToneContext } from './cardSurface'
import { FieldDetails } from './Field'

export type FloatingPosition =
  | { anchor: Bounds | Point | ViewRef; placement?: PopoverPlacement; align?: Align; offset?: number; margin?: number }
  | { left: number; bottom: number }

/** glass 通知卡；panel 不透明的操作面板；compact 单个选区操作 */
export type FloatingLayerVariant = 'glass' | 'panel' | 'compact'

export type FloatingLayerProps = {
  /** 原生选区、点或视图锚点（自动避边），或距窗口左、下缘的停靠位置 */
  position: FloatingPosition
  /**
   * 面的结构：glass 通知卡（桌面实底、手机玻璃）；panel 不透明的操作面板，圆角和投影同对话框；compact 单个选区操作，小圆角，只淡入淡出。
   * @default 'glass'
   */
  variant?: FloatingLayerVariant
  /**
   * 旧名，改用 `variant`；两个都给时以 variant 为准。
   * @deprecated 用 `variant`
   */
  surface?: FloatingLayerVariant
  /** 外层 `Presence` 给的退场句柄：播完退场才卸载 */
  leave: Leave
  /** 按了 Esc。只在传入时监听；来电卡不接管 Esc 或点外事件 */
  onCancel?: () => void
  /** 点了浮层外面。只在传入时监听 */
  onPressOutside?: (event: { pagePosition: Point }) => void
  /**
   * 收起时键盘焦点还在浮层里，就交给它返回的视图。不给时交还给锚点；锚点是选区或点、停靠在窗口边缘时没有可交的，要自己给。
   * 点外面收起的，点的是输入框，焦点归它；点的是空白处才交还（窗口的根要有 `OverlayScope` 才分得出）；要交还的视图已经滚出画面就不还，免得页面跟着滚回去。按里面的按钮要把焦点送去别处再收起，也让它返回那个控件，不要只在按钮里调 `focus()`
   */
  returnFocus?: () => ViewRef | undefined
  /** 读屏对浮层的称呼 */
  accessibilityLabel?: string
  /** 布局类（内边距、宽度） */
  class?: string
  /** 测试用的标识 */
  testID?: string
  /** 浮层里的内容 */
  children: JSX.Element
}

/** 无触发器的非模态浮层：打开时不移动焦点，按 Tab 走进来过、收起时还在里面才交还（`returnFocus`）。原生 Overlay 处理位置与事件命中，业务决定何时收起。 */
export function FloatingLayer(props: FloatingLayerProps) {
  const anchored = () => {
    const p = props.position
    return 'anchor' in p ? p : undefined
  }
  const dock = () => {
    const p = props.position
    return 'left' in p ? p : undefined
  }
  const look = () => props.variant ?? props.surface ?? 'glass'
  const compact = () => look() === 'compact'
  const panel = () => look() === 'panel'
  // 停靠在窗口左边的从左边出来，跟着锚点的从锚点那一侧出来；数值都是 popup.card
  const card = cardMotion(dock() ? 'right' : anchored()?.placement)
  const motion = presenceMotion(props.leave, { enter: compact() ? MOTION.fadeIn : card.enter, exit: () => (compact() ? MOTION.fadeOut : card.exit) })
  // 带着焦点的视图跟着浮层卸掉，焦点就没了，下一下 Tab 从窗口开头走（组件标准 3.21）
  let inside = false
  const focus = createLeaveFocus({
    overlay: true,
    inside: () => inside,
    hears: () => props.onPressOutside !== undefined,
    home: () => {
      if (props.returnFocus) return props.returnFocus()
      const anchor = anchored()?.anchor
      return anchor !== undefined && 'focus' in anchor ? anchor : undefined
    },
  })
  effect(() => {
    if (props.leave.leaving()) focus.leave()
  })
  const pressOutside: FloatingLayerProps['onPressOutside'] = closeOnce(props.leave, (event) => {
    focus.pressedOutside()
    props.onPressOutside?.(event)
  })
  const cancel = () => {
    focus.escaped()
    props.onCancel?.()
  }
  return (
    <Overlay
      anchor={anchored()?.anchor}
      placement={anchored()?.placement}
      align={anchored()?.align}
      offset={anchored()?.offset}
      margin={anchored()?.margin}
      class={dock() ? 'absolute' : undefined}
      style={{ ...dock(), ...leavingPointer(props.leave) }}
      onCancel={props.onCancel && closeOnce(props.leave, cancel)}
      // 不收外面的按下就不接：接了，压在它下面的浮层就收不到
      onPressOutside={props.onPressOutside && pressOutside}
    >
      {/* 面一律经 FloatSurface：glass 是它的默认面（FLOAT_CLASS + floatStyle）；compact、panel 用它的 shadow 变体（只给投影），
          面与圆角由这里给——compact 是小圆角的不透明 popover 底，panel 是对话框档的 OVERLAY_CLASS 与更远的投影 */}
      <FloatSurface
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel}
        accessibilityState={focus.sealed()}
        onFocusIn={() => {
          inside = true
          focus.changed()
        }}
        onFocusOut={() => {
          inside = false
          focus.changed()
        }}
        onTouchStartCapture={focus.pressedInside}
        variant={compact() || panel() ? 'shadow' : 'default'}
        class={`${compact() ? 'rounded-md bg-popover' : panel() ? OVERLAY_CLASS : ''} ${props.class ?? ''}`}
        style={{
          ...(panel() ? overlayStyle() : {}),
          ...motion.style,
          transformOrigin: dock() ? 'left bottom' : card.origin,
        }}
      >
        <FieldDetails.Provider value={undefined}><SurfaceToneContext.Provider value="popover"><SurfaceScopeContext.Provider value={focus.scope}>{props.children}</SurfaceScopeContext.Provider></SurfaceToneContext.Provider></FieldDetails.Provider>
      </FloatSurface>
    </Overlay>
  )
}
