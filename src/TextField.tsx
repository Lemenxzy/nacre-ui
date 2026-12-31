import { effect, Text, View, announce, platform, screenReaderEnabled, signal, token, untracked } from 'nsh'
import type { AutoCapitalize, InputRef, JSX, KeyboardType } from 'nsh'
import { Input } from 'nsh/base'
import { fieldMemory } from './focusMemory'
import { charLength } from './format'
import { FIELD_BOX_BASE_SHAPE, FIELD_BOX_FILLED_SHAPE, FIELD_HALO, FIELD_HALO_INVALID, FIELD_IDLE_BORDER, FIELD_INPUT_PLACEHOLDER, FIELD_PLACEHOLDER } from './surface'
import { FieldDetails, fieldInvalid } from './Field'
import { warnUnnamed } from './fieldName'
import { fieldText } from './fieldText'
import { FirstField } from './firstField'
import { joinText, uiText } from '../text'
import { TEXT_SIZE, TOUCH } from './textSize'
import { CONTROL_RADIUS, controlGap, controlHeight, controlHitSlop, fieldPadding, themedRadius } from './controlMetrics'
import { slot } from './slot'
import { TRANSITION } from './motionTokens'
import { CardSurface } from './cardSurface'
import { TouchSheetSurface } from './touch/sheetSurface'
import { usePressBlock } from './pressArea'
import { fitPlaceholder } from './fitPlaceholder'

/**
 * 输入框里选中的一段，按输入框里文字的字符串下标；`start` 和 `end` 相等就是光标的位置。
 * 打拼音时算上还没上屏的字母，会比 `value` 长；位置也比 `onChange` 先报，回调里读到的 `value` 可能还是旧的
 */
export type FieldSelection = { start: number; end: number }

export type TextFieldProps = {
  /** 受控的值；不给就由输入框自己保管，配 defaultValue 给初值 */
  value?: string
  /** 不受控时的初值 */
  defaultValue?: string
  /** 内容变了时调用，拿到全部文字 */
  onChange?: (value: string) => void
  /** 提交时调用（单行按回车），拿到当前文字 */
  onSubmit?: (value: string) => void
  /**
   * 光标或选区变了。只在输入框有焦点时报，按别的按钮、失焦后外面改了 `value` 都不报，
   * 所以最后报的就是用户离开时的位置。失焦后 macOS 会丢掉选区，要插内容：先把记下的位置存到局部变量（`focus()` 会再报几次，把它改掉），
   * 再用 `inputRef` 拿到的输入框依次 `focus()`、`setSelection`、`insertText`
   */
  onSelectionChange?: (selection: FieldSelection) => void
  /** 回车的行为：多行默认换行，单行默认提交 */
  submitBehavior?: 'submit' | 'blurAndSubmit' | 'newline'
  /** 没有内容时的灰字，写该填什么、什么格式；一打字就没了，不算标签也不算读屏名 */
  placeholder?: string
  /** 多行输入 */
  multiline?: boolean
  /** 多行的固定高（pt）；不给时按 rows 行算 */
  height?: number
  /** 多行的行数，每行桌面 20、手机 24；默认桌面 3 行、手机 5 行（120，备注类卡片的常用高） */
  rows?: number
  /** 字数上限，按 Unicode 码点数（😀 算一个）；到了就打不进去 */
  maxLength?: number
  /** 显示「已输入 / 上限」（配 maxLength）：单行在行尾，多行在右下角 */
  counter?: boolean
  /** 计数达到此字数时换警示色，不影响输入与校验 */
  counterWarnAt?: number
  /** 现在还不能填：整个框降到 40%，不进 Tab 顺序。原因写在旁边 */
  disabled?: boolean
  /**
   * 只读：内容照样看得清，只是现在不能改（组件标准「状态」）。字色和对比度不变，去掉描边、填写底和占位字，能选中、能复制、能 Tab 到；
   * 空值写「未填写」。不要用 `disabled` 表示只读：禁用整体压到 40%，是给现在点不了的操作用的
   */
  readOnly?: boolean
  /** 填错了：描边换红色，读屏报「无效」。怎么改写在外面 `Field` 的 error 里；不写时跟着那条 error，同一个字段里没错的那个写 false */
  invalid?: boolean
  /** 出现时就把光标放进来 */
  autoFocus?: boolean
  /** 系统的自动纠错；号码、代码、账号这类传 false */
  autoCorrect?: boolean
  /** 软键盘自动大写（默认 sentences，句首大写）；账号、编号这类区分大小写的值传 none */
  autoCapitalize?: AutoCapitalize
  /** 原生软键盘布局；phone-pad 用于拨号，不负责号码格式化与校验 */
  keyboardType?: KeyboardType
  /**
   * filled：灰底、没有描边，聚焦时描边换成点缀色；用在同屏有另一个输入框、要一眼分开的地方，如 AI 的提问框。手机多行的底和别的多行框一样是卡片，只多聚焦时的描边。
   * dial：单行大号等宽数字，适合键盘输入与屏上拨号键共用的号码框
   */
  variant?: 'default' | 'filled' | 'dial'
  /** 桌面高 24 / 28（默认）/ 32 / 36，字 12 / 13 / 14 / 14；对话框表单用 md */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** 框的宽度、外边距等 */
  class?: string
  /** 单行的前缀或多行输入上方的内容（如引用） */
  leading?: JSX.Element
  /** 行尾操作，多行时贴齐输入区域底部 */
  trailing?: JSX.Element
  /** 多行框底部一行（计数之外的东西：附件、提示） */
  footer?: JSX.Element
  /** 测试用的标识，挂在输入框上；外框是 `${testID}-box` */
  testID?: string
  /** 读屏名。放在 `Field` 里时读它的标签，可以不给；两样都没有时开发环境会在控制台提醒 */
  accessibilityLabel?: string
  /** 拿到原生输入框，用来交还焦点 */
  inputRef?: (node: InputRef) => void
  /** 得到焦点时调用 */
  onFocus?: () => void
  /** 失去焦点时调用，适合在这时校验 */
  onBlur?: () => void
  /** 内容的宽高变了时调用，用来让外面的框跟着长高 */
  onContentSizeChange?: (event: { size: { width: number; height: number } }) => void
  /** 多行内容超出时显示滚动条 */
  scrollbar?: boolean
}

