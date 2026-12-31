import { Text, View } from 'nsh'
import { IconSwap } from './motion'
import type { IconName } from './Icon'
import { STATUS_ICONS, statusIconColor } from './StatusIcon'
import type { StatusTone } from './StatusIcon'
import { TEXT_SIZE, TOUCH } from './textSize'

export type StatusTextProps = {
  /** 图标的形状和整行的颜色；neutral 是次级灰 */
  tone: StatusTone
  /** 一句状态：「发送失败」「结束后不可恢复」。放不下时折行，图标留在首行 */
  children: string
  /** 换掉按语气定的图标：neutral 的「已发送」配勾这类。出错和警告不换 */
  icon?: IconName
  /**
   * xs 用 caption 字，sm 用 small 字
   * @default 'sm'
   */
  size?: 'xs' | 'sm'
  /**
   * 出现与变化时读屏怎么宣读；默认不宣读，操作之后才出现的结果给 polite
   * @default 'off'
   */
  announce?: 'polite' | 'assertive' | 'off'
  /** 挂在文字上；图标是 `${testID}-icon` */
  testID?: string
  /** 根节点的布局类 */
  class?: string
}

const TEXT: Record<StatusTone, string> = {
  neutral: 'text-muted-foreground',
  info: 'text-info-text',
  success: 'text-success-text',
  warning: 'text-warning-text',
  destructive: 'text-destructive-text',
}

/** 图标加一句状态，跟在字段、列表行或消息旁边。带底色、带操作的说明用 `Alert`，几秒就收走的结果用 `toast` */
export function StatusText(props: StatusTextProps) {
  const small = () => props.size !== 'xs'
  return (
    <View class={`min-w-0 flex-row items-start gap-1 ${props.class ?? ''}`}>
      {/* 图标框和首行同高（桌面 16；手机 caption 16、small 20），折行时图标仍在首行中线上 */}
      <View testID={props.testID ? `${props.testID}-icon` : undefined} class={`shrink-0 justify-center ${TOUCH && small() ? 'h-5' : 'h-4'}`}>
        <IconSwap name={props.icon ?? STATUS_ICONS[props.tone]} size={14} color={statusIconColor(props.tone, 'toned')} />
      </View>
      <Text testID={props.testID} accessibilityLiveRegion={props.announce === undefined || props.announce === 'off' ? 'none' : props.announce}
        class={`shrink min-w-0 tabular-nums ${small() ? TEXT_SIZE.small : TEXT_SIZE.caption} ${TEXT[props.tone]}`}>
        {props.children}
      </Text>
    </View>
  )
}
