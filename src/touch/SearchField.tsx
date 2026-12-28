import { View } from 'nsh'
import type { InputRef } from 'nsh'
import { Input } from 'nsh/base'
import { controlHitSlop, fieldPadding } from '../controlMetrics'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { uiText } from '../../text'
import { FLOAT_RING_CLASS, glassControlStyle } from '../surface'
import { TouchSheetSurface } from './sheetSurface'
import { usePressBlock } from '../pressArea'

export type TouchSearchFieldProps = {
  /** 搜索词，由调用方保管 */
  value: string
  /** 搜索词变了时调用（打字、清空） */
  onChange: (value: string) => void
  /** 测试用的标识，挂在输入框上；清除钮是 `${testID}-clear` */
  testID?: string
  /** 没有字时的灰字，写搜什么（「搜索会话」），不给时是「搜索」 */
  placeholder?: string
  /** 读屏名，写搜什么。不给时是「搜索」，占位字不算名字 */
  accessibilityLabel?: string
  /** 拿到原生输入框，用来聚焦或收起键盘 */
  inputRef?: (node: InputRef) => void
  /** 出现时就聚焦并弹出键盘（专门的搜索页）；面板里的搜索框不要设，免得一打开就顶起键盘 */
  autoFocus?: boolean
  /** 光标进来时调用（会话列表把标题收起来） */
  onFocus?: () => void
  /** 光标离开时调用 */
  onBlur?: () => void
  /** 页面底为 plane 时可用 card 加强对比；`glass` 是浮在内容上的玻璃胶囊（iOS 26 Liquid Glass，更早的系统退回半透明底 + 模糊），用在玻璃顶栏里。选择面板里的搜索框跟随面板材质。 */
  surface?: 'secondary' | 'card' | 'glass'
  /** 高度档：`sm` 36 用在面板和列表里；`md` 44 给整页搜索的顶栏（专门的搜索页，框是这一屏的主角） */
  size?: 'sm' | 'md'
  /** 正在搜（结果由服务端返回）：清除钮前面转圈，读屏报忙；搜索词照样能改 */
  loading?: boolean
  /** 现在还不能搜：整个框降到 40%，点不进去，没有清除钮。原因写在旁边 */
  disabled?: boolean
  /** 只读：没有底、占位字和清除钮，搜索词不变淡，能选中、能复制；没有搜索词时写「未填写」 */
  readOnly?: boolean
  /** 搜索词不对（少于 2 个字、格式不对）：描红边，读屏报「无效」。怎么改写在旁边 */
  invalid?: boolean
  /** 只放布局：宽度、外边距、flex */
  class?: string
}

/**
 * 手机搜索框（iOS UISearchBar 惯例，Ionic iOS、antd-mobile 同值）：可见默认高 36、圆角 12、16 字、16 放大镜，
 * 有字时右侧圆形清除钮。框上下各补 4 的点击区（点在框外缘也聚焦输入），整体仍够 44 的触控目标。
 * 桌面仍用 packages/ui 的 SearchField（28 高、12 字），这里只在手机路径上用（触控选择面板、会话列表、转接）。
 */
export function TouchSearchField(props: TouchSearchFieldProps) {
  const block = usePressBlock(() => props.disabled === true)
  const sheet = TouchSheetSurface()
  let input: InputRef | undefined
  const readOnly = () => props.readOnly === true && !props.disabled
  const locked = () => props.disabled === true || props.readOnly === true
  const glass = () => !sheet && props.surface === 'glass'
  // 系统玻璃自带边缘，只在退回模糊的系统上补那圈 0.5pt 环（同 FLOAT_RING_CLASS）
  const glassRing = () => glass() && !props.invalid && FLOAT_RING_CLASS !== ''
  // 玻璃款聚焦不换成品牌色描边（iOS 26 的玻璃搜索框只靠光标表示在输入，彩色粗边压在玻璃上很突兀）；实底款照旧
  const size = () => props.size ?? 'sm'
  return (
    <View ref={block} hitSlop={controlHitSlop(size())} onPress={props.disabled ? undefined : () => input?.focus()} focusable={false}
      testID={props.testID ? `${props.testID}-frame` : undefined}
      ios={glass() ? { backdropMaterial: 'regular' } : undefined}
      style={{ paddingLeft: fieldPadding(size(), 12), ...(glass() ? glassControlStyle() : {}) }}
      class={`pr-0.5 rounded-(--r-pill) flex-row items-center border ${props.class ?? ''}`}
      classList={{
        'h-(--control-h-sm) gap-(--control-gap-sm)': size() === 'sm',
        'h-(--control-h-md) gap-(--control-gap-md)': size() === 'md',
        'focus-within:border-ring': !glass() && !props.invalid && !readOnly(),
        'bg-card': !sheet && !readOnly() && props.surface === 'card',
        'bg-muted': !readOnly() && (sheet || (props.surface !== 'card' && props.surface !== 'glass')),
        'border-destructive': props.invalid === true,
        'border-foreground/10': glassRing(),
        'border-transparent': !props.invalid && !glassRing(),
        'opacity-40': props.disabled === true,
      }}>
      <Icon name="search" size={size() === 'md' ? 18 : 16} color="muted-foreground" />
      <Input
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel ?? uiText('ui.common.search')}
        accessibilityState={{ invalid: props.invalid === true, disabled: props.disabled === true, busy: props.loading === true }}
        disabled={props.disabled === true}
        readonly={readOnly()}
        ref={(node) => {
          input = node
          props.inputRef?.(node)
        }}
        value={props.value}
        placeholder={readOnly() ? uiText('ui.field.not_filled') : props.placeholder ?? uiText('ui.common.search')}
        autoCorrect={false}
        autoFocus={props.autoFocus}
        submitBehavior="blurAndSubmit"
        onChange={(e) => props.onChange(e.value)}
        onFocus={() => props.onFocus?.()}
        onBlur={() => props.onBlur?.()}
        class="flex-1 min-w-0 self-stretch text-m-body text-foreground placeholder:text-muted-foreground"
      />
      <If when={props.loading}>
        {/* 和清除钮一样占 28 见方：没有字时它就在清除钮的位置上 */}
        <View testID={props.testID ? `${props.testID}-loading` : undefined} class="w-7 h-7 items-center justify-center">
          <Icon name="loader" size={16} color="muted-foreground" />
        </View>
      </If>
      <If when={props.value && !locked()}>
        <IconButton testID={props.testID ? `${props.testID}-clear` : undefined} icon="circle-x" size="xs" label={uiText('ui.common.clear')} onPress={() => props.onChange('')} />
      </If>
    </View>
  )
}
