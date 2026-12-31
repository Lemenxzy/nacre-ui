import { View } from 'nsh'
import type { ColorToken, IconName } from './Icon'
import { IconSwap } from './motion'

/** 状态的语气：neutral 一般说明，info 提醒，success 已完成，warning 要留意，destructive 出错 */
export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'destructive'

/** 每种语气一枚实心图标。只看轮廓也分得开：警告是三角，出错是圆圈感叹号，成功是勾，说明是 i */
export const STATUS_ICONS: Record<StatusTone, IconName> = {
  neutral: 'info-filled',
  info: 'info-filled',
  success: 'circle-check-filled',
  warning: 'warning-filled',
  destructive: 'circle-alert-filled',
}

/**
 * 图标的颜色跟旁边的字走。字也染了色时和字同一个 `*-text`，不出现两种深浅。字是中性色时图标要醒目：警告和出错用基础色，
 * info、success 用 `*-strong`，因为它们的基础色在浅色淡底上对比度不到 3:1，`*-text` 在浅色里又几乎是黑的
 */
export function statusIconColor(tone: StatusTone, beside: 'neutral' | 'toned' = 'neutral'): ColorToken {
  if (tone === 'neutral') return 'muted-foreground'
  if (beside === 'toned') return `${tone}-text`
  return tone === 'info' || tone === 'success' ? `${tone}-strong` : tone
}

export type StatusIconProps = {
  /** 语气，定图形和颜色：neutral 一般说明，info 提醒，success 已完成，warning 要留意，destructive 出错 */
  tone: StatusTone
  /**
   * 按旁边文字的字号取：12 号字用 14（默认），13 号字用 16，16 号标题用 20
   * @default 14
   */
  size?: number
  /**
   * 旁边文字的颜色：neutral 是中性色，图标用醒目的颜色；toned 是字也染了同一种语气色，图标和字同色
   * @default 'neutral'
   */
  beside?: 'neutral' | 'toned'
  /** 图标单独表达状态时的读屏名；旁边有文字说清楚了就不给 */
  label?: string
  /** 测试标识 */
  testID?: string
  /** 根节点的布局类 */
  class?: string
}

/** 状态图标：形状、颜色按语气定。图标加一行字用 `StatusText`，整条的说明用 `Alert` */
export function StatusIcon(props: StatusIconProps) {
  return (
    <View testID={props.testID} class={`shrink-0 ${props.class ?? ''}`} role={props.label === undefined ? undefined : 'image'}
      accessible={props.label !== undefined} accessibilityLabel={props.label}>
      <IconSwap name={STATUS_ICONS[props.tone]} size={props.size ?? 14} color={statusIconColor(props.tone, props.beside)} />
    </View>
  )
}
