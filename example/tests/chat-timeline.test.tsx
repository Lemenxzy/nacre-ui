// covers: ChatDatePill, ChatSystemPill, ChatUnreadDivider, ChatJumpToLatestButton, ChatTimelineSkeleton
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('ChatDatePill / ChatUnreadDivider：日期与未读分界按顺序画在消息之间', async () => {
  const app = await openPage('chat-timeline')
  await app.waitFor('id:demo-timeline')
  expect(app.texts()).toContain('昨天')
  expect(app.shows('id:demo-notice-short >> text:已创建工单')).toBe(true)
  expect(app.layout('id:demo-notice-long')!.height).toBeGreaterThan(app.layout('id:demo-notice-short')!.height)
  expect(app.texts()).toContain('以下为新消息')
  expect(app.layout('id:demo-unread')!.y).toBeGreaterThan(app.layout('id:demo-date')!.y)
})

test('ChatJumpToLatestButton：带计数，点了收起；再离开底部又出现', async () => {
  const app = await openPage('chat-timeline')
  await app.waitFor('id:demo-jump')
  expect(app.texts()).toContain('3 条新消息')
  expect(app.accessibility('id:demo-jump')?.label).toBe('回到底部')
  await app.press('id:demo-jump')
  await app.waitFor('id:demo-jump', { state: 'gone' })
  expect(app.texts()).toContain('已到最新消息')
  await app.press('id:demo-jump-arrival')
  expect(app.shows('id:demo-jump')).toBe(false)
  await app.press('id:demo-jump-away')
  await app.waitFor('id:demo-jump')
  expect(app.shows('id:demo-jump-label')).toBe(false)
  await app.press('id:demo-jump-arrival')
  await app.waitUntil(() => app.texts().includes('1 条新消息'))
})

test('ChatTimelineSkeleton：同气泡消息流，对方在左、我方在右，两侧都带头像；加载更早记录只占一条', async () => {
  const app = await openPage('chat-timeline')
  await app.waitFor('id:demo-timeline-loading')
  const box = app.layout('id:demo-timeline-loading')!
  const first = app.layout('id:demo-timeline-loading-first')!
  const outgoing = app.layout('id:demo-timeline-loading-outgoing')!
  const last = app.layout('id:demo-timeline-loading-last')!
  // 数据到了不换版式：对方两条靠左、头像同一列，我方那条靠右、头像在最外侧
  expect(last.x).toBe(first.x)
  expect(outgoing.x + outgoing.width).toBeGreaterThan(first.x + first.width)
  expect(box.x + box.width - (outgoing.x + outgoing.width)).toBe(first.x - box.x)
  const avatars = ['first', 'last'].map((part) => app.layout(`id:demo-timeline-loading-${part}-avatar`)!)
  for (const avatar of avatars) {
    expect([avatar.width, avatar.height]).toEqual([32, 32])
    expect(avatar.x).toBe(avatars[0]!.x)
    expect(avatar.x + avatar.width).toBeLessThan(first.x)
  }
  const ownAvatar = app.layout('id:demo-timeline-loading-outgoing-avatar')!
  expect([ownAvatar.width, ownAvatar.height]).toEqual([32, 32])
  expect(ownAvatar.x).toBeGreaterThan(outgoing.x + outgoing.width)
  expect(outgoing.y).toBeGreaterThan(first.y + first.height)
  expect(last.y).toBeGreaterThan(outgoing.y + outgoing.height)
  const earlier = app.layout('id:demo-timeline-earlier-first')!
  const earlierAvatar = app.layout('id:demo-timeline-earlier-first-avatar')!
  expect(earlierAvatar.width).toBe(32)
  expect(earlier.x - (earlierAvatar.x + earlierAvatar.width)).toBe(first.x - (avatars[0]!.x + avatars[0]!.width))
  expect(app.shows('id:demo-timeline-earlier-outgoing')).toBe(false)
  await app.scroll('id:gallery-scroll', Math.max(0, first.y - 320))
  await shotOf(app, '/tmp/loc-sync/gaps/chat-timeline-loading-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/gaps/chat-timeline-loading-dark.png')
})
