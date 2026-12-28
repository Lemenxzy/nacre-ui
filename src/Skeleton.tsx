import { View, effect, signal } from 'nsh'
import type { Accessor, StyleProp, ViewStyle } from 'nsh'
import { LOOP_STYLE } from './motionTokens'
import { TOUCH } from './textSize'

/** 加载态持续这么久还没有内容，才画骨架：接口很快返回时不闪一下骨架，在这之前保持空白 */
export const SKELETON_DELAY = 300

/** `when()` 连续为真满 `delay` 之后才为真，变回假立刻为假。在组件体里调用 */
export function delayed(when: Accessor<boolean>, delay: number = SKELETON_DELAY): Accessor<boolean> {
  const shown = signal(false)
  effect(() => {
    if (!when()) {
      shown.set(false)
      return
    }
    const timer = setTimeout(() => shown.set(true), delay)
    return () => clearTimeout(timer)
  })
  return shown
}

export type SkeletonProps = {
  /** 尺寸、圆角这些布局类：`h-3 w-1/2`、`rounded-full` */
  class?: string
  /** 直接给尺寸、位置（按数据算出来的宽度），省掉外面再套一层定宽 View */
  style?: StyleProp<ViewStyle>
  /** 测试用的标识 */
  testID?: string
  /** 自己脉动（默认）；一组灰条由外层容器统一脉动时传 false，一屏只跑一个动画 */
  pulse?: boolean
  /** 挂上后先透明 SKELETON_DELAY，加载很快结束时不闪 */
  delayed?: boolean
}

/** 加载占位块（reui `cn-skeleton` 的圆角与脉动；底色 fill-strong：muted 在白底上只有 1.09:1，浅色几乎看不见） */
export function Skeleton(props: SkeletonProps) {
  const shown = props.delayed ? delayed(() => true) : () => true
  return (
    <View
      testID={props.testID}
      class={`rounded-(--r-detail-md) bg-fill-strong ${props.class ?? ''}`}
      classList={{ 'motion-safe:animate-pulse': props.pulse !== false && shown(), 'opacity-0': !shown() }}
      style={props.pulse === false ? props.style : [LOOP_STYLE, props.style]}
    />
  )
}
