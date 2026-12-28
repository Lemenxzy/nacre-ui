import { Text, View, cleanup, effect, signal, untracked } from 'nsh'
import { Document, History, Paragraph, RichEditor, RichEditorPlugin, createRichEditor, defineExtension } from 'nsh/base'
import type { RichNodeViewProps, RichTransactionJSON } from 'nsh/base'
import { joinText, uiText } from '../text'
import { EscapeClose } from './Activity'
import { CONTROL_RADIUS, controlGap, controlHeight } from './controlMetrics'
import { FieldDetails, fieldInvalid } from './Field'
import { warnUnnamed } from './fieldName'
import { fieldText } from './fieldText'
import { FirstField } from './firstField'
import {
  FIXED_NODE, fixedTextDoc, fixedTextEnd, fixedTextLength, fixedTextSteps, guardFixedText, readFixedText, singleLine,
} from './fixedTextEdit'
import type { FixedTextValue } from './fixedTextEdit'
import { createFixedTextReplay, fixedTextRange } from './fixedTextReplay'
import { fieldMemory } from './focusMemory'
import { FIELD_BOX_BASE_SHAPE, FIELD_HALO, FIELD_HALO_INVALID, FIELD_IDLE_BORDER, FIELD_PLACEHOLDER } from './surface'
import { TEXT_SIZE, TOUCH } from './textSize'
import { TRANSITION } from './motionTokens'
import { usePressBlock } from './pressArea'

export type { FixedTextValue } from './fixedTextEdit'

export type FixedTextFieldProps = {
  /** 夹在中间、用户改不了也删不掉的字 */
  fixedText: string
  /** 固定文字前后的两段字；不受控时用 defaultValue */
  value?: FixedTextValue
  /** 不受控时的初值 */
  defaultValue?: FixedTextValue
  /** 前后两段的字变了时调用 */
  onChange?: (value: FixedTextValue) => void
  /** 按回车 */
  onSubmit?: (value: FixedTextValue) => void
  /** 两段都空时跟在固定文字后面的提示；不算读屏名 */
  placeholder?: string
  /** 前后两段合计的字数上限，不含固定文字；打字和粘贴只收得下的部分 */
  maxLength?: number
  /** 行尾显示「已输入 / 上限」（配 maxLength） */
  counter?: boolean
  /** 计数达到此字数时换警示色，不影响输入与校验 */
  counterWarnAt?: number
  /** 只读，和 TextField 一样：去掉描边、填写底和占位字，字不变淡，仍可选中和复制整句；两段都空时写「未填写」 */
  readOnly?: boolean
  /** 现在还不能填：整个框降到 40%，不进 Tab 顺序。原因写在旁边 */
  disabled?: boolean
  /** 填错了：描边换红色，读屏报「无效」。怎么改写在外面 `Field` 的 error 里；不写时跟着那条 error，同一个字段里没错的那个写 false */
  invalid?: boolean
  /** 出现时就把光标放进来 */
  autoFocus?: boolean
  /** 同 TextField：xs 24 / sm 28（默认）/ md 32 / lg 36；写满一行后换行、框跟着长高 */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** 框的宽度、外边距等 */
  class?: string
  /** 测试用的标识，挂在编辑区上；外框是 `${testID}-box`，固定文字是 `${testID}-fixed` */
  testID?: string
  /** 读屏名。放在 `Field` 里时读它的标签，可以不给；两样都没有时开发环境会在控制台提醒 */
  accessibilityLabel?: string
  /** 得到焦点时调用 */
  onFocus?: () => void
  /** 失去焦点时调用，适合在这时校验 */
  onBlur?: () => void
}

const LINE_HEIGHT = TOUCH ? 24 : 20
const LEADING = TOUCH ? 'leading-6' : 'leading-5'
const EMPTY: FixedTextValue = { before: '', after: '' }

const text = defineExtension({ name: 'text', node: { group: 'inline' } })

