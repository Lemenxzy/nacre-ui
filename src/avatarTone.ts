import type { ColorToken } from './Icon'

/**
 * 按人取色的六号色板：头像底色 / 首字色（letter-bg-N / letter-fg-N）与人名色（author-N）一一对应、同一色相。
 * 第几号由 toneIndex(种子) 定：同一个人在会话列表、消息流、横幅、客户页、转接里取到同一号
 */
export const AVATAR_TONES = [
  ['letter-bg-0', 'letter-fg-0'],
  ['letter-bg-1', 'letter-fg-1'],
  ['letter-bg-2', 'letter-fg-2'],
  ['letter-bg-3', 'letter-fg-3'],
  ['letter-bg-4', 'letter-fg-4'],
  ['letter-bg-5', 'letter-fg-5'],
] as const satisfies ReadonlyArray<readonly [ColorToken, ColorToken]>

/** 人名色：与 AVATAR_TONES 同号同色相，明度另取（落在气泡底与引用淡底上过 AA），给消息里的名字与引用块 */
export const AUTHOR_COLORS = ['author-0', 'author-1', 'author-2', 'author-3', 'author-4', 'author-5'] as const satisfies ReadonlyArray<ColorToken>

/**
 * 种子取号（和网页版同一算法）：同一个种子在各处同一号。
 * 种子用人的稳定 id：客户用 member_id（会话联系人的 identity.id），坐席用 `agent:<agent_id>`（不和客户 id 撞号）。
 * `count` 默认是色板号数；同一算法要分到别的份数时（如默认头像图）传它
 */
export function toneIndex(seed: string, count: number = AVATAR_TONES.length): number {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  return Math.abs(h) % count
}

/** 第几号的头像底色与首字色；号数越界按色板长度取模（会话内撞色顺延可以直接加一） */
export function avatarToneAt(index: number): readonly [ColorToken, ColorToken] {
  const n = AVATAR_TONES.length
  return AVATAR_TONES[((Math.trunc(index) % n) + n) % n]!
}

/** 一人一色的人名色：和头像同一个取号函数；给了 index（会话内撞色顺延后的号）就用它 */
export function authorColor(seed: string, index?: number): ColorToken {
  const n = AUTHOR_COLORS.length
  const i = index === undefined ? toneIndex(seed) : ((Math.trunc(index) % n) + n) % n
  return AUTHOR_COLORS[i]!
}
