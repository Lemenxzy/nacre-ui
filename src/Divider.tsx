import { View } from 'nsh'

export type DividerProps = {
  /** 画竖线，隔开一行里的几组；不给是横线，撑满父容器的宽 */
  vertical?: boolean
  /** 竖线的定长：`sm` 12（小字的元信息行）、`md` 16（按钮行），在父行里垂直居中；不给就撑满父行的高 */
  length?: 'sm' | 'md'
  /** 布局类（外边距、self），不改颜色 */
  class?: string
  /** 测试用的标识，挂在线上 */
  testID?: string
}

/** 1pt 的细线，分开同一块内容里的几组。块和块之间用留白，不用线；同一句话里的几段文字用 SeparatedText */
export function Divider(props: DividerProps) {
  const fixed = () => props.vertical === true && props.length !== undefined
  return (
    <View
      testID={props.testID}
      class={`bg-border ${props.class ?? ''}`}
      classList={{
        'h-px self-stretch': props.vertical !== true,
        'w-px': props.vertical === true,
        'self-stretch': props.vertical === true && !fixed(),
        'self-center': fixed(),
        'h-3': fixed() && props.length === 'sm',
        'h-4': fixed() && props.length === 'md',
      }}
    />
  )
}