/**
 * 全应用的输入框（搜索框除外，用 `SearchField`）：框画在外层（1pt `input` 边、field 底、聚焦时点缀色边；单行再加 2pt 20% 光晕，多行块头大，不加），
 * 输入框本身不画边——NSH 的 Input 只画一边颜色时圆角会丢（见 src/surface.ts 的 FIELD_BOX），焦点环也要包住前后的附加元素。
 * invalid 时边改 destructive，聚焦时单行、多行都外加 2pt 65% 红色光晕。
 */
export function TextField(props: TextFieldProps) {
  const block = usePressBlock(() => props.disabled === true)
  let inputNode: InputRef | undefined
  const memory = fieldMemory()
  /** 没有焦点时动过的选区：外面改了 value，或系统先报选区后报焦点。拿到焦点时补报，光标就在那里 */
  let held: FieldSelection | undefined
  // 自己记，不去问 focusMemory「此刻是谁」：那要先认出在哪个窗口，macOS 切走再切回来又不会再报一次得焦（FINDINGS 339）
  const focused = signal(false)
  const report = (at: FieldSelection) => {
    if (untracked(focused)) props.onSelectionChange?.(at)
    else held = at
  }
  const field = FieldDetails()
  const invalid = () => fieldInvalid(props.invalid, field)
  const offerFocus = FirstField()
  const label = () => props.accessibilityLabel ?? field?.label
  warnUnnamed('TextField', label, untracked(() => props.testID))
  const hint = () => joinText([field?.required ? uiText('ui.field.required') : '', field?.error || field?.description])
  const size = () => props.size ?? 'sm'
  const big = () => size() === 'md' || size() === 'lg'
  const dial = () => props.variant === 'dial' && !multiline()
  const text = () => dial() ? `${TEXT_SIZE.title} tabular-nums` : fieldText(size())
  const multiline = () => props.multiline === true
  // trailing、footer 先判断有没有再放：各读一次缓存，判断与渲染用同一份（slot.ts）；footer 只有多行有，单行不读
  const trailing = slot(() => props.trailing)
  const footer = slot(() => (multiline() ? props.footer : undefined))
  /** 没给 value 时自己记着的字，从 defaultValue 起。底层的 Input 收到 value 属性就不看 defaultValue，哪怕值是 undefined */
  const own = signal(props.defaultValue ?? '')
  const value = () => props.value ?? own()
  // 给过 value 以后又不给了（表单重置）：清空，不留第一次打的字
  effect(() => {
    if (props.value !== undefined) own.set('')
  })
  const count = () => charLength(value())
  const warn = () => props.counterWarnAt !== undefined && count() >= props.counterWarnAt
  const counted = () => props.counter === true && props.maxLength !== undefined
  const hasFooter = () => multiline() && (footer() !== undefined || counted())
  // 多行编辑区的基准留白与单行框不同。高度增量平分到上下，触控卡片上方多留 2pt。
  const multilinePadding = () => controlHeight(size(), TOUCH ? 20 : big() ? 16 : 12) / 2
  // 手机多行是卡片：无边、无焦点环（光标即焦点，同 iOS 备忘录；filled 除外，见 edge），出错仍描红边。
  // 放在卡片色的面上（Card、卡片色的面板）时卡片和底同色、框看不见：退成和单行框一样的浅灰实底与 field-inset 内边距
  const onCard = CardSurface() || TouchSheetSurface()
  const filled = () => props.variant === 'filled'
  const card = () => TOUCH && multiline() && !onCard
  // 只读：没有描边和填写底，占位换成「未填写」。键盘走到时仍换点缀色描边，焦点看得见
  const bare = () => props.readOnly === true && !props.disabled
  const placeholder = () => (props.readOnly ? uiText('ui.field.not_filled') : props.placeholder)
  /** 桌面单行。多行会折行，手机由系统出省略号 */
  const fitted = !TOUCH && !untracked(multiline)
  const fit = fitPlaceholder({
    text: placeholder,
    textClass: text,
    visible: () => count() === 0 && !focused(),
    testID: () => props.testID,
  })
  const surface = () => bare() ? `border ${TRANSITION.color}` : card() ? `border bg-card ${TRANSITION.color}` : filled() ? FIELD_BOX_FILLED_SHAPE : FIELD_BOX_BASE_SHAPE
  /**
   * 描边与光晕：出错优先，其次只读。多行聚焦只换描边，不加光晕（组件标准 3F）。
   * 手机多行卡片可以改时光标就是焦点，不另外画；灰底那种（filled）同屏还有一个输入框，要看得出焦点在哪个，照画
   */
  const edge = () => {
    const idle = invalid() ? 'border-destructive' : bare() || filled() ? 'border-transparent' : FIELD_IDLE_BORDER
    if (props.disabled || (card() && !bare() && !filled())) return idle
    return invalid() ? `${idle} ${FIELD_HALO_INVALID}` : `${idle} focus-within:border-ring ${multiline() ? '' : FIELD_HALO}`
  }
  // 手机多行的受控值超出上限（外部回填的长文本）：计数变红，提示要删；桌面计数配色不变
  const over = () => TOUCH && multiline() && props.maxLength !== undefined && count() > props.maxLength
  const counter = () => (
    <Text class={`shrink-0 ${TEXT_SIZE.caption} tabular-nums`} classList={{ 'text-destructive-text': over(), 'text-warning-text': !over() && warn(), 'text-muted-foreground': !over() && !warn() }}>{`${count()}/${props.maxLength}`}</Text>
  )
  // iOS 真机上多行 Input 的原生占位不显示（FINDINGS 118）：手机多行不传 placeholder，空值时自己叠一行灰字，不接点按
  const drawnPlaceholder = () => TOUCH && multiline() && !!placeholder()
  // 手机多行、桌面单行各包一层（由端与 multiline 定，建时判断一次）：输入框只建一个；手机的占位叠在它上面，桌面的提示挂在这一层
  const inputArea = () => (fitted ? (
    <View class="flex-1 min-w-0 self-stretch flex-row items-center" onLayout={fit.onLayout} tooltip={fit.tooltip()} accessible={false}>
      {input()}
      {fit.layers()}
    </View>
  ) : TOUCH && multiline() ? (
    <View class="relative" classList={{ 'flex-1 min-w-0': trailing() !== undefined }}>
      {input()}
      <If when={drawnPlaceholder() && count() === 0}>
        {/* 上移 8/3pt：Text 按字阶行高（1.5）把字放在行中间，原生输入框按字体自然行高排，同字号的字低了这么多（模拟器 3x 量得 8px） */}
        <Text class={`absolute left-0 right-0 ${TEXT_SIZE.body} ${FIELD_PLACEHOLDER}`} accessible={false} style={{ top: -8 / 3, pointerEvents: 'none' }}>
          {placeholder()}
        </Text>
      </If>
    </View>
  ) : input())
  const input = () => (
    <Input
      testID={props.testID}
      ref={(node) => {
        inputNode = node
        memory.ref(node)
        if (!props.disabled && !props.readOnly) offerFocus?.(node)
        props.inputRef?.(node)
      }}
      accessibilityLabel={label()}
      accessibilityHint={joinText([hint(), drawnPlaceholder() && count() === 0 && placeholder() !== label() ? placeholder() : '']) || undefined}
      accessibilityState={{ invalid: invalid(), disabled: !!props.disabled }}
      value={value()}
      placeholder={drawnPlaceholder() ? undefined : fitted ? fit.shown() || undefined : placeholder()}
      readonly={props.readOnly === true}
      multiline={props.multiline}
      maxLength={props.maxLength}
      autoFocus={props.autoFocus}
      selectTextOnFocus={memory.selectTextOnFocus}
      autoCorrect={props.autoCorrect}
      autoCapitalize={props.autoCapitalize}
      keyboardType={props.keyboardType}
      scrollbar={props.scrollbar}
      submitBehavior={props.submitBehavior ?? (multiline() ? undefined : 'submit')}
      onChange={(e) => {
        if (props.value === undefined) own.set(e.value)
        props.onChange?.(e.value)
      }}
      onSubmit={(e) => props.onSubmit?.(e.text)}
      // 没人要就不听：每动一下光标都会从原生侧报过来
      onSelectionChange={props.onSelectionChange && ((e) => report({ start: e.start, end: e.end }))}
      onFocus={() => {
        focused.set(true)
        memory.onFocus()
        if (held) report(held)
        held = undefined
        if (multiline() && platform.os === 'macos' && screenReaderEnabled()) {
          const message = joinText([label(), hint()])
          if (message) announce(message)
        }
        props.onFocus?.()
      }}
      onBlur={() => {
        focused.set(false)
        memory.onBlur()
        props.onBlur?.()
      }}
      onContentSizeChange={(e) => props.onContentSizeChange?.(e)}
      // 占位走 token（原生占位色是另一个灰），深浅跟着框的底走
      class={`text-foreground ${filled() ? 'placeholder:text-muted-foreground' : FIELD_INPUT_PLACEHOLDER} ${text()}`}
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
      class={`${surface()} ${edge()} ${card() ? '' : CONTROL_RADIUS[size()]} ${props.class ?? ''}`}
      style={multiline() ? {
        gap: Math.max(2, controlGap(size(), 4)),
        ...(card() ? { borderCurve: 'continuous' as const, borderRadius: themedRadius(24, size()) } : {}),
        // 和单行同一个内边距，上下两个框里的字在一条竖线上；手机的卡片另算
        paddingHorizontal: card() ? fieldPadding(size(), 16) : Number(token(`field-inset-${size()}`)),
        paddingTop: multilinePadding() + (TOUCH ? 2 : 0),
        paddingBottom: Math.max(0, multilinePadding() - (TOUCH ? 2 : 0)),
      } : {
        gap: controlGap(size(), 6),
        ...(dial() ? { paddingLeft: fieldPadding('sm', 12), height: TOUCH ? Math.max(44, controlHeight('md')) : controlHeight('lg') + 4 } : {}),
      }}
      classList={{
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
