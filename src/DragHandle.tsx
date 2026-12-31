import { View } from 'nsh'
import type { JSX } from 'nsh'
import { textTooltip } from './HelpTip'
import { FOCUS_HOST, FOCUS_OUTLINE_PART } from './motion'
import { TRANSITION } from './motionTokens'

export type DragPoint = { x: number; y: number }

export type DragHandleProps = {
  /** 读屏名与悬停提示（拖动中不显示提示） */
  label: string
  dragging: boolean
  onDragStart: (at: DragPoint) => void
  onDragMove: (at: DragPoint) => void
  onDragEnd: () => void
  /** 方向键微调等键盘操作：把手在 Tab 序列里，键盘也要能移动 */
  onKeyDown?: (key: string) => void
  testID?: string
  /** 把手图标 */
  children?: JSX.Element
}

/**
 * 拖动把手：按住拖动一块悬浮内容，落点用窗口坐标报给调用方；悬停与拖动中有底色，指针是抓手。
 * 看得见的底 20 见方，按得到的是 24（组件标准 2.2）：外层多出来的 2 用负外边距抵掉，占的地方还是 20。
 */
export function DragHandle(props: DragHandleProps) {
  return (
    <View
      role="button"
      testID={props.testID}
      accessibilityLabel={props.label}
      tooltip={textTooltip(props.dragging ? undefined : props.label)}
      focusable
      onKeyDown={(e) => props.onKeyDown?.(e.key)}
      onStartShouldSetResponder={() => true}
      onResponderGrant={(e) => props.onDragStart({ x: e.pageX, y: e.pageY })}
      onResponderMove={(e) => props.onDragMove({ x: e.pageX, y: e.pageY })}
      onResponderRelease={() => props.onDragEnd()}
      onResponderTerminate={() => props.onDragEnd()}
      class={`${FOCUS_HOST} group w-6 h-6 -m-0.5 items-center justify-center`}
      style={{ cursor: props.dragging ? 'grabbing' : 'grab' }}
    >
      <View
        class={`w-5 h-5 rounded-sm items-center justify-center ${TRANSITION.color} ${FOCUS_OUTLINE_PART}`}
        classList={{ 'bg-accent': props.dragging, 'group-hover:bg-accent': !props.dragging }}
      >
        {props.children}
      </View>
    </View>
  )
}
