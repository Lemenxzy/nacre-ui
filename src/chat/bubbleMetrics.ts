import { BUBBLE_JOIN_TRANSITION } from '../motionTokens'
import { TOUCH } from '../textSize'

/** 正文与引用块共用的水平内边距。组头位于气泡外，不使用这段缩进。 */
export const BUBBLE_PX = 'px-3.5'

/** 两端头像与气泡相距 8pt。 */
export const AVATAR_GAP = 8

/** 消息行的左右内边距：桌面和输入区对齐，手机窄一档 */
export const MESSAGE_INSET = TOUCH ? 12 : 16

/** 气泡左侧附加内容（leading）占的一格：放一颗 xs 图标钮或一个勾选框，在里面居中 */
export const LEADING_SLOT = TOUCH ? 28 : 24
/** 附加内容和气泡之间的距离 */
export const LEADING_GAP = TOUCH ? 8 : 6

/** 两组消息之间的距离 */
export const GROUP_GAP = 16

/** 组头占的高：名字一行（桌面 16、手机 20）加它和气泡之间的 4 */
export const BUBBLE_HEADER = TOUCH ? 24 : 20

export const BUBBLE_RADIUS = TOUCH ? 18 : 16
const JOIN_RADIUS = TOUCH ? 8 : 6

/** 续接消息时只过渡靠发送人的下角。NSH 原生插值轮廓，气泡和相邻行都不重新排版。 */
export function bubbleJoin(outgoing: boolean, last: boolean) {
  const radius = last ? BUBBLE_RADIUS : JOIN_RADIUS
  const bottom = outgoing ? `${radius}px 0px` : `0px ${radius}px`
  return {
    clipPath: `inset(0px round 0px 0px ${bottom})`,
    ...BUBBLE_JOIN_TRANSITION,
  }
}

/** 只收紧同一组相邻的、靠发送人一侧的角。定位圈与气泡共用轮廓。 */
export function bubbleCorners(outgoing: boolean, first?: boolean, last?: boolean, outset = 0) {
  const full = BUBBLE_RADIUS + outset
  // JSX 写 first 或 last 时，省略的另一端和显式 false 一致。两端都省略才是独立消息。
  const grouped = first !== undefined || last !== undefined
  const top = grouped && !first ? JOIN_RADIUS + outset : full
  const bottom = grouped && !last ? JOIN_RADIUS + outset : full
  return {
    borderTopLeftRadius: outgoing ? full : top,
    borderTopRightRadius: outgoing ? top : full,
    borderBottomLeftRadius: outgoing ? full : bottom,
    borderBottomRightRadius: outgoing ? bottom : full,
  }
}

/** 气泡最宽 520pt（约 38 个汉字、65 个拉丁字符一行，emil「正文不超过 65ch」）：宽窗口里不再按比例无限拉长（2026-12-09 用户定） */
export const BUBBLE_CAP = 520

/**
 * 单行气泡的高（上下内边距 + 正文一行：桌面 8 + 20 + 8，手机 10 + 24 + 10）。气泡外的送达状态、悬停工具条
 * 都放进这么高、贴气泡底的盒子里居中，正好对着气泡最后一行，和气泡排成一条
 */
export const BUBBLE_LINE_BOX = TOUCH ? 44 : 36

/** 正文每多一行，气泡高多少 */
export const BUBBLE_LINE = TOUCH ? 24 : 20
