// 文字页签放得下几项：纯计算，界面在 Tabs.tsx，用例在 example/tests/tab-fit.test.ts
import { formatBadge } from './format'
import type { TabBadge } from './tabBadge'

export const TAB_GAP = 4
/** 「更多」上的点多占的宽：点 8 + 间距 4 */
export const MORE_DOT = 12

/** 要画出来的提示：给了数字又不大于 0 时没有，页签、读屏和「更多」都按它判断 */
export const shownBadge = (badge: TabBadge | undefined): TabBadge | undefined => (badge?.count !== undefined && badge.count <= 0 ? undefined : badge)

/** 徽标的字数，宽度只跟它有关（等宽数字）；0 是点 */
export const badgeLength = (badge: TabBadge): number => (badge.count === undefined ? 0 : formatBadge(badge.count).length)

/** 各种字数的徽标量到的宽 */
export type BadgeWidths = ReadonlyMap<number, number>

/** 页签为提示多占的宽，连同前面 6 的间距。这种字数还没画出来过时量不到，先按 macOS 真窗口和浏览器量过的字宽算：一个字 8，两侧共 8，最窄 18 */
export function tabBadgeWidth(badge: TabBadge | undefined, measured: BadgeWidths): number {
  const shown = shownBadge(badge)
  if (!shown) return 0
  const length = badgeLength(shown)
  return 6 + (measured.get(length) ?? (length === 0 ? 8 : Math.max(18, length * 8 + 8)))
}

/** 页签量到的宽，连同量的时候带着的提示：提示后来变了，按两者的差增减，不用等它重新画出来 */
export type MeasuredTab = { full: number; badge?: TabBadge }

type Item<T> = { value: T; badge?: TabBadge }
type Room = {
  /** 整栏的宽 */
  room: number
  /** 「更多」的宽，不含点 */
  more: number
  badges: BadgeWidths
}

/** 放得下的项：按顺序装，装不下时给「更多」留位；当前项被挤掉时换到可见的最后一位。宽度没量全时先全放，量完再收 */
export function fitTabs<T>(items: readonly Item<T>[], current: T, widths: ReadonlyMap<T, MeasuredTab>, { room, more, badges }: Room): T[] {
  const all = items.map((item) => item.value)
  if (room <= 0 || all.some((value) => !widths.has(value))) return all
  const now = new Map(items.map((item) => {
    const last = widths.get(item.value)!
    return [item.value, last.full - tabBadgeWidth(last.badge, badges) + tabBadgeWidth(item.badge, badges) + TAB_GAP]
  }))
  const width = (value: T) => now.get(value) ?? 0
  if (all.reduce((sum, value) => sum + width(value), 0) - TAB_GAP <= room) return all
  const pick = (budget: number) => {
    const picked: T[] = []
    let used = 0
    for (const value of all) {
      if (used + width(value) > budget) break
      picked.push(value)
      used += width(value)
    }
    if (all.includes(current) && !picked.includes(current)) {
      while (picked.length > 0 && used + width(current) > budget) used -= width(picked.pop() as T)
      picked.push(current)
    }
    return picked
  }
  const budget = room - more + TAB_GAP
  const picked = pick(budget)
  // 收起来的里面有提示，「更多」会多一个点：先把点的宽算进去，免得亮了以后再挤掉一个
  return items.some((item) => !picked.includes(item.value) && shownBadge(item.badge)) ? pick(budget - MORE_DOT) : picked
}
