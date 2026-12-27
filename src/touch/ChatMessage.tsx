import { View, createMotion, signal, untracked } from 'nsh'
import type { ViewRef } from 'nsh'
import { FOCUS_RING_INSET, MOTION } from '../motion'
import { BubbleLocateContext } from '../chat/bubbleLocate'
import { LocateRing } from '../chat/LocateRing'
import { AVATAR_GAP, BUBBLE_CAP, BUBBLE_LINE_BOX } from '../chat/bubbleMetrics'
import type { ChatMessageProps } from '../chat/ChatMessage'

/**
 * 触控端的消息行（与桌面同一套左右气泡）：对方在左、我方在右，两侧头像都在组首、与组头顶对齐（ADR 0095：右侧可能是 AI、其他坐席或自己，靠头像分清）。
 * 组头在组首气泡外上方，送达状态与气泡旁的时间落在对侧留白里（ChatBubble），消息流只按日期插胶囊；没有悬停工具条（操作走长按菜单）
 */
export function TouchChatMessage(props: ChatMessageProps) {
  const outgoing = () => props.side === 'outgoing'
  // 里面的 ChatBubble 登记后由它只圈气泡画定位描边
  const bubbleRing = signal(false)
  const locate = { flash: () => props.highlighted === 'flash', testID: () => (props.testID ? `${props.testID}-locate` : undefined), claim: () => bubbleRing.set(true), bubbleRef: (node: ViewRef) => props.bubbleRef?.(node) }
  const spaced = () => props.first === true && props.afterSeparator !== true
  const avatarSize = () => props.avatarSize ?? 32
  const motion = untracked(() => props.animate) ? createMotion({ enter: MOTION.bubble }) : undefined
  const reserve = () => (avatarSize() > 0 ? avatarSize() + AVATAR_GAP : 0)
  return (
    <View
      testID={props.testID}
      ref={(node) => props.viewRef?.(node)}
      style={{ ...(motion ? motion.style : {}), paddingLeft: 12 + (outgoing() ? 0 : reserve()), paddingRight: 12 + (outgoing() ? reserve() : 0), transformOrigin: outgoing() ? ['100%', '100%'] : ['0%', '100%'] }}
      onContextMenu={props.onContextMenu}
      onLongPress={props.onLongPress}
      focusable={props.focusable}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ busy: !!props.pending }}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
      class={`flex-row ${FOCUS_RING_INSET}`}
      classList={{
        'justify-end': outgoing(),
        'pt-4': spaced(),
        'pt-1.5': props.first === true && props.afterSeparator === true,
        'pt-1': props.first !== true,
        'bg-selected-tint': props.highlighted === 'current',
        'bg-hover-tint': props.highlighted === 'hit',
      }}
    >
      <View style={{ maxWidth: '80%' }} classList={{ 'items-end': outgoing(), 'items-start': !outgoing() }}>
        <View class="relative max-w-full flex-row items-end gap-2">
          <If when={props.leading}>
            {/* 气泡旁的附加内容与送达状态一样，对齐正文最后一行 */}
            <View class="shrink-0 justify-center" style={{ height: BUBBLE_LINE_BOX }}>{props.leading}</View>
          </If>
          {/* 不是气泡的内容（ChatBubble 没登记）时整块当长按锚点；是气泡时由 ChatBubble 交出气泡表面 */}
          <View ref={(node) => { if (!bubbleRing()) props.bubbleRef?.(node) }} class="relative shrink min-w-0" style={{ maxWidth: BUBBLE_CAP }}>
            {/* 描边由里面的 ChatBubble 只圈气泡画（bubbleLocate）；不是气泡的内容才由这里圈整块 */}
            <BubbleLocateContext.Provider value={locate}>{props.children}</BubbleLocateContext.Provider>
            <If when={props.highlighted === 'flash' && !bubbleRing()}>
              <LocateRing testID={props.testID ? `${props.testID}-locate` : undefined} rounded="rounded-xl" hug />
            </If>
          </View>
          <If when={props.first === true && reserve() > 0 ? props.avatar : undefined}>
            <View class="absolute" style={outgoing() ? { top: 0, left: '100%', paddingLeft: AVATAR_GAP } : { top: 0, right: '100%', paddingRight: AVATAR_GAP }}>
              {props.avatar}
            </View>
          </If>
        </View>
        {props.below}
        {props.footer}
      </View>
    </View>
  )
}
