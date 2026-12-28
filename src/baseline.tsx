import { Text, View } from 'nsh'
import type { JSX } from 'nsh'

/**
 * 整行按中线对齐（里面有按钮、标签、图标）时，让小字落在旁边大字的基线上（组件标准 6.9）：
 * 小字前面垫一个和大字同类的零宽字，两段按基线对齐。只放文字，图标和按钮留在外面。
 */
export function OnBaseline(props: {
  /** 大字的字号、字重类 */
  of: string
  /** 外层的布局类（收缩、外边距） */
  class?: string
  children?: JSX.Element
}) {
  return (
    <View class={`flex-row items-baseline ${props.class ?? ''}`}>
      <Text accessible={false} class={`w-0 ${props.of}`}>{'\u200b'}</Text>
      {props.children}
    </View>
  )
}
