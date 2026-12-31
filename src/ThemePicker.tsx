import { Text, View } from 'nsh'
import { RadioGroup as BaseRadioGroup } from 'nsh/base'
import { fullText } from './fullText'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { PreviewCard } from './PreviewCard'
import { skinColor } from './skinPalette'
import type { SkinColors, SkinScheme } from './skinPalette'
import { TEXT_SIZE } from './textSize'

export type ThemeChoice = 'light' | 'dark' | 'system'

export type ThemePickerProps = {
  /** 选中的外观，由调用方保管 */
  value: ThemeChoice
  /** 选中另一张卡时调用；换外观、存下来都由调用方做 */
  onChange: (value: ThemeChoice) => void
  /** 三张卡上的名字，也是读屏名（组件不带文案） */
  labels: Record<ThemeChoice, string>
  /** 整组的读屏名（「外观」） */
  accessibilityLabel: string
  /** 整组不能选：降到 40%，不进 Tab 顺序，悬停、按下没有反应。原因写在旁边 */
  disabled?: boolean
  /**
   * 当前皮肤浅、深两套颜色，直接传主题的 `cssVars`。预览要同时画出没在用的那一套；自带的皮肤不用传，会自己对上，
   * 接入方自己做的皮肤才传
   */
  colors?: { light: SkinColors; dark: SkinColors }
  /**
   * 旧写法，只能换预览里主色的那两块；改用 `colors`，自带的皮肤直接不传。
   * @deprecated 用 `colors`
   */
  accent?: { light: string; dark: string }
  /** 布局类（宽、外边距） */
  class?: string
  /** 测试用的标识，挂在组上；三张卡依次是 `${testID}-light`、`-dark`、`-system` */
  testID?: string
}

const ORDER: readonly ThemeChoice[] = ['light', 'dark', 'system']
const ICONS: Record<ThemeChoice, IconName> = { light: 'sun', dark: 'moon', system: 'monitor' }

/** 一扇缩小的窗口，压在一块底上：左边侧栏三根短条，右边标题条、两行字、一颗主按钮 */
function Mini(props: { scheme: SkinScheme; colors?: ThemePickerProps['colors']; accent?: string }) {
  const c = (name: keyof SkinColors) => skinColor(props.scheme, name, props.colors)
  const accent = () => props.accent ?? c('primary')
  return (
    <View class="flex-1 min-w-0 pl-2 pt-2" style={{ backgroundColor: c('secondary-hover') }}>
      <View class="flex-1 flex-row overflow-hidden rounded-tl-md" style={{ backgroundColor: c('background') }}>
        <View class="w-1/4 px-1.5 pt-2 gap-1" style={{ backgroundColor: c('sidebar') }}>
          <View class="h-1 w-3/4 rounded-full" style={{ backgroundColor: accent() }} />
          <View class="h-1 w-full rounded-full opacity-40" style={{ backgroundColor: c('muted-foreground') }} />
          <View class="h-1 w-2/3 rounded-full opacity-40" style={{ backgroundColor: c('muted-foreground') }} />
        </View>
        <View class="flex-1 px-2.5 pt-2 gap-1.5">
          <View class="h-1.5 w-1/2 rounded-full" style={{ backgroundColor: c('foreground') }} />
          <View class="h-1 w-full rounded-full opacity-30" style={{ backgroundColor: c('muted-foreground') }} />
          <View class="h-1 w-3/4 rounded-full opacity-30" style={{ backgroundColor: c('muted-foreground') }} />
          <View class="h-2.5 w-1/3 mt-0.5 rounded-sm" style={{ backgroundColor: accent() }} />
        </View>
      </View>
    </View>
  )
}

/**
 * 外观三选一：三张并排的卡，上半是缩小的窗口预览，下面是图标和名字，选中的在预览右上角打勾。
 * 「跟随系统」是同一扇窗口，左半浅、右半深：两套各画整扇，再各裁掉一半，里面的条不会挤成点。预览的颜色跟着当前皮肤走。是一组单选：方向键在卡间走、Tab 只停一次
 */
export function ThemePicker(props: ThemePickerProps) {
  return (
    <BaseRadioGroup testID={props.testID} accessibilityLabel={props.accessibilityLabel} class={`flex-row gap-3 ${props.class ?? ''}`}>
      <Each of={[...ORDER]} key={(choice) => choice}>
        {(choice) => {
          // 每张卡的键固定，选中只换颜色
          const icon = ICONS[choice()]
          const checked = () => props.value === choice()
          const name = fullText(() => props.labels[choice()])
          const mini = (scheme: SkinScheme) => <Mini scheme={scheme} colors={props.colors} accent={props.colors ? undefined : props.accent?.[scheme]} />
          return (
            <PreviewCard
              testID={props.testID ? `${props.testID}-${choice()}` : undefined}
              label={props.labels[choice()]}
              tooltip={name.tip()}
              checked={checked()}
              disabled={props.disabled}
              onPick={() => props.onChange(choice())}
              previewHeight={64}
              preview={
                <View class="flex-1 flex-row">
                  <If when={choice() === 'system'} else={mini(choice() as SkinScheme)}>
                    <View class="w-1/2 overflow-hidden">
                      <View class="flex-1" style={{ width: '200%' }}>{mini('light')}</View>
                    </View>
                    <View class="w-1/2 overflow-hidden">
                      <View class="flex-1" style={{ width: '200%', marginLeft: '-100%' }}>{mini('dark')}</View>
                    </View>
                  </If>
                </View>
              }
            >
              <View class="flex-row items-center gap-1.5 px-1 pb-0.5">
                <Icon name={icon} size={14} color={checked() ? 'foreground' : 'muted-foreground'} />
                <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-foreground`} onTextLayout={name.onTextLayout}>{props.labels[choice()]}</Text>
              </View>
            </PreviewCard>
          )
        }}
      </Each>
    </BaseRadioGroup>
  )
}
