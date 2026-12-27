import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { uiText } from '../text'
import { Button } from './Button'
import { Icon } from './Icon'
import { TEXT_SIZE, TOUCH } from './textSize'
import { EdgeSlotContext, createEdgeSlot } from './edgeSlot'

export type RetryRowProps = {
  /** 失败原因。缺省时显示当前语言的「加载失败」。 */
  message?: string
  /** 重试正在进行，保留行的位置并禁用重复操作。 */
  busy?: boolean
  /** 用户激活重试按钮时调用。不给就不显示「重试」，`actions` 照样能用。 */
  onRetry?: () => void
  /** 重试左边的次要操作，如复制错误信息的图标按钮。 */
  actions?: JSX.Element
  /** 行的 testID，重试按钮使用同一名称加 -retry。 */
  testID?: string
}

/** 列表或资料分区内的加载失败提示，保留其它已经加载的内容。 */
export function RetryRow(props: RetryRowProps) {
  const edge = TOUCH ? createEdgeSlot() : undefined
  return (
    <View testID={props.testID} class={`flex-row items-center gap-2 ${TOUCH ? 'min-h-11' : 'h-8'}`} onLayout={edge ? (e) => edge.measure(e.bounds) : undefined}>
      <Icon name="warning" size={14} color="text-tertiary" />
      <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`}>
        {props.message || uiText('ui.retry.load_failed')}
      </Text>
      {props.actions}
      {/* 触控端：无底的「重试」在行尾，右内边距挂出去让文字对齐内容右缘；可见高度不撑到 44，点击区由按钮的 hitSlop 补 */}
      <If when={!!props.onRetry}>
        <EdgeSlotContext.Provider value={edge}>
          <Button testID={props.testID ? `${props.testID}-retry` : undefined} size="xs" variant="ghost" icon="refresh" loading={props.busy} onPress={() => props.onRetry?.()}>
            {uiText('ui.retry.action')}
          </Button>
        </EdgeSlotContext.Provider>
      </If>
    </View>
  )
}
