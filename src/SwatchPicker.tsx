import { View, colorScheme, token } from 'nsh'
import { Radio, RadioGroup as BaseRadioGroup } from 'nsh/base'
import { CHOICE_EDGE } from './choiceStates'
import { Icon } from './Icon'
import { FOCUS_OUTLINE, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { textTooltip } from './HelpTip'
import { TOUCH } from './textSize'
import { usePressBlock } from './pressArea'

export type SwatchOption<T extends string> = {
  /** 选中时交给 onChange 的值 */
  value: T
  /** 颜色的名字：读屏名，也是悬停提示 */
  label: string
  /** 色点的颜色，写 `#rrggbb`：要画出没在用的那几套，所以收原始色值（同菜单项的 swatch） */
  color: string
}

export type SwatchPickerProps<T extends string> = {
  /** 可选的颜色，按显示顺序 */
  options: readonly SwatchOption<T>[]
  /** 选中的颜色，由调用方保管 */
  value: T
  /** 选中另一颗时调用 */
  onChange: (value: T) => void
  /** 整组的读屏名（「主题色」） */
  accessibilityLabel: string
  /** 整组不能选：降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边 */
  disabled?: boolean
  /** 布局类（外边距、自身对齐） */
  class?: string
  /** 测试用的标识，挂在组上；每颗是 `${testID}-${value}` */
  testID?: string
}

/** WCAG 相对亮度，只认 `#rrggbb`（后面带透明度也行） */
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const c = parseInt(hex.slice(at, at + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

/** 点里的勾：白的够清楚（3:1）就用白的，浅色的点用黑的。黑白取当前主题的文字色和底色 */
const inkOn = (color: string) => {
  const [white, black] = colorScheme() === 'dark' ? (['foreground', 'background'] as const) : (['background', 'foreground'] as const)
  return (luminance(token(white)) + 0.05) / (luminance(color) + 0.05) >= 3 ? white : black
}

/**
 * 一排色点单选：外框 28，色点 23，点外一圈 1pt `control-border`，深色底上的墨色、浅色底上的白色也看得见；
 * 选中时外框画 1.5pt 前景色、隔 1pt 缝，点里打勾。悬停、按下点的边各深一档。名字在悬停提示与读屏名里。方向键在点间走、Tab 只停一次
 */
export function SwatchPicker<T extends string>(props: SwatchPickerProps<T>) {
  return (
    <BaseRadioGroup testID={props.testID} accessibilityLabel={props.accessibilityLabel} class={`flex-row flex-wrap items-center ${TOUCH ? 'gap-4' : 'gap-2'} ${props.class ?? ''}`}>
      <Each of={[...props.options]} key={(option) => option.value}>
        {(option) => {
          const checked = () => props.value === option().value
          const block = usePressBlock(() => props.disabled === true)
          return (
            <Radio
              ref={block}
              testID={props.testID ? `${props.testID}-${option().value}` : undefined}
              accessibilityLabel={option().label}
              tooltip={textTooltip(option().label)}
              checked={checked()}
              disabled={props.disabled}
              onChange={() => props.onChange(option().value)}
              hitSlop={TOUCH ? 8 : undefined}
              class={`group w-7 h-7 rounded-full border-[1.5px] items-center justify-center ${TRANSITION.color} disabled:opacity-40 ${FOCUS_OUTLINE} ${POINTER}`}
              classList={{ 'border-foreground': checked(), 'border-transparent': !checked() }}
            >
              <View class={`w-5.75 h-5.75 rounded-full border items-center justify-center ${TRANSITION.color} ${CHOICE_EDGE}`} style={{ backgroundColor: option().color }}>
                <If when={checked()}>
                  <Icon name="check" size={12} color={inkOn(option().color)} />
                </If>
              </View>
            </Radio>
          )
        }}
      </Each>
    </BaseRadioGroup>
  )
}
