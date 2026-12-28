import { Text, View } from 'nsh'
import { TEXT_SIZE, TOUCH } from './textSize'
import { CopyButton } from './CopyButton'
import { CopyText } from './CopyText'
import { Icon } from './Icon'
import { textTooltip } from './HelpTip'
import { IconButton } from './IconButton'
import { ContentSwap } from './motion'
import type { TextSizeName } from './SeparatorDot'
import { uiText } from '../text'
import { EMPTY_VALUE } from './format'

export type RevealableValueProps = {
  /** 当前允许显示的内容（脱敏的或明文）。请求与权限由调用方管理 */
  value: string
  /** 现在显示的是脱敏值：不能复制，读屏补「已脱敏」 */
  masked: boolean
  /** 按下眼睛时调用，收到想要的新状态：`false` 是要看明文。不给就不画能点的眼睛 */
  onChange?: (masked: boolean) => void
  /**
   * 旧名，改用 `onChange`；两个都给时以 `onChange` 为准。旧写法不带参数
   * @deprecated 用 `onChange`
   */
  onToggle?: () => void
  /**
   * `button`：眼睛是能点的钮，给了 `onChange` 才画；`indicator`：眼睛只表示现在是明文还是脱敏，不能点，切换放在行菜单里时用，没有值时不画
   * @default 'button'
   */
  variant?: 'button' | 'indicator'
  /**
   * 旧名，改用 `variant="indicator"`；给了 `variant` 就不看它
   * @deprecated 用 `variant="indicator"`
   */
  indicator?: boolean
  /** 眼睛钮的读屏名与悬停提示，跟着 `masked` 换（「查看号码」「隐藏号码」）；默认「展开」「收起」 */
  toggleLabel?: string
  /** 正在取明文：眼睛换成转圈，再按不重复请求 */
  loading?: boolean
  /** 明文可以复制；脱敏时一律不能 */
  copyable?: boolean
  /** 复制入口：button（默认）在眼睛后面放复制图标；text 点值本身就复制（同 CopyText），字段表这类整段值可点的场景用。挂载时定，之后不切换 */
  copyMode?: 'button' | 'text'
  /** 复制钮平时藏着，桌面上悬停这一段或键盘走到它时才出现，手机一直显示；和 CopyButton 的 `reveal` 是同一件事。`copyMode="text"` 时不看 */
  reveal?: boolean
  /**
   * 旧名，改用 `reveal`；两个都给时以 `reveal` 为准
   * @deprecated 用 `reveal`
   */
  hoverCopy?: boolean
  /** 默认只截断脱敏值。传 false 允许脱敏值和明文都换行，传 true 让两者都保持单行 */
  truncate?: boolean
  /**
   * 值的字阶，颜色由组件写
   * @default 'small'
   */
  textSize?: TextSizeName
  /**
   * 旧名，改用 `textSize`；给了 `textSize` 就不看它。旧写法能带颜色，没带的按正文色
   * @deprecated 用 `textSize`
   */
  textClass?: string
  /** 挂在值的那段文字上；眼睛钮是 `${testID}-reveal` */
  testID?: string
  /** 复制入口的 testID：复制钮，或 `copyMode="text"` 时能点的整段 */
  copyTestID?: string
  /** 复制成功的文案（手机提示、桌面播报和读屏名），默认「已复制」 */
  copiedLabel?: string
  /** 根节点的布局类（flex、宽、外边距），不改颜色 */
  class?: string
}

/**
 * 眼睛、复制钮都往外补命中区（桌面 4、手机 12），挨着就叠在一起，叠着的那截点下去算后面那颗的。行里各样东西隔 4，两颗钮之间再让出不够的：
 * 桌面共 8，手机共 24；眼睛跟在能点的整段字后面时，那段字自己的底往外伸 4，桌面共 8，手机共 16
 */
const AFTER_EYE = TOUCH ? 'ml-5' : 'ml-1'
const AFTER_COPY_TEXT = TOUCH ? 'ml-3' : 'ml-1'

/**
 * 可以查看明文的脱敏值（手机号、邮箱）：值后面跟眼睛，明文时再跟复制。取明文的请求、权限、什么时候收回去都由调用方管，这里只管显示。
 * 一直脱敏、不让看的值直接用 DescriptionItem 的 `masked`
 */
export function RevealableValue(props: RevealableValueProps) {
  const copyOnText = props.copyMode === 'text'
  const pressable = () => props.onChange !== undefined || props.onToggle !== undefined
  const eye = () => {
    const variant = props.variant ?? (!pressable() && props.indicator ? 'indicator' : 'button')
    return (variant === 'button' ? pressable() : !!props.value) ? variant : undefined
  }
  const toggle = () => (props.onChange ? props.onChange(!props.masked) : props.onToggle?.())
  const font = () => (props.textSize === undefined && props.textClass !== undefined ? props.textClass : TEXT_SIZE[props.textSize ?? 'small'])
  const text = (
    <ContentSwap value={{ value: props.value, masked: props.masked }} keyOf={(shown) => shown.masked} class="shrink min-w-0">
      {(shown) => (
        // 字色由组件写：旧的 textClass 后写，带了颜色的照它的
        <Text testID={props.testID} class={`tabular-nums text-foreground ${font()} ${shown().value ? '' : 'text-text-tertiary font-normal'}`}
          classList={{ truncate: props.truncate ?? shown().masked }}
          tooltip={props.truncate ? textTooltip(shown().value) : undefined}
          accessibilityLabel={!shown().value ? uiText('ui.common.no_data') : shown().masked ? `${shown().value} ${uiText('ui.description.masked')}` : undefined}>
          {shown().value || EMPTY_VALUE}
        </Text>
      )}
    </ContentSwap>
  )
  return (
    <View class={`shrink min-w-0 flex-row items-center gap-1 ${props.class ?? ''}`} classList={{ group: !copyOnText }}>
      {/* 点值复制时眼睛放在 CopyText 外面（CopyText 里不嵌别的按钮），根上也不挂 group：悬停眼睛不该亮复制图标 */}
      {copyOnText
        ? <CopyText value={props.copyable && !props.masked ? props.value : ''} copiedLabel={props.copiedLabel} testID={props.copyTestID} class="shrink">{text}</CopyText>
        : text}
      <If when={eye() === 'button'}>
        <IconButton size="2xs" icon={props.masked ? 'eye' : 'eye-off'} loading={props.loading} class={copyOnText ? AFTER_COPY_TEXT : undefined}
          label={props.toggleLabel ?? uiText(props.masked ? 'ui.common.expand' : 'ui.common.collapse')} testID={props.testID ? `${props.testID}-reveal` : undefined} onPress={toggle} />
      </If>
      <If when={eye() === 'indicator'}>
        <Icon name={props.loading ? 'loader' : props.masked ? 'eye-off' : 'eye'} size={12} color="text-tertiary" />
      </If>
      <If when={!copyOnText && props.copyable && !props.masked && !!props.value}>
        <CopyButton value={props.value} reveal={props.reveal ?? props.hoverCopy} copiedLabel={props.copiedLabel} testID={props.copyTestID} class={eye() === 'button' ? AFTER_EYE : undefined} />
      </If>
    </View>
  )
}
