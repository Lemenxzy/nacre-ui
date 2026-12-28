import { View, createMotion } from 'nsh'
import { MOTION } from '../motion'
import { BUBBLE_RADIUS } from './bubbleMetrics'
import type { bubbleCorners } from './bubbleMetrics'

/** hug 时外缘离目标多远：线 1.5、缝 1，和焦点环一样 */
export const LOCATE_OUTSET = 2.5

/**
 * 定位消息时画在目标外的品牌色描边：1.5pt 线，绝对定位不占位；挂载即播一遍淡入、停、淡出。
 * 默认给一行字用，上下空 2.5、左右空 6.5，圆角不贴着字；hug 离目标 1pt（气泡用）：组内气泡行距只有 4pt，再往外会伸进相邻行、被它的气泡盖住
 */
export function LocateRing(props: { rounded?: string; corners?: ReturnType<typeof bubbleCorners> | { borderRadius: number }; hug?: boolean; testID?: string }) {
  const motion = createMotion({ enter: MOTION.locate })
  return (
    <View
      testID={props.testID}
      class={`absolute border-[1.5px] border-brand-strong ${props.hug ? '' : '-inset-x-2 -inset-y-1'} ${props.rounded ?? ''}`}
      style={{
        ...motion.style,
        ...(props.hug ? { top: -LOCATE_OUTSET, bottom: -LOCATE_OUTSET, left: -LOCATE_OUTSET, right: -LOCATE_OUTSET } : {}),
        ...(props.corners ?? (props.hug ? { borderRadius: BUBBLE_RADIUS + LOCATE_OUTSET } : {})),
        pointerEvents: 'none',
      }}
    />
  )
}
