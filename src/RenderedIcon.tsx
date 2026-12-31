import { View, untracked } from 'nsh'
import type { ColorToken, IconRender } from './Icon'
import { MOTION, Presence, presenceMotion } from './motion'

/**
 * 应用自己画的图标（`IconRender`）换上来、换下去，和 `IconSwap` 一样：旧的缩小淡出、退完才撤，新的随后放大淡入；退到一半又换回来，从眼下的样子接着走。
 * `IconSwap` 只认图标名，两样叠在同一格里用，格子由 `IconSwap` 占。首次挂载不播，要播给 `appear`。
 * 正在往外走的那枚对读屏隐藏，里面带字、带名字的图标不会混进按钮名；一直是装饰的（转圈）给 `silent`
 */
export function RenderedIcon(props: { draw?: IconRender; state: { size: number; color: ColorToken }; appear?: boolean; silent?: boolean }) {
  let first = untracked(() => !props.appear && props.draw !== undefined)
  return (
    <Presence when={props.draw}>
      {(draw, leave) => {
        const motion = presenceMotion(leave, { enter: first ? undefined : MOTION.iconIn, exit: () => MOTION.iconOut })
        first = false
        return <View accessibilityElementsHidden={props.silent === true || leave.leaving()} class="absolute inset-0 items-center justify-center" style={motion.style}>{draw()(props.state)}</View>
      }}
    </Presence>
  )
}
