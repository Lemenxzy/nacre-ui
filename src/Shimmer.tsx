import { View, colorScheme, computed, createMotion, effect, reduceMotion, signal, token, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { tileRadius } from './controlMetrics'
import { MOTION } from './motion'
import { withAlpha } from './surface'

export type ShimmerProps = {
  /** 为真时光带循环扫过；变假立刻收起 */
  loading?: boolean
  /** @deprecated 用 `loading` */
  active?: boolean
  /**
   * fill 光带扫过整块内容，用品牌色；edge 只在底边扫一道 2pt 细光，用 AI 色，给等 AI 填写的字段
   * @default 'fill'
   */
  placement?: 'fill' | 'edge'
  /** 同一组里的第几块：起步按序错开，几块连起来是一道斜着走的波 */
  index?: number
  /** 光带裁进多大的圆角，和里面那块内容一样：md 8（输入框、小块）、lg 10、xl 和 Card 一样（桌面 14、手机 18）。给小了，光会从四角漏出去 @default 'md' */
  radius?: 'md' | 'lg' | 'xl'
  /** 补充布局类（撑满、外边距） */
  class?: string
  /** 测试用的标识；扫光时光带是 `<testID>-sweep` */
  testID?: string
  /** 正在生成的那块内容 */
  children?: JSX.Element
}

/**
 * AI 生成中的等待态（Notion AI 式流光）：一道光带从左到右扫过内容，不挡点击、不改布局。
 * 光带只动 translateX；减少动态效果时不画。
 */
export function Shimmer(props: ShimmerProps) {
  const width = signal(0)
  const sweep = createMotion({ initial: { translateX: -10000 } })
  const edge = () => props.placement === 'edge'
  const band = () => (edge() ? width() * 0.4 : Math.max(96, width() * 0.45))
  // 按值去重：loading 往往由列表派生（某项还没好），列表里别的项变动不能让光带从头再扫
  const shown = computed(() => (props.loading ?? props.active) === true && !reduceMotion() && width() > 0)
  // 光带常驻、平时停在屏外：生成开始时才挂视图的话，play 先于视图落地，动画落不到视图上
  effect(() => {
    if (!shown()) {
      untracked(() => {
        sweep.stop()
        sweep.translateX.set(-10000)
      })
      return
    }
    const from = -band()
    const to = width()
    const index = props.index ?? 0
    const spec = edge() ? MOTION.shimmerEdge(from, to, index) : MOTION.shimmer(from, to, index)
    untracked(() => sweep.play(spec))
  })
  const gradient = () => {
    const tint = (name: 'brand' | 'ai' | 'ai-dot', alpha: number) => withAlpha(String(token(name)), alpha)
    if (edge()) return `linear-gradient(90deg, ${tint('ai-dot', 0)} 0%, ${token('ai-dot')} 33%, ${token('ai')} 67%, ${tint('ai', 0)} 100%)`
    const peak = tint('brand', colorScheme() === 'dark' ? 0.32 : 0.28)
    return `linear-gradient(90deg, ${tint('brand', 0)} 0%, ${peak} 50%, ${tint('brand', 0)} 100%)`
  }
  return (
    <View testID={props.testID} class={`relative ${props.class ?? ''}`} onLayout={(e) => width.set(e.bounds.size.width)}>
      {props.children}
      <View class="absolute inset-0 overflow-hidden" classList={{ 'rounded-md': (props.radius ?? 'md') === 'md', 'rounded-lg': props.radius === 'lg' }}
        style={{ pointerEvents: 'none', ...(props.radius === 'xl' ? { borderRadius: tileRadius() } : {}) }}>
        <View
          testID={props.testID && shown() ? `${props.testID}-sweep` : undefined}
          class={`absolute bottom-0 left-0 ${edge() ? 'h-0.5' : 'top-0'}`}
          style={[{ width: band(), backgroundImage: gradient() }, sweep.style]}
        />
      </View>
    </View>
  )
}
