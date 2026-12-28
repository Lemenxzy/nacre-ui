import { Text, View, cleanup, effect, keymap, signal, untracked } from 'nsh'
import type { InputRef, JSX } from 'nsh'
import { Input } from 'nsh/base'
import { uiText } from '../text'
import { noteFieldBlur, noteFieldFocus } from './focusMemory'
import { estimateTextWidth, textTooltip } from './HelpTip'
import { Icon } from './Icon'
import { useActive } from './Activity'
import { IconButton } from './IconButton'
import { TRANSITION } from './motionTokens'
import { TEXT_SIZE, TOUCH } from './textSize'
import { controlGap, controlHeight, fieldPadding } from './controlMetrics'
import { touchSlopForHeight } from './style'

export type SearchFieldProps = {
  value: string
  onChange: (value: string) => void
  /** 给了就是提交式（回车、清空、删空时提交，走服务端的搜索用）；不给就只有 onChange 实时过滤 */
  onCommit?: (value: string) => void
  placeholder?: string
  /** 宽度与外边距；不给就撑满父容器 */
  class?: string
  testID?: string
  autoFocus?: boolean
  inputRef?: (node: InputRef) => void
  /** 放大镜之前的附加控件（如搜索字段的切换） */
  leading?: JSX.Element
  /** 清除钮之后的附加控件（查找栏的「3/12」与上下跳转） */
  trailing?: JSX.Element
  /** 回车：给了就交给它（查找栏跳到下一处），不再按提交式处理 */
  onSubmit?: (value: string) => void
  /** 失焦（查找栏失焦时收起高亮） */
  onBlur?: () => void
  /** xs 24 / sm 28（默认）12pt；md 32 / lg 36 13pt（独立成条时，如查找栏，用 md） */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** 焦点在框里按 ↓ 时调用；不给时不接管 ↓ */
  onArrowDown?: () => void
  /** 读屏名；不给时是「搜索」（placeholder 不算名字） */
  accessibilityLabel?: string
  /**
   * outline（默认）：发丝边 + 很淡的底，工具条、表单里的搜索框。filled：无边的淡灰井，栏顶的搜索（会话列表这类侧栏式的栏：
   * macOS 信息、邮件、备忘录的侧栏搜索框没有描边，2026-12-03 用户截图「描边加底色、层次太多」）；聚焦时两者一样出焦点环
   */
  variant?: 'outline' | 'filled'
}

// 手机搜索栏的四档与按钮高度不同，仍跟随同档 token 的变化量。
const TOUCH_SEARCH = {
  xs: { height: 32, padding: 12 }, sm: { height: 36, padding: 12 },
  md: { height: 40, padding: 14 }, lg: { height: 44, padding: 16 },
}
const SIZE = {
  xs: 'h-(--control-h-xs) px-(--field-inset-xs) rounded-(--r-control-xs)',
  sm: 'h-(--control-h-sm) px-(--field-inset-sm) rounded-(--r-control-sm)',
  md: 'h-(--control-h-md) px-(--field-inset-md) rounded-(--r-control-md)',
  lg: 'h-(--control-h-lg) px-(--field-inset-lg) rounded-(--r-control-lg)',
}

/**
 * 原生占位放不下时只会硬裁、不出省略号：拿整句量出的真实宽 `natural`，按估宽的比例截到「…」。
 * 真实宽 = 估宽 × natural ÷ total；两边同乘 total 比较，不做除法
 */
function ellipsize(full: string, room: number, natural: number): string {
  if (room <= 0 || natural <= room) return full
  const total = estimateTextWidth(full)
  const budget = room * total - estimateTextWidth('…') * natural
  let width = 0
  let cut = ''
  for (const ch of full) {
    width += estimateTextWidth(ch)
    if (width * natural > budget) break
    cut += ch
  }
  return `${cut.trimEnd()}…`
}

