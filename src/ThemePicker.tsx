import { Text, View } from 'nsh'
import { Radio, RadioGroup as BaseRadioGroup } from 'nsh/base'
import contract from '../theme.json'
import { RadioMark } from './Choice'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { FOCUS_RING, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE } from './textSize'

export type ThemeChoice = 'light' | 'dark' | 'system'

export type ThemePickerProps = {
  value: ThemeChoice
  onChange: (value: ThemeChoice) => void
  /** 三张卡的名字（库不碰 i18n） */
  labels: Record<ThemeChoice, string>
  /** 整组的读屏名 */
  accessibilityLabel: string
  /** 预览里那颗主按钮的颜色（当前皮肤的浅 / 深主色）；不给用默认主题的 primary */
  accent?: { light: string; dark: string }
  testID?: string
}

const ORDER: readonly ThemeChoice[] = ['light', 'dark', 'system']
const ICONS: Record<ThemeChoice, IconName> = { light: 'sun', dark: 'moon', system: 'monitor' }

type Scheme = 'light' | 'dark'

/**
 * 预览要同时画出没在用的那一套（深色模式下也要画浅色卡），所以不能走当前主题的 token，
 * 直接取默认主题两套的原始色值（同皮肤色点 SKIN_SWATCHES 的做法）
 */
const palette = (scheme: Scheme) => {
  const vars = contract.cssVars[scheme]
  return { page: vars.background, side: vars.sidebar, line: vars['muted-foreground'], strong: vars.foreground, edge: vars.border, accent: vars.primary }
}

/** 一扇缩小的窗口：左侧栏两根短条、右边标题条与两行字、一颗主按钮 */
function Mini(props: { scheme: Scheme; accent?: string }) {
  const c = palette(props.scheme)
  return (
    <View class="flex-1 flex-row" style={{ backgroundColor: c.page }}>
      <View class="w-1/4 px-1.5 pt-2.5 gap-1" style={{ backgroundColor: c.side }}>
        <View class="h-1 w-3/4 rounded-full" style={{ backgroundColor: props.accent ?? c.accent }} />
        <View class="h-1 w-full rounded-full opacity-40" style={{ backgroundColor: c.line }} />
        <View class="h-1 w-2/3 rounded-full opacity-40" style={{ backgroundColor: c.line }} />
      </View>
      <View class="flex-1 px-2.5 pt-2.5 gap-1.5">
        <View class="h-1.5 w-1/2 rounded-full" style={{ backgroundColor: c.strong }} />
        <View class="h-1 w-full rounded-full opacity-30" style={{ backgroundColor: c.line }} />
        <View class="h-1 w-3/4 rounded-full opacity-30" style={{ backgroundColor: c.line }} />
        <View class="h-2.5 w-1/3 mt-0.5 rounded-sm" style={{ backgroundColor: props.accent ?? c.accent }} />
      </View>
    </View>
  )
}

/**
 * 外观三选一：三张并排的卡，上半是缩小的窗口预览，下面图标 + 名字 + 单选标记。
 * 「跟随系统」左半浅、右半深。是一组单选（nsh/base RadioGroup）：方向键在卡间走、Tab 只停一次
 */
export function ThemePicker(props: ThemePickerProps) {
  return (
    <BaseRadioGroup testID={props.testID} accessibilityLabel={props.accessibilityLabel} class="flex-row gap-3">
      <Each of={[...ORDER]} key={(choice) => choice}>
        {(choice) => {
          const checked = () => props.value === choice()
          return (
            <Radio
              testID={props.testID ? `${props.testID}-${choice()}` : undefined}
              accessibilityLabel={props.labels[choice()]}
              checked={checked()}
              onChange={() => props.onChange(choice())}
              class={`flex-1 min-w-0 p-1.5 gap-1.5 rounded-xl border bg-card ${TRANSITION.color} ${FOCUS_RING} ${POINTER}`}
              classList={{ 'border-primary': checked(), 'border-border hover:border-input': !checked() }}
            >
              <View class="h-16 flex-row rounded-lg overflow-hidden border border-border">
                <If when={choice() === 'system'} else={<Mini scheme={choice() === 'dark' ? 'dark' : 'light'} accent={props.accent?.[choice() === 'dark' ? 'dark' : 'light']} />}>
                  <Mini scheme="light" accent={props.accent?.light} />
                  <Mini scheme="dark" accent={props.accent?.dark} />
                </If>
              </View>
              <View class="flex-row items-center gap-1.5 px-1 pb-0.5">
                <Icon name={ICONS[choice()]} size={14} color={checked() ? 'foreground' : 'muted-foreground'} />
                <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-foreground`} classList={{ 'font-medium': checked() }}>
                  {props.labels[choice()]}
                </Text>
                <RadioMark checked={checked()} />
              </View>
            </Radio>
          )
        }}
      </Each>
    </BaseRadioGroup>
  )
}
