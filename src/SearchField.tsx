import { View, cleanup, effect, keymap, signal, untracked } from 'nsh'
import type { InputRef, JSX } from 'nsh'
import { Input } from 'nsh/base'
import { joinText, uiText } from '../text'
import { fieldMemory } from './focusMemory'
import { fitPlaceholder } from './fitPlaceholder'
import { Icon } from './Icon'
import { useActive } from './Activity'
import { FieldDetails, fieldInvalid } from './Field'
import { fieldText } from './fieldText'
import { FirstField } from './firstField'
import { IconButton } from './IconButton'
import { TRANSITION } from './motionTokens'
import { TOUCH } from './textSize'
import { controlGap, controlHeight, controlIcon, fieldPadding } from './controlMetrics'
import { touchSlopForHeight } from './style'
import { usePressBlock } from './pressArea'

export type SearchFieldProps = {
  /** 搜索词，由调用方保管 */
  value: string
  /** 搜索词变了时调用（打字、清空） */
  onChange: (value: string) => void
  /** 给了就是提交式（回车、清空、删空时提交，走服务端的搜索用）；不给就只有 onChange 实时过滤 */
  onCommit?: (value: string) => void
  /** 没有字时的灰字，写搜什么（「搜索会话」），不给时是「搜索」；放不下就省略，悬停看全文 */
  placeholder?: string
  /** 宽度与外边距；不给就撑满父容器 */
  class?: string
  /** 测试用的标识，挂在输入框上；外框是 `${testID}-frame`，清除钮是 `${testID}-clear` */
  testID?: string
  /** 出现时就把光标放进来 */
  autoFocus?: boolean
  /** 拿到原生输入框，用来交还焦点 */
  inputRef?: (node: InputRef) => void
  /** 放大镜之前的附加控件（如搜索字段的切换） */
  leading?: JSX.Element
  /** 清除钮之后的附加控件（查找栏的「3/12」与上下跳转） */
  trailing?: JSX.Element
  /** 回车：给了就交给它（查找栏跳到下一处），不再按提交式处理 */
  onSubmit?: (value: string) => void
  /** 失焦（查找栏失焦时收起高亮） */
  onBlur?: () => void
  /**
   * 高 24 / 28 / 32 / 36，字 12 / 13 / 14 / 14，和 TextField 同一套；独立成条时（查找栏）用 md。手机高 28 / 36 / 44 / 50
   * @default 'sm'
   */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** 焦点在框里按 ↓ 时调用；不给时不接管 ↓ */
  onArrowDown?: () => void
  /** 读屏名。不给时读外面 `Field` 的标签，都没有就是「搜索」（placeholder 不算名字） */
  accessibilityLabel?: string
  /**
   * outline：发丝边 + 很淡的底，工具条、表单里的搜索框。filled：无边的淡灰井，栏顶的搜索（会话列表这类侧栏式的栏：
   * macOS 信息、邮件、备忘录的侧栏搜索框没有描边，2026-12-03 用户截图「描边加底色、层次太多」）；聚焦时两者一样出焦点环
   * @default 'outline'
   */
  variant?: 'outline' | 'filled'
  /** 现在还不能搜：整个框降到 40%，不进 Tab 顺序，没有清除钮。原因写在旁边；leading、trailing 里自己的控件由调用方禁用 */
  disabled?: boolean
  /** 只读，和 TextField 一样：没有描边、底、占位字和清除钮，搜索词不变淡，能选中、能复制；没有搜索词时写「未填写」 */
  readOnly?: boolean
  /** 搜索词不对（少于 2 个字、格式不对）：描边换红色，读屏报「无效」。怎么改写在外面 `Field` 的 error 里 */
  invalid?: boolean
}

// 手机上是胶囊形，两头的弧比圆角矩形深，字要比同档输入框再往里 2 到 4；高和同档输入框、按钮一样
const PILL_PADDING = { xs: 12, sm: 12, md: 14, lg: 16 }
const SIZE = {
  xs: 'h-(--control-h-xs) px-(--field-inset-xs) rounded-(--r-control-xs)',
  sm: 'h-(--control-h-sm) px-(--field-inset-sm) rounded-(--r-control-sm)',
  md: 'h-(--control-h-md) px-(--field-inset-md) rounded-(--r-control-md)',
  lg: 'h-(--control-h-lg) px-(--field-inset-lg) rounded-(--r-control-lg)',
}

