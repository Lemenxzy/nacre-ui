// covers: Tabs
// 文字页签放得下几项。宽度用 macOS 真窗口量到的：无头的字窄，界面用例走不到这几个边界
import { expect, test } from 'nsh/test'
import { fitTabs, shownBadge, tabBadgeWidth } from '../../src/tabFit'
import type { MeasuredTab } from '../../src/tabFit'
import type { TabBadge } from '../../src/tabBadge'

const WIDTHS = { member: 86, ai: 68, follow: 68, reply: 55, ticket: 67 }
type Tab = keyof typeof WIDTHS
const TABS = Object.keys(WIDTHS) as Tab[]
/** 五项都不带提示时的总宽，含 4 的间距 */
const TOTAL = TABS.reduce((sum, tab) => sum + WIDTHS[tab], 0) + 4 * 4
const MORE = 60
const unread = (count: number): TabBadge => ({ label: `${count} 条未读`, count })
const dot: TabBadge = { label: '等你确认' }
const items = (badges: Partial<Record<Tab, TabBadge>> = {}) => TABS.map((value) => ({ value, badge: badges[value] }))
const measured = (over: Partial<Record<Tab, MeasuredTab>> = {}) => new Map(TABS.map((tab) => [tab, over[tab] ?? { full: WIDTHS[tab] }]))
const none = new Map<number, number>()

// 真窗口里量到的徽标宽：点 8、一位数 18、两位数 24、99+ 是 32，前面再加 6 的间距
for (const [name, badge, real] of [['点', dot, 14], ['一位数', unread(3), 24], ['两位数', unread(23), 30], ['99+', unread(120), 38]] as const) {
  test(`${name}：来的时候按真窗口的宽算，放不下就直接收，刚好放得下就不收`, () => {
    const arrived = items({ ticket: badge })
    expect(tabBadgeWidth(badge, none)).toBe(real)
    for (let extra = 0; extra < real; extra++) expect(fitTabs(arrived, 'member', measured(), { room: TOTAL + extra, more: MORE, badges: none }).includes('ticket')).toBe(false)
    expect(fitTabs(arrived, 'member', measured(), { room: TOTAL + real, more: MORE, badges: none })).toEqual(TABS)
  })

  test(`${name}：带着提示收进「更多」，清掉以后放得下就回来`, () => {
    const badges = new Map([[badge.count === undefined ? 0 : badge.count > 99 ? 3 : String(badge.count).length, real - 6]])
    const last = measured({ ticket: { full: WIDTHS.ticket + real, badge } })
    expect(fitTabs(items(), 'member', last, { room: TOTAL, more: MORE, badges })).toEqual(TABS)
    expect(fitTabs(items(), 'member', last, { room: TOTAL - 1, more: MORE, badges }).includes('ticket')).toBe(false)
  })
}

test('画出来过的字数按量到的宽算，不再用估的', () => {
  const badges = new Map([[2, 22]])
  expect(tabBadgeWidth(unread(23), badges)).toBe(28)
  expect(tabBadgeWidth(unread(5), badges)).toBe(24)
  expect(fitTabs(items({ ticket: unread(23) }), 'member', measured(), { room: TOTAL + 28, more: MORE, badges })).toEqual(TABS)
})

test('收起来的有提示时，先给「更多」的点留 12：露出来的加上带点的「更多」不超宽，也不多收', () => {
  for (let room = 160; room < TOTAL + 14; room++) {
    const shown = fitTabs(items({ ticket: dot }), 'member', measured(), { room, more: MORE, badges: none })
    const used = shown.reduce((sum, tab) => sum + WIDTHS[tab] + 4, 0)
    expect(shown.includes('ticket')).toBe(false)
    expect(used - 4 + MORE + 12).toBeLessThanOrEqual(room)
    expect(used + WIDTHS[TABS[shown.length]!] + MORE + 12).toBeGreaterThan(room)
  }
  // 收起来的没有提示：不留
  const room = 86 + 4 + 68 + 4 + 68 + MORE
  expect(fitTabs(items(), 'member', measured(), { room, more: MORE, badges: none })).toEqual(['member', 'ai', 'follow'])
  expect(fitTabs(items({ ticket: dot }), 'member', measured(), { room, more: MORE, badges: none })).toEqual(['member', 'ai'])
})

test('当前项总在露出来的里面，带提示的也一样', () => {
  for (let room = 160; room < TOTAL; room += 7) expect(fitTabs(items({ ticket: unread(120), ai: dot }), 'ticket', measured(), { room, more: MORE, badges: none }).at(-1)).toBe('ticket')
})

test('数字小于等于 0 当没有', () => {
  for (const count of [0, -1]) {
    expect(shownBadge(unread(count))).toBeUndefined()
    expect(tabBadgeWidth(unread(count), none)).toBe(0)
  }
  expect(shownBadge(dot)).toEqual(dot)
})
