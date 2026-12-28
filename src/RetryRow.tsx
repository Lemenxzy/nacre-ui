import { Text, View } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { uiText } from '../text'
import { Button } from './Button'
import { TEXT_SIZE, TOUCH } from './textSize'
import { EdgeSlotContext, createEdgeSlot } from './edgeSlot'
import { fullText } from './fullText'

export type RetryRowProps = {
  /** 失败原因，要让人看得出是没加载出来。缺省时显示当前语言的「加载失败」。 */
  message?: string
  /**
   * 正在重试：按钮转圈，再按不重复触发，行的位置不变。
   * @default false
   */
  loading?: boolean
  /** @deprecated 用 `loading`；两个都给时以 `loading` 为准 */
  busy?: boolean
  /** 用户激活重试按钮时调用。不给就不显示「重试」，`actions` 照样能用。 */
  onRetry?: () => void
  /** 重试左边的次要操作，如复制错误信息的图标按钮。 */
  actions?: JSX.Element
  /** 拿到一个「把焦点交给重试按钮」的函数：别的控件失败后换成这一行时，接住它的键盘焦点。 */
  focusRef?: (focus: () => void) => void
  /** 行的 testID，重试按钮使用同一名称加 -retry。 */
  testID?: string
}

/** 列表或资料分区内的加载失败提示，保留其它已经加载的内容。 */
export function RetryRow(props: RetryRowProps) {
  const edge = TOUCH ? createEdgeSlot() : undefined
  const message = () => props.message || uiText('ui.retry.load_failed')
  const full = fullText(message)
  let button: ViewRef | undefined
  props.focusRef?.(() => button?.focus())
  return (
    <View testID={props.testID} class={`flex-row items-center gap-2 ${TOUCH ? 'min-h-11' : 'h-8'}`} onLayout={edge ? (e) => edge.measure(e.bounds) : undefined}>
      {/* 没有图标，全靠这句话说明加载失败：出现时读屏也念一遍 */}
      <Text accessibilityLiveRegion="polite" class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`} tooltip={full.tip()} onTextLayout={full.onTextLayout}>{message()}</Text>
      {props.actions}
      {/* 触控端：无底的「重试」在行尾，右内边距挂出去让文字对齐内容右缘；可见高度不撑到 44，点击区由按钮的 hitSlop 补 */}
      <If when={!!props.onRetry}>
        <EdgeSlotContext.Provider value={edge}>
          <Button viewRef={(node) => { button = node }} testID={props.testID ? `${props.testID}-retry` : undefined} size="xs" variant="ghost" icon="refresh" loading={props.loading ?? props.busy} onPress={() => props.onRetry?.()}>
            {uiText('ui.retry.action')}
          </Button>
        </EdgeSlotContext.Provider>
      </If>
    </View>
  )
}
