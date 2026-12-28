import { View } from 'nsh'
import { Checkbox } from 'nsh/base'
import { controlRadius } from './controlMetrics'
import { Icon } from './Icon'
import { FOCUS_RING, POINTER } from './motion'
import { TOUCH } from './textSize'
import { TRANSITION } from './motionTokens'
import { usePressBlock } from './pressArea'

/** 勾选标记（桌面 16 方框，手机 22 圆——iOS、antd-mobile、Ionic 的触控勾选都是圆）：未选 1pt input 边；勾选 / 半选 primary 底 + primary-foreground 勾。只画框，点击区由外层给 */
export function CheckMark(props: { checked: boolean; mixed?: boolean }) {
  const on = () => props.checked || props.mixed === true
  return (
    <View
      style={TOUCH ? undefined : { borderRadius: Math.min(8, controlRadius('sm') / 2) }}
      class={`${TOUCH ? 'w-5.5 h-5.5 rounded-full border-[1.5px]' : 'w-4 h-4 border'} shrink-0 items-center justify-center ${TRANSITION.state}`}
      classList={{ [TOUCH ? 'bg-primary-solid border-primary-solid' : 'bg-primary border-primary']: on(), 'bg-field border-input': !on() }}
    >
      <If when={on()}>
        <Icon name={props.mixed ? 'minus' : 'check'} size={TOUCH ? 11 : 12} color={TOUCH ? 'primary-solid-foreground' : 'primary-foreground'} />
      </If>
    </View>
  )
}

export type CheckBoxProps = {
  checked: boolean
  /** 半选（全选列表头、树的父节点）：画横杠，读屏报 mixed；点一下的去向由 onChange 决定 */
  mixed?: boolean
  disabled?: boolean
  /** 读屏名（框旁没有可见文字，必须给） */
  label: string
  /** 回调与勾选家族一致：拿到点击后应有的新值（!checked；半选时为 true） */
  onChange: (checked: boolean) => void
  testID?: string
}

/** 勾选框：桌面 24 方形点击区、16 方框；手机 22 圆、hitSlop 补到 44 的点击区；只要框不要字。带文字的用 `CheckRow`，两者回调同为 `onChange(checked)`。
 * 套 nsh/base `Checkbox`（ADR 0026）：角色、勾选 / 半选读屏、空格与回车切换由原语负责，框由 `CheckMark` 画在 `indicator` 里 */
export function CheckBox(props: CheckBoxProps) {
  const block = usePressBlock(() => props.disabled === true)
  return (
    <Checkbox
      ref={block}
      testID={props.testID}
      accessibilityLabel={props.label}
      checked={props.checked}
      indeterminate={props.mixed === true}
      disabled={props.disabled}
      onChange={(e) => props.onChange(props.mixed === true ? true : e.checked)}
      hitSlop={TOUCH ? 11 : undefined}
      class={`${TOUCH ? 'w-5.5 h-5.5 rounded-full' : 'w-6 h-6 rounded-(--r-control-sm)'} shrink-0 items-center justify-center disabled:opacity-40 ${FOCUS_RING} ${POINTER}`}
      indicator={<CheckMark checked={props.checked} mixed={props.mixed} />}
    />
  )
}
