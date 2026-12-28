import { View } from 'nsh'
import type { ContextMenuEvent, JSX } from 'nsh'
import { LocateRing } from './LocateRing'

/** 居中系统行最宽占消息区的七成，居中的长句不散 */
const LINE_MAX = '70%'

export type ChatSystemLineProps = {
  /** 紧跟同类系统记录，收紧两行之间的留白。各行仍能独立搜索与定位。 */
  continued?: boolean
  /** 行里的内容（时间、文字、译文、「重新编辑」这类行内操作），由应用排 */
  children: JSX.Element
  /** 定位（flash）：文字外画一圈品牌描边；搜索命中（current、hit）：整行底色，同 ChatMessage */
  highlighted?: 'flash' | 'current' | 'hit' | null
  /** 右键菜单：整行都是锚点（复制、翻译这类菜单项由应用给） */
  onContextMenu?: (e: ContextMenuEvent) => void
  /** 触控端长按（菜单的操作表）；桌面不给 */
  onLongPress?: () => void
  /** 读屏名；不给时读里面的文字 */
  accessibilityLabel?: string
  /** 根节点的布局类（外边距、self），不改颜色 */
  class?: string
  /** 整行的 testID；定位时那圈描边是 `${testID}-locate` */
  testID?: string
}

/**
 * 消息流里居中的一行（系统发的文字消息、撤回提示）：不画气泡、不分左右，左右留版面内边距、最宽约七成；
 * 它仍是消息流里的一项，可被定位（文字外描边）、搜索命中（整行铺底），和气泡消息一样，右键（触控长按）打开应用给的菜单
 */
export function ChatSystemLine(props: ChatSystemLineProps) {
  return (
    // 上下各留 12（外层 6 + 铺底带 6；下方另 6 由紧跟的消息补上），和组间距同一档：系统行不偏向上一组或下一组
    <View class={`${props.continued ? '' : 'pt-1.5'} ${props.class ?? ''}`}>
      <View
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel}
        onContextMenu={props.onContextMenu}
        onLongPress={props.onLongPress}
        class={`px-(--space-section) pb-1.5 items-center ${props.continued ? '' : 'pt-1.5'}`}
        classList={{ 'bg-selected-tint': props.highlighted === 'current', 'bg-hover-tint': props.highlighted === 'hit' }}
      >
        <View class="relative items-center" style={{ maxWidth: LINE_MAX }}>
          {props.children}
          <If when={props.highlighted === 'flash'}>
            <LocateRing testID={props.testID ? `${props.testID}-locate` : undefined} rounded="rounded-xl" />
          </If>
        </View>
      </View>
    </View>
  )
}
