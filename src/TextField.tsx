import { Text, View, announce, platform, screenReaderEnabled, signal, token } from 'nsh'
import type { AutoCapitalize, InputRef, JSX, KeyboardType } from 'nsh'
import { Input } from 'nsh/base'
import { noteFieldBlur, noteFieldFocus } from './focusMemory'
import { charLength } from './format'
import { FIELD_BOX_BASE_SHAPE, FIELD_IDLE_BORDER } from './surface'
import { FieldDetails } from './Field'
import { joinText, uiText } from '../text'
import { TEXT_SIZE, TOUCH } from './textSize'
import { CONTROL_RADIUS, controlGap, controlHeight, controlHitSlop, fieldPadding, themedRadius } from './controlMetrics'
import { slot } from './slot'
import { TRANSITION } from './motionTokens'
import { CardSurface } from './cardSurface'
import { TouchSheetSurface } from './touch/sheetSurface'
import { usePressBlock } from './pressArea'

export type TextFieldProps = {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onSubmit?: (value: string) => void
  /** 回车的行为：多行默认换行，单行默认提交 */
  submitBehavior?: 'submit' | 'blurAndSubmit' | 'newline'
  placeholder?: string
  multiline?: boolean
  /** 多行的固定高（pt）；不给时按 rows 行算 */
  height?: number
  /** 多行的行数，每行桌面 20、手机 24；默认桌面 3 行、手机 5 行（120，备注类卡片的常用高） */
  rows?: number
  maxLength?: number
  /** 显示「已输入 / 上限」（配 maxLength）：单行在行尾，多行在右下角 */
  counter?: boolean
  /** 计数达到此字数时换警示色，不影响输入与校验 */
  counterWarnAt?: number
  disabled?: boolean
  invalid?: boolean
  autoFocus?: boolean
  autoCorrect?: boolean
  /** 软键盘自动大写（默认 sentences，句首大写）；账号、编号这类区分大小写的值传 none */
  autoCapitalize?: AutoCapitalize
  /** 原生软键盘布局；phone-pad 用于拨号，不负责号码格式化与校验 */
  keyboardType?: KeyboardType
  /** 单行大号等宽数字，适合键盘输入与屏上拨号键共用的号码框 */
  variant?: 'default' | 'dial'
  /** xs 24 / sm 28（默认）12pt；md 32 / lg 36 13pt（对话框表单用 md） */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** 框的宽度、外边距等 */
  class?: string
  /** 单行的前缀或多行输入上方的内容（如引用） */
  leading?: JSX.Element
  /** 行尾操作，多行时贴齐输入区域底部 */
  trailing?: JSX.Element
  /** 多行框底部一行（计数之外的东西：附件、提示） */
  footer?: JSX.Element
  testID?: string
  accessibilityLabel?: string
  inputRef?: (node: InputRef) => void
  onFocus?: () => void
  onBlur?: () => void
  onContentSizeChange?: (event: { size: { width: number; height: number } }) => void
  scrollbar?: boolean
}

/**
 * 全应用的输入框（搜索框除外，用 `SearchField`）：框画在外层（1pt control-border 边、field 底、聚焦时点缀色边 + 3pt 淡环），
 * 输入框本身不画边——NSH 的 Input 只画一边颜色时圆角会丢（见 src/surface.ts 的 FIELD_BOX），焦点环也要包住前后的附加元素。
 * invalid 时边改 destructive，聚焦时外加 2pt 65% 红环。
 */
