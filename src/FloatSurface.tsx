import { View } from 'nsh'
import type { AccessibilityRole, AccessibilityState, JSX } from 'nsh'
import { FLOAT_CLASS, FLOAT_CONTROL_CLASS, floatShadow, floatStyle } from './surface'
import { SurfaceToneContext } from './cardSurface'

/**
 * 面的结构（component-standard §1 的 variant）：
 * - default：浮层的面（FLOAT_CLASS 形状 + floatStyle，桌面实底、手机玻璃）
 * - solid：不透明底：大块内容浮在密集内容上时用，玻璃会把底下的字透成重影
 * - shadow：只要浮层的投影：面、描边、圆角由内容自己画（实色提醒气泡、嵌进来的网页画布）
 * - mark：媒体上的圆形浮标：不透明 popover 底、0.5pt 环与浮层投影，同 IconButton variant="float" 的面；整张卡才是按钮时的装饰，尺寸由 class 给。视频封面的播放键直接用 MediaButton 的 play，不在外面拼
 */
export type FloatSurfaceVariant = 'default' | 'solid' | 'shadow' | 'mark'

export type FloatSurfaceProps = {
  /** 面的结构，默认 default；和下面三个旧布尔同时给时以 variant 为准 @default 'default' */
  variant?: FloatSurfaceVariant
  /** @deprecated 用 variant="shadow"，效果相同 */
  bare?: boolean
  /** @deprecated 用 variant="solid"，效果相同 */
  solid?: boolean
  /** @deprecated 用 variant="mark"，效果相同 */
  mark?: boolean
  role?: AccessibilityRole
  accessibilityLabel?: string
  /** `disabled` 让整块面不接键盘：里面的 Tab 走不到，正拿着的焦点放出来 */
  accessibilityState?: AccessibilityState
  class?: string
  /** 叠在面的样式之后：动效、指针命中、`boxShadow: 'none'` 临时收起投影 */
  style?: Record<string, unknown>
  testID?: string
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  onFocusIn?: () => void
  onFocusOut?: () => void
  /** 按在这块面里的任何地方都会先收到，早于里面的控件；用来记住「最近一次按下在里面」 */
  onTouchStartCapture?: () => void
  children?: JSX.Element
}

/**
 * 浮层的面：形状取 FLOAT_CLASS（1pt 发丝描边，圆角桌面 10、手机 14），面取 floatStyle()（桌面实底、手机玻璃），
 * 位置由调用方排（贴在输入区上方的建议面板、窗口角上的通知卡）。
 * 有触发器的用 Popover，停靠或跟随选区的用 FloatingLayer；这里只给不走这两者的浮起内容一个统一的面。
 */
export function FloatSurface(props: FloatSurfaceProps) {
  // 旧布尔按原先的先后（mark > bare > solid）折成 variant
  const variant = (): FloatSurfaceVariant => props.variant ?? (props.mark ? 'mark' : props.bare ? 'shadow' : props.solid ? 'solid' : 'default')
  return (
    <View
      testID={props.testID}
      role={props.role}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={props.accessibilityState}
      onMouseEnter={props.onMouseEnter ? () => props.onMouseEnter?.() : undefined}
      onMouseLeave={props.onMouseLeave ? () => props.onMouseLeave?.() : undefined}
      onFocusIn={props.onFocusIn ? () => props.onFocusIn?.() : undefined}
      onFocusOut={props.onFocusOut ? () => props.onFocusOut?.() : undefined}
      onTouchStartCapture={props.onTouchStartCapture ? () => props.onTouchStartCapture?.() : undefined}
      class={`${variant() === 'mark' ? `rounded-full ${FLOAT_CONTROL_CLASS}` : variant() === 'shadow' ? '' : FLOAT_CLASS} ${props.class ?? ''}`}
      style={{ ...(variant() === 'shadow' || variant() === 'mark' ? { boxShadow: floatShadow() } : floatStyle(variant() === 'solid')), ...props.style }}
    >
      <SurfaceToneContext.Provider value="popover">{props.children}</SurfaceToneContext.Provider>
    </View>
  )
}
