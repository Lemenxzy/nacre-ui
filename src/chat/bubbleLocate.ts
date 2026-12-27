import { context } from 'nsh'
import type { ViewRef } from 'nsh'

/**
 * 定位消息时的品牌色描边由气泡自己画，只圈气泡本身：组头比气泡宽、旁边挂着送达状态时，行容器比气泡大，圈行容器会圈歪。
 * ChatMessage 把「现在要不要闪」放进上下文；里面的 ChatBubble 建立时登记一次，ChatMessage 就不再自己画。
 */
export type BubbleLocate = {
  flash: () => boolean
  testID: () => string | undefined
  /** 气泡建立时调一次，告诉 ChatMessage 描边由气泡画 */
  claim: () => void
  /** 窄消息流：对侧留白够放时间和送达状态，ChatBubble 把它们排到列外 */
  compact?: () => boolean
  /** 触控端：气泡表面那一块的视图（不含组头、送达状态），长按菜单按它留亮、贴着它弹出 */
  bubbleRef?: (node: ViewRef) => void
}

export const BubbleLocateContext = context<BubbleLocate | undefined>(undefined)
