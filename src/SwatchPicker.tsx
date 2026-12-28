import { View } from 'nsh'
import { Radio, RadioGroup as BaseRadioGroup } from 'nsh/base'
import { Icon } from './Icon'
import { FOCUS_RING, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { textTooltip } from './HelpTip'

export type SwatchOption<T extends string> = {
  value: T
  /** 读屏名与悬停提示 */
  label: string
  /** 色点的颜色：要画出没在用的那几套，所以收原始色值（同菜单项的 swatch） */
  color: string
}

export type SwatchPickerProps<T extends string> = {
  options: readonly SwatchOption<T>[]
  value: T
  onChange: (value: T) => void
  accessibilityLabel: string
  testID?: string
}

/**
 * 一排色点单选：20 的圆点、外框 28、间距 8；选中时外框画 2pt 同色环，和圆点之间隔 2pt 底色，
 * 点里一个白勾。名字在悬停提示与读屏名里。方向键在点间走、Tab 只停一次
 */
export function SwatchPicker<T extends string>(props: SwatchPickerProps<T>) {
  return (
    <BaseRadioGroup testID={props.testID} accessibilityLabel={props.accessibilityLabel} class="flex-row items-center gap-2">
      <Each of={[...props.options]} key={(option) => option.value}>
        {(option) => {
          const checked = () => props.value === option().value
          return (
            <Radio
              testID={props.testID ? `${props.testID}-${option().value}` : undefined}
              accessibilityLabel={option().label}
              tooltip={textTooltip(option().label)}
              checked={checked()}
              onChange={() => props.onChange(option().value)}
              // 外框 28：选中时画 2pt 同色描边，和里面 20 的点之间留 2pt 底色
              class={`w-7 h-7 rounded-full border-2 items-center justify-center ${TRANSITION.color} ${FOCUS_RING} ${POINTER}`}
              style={{ borderColor: checked() ? option().color : 'transparent' }}
            >
              <View class="w-5 h-5 rounded-full items-center justify-center" style={{ backgroundColor: option().color }}>
                <If when={checked()}>
                  <Icon name="check" size={12} color="primary-solid-foreground" />
                </If>
              </View>
            </Radio>
          )
        }}
      </Each>
    </BaseRadioGroup>
  )
}