/** 全应用唯一的搜索框：28pt 高、12pt 字、放大镜 + 有字时的清除钮；Esc 先清空再失焦。底用半透明 fill-subtle：深色浮层里 secondary 与 popover 同色会看不见；不借 selected-tint（那是选中 / 按下的量，静止框会显得发灰） */
export function SearchField(props: SearchFieldProps) {
  let input: InputRef | null = null
  const size = () => props.size ?? 'sm'
  const searchHeight = () => controlHeight(size(), TOUCH_SEARCH[size()].height)
  const focused = signal(false)
  let offKeys: (() => void) | null = null

  const placeholder = () => props.placeholder ?? uiText('ui.common.search')
  const inputWidth = signal(0)
  const placeholderWidth = signal(0)
  // 留 4 给原生文本框的内缩
  const shownPlaceholder = () => (TOUCH ? placeholder() : ellipsize(placeholder(), inputWidth() - 4, placeholderWidth()))
  const clipped = () => !props.value && shownPlaceholder() !== placeholder()

  const commit = (value: string) => props.onCommit?.(value.trim())
  const clear = () => {
    props.onChange('')
    commit('')
  }
  const escape = () => {
    if (untracked(() => props.value)) clear()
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
    <View // ui-detail-allow pressable-pointer: 只在触屏上点外框把焦点交给输入框，不是动作；输入区是 I 形
      testID={props.testID ? `${props.testID}-frame` : undefined}
      hitSlop={TOUCH ? touchSlopForHeight(searchHeight()) : undefined}
      style={{ gap: controlGap(size(), 6), ...(TOUCH ? { height: searchHeight(), paddingHorizontal: fieldPadding(size(), TOUCH_SEARCH[size()].padding) } : {}) }}
      onPress={TOUCH ? () => input?.focus() : undefined}
      focusable={TOUCH ? false : undefined}
      class={`border flex-row items-center ${TOUCH || props.variant === 'filled' ? 'bg-fill-subtle' : 'bg-field'} ${TRANSITION.field} ${TOUCH ? 'rounded-(--r-pill)' : SIZE[size()]} ${props.class ?? ''}`}
      // 输入类控件的焦点（component-standard.md §3）：边换 ring + 2pt 淡光晕；桌面静止是发丝边 + 很淡的底（ADR 0027），手机是无边的井
      classList={{ [TOUCH || props.variant === 'filled' ? 'border-transparent' : 'border-input']: !focused(), 'border-ring ring-2 ring-ring/20': focused() }}
    >
      {props.leading}
      <Icon name="search" size={TOUCH ? 15 : 14} color="muted-foreground" />
      <View
        testID={props.testID ? `${props.testID}-input-box` : undefined}
        class="flex-1 min-w-0 self-stretch flex-row items-center"
        onLayout={(e) => inputWidth.set(e.bounds.size.width)}
      >
        <Input
          testID={props.testID}
          accessibilityLabel={props.accessibilityLabel ?? uiText('ui.common.search')}
          ref={(node) => {
            input = node
            props.inputRef?.(node)
          }}
          value={props.value}
          placeholder={shownPlaceholder()}
          autoFocus={props.autoFocus}
          autoCorrect={false}
          submitBehavior="submit"
          onChange={(e) => {
            props.onChange(e.value)
            if (!e.value) commit('')
          }}
          onSubmit={(e) => (props.onSubmit ? props.onSubmit(e.text) : commit(e.text))}
          onFocus={() => {
            noteFieldFocus(input)
            focused.set(true)
            unbindKeys()
            if (untracked(active)) offKeys = keymap.bind({ escape, ...(props.onArrowDown ? { down: () => props.onArrowDown?.() } : {}) }, { when: 'always' })
          }}
          onBlur={() => {
            noteFieldBlur(input)
            focused.set(false)
            unbindKeys()
            props.onBlur?.()
          }}
          class={`flex-1 min-w-0 ${TOUCH ? 'self-stretch' : ''} text-foreground placeholder:text-text-tertiary ${TOUCH ? TEXT_SIZE.body : props.size === 'md' || props.size === 'lg' ? TEXT_SIZE.bodyLg : TEXT_SIZE.body}`}
        />
        <If when={!TOUCH}>
          {/* 量整句占位的真实宽：外层给足宽，文字才不被搜索框的宽度压住 */}
          <View class="absolute left-0 top-0 flex-row opacity-0" style={{ width: 4000, pointerEvents: 'none' }} accessibilityElementsHidden>
            <Text
              onLayout={(e) => placeholderWidth.set(e.bounds.size.width)}
              class={`shrink-0 ${props.size === 'md' || props.size === 'lg' ? TEXT_SIZE.body : TEXT_SIZE.small}`}
              style={{ numberOfLines: 1 }}
            >
              {placeholder()}
            </Text>
          </View>
        </If>
        <If when={clipped() && !focused()}>
          <View // ui-detail-allow pressable-pointer: 盖在输入框上接悬停（原生输入框不把悬停交给提示），点下去只是把焦点还给输入框；输入区是 I 形
            testID={props.testID ? `${props.testID}-placeholder-tip` : undefined}
            class="absolute inset-0 cursor-text"
            focusable={false}
            accessibilityElementsHidden
            tooltip={textTooltip(placeholder())}
            onPress={() => input?.focus()}
          />
        </If>
      </View>
      <If when={props.value}>
        <IconButton
          testID={props.testID ? `${props.testID}-clear` : undefined}
          icon="circle-x"
          size={TOUCH ? 'xs' : '2xs'}
          label={uiText('ui.common.clear')}
          onPress={clear}
        />
      </If>
      {props.trailing}
    </View>
  )
}
