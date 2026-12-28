import { TOUCH } from '../textSize'
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button } from '../Button'
import { animateLayout } from '../motion'
import type { ChatSide } from './ChatMessage'

export type ChatCollapsibleMessageProps = {
  /** 是否展开（受控：应用按消息 key 记住，列表复用格子时不丢） */
  open: boolean
  /** 点了展开、收起：把新值写回 `open` */
  onOpenChange: (open: boolean) => void
  /** 收起时最多露出的高度（pt），默认 240（约 12 行正文）；内容不超过它就不出「展开」 */
  maxHeight?: number
  /** 「展开全文」 */
  showMoreLabel: string
  /** 「收起」 */
  showLessLabel: string
  /** 所在气泡的一侧：outgoing（我方实色气泡）时切换钮跟气泡前景色，说明色在实色底上读不清；不在气泡里不传 */
  side?: ChatSide
  /** 根节点的布局类（外边距、self），不改颜色 */
  class?: string
  /** 根节点；切换钮是 `${testID}-toggle` */
  testID?: string
  /** 正文（纯文本或 Markdown 视图）；不放图片与附件 */
  children: JSX.Element
}

/**
 * 长消息折叠（coss ChatCollapsibleMessage）：超过 maxHeight 的正文收起时裁到这个高度，下面一枚「展开全文」；
 * 按渲染后的实际高度判断，不截断 Markdown 源（链接、代码块不会被切坏）。展开 / 收起走布局动画，减少动态效果时直接落位
 */
export function ChatCollapsibleMessage(props: ChatCollapsibleMessageProps) {
  const limit = () => props.maxHeight ?? 240
  /** 正文排完的自然高度 */
  const natural = signal(0)
  const overflowing = () => natural() > limit() + 1
  const onSelf = () => props.side === 'outgoing'
  const toggle = () => {
    animateLayout('spatial')
    props.onOpenChange(!props.open)
  }
  return (
    <View testID={props.testID} class={`items-start ${props.class ?? ''}`}>
      <View class="self-stretch overflow-hidden" style={{ maxHeight: overflowing() && !props.open ? limit() : undefined }}>
        <View class="shrink-0" onLayout={(e) => natural.set(e.bounds.size.height)}>
          {props.children}
        </View>
      </View>
      <If when={overflowing()}>
        {/* 说明色 + 上下箭头：静止就看得出是可点的切换、不像紧接着的正文；不用品牌色（应用内操作不占强调色，design-system §4.3）。
            两端都用 inline：没有左右内边距，文字和正文共用左边；触控端 inline 自带 44pt 最小点击高度 */}
        <Button
          testID={props.testID ? `${props.testID}-toggle` : undefined}
          variant="subtle"
          size="inline"
          class={TOUCH ? '' : 'mt-1'}
          trailingIcon={props.open ? 'chevron-up' : 'chevron-down'}
          iconColor={onSelf() ? 'bubble-self-foreground' : undefined}
          expanded={props.open}
          onPress={toggle}
        >
          {/* 我方气泡：字跟气泡前景色（自带颜色的 Text 盖过按钮的说明色），不叠两个 text-* 类 */}
          <If when={onSelf()} else={props.open ? props.showLessLabel : props.showMoreLabel}>
            <Text class="text-bubble-self-foreground">{props.open ? props.showLessLabel : props.showMoreLabel}</Text>
          </If>
        </Button>
      </If>
    </View>
  )
}
