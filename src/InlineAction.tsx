import { Text, View } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { FOCUS_RING, LINK_POINTER, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TOUCH } from './textSize'
import { textTooltip } from './HelpTip'
import { usePressBlock } from './pressArea'

export type InlineLinkProps = {
  /** 显示的文字；可短于完整地址 */
  label: string
  /** 完整目的地，由调用方打开；独立链接以此命名，macOS 段内链接读可见文字 */
  href: string
  onOpen: (href: string) => void
  /** 默认品牌链接色；次要资料用正文色，品牌实底用反色，始终保留下划线 */
  tone?: 'brand' | 'neutral' | 'inverse'
  class?: string
  testID?: string
}

/** 直接返回文本跨度，长链接可以在同一段正文内折行。 */
export function InlineLink(props: InlineLinkProps) {
  return (
    <Text
      role="link"
      // 显式进 Tab 序列：带 onPress 的文字片段默认不是键盘停靠点，键盘打不开链接（WCAG 2.1.1，2026-11-27 组件交互复评）
      focusable
      accessibilityLabel={props.href}
      testID={props.testID}
      onPress={() => props.onOpen(props.href)}
      class={`underline ${LINK_POINTER} ${props.tone === 'inverse' ? 'text-primary-foreground' : props.tone === 'neutral' ? 'text-foreground' : 'text-brand-text'} ${FOCUS_RING} ${props.class ?? ''}`}
    >
      {props.label}
    </Text>
  )
}

export type InlineActionProps = {
  /** 读屏名；内容可以有分段字重与外部字阶 */
  label: string
  tooltip?: string
  /** 默认左右各 6pt 底色内边距、向外挂出（文字与上下文字对齐）；整块自己排版时关闭 */
  padded?: boolean
  disabled?: boolean
  onPress?: () => void
  class?: string
  testID?: string
  viewRef?: (node: ViewRef) => void
  children?: JSX.Element
}

/** 行内动作保留调用处的文字排版；按下只换底色，不缩放。 */
export function InlineAction(props: InlineActionProps) {
  const block = usePressBlock(() => props.disabled === true)
  return (
    <View
      role="button"
      testID={props.testID}
      ref={(node) => {
        block(node)
        props.viewRef?.(node)
      }}
      accessibilityLabel={props.label}
      accessibilityState={{ disabled: !!props.disabled }}
      disabled={props.disabled}
      tooltip={textTooltip(props.tooltip)}
      onPress={() => {
        if (!props.disabled) props.onPress?.()
      }}
      // 默认的 6pt 左右内边距用负外边距挂出去，文字留在原位、和上下的文字与内容边对齐，悬停与按下的底色、点击区不变。
      // 桌面原来不挂，文字比同一列的其他文字缩进 6（2026-12-16 用户：文档里「已创建工单」「不可用」比上下多缩一截）
      class={`${TOUCH ? 'min-h-11 min-w-11 justify-center' : ''} rounded-sm ${props.padded === false ? '' : 'px-1.5 -mx-1.5'} ${TRANSITION.color} hover:bg-hover-tint active:bg-selected-tint disabled:opacity-40 ${FOCUS_RING} ${props.class ?? ''} ${POINTER}`}
    >
      {props.children}
    </View>
  )
}