/**
 * 一句话里夹一段固定文字的输入框：前后随便写，中间那段（按钮名、变量名）看得见、改不了、删不掉。
 * 外框、聚焦、出错、计数和 TextField 同一套。整句全选可以复制，全选删除只清空前后两段。
 */
export function FixedTextField(props: FixedTextFieldProps) {
  const field = FieldDetails()
  const invalid = () => fieldInvalid(props.invalid, field)
  const offerFocus = FirstField()
  const label = () => props.accessibilityLabel ?? field?.label
  warnUnnamed('FixedTextField', label, untracked(() => props.testID))
  const size = () => props.size ?? 'sm'
  const textSize = () => fieldText(size())
  // 只读：没有描边和填写底，占位换成「未填写」（同 TextField）。键盘走到时仍换点缀色描边，焦点看得见
  const bare = () => props.readOnly === true && !props.disabled
  const prompt = () => (props.readOnly ? uiText('ui.field.not_filled') : props.placeholder)
  const initial = untracked(() => props.value ?? props.defaultValue ?? EMPTY)
  const value = signal<FixedTextValue>({ before: singleLine(initial.before), after: singleLine(initial.after) })
  const composing = signal(false)
  const chipWidth = signal(0)

  const chip = (content: () => string) => (
    <View
      testID={props.testID === undefined ? undefined : `${props.testID}-fixed`}
      accessibilityLabel={uiText('ui.fixedText.label', { text: content() })}
      // 块和字之间各留 1；块在最前面时左边不留，离框边和 TextField 的字一样是 13
      class="pr-px"
      classList={{ 'pl-px': value().before !== '' }}
      onLayout={(e) => chipWidth.set(e.bounds.size.width)}
    >
      <View class="rounded-xs bg-foreground/8 px-1">
        <Text class={`${textSize()} ${TOUCH ? 'leading-5.5' : 'leading-4.5'} text-muted-foreground`}>{content()}</Text>
      </View>
    </View>
  )
  const fixed = defineExtension({
    name: FIXED_NODE,
    node: {
      group: 'inline',
      inline: true,
      atom: true,
      selectable: false,
      attrs: { text: { default: '' } },
      // 整句复制时带上固定文字
      renderText: '{text}',
      toDOM: ['span', { 'data-fixed-text': 'true' }, { attr: 'text' }],
      parseDOM: [{ tag: 'span[data-fixed-text]' }],
    },
    addNodeView: () => (node: RichNodeViewProps) => chip(() => String(node.node.attrs.text)),
  })

  const escapeClose = EscapeClose()
  // 单行：回车提交，粘贴的换行收成空格。编辑器有焦点时 Esc 到不了外面：在对话框、抽屉、气泡里替它们收起，否则交出焦点
  const keys = new RichEditorPlugin('fixed-text-line')
    .captureKeys(['Enter', 'Shift-Enter', 'Escape'], (key) => {
      if (key !== 'Escape') props.onSubmit?.(untracked(value))
      else (untracked(escapeClose) ?? (() => editor.blur()))()
    })
    .handlePaste((_slice, clipboard) => {
      const { from, to } = fixedTextRange(content(), editor.selection)
      const pasted = singleLine(clipboard.text)
      if (pasted !== '') commit({ steps: [{ stepType: 'replace', from, to, slice: { content: [{ type: 'text', text: pasted }] } }], origin: 'paste' })
      return true
    })
  keys.capturing = true
  // 排队的 ⌘Delete 和 ⌥Delete 交来的一样，认不出（FINDINGS 215）：截住，轮到它时按那一刻的内容删到句末。
  // 折成几行时它只删到光标所在那一行的末尾，脚本不知道在哪，不截
  const tail = new RichEditorPlugin('fixed-text-tail').captureKeys(['Meta-Delete'], () => {
    const { from, to } = fixedTextRange(content(), editor.selection)
    const until = from === to ? fixedTextEnd(content()) : to
    const edit = until > from && guard({ steps: [{ stepType: 'replace', from, to: until }] })
    if (!edit) return
    versions.reset(edit, content(), editor.selection, write)
    report()
  })
  const oneLine = signal(false)
  effect(() => {
    tail.capturing = oneLine() && props.readOnly !== true
  })

  const doc = fixedTextDoc(initial, untracked(() => props.fixedText))
  const end = fixedTextEnd(untracked(value))
  const editor = createRichEditor({
    extensions: [Document.extend({ node: { content: 'paragraph' } }), Paragraph, text, fixed, History],
    plugins: [keys, tail],
    doc,
    selection: { type: 'text', anchor: end, head: end },
  })

  const versions = createFixedTextReplay()
  const content = () => readFixedText(editor.doc)
  const write = (tr: RichTransactionJSON): boolean => {
    try {
      editor.applyTransaction(tr)
      return true
    } catch (error) {
      if (String(error).includes('not started from this state')) return false
      throw error
    }
  }
  const guard = (tr: RichTransactionJSON) => guardFixedText(tr, {
    value: content(),
    selection: editor.selection,
    fixedText: untracked(() => props.fixedText),
    maxLength: untracked(() => props.maxLength),
  })
  const report = () => {
    const next = content()
    const shown = untracked(value)
    if (next.before === shown.before && next.after === shown.after) return
    value.set(next)
    props.onChange?.(next)
  }
  const commit = (tr: RichTransactionJSON) => {
    if (versions.submit(tr, content(), editor.selection, guard, write) && tr.steps.length > 0) report()
  }
  editor.dispatchTransaction = commit
  if (untracked(() => !props.disabled && !props.readOnly)) offerFocus?.(editor)
  cleanup(() => {
    editor.dispatchTransaction = null
  })

  // 外部改值：输入法正在组字时先等它结束；和当前内容一样就不动，光标留在原处
  effect(() => {
    const next = props.value
    if (next === undefined || composing()) return
    const steps = fixedTextSteps(content(), { before: singleLine(next.before), after: singleLine(next.after) })
    if (steps.length > 0) untracked(() => versions.reset({ steps, meta: { addToHistory: false } }, content(), editor.selection, write))
    untracked(() => value.set(content()))
  })
  // 换语言时固定文字跟着换
  effect(() => {
    const fixedText = props.fixedText
    const at = 1 + content().before.length
    if (editor.nodeAt(at)?.attrs?.text === fixedText) return
    const steps = [{ stepType: 'replace', from: at, to: at + 1, slice: { content: [{ type: FIXED_NODE, attrs: { text: fixedText } }] } }]
    untracked(() => versions.reset({ steps, meta: { addToHistory: false } }, content(), editor.selection, write))
  })

  const count = () => fixedTextLength(value())
  const counted = () => props.counter === true && props.maxLength !== undefined
  const over = () => props.maxLength !== undefined && count() > props.maxLength
  const warn = () => props.counterWarnAt !== undefined && count() >= props.counterWarnAt
  const blank = () => count() === 0 && !composing()
  // 一行时整框正好是控件高；写到第二行后上下留白不变，框往下长
  const inset = () => Math.max(0, (controlHeight(size()) - 2 - LINE_HEIGHT) / 2)
  // macOS 上行里嵌着视图时行高多出 1pt（FINDINGS 213）：下边少留 1pt，最小高补回来，两种情况整框都是控件高
  const padding = () => ({ paddingTop: inset(), paddingBottom: Math.max(0, inset() - 1) })

  const hint = () => joinText([
    field?.required ? uiText('ui.field.required') : '',
    field?.error || field?.description,
    blank() && prompt() !== label() ? prompt() : '',
  ]) || undefined
  const placeholder = () => (
    <If when={blank() && !!prompt() && chipWidth() > 0}>
      <Text
        class={`absolute right-0 truncate ${textSize()} ${LEADING} ${FIELD_PLACEHOLDER}`}
        accessible={false}
        // 块的右边自带 1，再让 3，和块隔 4，不像连在一起的一句话
        style={{ left: chipWidth() + 3, top: inset(), pointerEvents: 'none' }}
      >
        {prompt()}
      </Text>
    </If>
  )

  /** 描边与光晕，同 TextField：出错优先，其次只读 */
  const edge = () => {
    const idle = invalid() ? 'border-destructive' : bare() ? 'border-transparent' : FIELD_IDLE_BORDER
    if (props.disabled) return idle
    return invalid() ? `${idle} ${FIELD_HALO_INVALID}` : `${idle} focus-within:border-ring ${FIELD_HALO}`
  }

  // 禁用：编辑器只能设成只读，仍会停 Tab，所以换成同样排版的静态文字
  const inert = () => (
    <View
      testID={props.testID}
      class="relative flex-1 min-w-0 self-start"
      style={padding()}
      accessible
      role="textbox"
      accessibilityLabel={label()}
      accessibilityHint={hint()}
      accessibilityState={{ disabled: true, invalid: invalid() }}
      accessibilityValue={{ text: `${value().before}${props.fixedText}${value().after}` }}
    >
      <Text class={`${textSize()} ${LEADING} text-foreground`}>
        {value().before}
        {chip(() => props.fixedText)}
        {value().after}
      </Text>
      {placeholder()}
    </View>
  )
  // 和 TextField 一样只在第一次出现时自动聚焦：从禁用恢复会重建编辑器，不能再抢一次焦点
  let opening = untracked(() => props.disabled !== true)
  let focused = false
  const memory = fieldMemory()
  memory.ref(editor)
  const blurred = () => {
    if (!focused) return
    focused = false
    memory.onBlur()
    props.onBlur?.()
  }
  const input = () => {
    const first = opening
    opening = false
    // 编辑器还有焦点时被禁用，或者跟着对话框一起关掉，都直接卸掉，不报组字结束、也不报失焦，在这里补上。
    // 组字不复位的话，外部的新值一直等着写不进来
    cleanup(() => {
      composing.set(false)
      blurred()
    })
    return editing(first)
  }
  const editing = (first: boolean) => (
    <RichEditor
      testID={props.testID}
      editor={editor}
      editable={props.readOnly !== true}
      autoFocus={first && props.autoFocus}
      accessibilityLabel={label()}
      accessibilityHint={hint()}
      accessibilityState={{ invalid: invalid() }}
      class="flex-1 min-w-0 self-start"
      classes={{ nodes: { paragraph: `${textSize()} ${LEADING} text-foreground` } }}
      styles={{ content: padding() }}
      contentLayer={placeholder()}
      onCompositionChange={(e) => composing.set(e.composing)}
      onFocus={() => {
        focused = true
        memory.onFocus()
        props.onFocus?.()
      }}
      onBlur={blurred}
    />
  )

  const block = usePressBlock(() => props.disabled === true)
  return (
    <View
      ref={block}
      testID={props.testID === undefined ? undefined : `${props.testID}-box`}
      class={`${bare() ? `border ${TRANSITION.color}` : FIELD_BOX_BASE_SHAPE} ${edge()} flex-row items-end ${CONTROL_RADIUS[size()]} ${props.class ?? ''}`}
      style={{ gap: controlGap(size(), 6), minHeight: controlHeight(size()) }}
      onLayout={(e) => oneLine.set(e.bounds.size.height < controlHeight(size()) + LINE_HEIGHT / 2)}
      classList={{
        'opacity-40': props.disabled === true,
        'px-(--field-inset-xs)': size() === 'xs',
        'px-(--field-inset-sm)': size() === 'sm',
        'px-(--field-inset-md)': size() === 'md',
        'px-(--field-inset-lg)': size() === 'lg',
      }}
    >
      <If when={props.disabled} else={input()}>
        {inert()}
      </If>
      <If when={counted()}>
        <Text
          class={`shrink-0 ${TEXT_SIZE.caption} ${LEADING} tabular-nums`}
          style={{ marginBottom: inset() }}
          classList={{ 'text-destructive-text': over(), 'text-warning-text': !over() && warn(), 'text-muted-foreground': !over() && !warn() }}
        >
          {`${count()}/${props.maxLength}`}
        </Text>
      </If>
    </View>
  )
}
