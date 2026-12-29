import { Text, View, cleanup, effect, signal, untracked } from 'nsh'
import { fieldMemory } from './focusMemory'
import { controlHeight, controlRadius, themedGap, themedRadius } from './controlMetrics'
import { FieldDetails, fieldInvalid } from './Field'
import { fitPlaceholder } from './fitPlaceholder'
import { warnUnnamed } from './fieldName'
import { TEXT_SIZE, TOUCH } from './textSize'
import type { InputRef, JSX, ViewRef } from 'nsh'
import { Input } from 'nsh/base'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { IconButton } from './IconButton'
import { textTooltip } from './HelpTip'
import { joinText, uiText } from '../text'
import { present, slot } from './slot'

const LINE_HEIGHT = 18
/** 手机输入框字阶 text-m-body 的行高（tailwind.json：16 × 1.5） */
const TOUCH_BODY_LINE = 24

/** 输入框上方的一枚引用（引用的消息、选中的文字） */
export type ComposerChip = {
  /** 区分各枚引用，删除时交给 onRemoveChip */
  id: string
  /** 引用的内容，放不下时省略，悬停看全文 */
  text: string
  /**
   * 文字前的类型图标
   * @default 'chat'
   */
  icon?: IconName
}

export type ComposerFrameProps = {
  /** 自带编辑器时，编辑器或框里的按钮有没有焦点：有就换聚焦的描边和光晕。用内置输入框时不用给 */
  focused?: boolean
  /**
   * 输入区禁用：底换 secondary、去掉描边，内置输入框不可编辑、引用不能删、内置发送不可点。整体不变淡，
   * leading / trailing / footer 里应用自己的按钮不受影响（会话已结束时的「发起会话」）
   */
  disabled?: boolean
  /**
   * 只读，内容照样看得清、能选能复制，只是现在不能改（消息正在发）：去掉底、描边和占位字，引用没有删除钮，内置发送不可点；
   * 没有内容时写「未填写」。自带编辑器的，编辑器也要自己锁住
   */
  readOnly?: boolean
  /** 出错（超出字数、发送失败）：描边换红色，聚焦时光晕也是红的，读屏报「无效」。旁边再写一句怎么改，放进 `Field` 就用它的 error */
  invalid?: boolean
  /**
   * 排法。horizontal 一行：leading、输入、trailing、内置发送；vertical 上下排：引用、header、输入、footer，
   * 不显示 leading、trailing 和内置发送，自带编辑器和工具栏的会话输入区用它
   * @default 'horizontal'
   */
  orientation?: 'horizontal' | 'vertical'
  /**
   * 旧写法，改用 `orientation="vertical"`；两个都给时以 orientation 为准。
   * @deprecated 用 `orientation="vertical"`
   */
  stacked?: boolean
  /**
   * 横排时一行里各件的上下对齐：end 输入长高时按钮留在末行；center 给固定一行高的收起态，上下不留内边距
   * @default 'end'
   */
  align?: 'end' | 'center'
  /** 叠在框上的浮层锚点（联想、写作助手）；放在最前，不占排版 */
  overlay?: JSX.Element
  /** 可删的引用，排在输入上方 */
  chips?: readonly ComposerChip[]
  /** 按引用上的删除钮时调用，拿到那一枚的 id */
  onRemoveChip?: (id: string) => void
  /** 引用删除钮的读屏名，不给时是「移除」 */
  removeChipLabel?: string
  /** 引用下方、输入上方的自由内容（引用条、待发附件） */
  header?: JSX.Element
  /** 横排时输入前（选图 +） */
  leading?: JSX.Element
  /** 横排时输入后、内置发送钮前（快捷键提示、应用自己的发送） */
  trailing?: JSX.Element
  /** 竖排时的底部一行（工具栏、发送提示、发送） */
  footer?: JSX.Element
  /** 底部一行的宽变了时调用（窄时应用可以藏掉发送提示） */
  onFooterWidth?: (width: number) => void
  /** 点框里的空白处：应用把焦点交给编辑器 */
  onPress?: () => void
  /** 内置输入框的值，由调用方保管；给了 children 时不用 */
  value?: string
  /** 内置输入框的内容变了时调用 */
  onChange?: (value: string) => void
  /** 在内置输入框里按 Return 时调用（Shift+Return 换行）；能不能发由应用判断 */
  onSubmit?: () => void
  /** 内置输入框没有内容时的灰字，写该填什么；不算读屏名，另外给 accessibilityLabel */
  placeholder?: string
  /** 内置输入框的读屏名（「消息内容」）。放在 `Field` 里时读它的标签，可以不给 */
  accessibilityLabel?: string
  /** 拿到内置输入框，用来交还焦点 */
  inputRef?: (node: InputRef) => void
  /**
   * 内置输入框随内容长高的上限（pt），超过后在里面滚动
   * @default 108
   */
  maxHeight?: number
  /** 按内置发送钮时调用；给了才有这颗主色圆钮 */
  onSend?: () => void
  /** 发送钮读屏名，不给时是「发送」 */
  sendLabel?: string
  /**
   * 发送钮图标
   * @default 'send'
   */
  sendIcon?: IconName
  /**
   * 能不能发（有内容、身份就绪）；false 时发送钮禁用
   * @default true
   */
  canSend?: boolean
  /** 生成中：有 onStop 时行尾换成停止钮 */
  streaming?: boolean
  /** 按停止钮时调用 */
  onStop?: () => void
  /** 停止钮读屏名，不给时是「停止」 */
  stopLabel?: string
  /** 根节点的布局类（外边距、flex），不改颜色 */
  class?: string
  /** 根节点；输入 `${testID}-input`、发送 `${testID}-send`、停止 `${testID}-stop`、引用区 `${testID}-chips`、每枚引用 `${testID}-chip`、删除 `${testID}-chip-remove` */
  testID?: string
  /** 自带的编辑器（富文本）；不给时用内置的多行输入框 */
  children?: JSX.Element
}

