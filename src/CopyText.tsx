import { View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { createCopy } from './createCopy'
import { Icon } from './Icon'
import { FOCUS_OUTLINE, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { RowPitchContext } from './rowPitch'
import { TOUCH } from './textSize'
import { joinText, uiText } from '../text'

/** 命中区至少这么高：桌面 24，手机 44（组件标准 2.2） */
const HIT_HEIGHT = TOUCH ? 44 : 24

export type CopyTextProps = {
  /** 写进剪贴板的值；空串时只显示内容、不可点 */
  value: string
  /** 显示的内容（通常是一段 Text）；字号、颜色、截断由调用方给 */
  children: JSX.Element
  /**
   * 这个值是什么（「客户 ID」），不用写「复制」：读屏念「客户 ID 1000000001，复制」。显示的字和 `value` 不一样时，把看得见的那串也写上。
   * 已经写了 `value`、写了「复制」的不再念一遍；不给时念「1000000001，复制」
   */
  accessibilityLabel?: string
  /**
   * 旧名，改用 `accessibilityLabel`；两个都给时以 `accessibilityLabel` 为准
   * @deprecated 用 `accessibilityLabel`
   */
  label?: string
  /** 复制成功后 1.5 秒内的读屏名，也是桌面播报、手机提示的话；默认「已复制」 */
  copiedLabel?: string
  /** 没复制成时调用，由调用方告诉用户；不给时组件自己提示「复制失败」 */
  onError?: (error: unknown) => void
  /** 挂在能点的整段上；没有值、不能点的时候不挂 */
  testID?: string
  /** 根节点的布局类（flex、宽、外边距），不改颜色 */
  class?: string
  /**
   * 复制图标在文字前还是后。值靠右对齐时放 `start`，图标不把值从右缘推开
   * @default 'end'
   */
  iconSide?: 'start' | 'end'
}

/**
 * 点整段文字就复制（字段值、编号、单元格里的 ID）：复制图标一直在，看得出能点；悬停铺淡底、图标加深，按下底色再深一档，复制后图标换成对勾 1.5 秒。
 * 只有图标的复制用 CopyButton；内容里还有别的按钮（显示明文的眼睛）时把那个按钮放在 CopyText 外面，不要嵌套
 */
export function CopyText(props: CopyTextProps) {
  const { copied, copy, doneLabel } = createCopy(props)
  const hovered = signal(false)
  const height = signal(0)
  const pitch = RowPitchContext()
  // 内容只渲染一份：没有值时不可点、不出图标，不要用 If 把 children 放进两个分支（组件只跑一次，两个分支各建一份）
  const active = () => !!props.value
  /** 读屏名要念出看得见的那串字（组件标准 8.6）：先说是什么、值是多少，再说点了会复制 */
  const name = () => {
    const field = props.accessibilityLabel ?? props.label ?? ''
    const action = uiText('ui.common.copy')
    const value = field.includes(props.value) ? field : `${field} ${props.value}`.trimStart()
    return field.includes(action) ? value : joinText([value, action])
  }
  const hitSlop = () => {
    const grow = Math.min(Math.ceil((HIT_HEIGHT - height()) / 2), ((pitch() ?? Infinity) - height()) / 2)
    return active() && height() > 0 && grow > 0 ? { top: grow, bottom: grow } : undefined
  }
  // 复制 → 对勾两个图标叠放交叉淡入
  const copyIcon = () => (
    <If when={active()}>
      <View class="relative shrink-0 w-3 h-3">
        <View class={`absolute inset-0 items-center justify-center ${TRANSITION.fade}`} classList={{ 'opacity-0': copied() }}>
          <Icon name="copy" size={12} color={hovered() ? 'foreground' : 'muted-foreground'} />
        </View>
        <View class={`absolute inset-0 items-center justify-center ${TRANSITION.fade}`} classList={{ 'opacity-0': !copied() }}>
          <Icon name="check" size={12} color="success-text" />
        </View>
      </View>
    </If>
  )
  return (
    <View
      role={active() ? 'button' : undefined}
      testID={active() ? props.testID : undefined}
      accessibilityLabel={active() ? (copied() ? doneLabel() : name()) : undefined}
      onPress={active() ? copy : undefined}
      hitSlop={hitSlop()}
      onLayout={(e) => height.set(e.bounds.size.height)}
      onMouseEnter={() => hovered.set(true)}
      onMouseLeave={() => hovered.set(false)}
      class={`min-w-0 flex-row items-center gap-1 -mx-1 px-1 rounded-sm ${TRANSITION.color} ${props.class ?? ''} ${POINTER}`}
      classList={{ [`hover:bg-hover-tint active:bg-selected-tint ${FOCUS_OUTLINE}`]: active() }}
    >
      {props.iconSide === 'start' ? copyIcon() : null}
      {props.children}
      {props.iconSide === 'start' ? null : copyIcon()}
    </View>
  )
}
