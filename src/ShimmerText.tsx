import { Text, View, cleanup, computed, createAnimatedValue, effect, lifecycle, reduceMotion, signal, untracked } from 'nsh'
import type { TextLayoutLine } from 'nsh'
import { MOTION } from './motion'

export type ShimmerTextProps = {
  /** 说明正在做什么的那句话，读屏只读一次 */
  text: string
  /** 为真时一道亮光从左到右循环扫过文字；变假立刻回到普通灰字 */
  loading?: boolean
  /** @deprecated 用 `loading` */
  active?: boolean
  /** 字号、字重、截断和布局，和写在普通 Text 上一样；颜色固定是 muted-foreground */
  class?: string
  /** 测试标识；扫光的那一层是 `${testID}-sweep` */
  testID?: string
}

// scale-allow: 遮罩的透明度，不是主题颜色
const SOFT_BAND = 'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 40%, rgba(0,0,0,1) 60%, rgba(0,0,0,0) 100%)'
/** 一轮的前八分之七在扫，剩下的时间全灰 */
const SWEEP_END = 0.875

/**
 * 正在进行的文字（「正在思考」）：灰字上扫过一道前景色的亮光，不改布局，读屏只读一次。
 * 亮光是一个移动的小窗，窗里的同一段文字反向移动，看起来停在原位；两个位移都由原生动画值推动。
 */
export function ShimmerText(props: ShimmerTextProps) {
  const box = signal(0)
  const glyphs = signal({ left: 0, width: 0 }, { equals: (a, b) => a.left === b.left && a.width === b.width })
  const phase = createAnimatedValue(0)
  // 原生动画在最小化、被遮住时不会自己停，进后台要手动停
  const playing = computed(() => (props.loading ?? props.active) === true && !reduceMotion() && lifecycle() !== 'background' && glyphs().width > 0)
  effect(() => {
    const run = playing()
    untracked(() => {
      if (run) void phase.keyframes([0, 1], MOTION.textSweep)
      else phase.set(0)
    })
  })
  cleanup(() => phase.set(0))

  const measure = (lines: TextLayoutLine[]) => {
    const left = Math.min(...lines.map((line) => line.bounds.origin.x))
    const right = Math.max(...lines.map((line) => line.bounds.origin.x + line.bounds.size.width))
    glyphs.set(lines.length ? { left, width: right - left } : { left: 0, width: 0 })
  }
  // 截断写在 class 里，但它不从 View 传给里面的文字
  const clamp = () => (props.class?.match(/(?:^|\s)(?:truncate|line-clamp-\S+)/g) ?? []).join('')
  const band = () => glyphs().width * 0.45
  const shift = (sign: 1 | -1) => phase.interpolate({ inputRange: [0, SWEEP_END], outputRange: [sign * glyphs().left, sign * (glyphs().left + glyphs().width + band())] })

  return (
    <View testID={props.testID} class={`relative ${props.class ?? ''}`} onLayout={(e) => box.set(e.bounds.size.width)}>
      <Text class={`text-muted-foreground ${clamp()}`} onTextLayout={(e) => measure(e.lines)}>{props.text}</Text>
      <If when={playing()}>
        <View testID={props.testID ? `${props.testID}-sweep` : undefined} class="absolute inset-0 overflow-hidden" style={{ pointerEvents: 'none' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View class="absolute top-0 bottom-0 overflow-hidden" style={{ left: -band(), width: band(), maskImage: SOFT_BAND, transform: [{ translateX: shift(1) }] }}>
            <View class="absolute top-0" style={{ left: band(), width: box(), transform: [{ translateX: shift(-1) }] }}>
              <Text class={`text-foreground ${clamp()}`}>{props.text}</Text>
            </View>
          </View>
        </View>
      </If>
    </View>
  )
}
