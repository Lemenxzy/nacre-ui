import { Text, View } from 'nsh'
import { controlHeight, controlPadding, themedRadius } from './controlMetrics'
import { TEXT_SIZE } from './textSize'
import type { ViewRef } from 'nsh'
import { textTooltip } from './HelpTip'
import { FOCUS_OUTLINE_INSET } from './motion'

export type TooltipLabelProps = {
  /** 画面上的短文字，也是读屏名 */
  label: string
  /** 悬停时的完整说明，读屏在名字后面读；键盘走到时，macOS 上不出，别的平台也出 */
  tooltip: string
  /** 提示在文字的上面还是下面，默认下面 */
  placement?: 'top' | 'bottom'
  /** sm 适配 20pt 的紧凑元信息行。 */
  size?: 'sm' | 'md'
  /** 快捷键（`⌘]`），排在提示右侧；不要拼进文案 */
  shortcut?: string
  /** 把键盘焦点交给这段文字时，聚焦提示本身。 */
  viewRef?: (node: ViewRef) => void
  /** 测试用的标识 */
  testID?: string
  /** 外边距、在弹性布局里的占位；不改颜色 */
  class?: string
}

/** 可聚焦的独立说明文字。焦点环和提示锚定外框，文字与边缘保留间距。 */
export function TooltipLabel(props: TooltipLabelProps) {
  const size = () => props.size ?? 'md'
  return (
    <View testID={props.testID} ref={(node) => props.viewRef?.(node)} focusable role="text" accessibilityLabel={props.label}
      accessibilityDescription={[props.tooltip === props.label ? undefined : props.tooltip, props.shortcut].filter(Boolean).join(' ') || undefined}
      style={{ minHeight: controlHeight(size(), size() === 'sm' ? 20 : 24), paddingHorizontal: controlPadding(size(), size() === 'sm' ? 6 : 8), borderRadius: themedRadius(8, size()) }}
      class={`shrink-0 justify-center ${props.size === 'sm' ? 'py-0.5' : 'py-1'} ${FOCUS_OUTLINE_INSET} ${props.class ?? ''}`}
      tooltip={textTooltip(props.tooltip, props.placement, props.shortcut)}>
      <Text testID={props.testID ? `${props.testID}-label` : undefined} class={`${TEXT_SIZE.small} leading-4 text-muted-foreground tabular-nums`}>{props.label}</Text>
    </View>
  )
}
