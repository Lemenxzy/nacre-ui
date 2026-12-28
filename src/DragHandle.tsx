import { View } from 'nsh'
import type { JSX } from 'nsh'
import { textTooltip } from './HelpTip'
import { FOCUS_OUTLINE } from './motion'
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

/** 拖动把手：按住拖动一块悬浮内容，落点用窗口坐标报给调用方；悬停与拖动中有底色，指针是抓手 */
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
      class={`w-5 h-5 rounded-sm items-center justify-center ${TRANSITION.color} ${FOCUS_OUTLINE}`}
      classList={{ 'bg-accent': props.dragging, 'hover:bg-accent': !props.dragging }}
      style={{ cursor: props.dragging ? 'grabbing' : 'grab' }}
    >
      {props.children}
    </View>
  )
}