export function TextField(props: TextFieldProps) {
  const block = usePressBlock(() => props.disabled === true)
  let inputNode: InputRef | undefined
  const field = FieldDetails()
  const label = () => props.accessibilityLabel ?? field?.label ?? props.placeholder
  const hint = () => joinText([field?.required ? uiText('ui.field.required') : '', field?.error || field?.description])
  const size = () => props.size ?? 'sm'
  const big = () => size() === 'md' || size() === 'lg'
  const dial = () => props.variant === 'dial' && !multiline()
  const text = () => dial() ? `${TEXT_SIZE.title} tabular-nums` : TOUCH ? TEXT_SIZE.body : big() ? TEXT_SIZE.bodyLg : TEXT_SIZE.body
  const multiline = () => props.multiline === true
  // trailing、footer 先判断有没有再放：各读一次缓存，判断与渲染用同一份（slot.ts）；footer 只有多行有，单行不读
  const trailing = slot(() => props.trailing)
  const footer = slot(() => (multiline() ? props.footer : undefined))
  const typedLength = signal(charLength(props.defaultValue ?? ''))
  const count = () => props.value === undefined ? typedLength() : charLength(props.value)
  const warn = () => props.counterWarnAt !== undefined && count() >= props.counterWarnAt
  const counted = () => props.counter === true && props.maxLength !== undefined
  const hasFooter = () => multiline() && (footer() !== undefined || counted())
  // 多行编辑区的基准留白与单行框不同。高度增量平分到上下，触控卡片上方多留 2pt。
  const multilinePadding = () => controlHeight(size(), TOUCH ? 20 : big() ? 16 : 12) / 2
  // 手机多行是卡片：无边、无焦点环（光标即焦点，同 iOS 备忘录），出错仍描红边。
  // 放在卡片色的面上（Card、卡片色的面板）时卡片和底同色、框看不见：退成和单行框一样的浅灰实底与 field-inset 内边距
  const onCard = CardSurface() || TouchSheetSurface()
  const card = () => TOUCH && multiline() && !onCard
  const touchFill = () => TOUCH && multiline() && onCard
  // 手机多行的受控值超出上限（外部回填的长文本）：计数变红，提示要删；桌面计数配色不变
  const over = () => TOUCH && multiline() && props.maxLength !== undefined && count() > props.maxLength
  const counter = () => (
    <Text class={`shrink-0 ${TEXT_SIZE.caption} tabular-nums`} classList={{ 'text-destructive': over(), 'text-warning-text': !over() && warn(), 'text-muted-foreground': !over() && !warn() }}>{`${count()}/${props.maxLength}`}</Text>
  )
  // iOS 真机上多行 Input 的原生占位不显示（FINDINGS 118）：手机多行不传 placeholder，空值时自己叠一行灰字，不接点按
  const drawnPlaceholder = () => TOUCH && multiline() && !!props.placeholder
  // 手机多行固定包一层（由端与 multiline 定，建时判断一次）：输入框只建一个，占位叠在它上面
  const inputArea = () => (TOUCH && multiline() ? (
    <View class="relative" classList={{ 'flex-1 min-w-0': trailing() !== undefined }}>
      {input()}
      <If when={drawnPlaceholder() && count() === 0}>
        {/* 上移 8/3pt：Text 按字阶行高（1.5）把字放在行中间，原生输入框按字体自然行高排，同字号的字低了这么多（模拟器 3x 量得 8px） */}
        <Text class={`absolute left-0 right-0 ${TEXT_SIZE.body} text-text-tertiary`} accessible={false} style={{ top: -8 / 3, pointerEvents: 'none' }}>
          {props.placeholder}
        </Text>
      </If>
    </View>
  ) : input())
  const input = () => (
    <Input
      testID={props.testID}
      ref={(node) => {
        inputNode = node
        props.inputRef?.(node)
      }}
      accessibilityLabel={label()}
      accessibilityHint={joinText([hint(), drawnPlaceholder() && count() === 0 && props.placeholder !== label() ? props.placeholder : '']) || undefined}
      accessibilityState={{ invalid: !!props.invalid, disabled: !!props.disabled }}
      value={props.value}
      defaultValue={props.defaultValue}
      placeholder={drawnPlaceholder() ? undefined : props.placeholder}
      multiline={props.multiline}
      maxLength={props.maxLength}
      autoFocus={props.autoFocus}
      autoCorrect={props.autoCorrect}
      autoCapitalize={props.autoCapitalize}
      keyboardType={props.keyboardType}
      scrollbar={props.scrollbar}
      submitBehavior={props.submitBehavior ?? (multiline() ? undefined : 'submit')}
      onChange={(e) => {
        if (props.value === undefined) typedLength.set(charLength(e.value))
        props.onChange?.(e.value)
      }}
      onSubmit={(e) => props.onSubmit?.(e.text)}
      onFocus={() => {
        noteFieldFocus(inputNode)
        if (multiline() && platform.os === 'macos' && screenReaderEnabled()) {
          const message = joinText([label(), hint()])
          if (message) announce(message)
        }
        props.onFocus?.()
      }}
      onBlur={() => {
        noteFieldBlur(inputNode)
        props.onBlur?.()
      }}
      onContentSizeChange={(e) => props.onContentSizeChange?.(e)}
      // 占位走 token，和下拉、搜索的占位同色（原生占位色是另一个灰）
      class={`text-foreground placeholder:text-text-tertiary ${text()}`}
      classList={{ 'flex-1 min-w-0': !multiline() || trailing() !== undefined, 'self-stretch': TOUCH && !multiline() }}
      style={multiline() ? { height: props.height ?? (props.rows ?? (TOUCH ? 5 : 3)) * (TOUCH ? 24 : 20) } : undefined}
      // 禁用：不可编辑、退出 Tab 序列（nsh #3038 起禁用的 Input 不再停 Tab、不画焦点环）
      disabled={props.disabled === true}
    />
  )
  return (
    <View
      ref={block}
      // 框本身的 testID（输入框是 testID）：量高、截图用
      testID={props.testID === undefined ? undefined : `${props.testID}-box`}
      // 手机 xs 默认可见 28：框上下补 8 的点击区，点在框外缘也聚焦输入（同 SelectTrigger、Button 的 xs）
      hitSlop={TOUCH && !multiline() && !dial() ? controlHitSlop(size()) : undefined}
      onPress={TOUCH && size() === 'xs' && !multiline() ? () => inputNode?.focus() : undefined}
      // 多行卡片和 TouchGroup 使用相同的底色与连续圆角。
      class={`${card() ? `border ${props.invalid ? "" : FIELD_IDLE_BORDER} bg-card ${TRANSITION.color}` : FIELD_BOX_BASE_SHAPE} ${card() ? '' : CONTROL_RADIUS[size()]} ${props.class ?? ''}`}
      style={multiline() ? {
        gap: Math.max(2, controlGap(size(), 4)),
        ...(card() ? { borderCurve: 'continuous' as const, borderRadius: themedRadius(24, size()) } : {}),
        paddingHorizontal: touchFill() ? Number(token(`field-inset-${size()}`)) : fieldPadding(size(), TOUCH ? 16 : big() ? 10 : 8),
        paddingTop: multilinePadding() + (TOUCH ? 2 : 0),
        paddingBottom: Math.max(0, multilinePadding() - (TOUCH ? 2 : 0)),
      } : {
        gap: controlGap(size(), 6),
        ...(dial() ? { paddingLeft: fieldPadding('sm', 12), height: TOUCH ? Math.max(44, controlHeight('md')) : controlHeight('lg') + 4 } : {}),
      }}
      classList={{
        [`${FIELD_IDLE_BORDER} focus-within:border-ring focus-within:ring-ring/20`]: !card() && !props.invalid && !props.disabled,
        [TOUCH ? 'border-transparent' : 'border-input']: !props.invalid && !!props.disabled,
        // 出错聚焦：红边外加 2pt 65% 红环（对底 ≥ 3:1，WCAG 1.4.11；实色红环太刺眼、25% 光晕看不出，surface.ts INVALID_HALO_ALPHA）
        'border-destructive focus-within:ring-2 focus-within:ring-destructive/65': props.invalid === true,
        // 禁用的输入框：禁止指针（shadcn / reui 同）
        'opacity-40': props.disabled === true,
        'flex-row items-center': !multiline(),
        // 拨号框：桌面 40；手机与其他输入框同为 44
        'pr-1.5': dial(),
        'h-(--control-h-xs)': !multiline() && !dial() && size() === 'xs',
        'h-(--control-h-sm)': !multiline() && !dial() && size() === 'sm',
        'h-(--control-h-md)': !multiline() && !dial() && size() === 'md',
        'h-(--control-h-lg)': !multiline() && !dial() && size() === 'lg',
        'px-(--field-inset-xs)': !multiline() && !dial() && size() === 'xs',
        'px-(--field-inset-sm)': !multiline() && !dial() && size() === 'sm',
        'px-(--field-inset-md)': !multiline() && !dial() && size() === 'md',
        'px-(--field-inset-lg)': !multiline() && !dial() && size() === 'lg',
      }}
    >
      {props.leading}
      <If when={multiline() && trailing() !== undefined} else={inputArea()}>
        <View class="flex-row items-end" style={{ gap: controlGap(size(), 8) }}>
          <View
            class="flex-1 min-w-0 flex-row items-center"
            classList={{
              'min-h-(--control-h-xs)': size() === 'xs',
              'min-h-(--control-h-sm)': size() === 'sm',
              'min-h-(--control-h-md)': size() === 'md',
              'min-h-(--control-h-lg)': size() === 'lg',
            }}
          >
            {inputArea()}
          </View>
          {trailing() as JSX.Element}
        </View>
      </If>
      <If when={!multiline()}>{trailing() as JSX.Element}</If>
      <If when={!multiline() && counted()}>{counter()}</If>
      <If when={hasFooter()}>
        <View class="flex-row items-center" style={{ gap: controlGap(size(), 8) }}>
          <View class="flex-1 min-w-0 flex-row items-center">{footer() as JSX.Element}</View>
          <If when={counted()}>{counter()}</If>
        </View>
      </If>
    </View>
  )
}
