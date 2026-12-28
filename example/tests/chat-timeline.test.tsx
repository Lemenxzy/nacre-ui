// covers: ChatDatePill, ChatSystemPill, ChatUnreadDivider, ChatJumpToLatestButton, ChatTimelineSkeleton
import { expect, open, test } from 'nsh/test'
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

test('ChatJumpToLatestButton：读屏念得出有几条新消息；点了收起，退场时字还在；再离开底部只剩一颗 32 的圆钮', async () => {
  const app = await openPage('chat-timeline', { clock: {} })
  await app.waitFor('id:demo-jump')
  expect(app.texts()).toContain('3 条新消息')
  expect(app.accessibility('id:demo-jump')?.label).toBe('3 条新消息，回到底部')
  app.clock?.pause()
  await app.press('id:demo-jump')
  expect(app.shows('id:demo-jump >> text:3 条新消息')).toBe(true)
  await app.clock?.runFor(300)
  expect(app.shows('id:demo-jump')).toBe(false)
  app.clock?.resume()
  expect(app.texts()).toContain('已到最新消息')
  await app.press('id:demo-jump-arrival')
  expect(app.shows('id:demo-jump')).toBe(false)
  await app.press('id:demo-jump-away')
  await app.waitFor('id:demo-jump')
  expect(app.shows('id:demo-jump-label')).toBe(false)
  expect(app.accessibility('id:demo-jump')?.label).toBe('回到底部')
  for (const id of ['demo-jump', 'demo-jump-arrow']) expect([app.layout(`id:${id}`)!.width, app.layout(`id:${id}`)!.height]).toEqual([32, 32])
  await app.press('id:demo-jump-arrival')
  await app.waitUntil(() => app.texts().includes('1 条新消息'))
})

test('ChatJumpToLatestButton：焦点停在圆钮上时来了新消息，换成带字的，焦点还在上面', async () => {
  const app = await open('./fixtures/chat-timeline-parts.tsx', { platform: 'macos', width: 720, height: 480 })
  await app.waitFor('id:jump')
  await app.press('id:soon')
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitUntil(() => app.texts('id:presses').join('') === 'presses 1')
  await app.waitUntil(() => app.texts().includes('2 条新消息'))
  await app.wait(100)
  await app.keyboard.press('enter')
  await app.waitUntil(() => app.texts('id:presses').join('') === 'presses 2')
})

test('ChatJumpToLatestButton：旧写法（label 是读屏名、text 是按钮上的字）仍认；两段一样时只念一遍', async () => {
  const app = await open('./fixtures/chat-old-names.tsx', { platform: 'macos', width: 480, height: 640 })
  await app.waitFor('id:jump-old')
  expect(app.texts('id:jump-old-label')).toEqual(['3 条新消息'])
  expect(app.accessibility('id:jump-old')?.label).toBe('3 条新消息，回到底部')
  expect(app.accessibility('id:jump-old-arrow')?.label).toBe('回到底部')
  expect(app.shows('id:jump-old-arrow >> text:回到底部')).toBe(false)
  expect(app.texts('id:jump-same-label')).toEqual(['回到底部'])
  expect(app.accessibility('id:jump-same')?.label).toBe('回到底部')
})

test('ChatTimelineSkeleton：头像、组头、气泡和真实消息在同一处，数据到了不跳；读屏只报一次加载中', async () => {
  const app = await open('./fixtures/chat-timeline-parts.tsx', { platform: 'macos', width: 720, height: 480 })
  await app.waitFor('id:bones')
  const place = (box: string, id: string) => {
    const outer = app.layout(`id:${box}`)!
    const view = app.layout(`id:${id}`)!
    return { left: view.x - outer.x, right: outer.x + outer.width - view.x - view.width, bottom: outer.y + outer.height - view.y - view.height, height: view.height }
  }
  const same = (bone: string, real: string, side: 'left' | 'right') => {
    const a = place('loading', bone)
    const b = place('real', real)
    expect([a[side], a.bottom, a.height]).toEqual([b[side], b.bottom, b.height])
  }
  same('bones-last', 'real-in', 'left')
  same('bones-last-avatar', 'real-in-avatar', 'left')
  // 我方那条占位是两行，只比靠右的一侧和头像比气泡高出的组头
  expect(place('loading', 'bones-outgoing').right).toBe(place('real', 'real-out').right)
  expect(place('loading', 'bones-outgoing-avatar').right).toBe(place('real', 'real-out-avatar').right)
  const head = (avatar: string, bubble: string) => app.layout(`id:${bubble}`)!.y - app.layout(`id:${avatar}`)!.y
  expect(head('bones-outgoing-avatar', 'bones-outgoing')).toBe(head('real-out-avatar', 'real-out'))
  expect(app.layout('id:bones-outgoing')!.y - app.layout('id:bones-first')!.y - app.layout('id:bones-first')!.height).toBe(16 + head('real-out-avatar', 'real-out'))
  expect(app.accessibility('id:bones')?.label).toBe('加载中…')
  expect(app.accessibility('id:bones')?.busy).toBe(true)
  expect(app.accessibility('id:bones-last')?.label ?? '').toBe('')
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