/**
 * 通用输入外框：圆角卡片、焦点描边、可删的引用、随内容长高的输入、行内发送 / 停止、只读、出错和禁用。
 * 不拥有草稿与发送逻辑；会话输入区（自带编辑器）用 orientation="vertical"：header、编辑器、footer 上下排
 */
export function ComposerFrame(props: ComposerFrameProps) {
  const sub = (name: string) => (props.testID ? `${props.testID}-${name}` : undefined)
  const field = FieldDetails()
  const invalid = () => fieldInvalid(props.invalid, field)
  const label = () => props.accessibilityLabel ?? field?.label
  // 只看给没给，不读内容：读一次就建一份编辑器
  if (!('children' in props)) warnUnnamed('ComposerFrame', label, untracked(() => props.testID))
  const disabled = () => props.disabled === true
  const locked = () => props.readOnly === true && !disabled()
  const inputFocused = signal(false)
  let composerInput: InputRef | undefined
  const memory = fieldMemory()
  const focused = () => !disabled() && (props.focused ?? inputFocused())
  const height = signal(LINE_HEIGHT)
  // 手机横排：行尾的发送 / 停止钮底部抬起半个「单行输入块（行高 + 上下 6）与钮高」的差，单行时和输入行同一中线；
  // 多行时钮仍贴底，中线对着最后一行。单行高是输入框字阶 text-m-body 的行高（16 × 1.5），不取量到的内容高：一打开就是多行时量不到单行
  const sendLift = () => (TOUCH && props.align !== 'center' ? Math.max(0, (TOUCH_BODY_LINE + 12 - controlHeight('xs')) / 2) : 0)
  const stopping = () => props.streaming === true && props.onStop !== undefined
  const sendable = () => !disabled() && !locked() && props.canSend !== false
  // 删掉一枚引用以后焦点交给谁：顶上来的那枚，没有就末一枚，一枚都不剩交给输入框
  const removers = new Map<string, ViewRef>()
  const chipHeir = (at: number) => {
    const left = untracked(() => props.chips ?? [])
    const next = left[at] ?? left[left.length - 1]
    return (next && removers.get(next.id)) ?? composerInput
  }
  // 发送、停止按完就换成另一颗，或者不能按了：键盘按的，焦点交给输入框，接着打字
  let onAction = false
  let action = ''
  effect(() => {
    const now = stopping() ? 'stop' : sendable() ? 'send' : ''
    if (now !== action && onAction && !TOUCH) setTimeout(() => composerInput?.focus(), 0)
    action = now
  })
  const fit = fitPlaceholder({
    text: () => (locked() ? uiText('ui.field.not_filled') : props.placeholder),
    textClass: () => TEXT_SIZE.body,
    visible: () => !props.value && !inputFocused(),
    testID: () => sub('input'),
  })
  const inline = () => (props.orientation ?? (props.stacked ? 'vertical' : 'horizontal')) === 'horizontal'
  // 横排：外框的圆角是单行高的一半，桌面 46 高取 23，减掉边 1 和内边距 6，正好是行尾 32 圆钮的 16；写成多行也不换
  const lineHeight = TOUCH ? TOUCH_BODY_LINE + 12 : LINE_HEIGHT + 12
  const radius = () => themedRadius(inline() ? (Math.max(lineHeight, TOUCH ? 0 : controlHeight('md')) + 14) / 2 : 14)
  // 引用：删除钮离外缘 5（边 1 加内边距 4），外框的圆角跟着它加 5
  const chipRadius = () => (controlRadius('xs') > 0 ? controlRadius('xs') + 5 : 0)
  // 底栏只在上下排时有：横排不读，免得建出看不见的子树；判断与渲染用同一份（slot.ts）
  const footer = slot(() => (inline() ? undefined : props.footer))
  return (
    <View // 点外框只是把焦点交给输入框，不是动作；输入区是 I 形（标准 §18 的 D10）
      testID={props.testID}
      class={`border outline-2 ${props.class ?? ''}`}
      style={{ borderRadius: radius() }}
      classList={{
        'bg-card': !disabled() && !locked(),
        'bg-secondary': disabled(),
        'border-destructive': invalid() && !disabled(),
        'outline-destructive/65': invalid() && focused(),
        'border-transparent': disabled() || (locked() && !focused() && !invalid()),
        // 大面积输入区的焦点：1pt 实色的边，不加光晕。半透明的边对底最低只有 1.92，要 3
        'border-ring': focused() && !invalid(),
        'outline-ring/0': !(focused() && invalid()),
        'border-input': !focused() && !disabled() && !locked() && !invalid(),
      }}
      onPress={props.onPress ? () => props.onPress?.() : undefined}
    >
      {props.overlay}
      <If when={(props.chips?.length ?? 0) > 0}>
        <View testID={sub('chips')} class="items-start gap-(--control-gap-sm) pl-3.5 pr-1.5 pt-2.5">
          <Each of={props.chips ?? []} key={(chip) => chip.id}>
            {(chip, index) => {
              const key = untracked(chip).id
              cleanup(() => removers.delete(key))
              return (
              <View testID={sub('chip')} class="max-w-full flex-row items-center gap-(--control-gap-sm) border border-border bg-card py-1 pl-2.5" classList={{ 'pr-1': !locked(), 'pr-2.5': locked() }} style={{ borderRadius: chipRadius() }}>
                <Icon name={chip().icon ?? 'chat'} size={12} color="muted-foreground" />
                <Text class={`shrink ${TEXT_SIZE.small} text-muted-foreground truncate`} tooltip={textTooltip(chip().text)}>
                  {chip().text}
                </Text>
                <If when={!locked()}>
                  <IconButton
                    icon="close"
                    size="xs"
                    testID={sub('chip-remove')}
                    label={props.removeChipLabel ?? uiText('ui.composer.remove_chip')}
                    disabled={disabled()}
                    viewRef={(node) => removers.set(key, node)}
                    returnFocus={() => chipHeir(untracked(index))}
                    onPress={() => props.onRemoveChip?.(chip().id)}
                  />
                </If>
              </View>
              )
            }}
          </Each>
        </View>
      </If>
      {props.header}
      <View
        class="flex-1 min-h-0"
        // 居中排布（会话输入区收起态）高度由外面定，上下不再加内边距，否则编辑器被挤低、与两侧按钮不齐
        classList={{ 'px-1.5': true, 'flex-row': inline(), 'py-1.5': inline() && props.align !== 'center', 'items-center': inline() && props.align === 'center', 'items-end': inline() && props.align !== 'center' }}
      >
        <If when={inline()}>{props.leading}</If>
        {props.children ?? (
          <View class="flex-1 min-w-0 mx-2 my-1.5" style={{ height: height() }} onLayout={fit.onLayout} tooltip={fit.tooltip()} accessible={false}>
            <Input
              testID={sub('input')}
              ref={(node) => {
                composerInput = node
                memory.ref(node)
                props.inputRef?.(node)
              }}
              accessibilityLabel={label()}
              accessibilityHint={joinText([field?.required ? uiText('ui.field.required') : '', field?.error || field?.description]) || undefined}
              accessibilityState={{ invalid: invalid(), disabled: disabled() }}
              readonly={locked()}
              multiline
              submitBehavior="submit"
              value={props.value ?? ''}
              onChange={(e) => props.onChange?.(e.value)}
              onSubmit={() => props.onSubmit?.()}
              onFocus={() => {
                memory.onFocus()
                inputFocused.set(true)
              }}
              onBlur={() => {
                memory.onBlur()
                inputFocused.set(false)
              }}
              onContentSizeChange={(e) => height.set(Math.min(props.maxHeight ?? 108, Math.max(LINE_HEIGHT, e.size.height)))}
              placeholder={fit.shown()}
              disabled={disabled()}
              class={`flex-1 ${TEXT_SIZE.body} text-foreground`}
              // 禁用时占位字常常在说为什么不能发（「会话已结束」），灰底上用深一档的灰才读得清
              classList={{ 'placeholder:text-text-tertiary': !disabled(), 'placeholder:text-muted-foreground': disabled() }}
              style={{ height: height() }}
            />
            {fit.layers()}
          </View>
        )}
        <If when={inline()}>
          {props.trailing}
          <View class="flex-row items-end" style={{ marginBottom: sendLift() }} onFocusIn={() => { onAction = true }} onFocusOut={() => { onAction = false }}>
            <If when={stopping()}>
              <IconButton icon="stop" variant="secondary" size={TOUCH ? 'xs' : 'md'} round class={TOUCH ? 'mr-1.5' : ''} testID={sub('stop')} label={props.stopLabel ?? uiText('ui.composer.stop')}
                // 和「发送」在同一个位置：双击「发送」的第二下落在这里，不算
                onPress={(e) => { if (e.clickCount < 2) props.onStop?.() }} />
            </If>
            <If when={!stopping() && props.onSend}>
              <IconButton
                icon={props.sendIcon ?? 'send'}
                variant="primary"
                // 手机：可见 32 的圆（主流 IM 的发送钮 32–36），hitSlop 补到 44；桌面 32 档的 md
                size={TOUCH ? 'xs' : 'md'}
                round
                class={TOUCH ? 'mr-1.5' : ''}
                testID={sub('send')}
                label={props.sendLabel ?? uiText('ui.composer.send')}
                disabled={!sendable()}
                onPress={() => props.onSend?.()}
              />
            </If>
          </View>
        </If>
      </View>
      <If when={!inline() && present(footer())}>
        <View class="flex-row items-center px-2.5 pt-1 pb-2.5" style={{ gap: themedGap(4, 2) }} onLayout={(e) => props.onFooterWidth?.(e.bounds.size.width)}>
          {footer() as JSX.Element}
        </View>
      </If>
    </View>
  )
}
