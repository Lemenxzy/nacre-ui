import type { JSX } from 'nsh'

/** 一格的画面高：本地画廊和文档站用同一个数，两边裁在同一处 */
export const TILE_HEIGHT = 240

/** 标题、说明或操作紧贴边缘的画面，放在最窄目录卡片的可见范围内。 */
export const TILE_CONTENT = 'w-70'

/**
 * 目录里一格的小画面：真组件放进一个客服场景，按步循环。
 * 画面只由「第几步」决定，不自己起计时器、不读时间，本地逐步播放和文档站逐步录制得到的是同一段。
 */
export interface TileScene {
  /** 每一步停多久（毫秒），放完回到第 0 步。只有一步的画面不动 */
  steps: readonly number[]
  /** 不播放时停在哪一步：没滚到、开了减少动态效果、没有脚本时看到的就是它 */
  poster: number
  /** 画面比格子高时贴顶、从底边裁掉；默认居中 */
  align?: 'center' | 'top'
  /** 只有手机上才有的组件：文档站用手机的那一套录，窗口也按手机的宽 */
  touch?: boolean
  /** 只能用手势做出来的一步：从哪拖到哪、在多高的地方（按 320 宽的手机窗口）。文档站录制时真的拖一下，本地不拖 */
  drags?: readonly (readonly [from: number, to: number, y: number])[]
  render: (step: () => number) => JSX.Element
}

/** 打字用：第 step 步打到哪个字，count 步打完 */
export const typed = (text: string, step: number, count: number) => text.slice(0, Math.ceil(text.length * Math.max(0, Math.min(step, count)) / count))
/** 连着几步都停一样久，打字和拖动用 */
export const beats = (count: number, hold = 130) => Array.from({ length: count }, () => hold)