/** 全应用唯一的搜索框：放大镜 + 有字时的清除钮；Esc 先清空再失焦。底用半透明 fill-subtle：深色浮层里 secondary 与 popover 同色会看不见；不借 selected-tint（那是选中 / 按下的量，静止框会显得发灰） */
export function SearchField(props: SearchFieldProps) {
  const block = usePressBlock(() => props.disabled === true)
  let input: InputRef | null = null
  const memory = fieldMemory()
  const offerFocus = FirstField()
  const size = () => props.size ?? 'sm'
  const field = FieldDetails()
  const invalid = () => fieldInvalid(props.invalid, field)
  const searchHeight = () => controlHeight(size())
  const readOnly = () => props.readOnly === true && !props.disabled
  const locked = () => props.disabled === true || props.readOnly === true
  const focused = signal(false)
  let offKeys: (() => void) | null = null

  const placeholder = () => (readOnly() ? uiText('ui.field.not_filled') : props.placeholder ?? uiText('ui.common.search'))
  const fit = fitPlaceholder({
    text: placeholder,
    textClass: () => fieldText(size()),
    visible: () => !props.value && !focused(),
    testID: () => props.testID,
  })
  // 灰底（手机、filled）时底、边、占位字一起换：浅色的 fill-subtle 上 text-tertiary 不到 4.5:1
  const filled = () => TOUCH || props.variant === 'filled'
  /** 描边和光晕：出错优先，其次焦点；只读、灰底时平常没有边 */
  const edge = () => {
    if (invalid()) return `border-destructive ${focused() ? 'outline-destructive/65' : 'outline-destructive/0'}`
    if (focused()) return 'border-ring outline-ring/20'
    return `${filled() || readOnly() ? 'border-transparent' : 'border-input'} outline-ring/0`
  }

  const commit = (value: string) => props.onCommit?.(value.trim())
  const clear = () => {
    props.onChange('')
    commit('')
  }
  const escape = () => {
    if (untracked(() => !!props.value && !locked())) clear()
    else input?.blur()
  }
  const unbindKeys = () => {
    offKeys?.()
    offKeys = null
  }
  cleanup(unbindKeys)
  // 所在页面隐藏（保活）时焦点留在框里也不再收 Esc
  const active = useActive()
  effect(() => {
    if (!active()) unbindKeys()
  })

  return (
    <View // 只在触屏上点外框把焦点交给输入框，不是动作；输入区是 I 形（标准 §18 的 D10）
      ref={block}
      testID={props.testID ? `${props.testID}-frame` : undefined}
      hitSlop={TOUCH ? touchSlopForHeight(searchHeight()) : undefined}
      style={{ gap: controlGap(size(), 6), ...(TOUCH ? { height: searchHeight(), paddingHorizontal: fieldPadding(size(), PILL_PADDING[size()]) } : {}) }}
      onPress={TOUCH && !props.disabled ? () => input?.focus() : undefined}
      focusable={TOUCH ? false : undefined}
      class={`border outline-2 flex-row items-center ${readOnly() ? '' : filled() ? 'bg-fill-subtle' : 'bg-field'} ${edge()} ${TRANSITION.color} ${TOUCH ? 'rounded-(--r-pill)' : SIZE[size()]} ${props.class ?? ''}`}
      // 输入类控件的焦点（component-standard.md §3）：边换 ring + 2pt 淡光晕；桌面静止是发丝边 + 很淡的底（ADR 0027），手机是无边的井
      classList={{ 'opacity-40': props.disabled === true }}
    >
      {props.leading}
      <Icon name="search" size={controlIcon(size())} color="muted-foreground" />
      <View
        testID={props.testID ? `${props.testID}-input-box` : undefined}
        class="flex-1 min-w-0 self-stretch flex-row items-center"
        onLayout={fit.onLayout}
        tooltip={fit.tooltip()}
        accessible={false}
      >
        <Input
          testID={props.testID}
          accessibilityLabel={props.accessibilityLabel ?? field?.label ?? uiText('ui.common.search')}
          accessibilityHint={joinText([field?.error || field?.description]) || undefined}
          accessibilityState={{ invalid: invalid(), disabled: !!props.disabled }}
          disabled={props.disabled === true}
          readonly={readOnly()}
          ref={(node) => {
            input = node
            memory.ref(node)
            if (!untracked(locked)) offerFocus?.(node)
            props.inputRef?.(node)
          }}
          value={props.value}
          placeholder={fit.shown()}
          autoFocus={props.autoFocus}
          selectTextOnFocus={memory.selectTextOnFocus}
          autoCorrect={false}
          submitBehavior="submit"
          onChange={(e) => {
            props.onChange(e.value)
            if (!e.value) commit('')
          }}
          onSubmit={(e) => (props.onSubmit ? props.onSubmit(e.text) : commit(e.text))}
          onFocus={() => {
            memory.onFocus()
            focused.set(true)
            unbindKeys()
            if (untracked(active)) offKeys = keymap.bind({ escape, ...(props.onArrowDown ? { down: () => props.onArrowDown?.() } : {}) }, { when: 'always' })
          }}
          onBlur={() => {
            memory.onBlur()
            focused.set(false)
            unbindKeys()
            props.onBlur?.()
          }}
          class={`flex-1 min-w-0 ${TOUCH ? 'self-stretch' : ''} text-foreground ${filled() ? 'placeholder:text-muted-foreground' : 'placeholder:text-text-tertiary'} ${fieldText(size())}`}
        />
        {fit.layers()}
      </View>
      <If when={!!props.value && !locked()}>
        <IconButton
          testID={props.testID ? `${props.testID}-clear` : undefined}
          icon="circle-x"
          size={TOUCH ? 'xs' : '2xs'}
          label={uiText('ui.common.clear')}
          onPress={() => {
            clear()
            // 清空是为了重新打字，钮也跟着没了：鼠标、键盘按的都回到输入框
            if (!TOUCH) input?.focus()
          }}
        />
      </If>
      {props.trailing}
    </View>
  )
}
