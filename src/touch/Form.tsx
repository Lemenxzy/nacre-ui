import { charLength } from '../format'
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Input } from 'nsh/base'
import { Icon } from '../Icon'
import { TEXT_SIZE } from '../textSize'
import { FOCUS_RING_INSET } from '../motion'
import { TRANSITION } from '../motionTokens'
import { touchPageValue, touchPressOverlay, touchTextStyle } from './page'
import { TOUCH_ROW_MIN_H, TouchChevron, hairlineTop, touchCell, touchSeparator } from './list'
import { Button } from '../Button'
import { uiText } from '../../text'
import { usePressBlock } from '../pressArea'

export type TouchValueRowProps = {
  testID?: string
  label: string
  /** 当前值；空时显示 placeholder（灰） */
  value?: string
  placeholder?: string
  /** 标签后的小标记（AI 回填） */
  labelAccessory?: JSX.Element
  invalid?: boolean
  disabled?: boolean
  onPress?: () => void
}

/**
 * 表单里的「字段 → 值」行（iOS 设置页惯例）：左字段名、右当前值（长值换行显示全，不截断）、末尾 ›，点了打开选择面板。
 * 放在 TouchGroup 里，行间分隔由组负责。
 */
export function TouchValueRow(props: TouchValueRowProps) {
  const active = () => !!props.onPress && !props.disabled
  const block = usePressBlock(() => props.disabled === true)
  return (
    <View class={touchSeparator()}>
      <View
        ref={block}
        role={props.onPress ? 'button' : undefined}
        testID={props.testID}
        accessibilityLabel={props.value ? `${props.label} ${props.value}` : props.label}
        disabled={props.disabled}
        accessibilityState={{ invalid: !!props.invalid, disabled: !!props.disabled }}
        onPress={props.onPress}
        style={{ paddingVertical: touchPageValue('m-row-inset-y', 12), minHeight: TOUCH_ROW_MIN_H }}
        class={`relative ${touchCell()} flex-row items-center gap-3 ${FOCUS_RING_INSET} ${TRANSITION.state}`}
        classList={{ group: active() && touchPressOverlay(), 'active:bg-highlight': active() && !touchPressOverlay() }}
      >
        <If when={active() && touchPressOverlay()}>
          <View accessible={false} class="absolute inset-0 pointer-events-none group-active:bg-touch-press" />
        </If>
        {/* 置灰只淡内容：整行 40% 会让卡片底半透明、透出外层铺的分隔线色，成了一条灰带（同 TouchRow） */}
        <View class="flex-1 min-w-0 flex-row items-center gap-3" classList={{ 'opacity-40': !!props.disabled }}>
        <View class="max-w-[48%] flex-row items-center gap-1">
          <Text style={touchTextStyle('row')} class={`shrink min-w-0 ${TEXT_SIZE.body}`} classList={{ 'text-foreground': !props.invalid, 'text-destructive-text': !!props.invalid }}>
            {props.label}
          </Text>
          {props.labelAccessory}
        </View>
        <Text style={touchTextStyle('body')} class={`flex-1 min-w-0 text-right ${TEXT_SIZE.body}`} classList={{ 'text-text-secondary': !!props.value, 'text-text-tertiary': !props.value }}>
          {props.value || props.placeholder || ''}
        </Text>
        <If when={props.onPress}><TouchChevron /></If>
        </View>
      </View>
    </View>
  )
}

/**
 * 多行输入 + 自画占位：iOS 真机上 NSH 多行输入的原生占位不显示（模拟器正常，FINDINGS 118），
 * 空值时在输入框左上角叠一行灰字代替，不接点按（点到的仍是输入框）。上游修好后删掉换回 placeholder
 */
function AreaInput(props: {
  testID?: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  minHeight: number
  autoFocus?: boolean
  onFocus?: () => void
}) {
  return (
    <View class="relative">
      <Input
        testID={props.testID}
        accessibilityLabel={props.label}
        accessibilityHint={props.placeholder}
        multiline
        autoFocus={props.autoFocus}
        value={props.value}
        onChange={(e) => props.onChange(e.value)}
        onFocus={() => props.onFocus?.()}
        class={`${TEXT_SIZE.body} text-foreground`}
        style={{ minHeight: props.minHeight }}
      />
      <If when={!props.value}>
        {/* 上移 8/3pt：Text 按字阶行高（1.5）把字放在行中间，原生输入框按字体自然行高排，同字号的字低了这么多（模拟器 3x 量得 8px） */}
        <Text class={`absolute left-0 right-0 ${TEXT_SIZE.body} text-text-tertiary`} accessible={false} style={{ top: -8 / 3, pointerEvents: 'none' }}>
          {props.placeholder}
        </Text>
      </If>
    </View>
  )
}

