import { View } from 'nsh'
import { Checkbox } from 'nsh/base'
import { CHOICE_BOX_ON, CHOICE_EDGE, CHOICE_EDGE_ON_TINT, ChoiceOnTint } from './choiceStates'
import { controlRadius } from './controlMetrics'
import { Icon } from './Icon'
import { FOCUS_HOST, FOCUS_OUTLINE_PART, POINTER, drawFade, drawStyle } from './motion'
import { TOUCH } from './textSize'
import { SCALE_FROM, TRANSITION } from './motionTokens'
import { usePressBlock } from './pressArea'

export type CheckMarkProps = {
  /** 勾上：填主色，中间画勾 */
  checked: boolean
  /** 半选：填主色，中间画横杠；和 checked 一起给时画横杠 */
  mixed?: boolean
  /** 测试用的标识，挂在框上 */
  testID?: string
}

/** 半选那一横从一半宽伸开；减少动态效果时直接换 */
const BAR_FROM = `motion-safe:scale-x-[${SCALE_FROM.toggle}]`

/**
 * 勾选标记：桌面 16 的方框，手机 22 的圆（iOS、antd-mobile、Ionic 的触控勾选都是圆）。没勾时 1pt `control-border` 边，勾上、半选填主色。
 * 只画框，点击区和读屏由外层负责；外层挂 `group`，框跟着悬停、按下变深。外层只有点击区、没有自己的样子时（CheckBox）再挂 `FOCUS_HOST`，焦点环画在框上
 */
export function CheckMark(props: CheckMarkProps) {
  const on = () => props.checked || props.mixed === true
  const ticked = () => props.checked && props.mixed !== true
  const rowTinted = ChoiceOnTint()
  const tinted = () => rowTinted?.() === true
  return (
    <View
      testID={props.testID}
      style={TOUCH ? undefined : { borderRadius: Math.min(8, controlRadius('sm') / 2) }}
      class={`${TOUCH ? 'w-5.5 h-5.5 rounded-full border-[1.5px]' : 'w-4 h-4 border'} shrink-0 items-center justify-center ${TRANSITION.state} ${FOCUS_OUTLINE_PART}`}
      classList={{ [CHOICE_BOX_ON]: on(), [`bg-field ${CHOICE_EDGE}`]: !on() && !tinted(), [`bg-field ${CHOICE_EDGE_ON_TINT}`]: !on() && tinted() }}
    >
      {/* 勾一直在，只是没勾时裁掉、透明：勾上时从左往右画出来，取消时淡出（motion.tsx drawStyle）。首次挂载就勾着的不播 */}
      <View class="absolute inset-0 items-center justify-center" style={{ ...drawStyle(ticked()), pointerEvents: 'none' }}>
        <Icon name="check" size={12} color={TOUCH ? 'primary-solid-foreground' : 'primary-foreground'} class={drawFade(ticked())} />
      </View>
      {/* 半选画实心条，不用减号图标：图标那一横只有 1 粗，1 倍屏上落在两行像素中间，摊开以后淡到看不清 */}
      <If when={props.mixed !== undefined}>
        <View
          testID={props.testID && props.mixed ? `${props.testID}-mixed` : undefined}
          class={`absolute w-2 h-0.5 ${TOUCH ? 'bg-primary-solid-foreground' : 'bg-primary-foreground'} ${props.mixed ? `opacity-100 scale-x-100 ${TRANSITION.mark}` : `opacity-0 ${BAR_FROM} ${TRANSITION.unmark}`}`}
          style={{ pointerEvents: 'none' }}
        />
      </If>
    </View>
  )
}

export type CheckBoxProps = {
  /** 勾上没有，由调用方保管 */
  checked: boolean
  /** 半选（全选列表头、树的父节点）：画横杠，读屏报 mixed；点一下的去向由 onChange 决定 */
  mixed?: boolean
  /** 不能点：整体降到 40%，不进 Tab 顺序，悬停、按下没有反应 */
  disabled?: boolean
  /** 读屏名。框旁边没有看得见的字，必须给；一列里的几个写清是哪一行（「选择第 2 行」） */
  accessibilityLabel?: string
  /**
   * 旧名，改用 `accessibilityLabel`；两个都给时以 accessibilityLabel 为准。
   * @deprecated 用 `accessibilityLabel`
   */
  label?: string
  /** 回调与勾选家族一致：拿到点击后应有的新值（!checked；半选时为 true） */
  onChange: (checked: boolean) => void
  /** 布局类（外边距、自身对齐） */
  class?: string
  /** 测试用的标识，挂在点击区上；看得见的框是 `${testID}-box` */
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
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      checked={props.checked}
      indeterminate={props.mixed === true}
      disabled={props.disabled}
      onChange={(e) => props.onChange(props.mixed === true ? true : e.checked)}
      hitSlop={TOUCH ? 11 : undefined}
      class={`group ${FOCUS_HOST} ${TOUCH ? 'w-5.5 h-5.5' : 'w-6 h-6'} shrink-0 items-center justify-center disabled:opacity-40 ${POINTER} ${props.class ?? ''}`}
      indicator={<CheckMark testID={props.testID ? `${props.testID}-box` : undefined} checked={props.checked} mixed={props.mixed} />}
    />
  )
}
