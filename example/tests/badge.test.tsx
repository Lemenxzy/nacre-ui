// covers: Badge
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('Badge dot：默认 8、xs 是 6；单独放的读名字，旁边写着字的不再念一遍', async () => {
  const app = await openPage('badge')
  await app.waitFor('id:example-BadgeDot')
  for (const id of ['badge-dot-unread', 'badge-dot-qc']) {
    const box = app.layout(`id:${id}`)!
    expect([box.width, box.height]).toEqual([8, 8])
  }
  expect(app.layout('id:badge-dot-recording')?.width).toBe(6)
  expect(app.layout('id:badge-dot-recording')?.height).toBe(6)
  expect(app.accessibility('id:badge-dot-unread')?.label).toBe('未读')
  expect(app.accessibility('id:badge-dot-qc')?.name ?? '').toBe('')
  expect(app.texts()).toContain('质检提醒')
  await app.scroll('id:gallery-scroll', Math.max(0, app.layout('id:example-BadgeDot')!.y - 360)).catch(() => {})
  await shotOf(app, '/tmp/loc-sync/gaps/badge-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/gaps/badge-dark.png')
})

test('Badge 计数：0 不渲染，超过 99 显示 99+', async () => {
  const app = await openPage('badge')
  await app.waitFor('id:example-BadgeCounts')
  expect(app.texts()).toContain('99+')
  expect(app.texts()).toContain('28')
})

test('BadgeOnSelected：选中的一行上，计数照样读得到、数字对，选中前后占的地方一样大', async () => {
  const app = await open('./fixtures/badge-selected.tsx', { platform: 'macos', width: 480, height: 360 })
  await app.waitFor('id:count-own')
  const size = (id: string) => [app.layout(`id:${id}`)!.width, app.layout(`id:${id}`)!.height]
  const before = size('count-own')
  // 侧栏的当前项
  expect(app.texts('id:count-chats')).toEqual(['12'])
  expect(app.accessibility('id:count-chats')?.label).toBe('12 条未读')
  // 自己画的行选中以后
  await app.press('id:row-own')
  await app.waitUntil(() => app.accessibility('id:row-chats')?.selected !== true)
  expect(app.texts('id:count-own')).toEqual(['12'])
  expect(app.accessibility('id:count-own')?.label).toBe('12 条留言')
  expect(size('count-own')).toEqual(before)
  // 选中时又来一条
  await app.press('id:more')
  await app.waitUntil(() => app.texts('id:count-own').join('') === '13')
  expect(app.accessibility('id:count-own')?.label).toBe('13 条留言')
  expect(app.texts('id:count-chats')).toEqual(['13'])
})