export type TouchComposerProps = {
  /** 输入框的 testID；收起行、取消、提交分别是 `-collapsed` / `-cancel` / `-submit` */
  testID?: string
  /** 读屏名；没给 placeholder 时也当收起行的提示文字 */
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  maxLength?: number
  /** 展开后输入区最小高，默认 96；随内容长高 */
  minHeight?: number
  /** 受控：是否展开。收起时是一行「✎ 提示文字」，有草稿时显示草稿首行 */
  expanded: boolean
  /** 点收起行：调用方把 expanded 置 true，输入框随即聚焦弹出键盘 */
  onExpand?: () => void
  /** 展开时一出现就聚焦（推入的编辑页）；从收起行点开的总会聚焦 */
  autoFocus?: boolean
  /** 输入区上方（表单的值行） */
  header?: JSX.Element
  /** 展开态在输入区上方单独一行显示 label（放在值行下面时给 true，名字对齐成一列；placeholder 另给「请输入」） */
  titled?: boolean
  /** 输入区下方、底栏上方（标签胶囊） */
  accessory?: JSX.Element
  submitLabel: string
  canSubmit: boolean
  submitting?: boolean
  onSubmit: () => void
  /** 不给就不出「取消」（必须填完的表单） */
  onCancel?: () => void
  cancelLabel?: string
}

/**
 * 列表页顶部的就地输入卡片（评论框惯例）：收起是一行提示，点开原地展开成多行输入 + 附加区 + 底栏（字数、取消、提交）。
 * 提交钮在卡片里、卡片在页面上部，键盘弹起也盖不到；放在 TouchGroup 里当一整块。独立编辑页同样用它，expanded 恒为 true。
 */
export function TouchComposer(props: TouchComposerProps) {
  const focusOnOpen = signal(false)
  const over = () => props.maxLength !== undefined && charLength(props.value) > props.maxLength
  const preview = () => props.value.split('\n')[0]?.trim() ?? ''
  return (
    <If
      when={props.expanded}
      else={
        <View
          role="button"
          testID={props.testID === undefined ? undefined : `${props.testID}-collapsed`}
          accessibilityLabel={props.label}
          accessibilityValue={preview() ? { text: props.value } : undefined}
          onPress={() => {
            focusOnOpen.set(true)
            props.onExpand?.()
          }}
          class={`min-h-12 px-4 flex-row items-center gap-2.5 ${FOCUS_RING_INSET} ${TRANSITION.state}`}
          classList={{ 'active:bg-touch-press': touchPressOverlay(), 'active:bg-highlight': !touchPressOverlay() }}
        >
          <Icon name="pencil" size={18} color="muted-foreground" />
          <Text class={`flex-1 min-w-0 ${TEXT_SIZE.body}`} classList={{ 'text-foreground': !!preview(), 'text-muted-foreground': !preview() }} style={{ numberOfLines: 1 }}>
            {preview() || props.placeholder || props.label}
          </Text>
        </View>
      }
    >
      <View>
        {props.header}
        <View class="px-4 pt-3 pb-2" classList={{ 'gap-1.5': props.titled === true }}>
          {/* 表单里（上面是「字段名、值」同一行）字段名单独一行写在输入区上方，与值行的名字对齐：空着时也读得出这里要填什么（飞书 / 钉钉表单的多行字段同样） */}
          <If when={props.titled === true}>
            <Text class={`${TEXT_SIZE.body} text-foreground`} accessible={false}>{props.label}</Text>
          </If>
          <AreaInput
            testID={props.testID}
            label={props.label}
            value={props.value}
            onChange={props.onChange}
            autoFocus={props.autoFocus === true || focusOnOpen()}
            placeholder={props.placeholder ?? props.label}
            minHeight={props.minHeight ?? 96}
          />
        </View>
        {props.accessory}
        <View class={`${hairlineTop()} pl-4 pr-2 py-2 flex-row items-center gap-2`}>
          <Text class={`flex-1 ${TEXT_SIZE.caption} tabular-nums`} classList={{ 'text-muted-foreground': !over(), 'text-destructive': over() }}>
            {props.maxLength === undefined ? '' : `${charLength(props.value)}/${props.maxLength}`}
          </Text>
          <If when={props.onCancel}>
            <Button testID={props.testID === undefined ? undefined : `${props.testID}-cancel`} size="sm" variant="ghost" disabled={props.submitting === true} onPress={() => props.onCancel?.()}>
              {props.cancelLabel ?? uiText('ui.common.cancel')}
            </Button>
          </If>
          <Button testID={props.testID === undefined ? undefined : `${props.testID}-submit`} size="sm" variant="primary" loading={props.submitting === true} disabled={!props.canSubmit} onPress={props.onSubmit}>
            {props.submitLabel}
          </Button>
        </View>
      </View>
    </If>
  )
}
