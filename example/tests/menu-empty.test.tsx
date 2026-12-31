// 没有选项的下拉：「暂无选项」在浮层里上下居中（2026-12-03 用户：上下没居中）
import { expect, open, test } from './app'
import { shotOf } from './shotOf'

test('SelectMenu 无选项：「暂无选项」上下居中', async () => {
  const app = await open('./fixtures/menu-empty.tsx', { platform: 'macos', width: 500, height: 400 })
  await app.press('id:empty-select-trigger')
  await app.waitFor('text:暂无选项')
  // 浮层上缘在触发器下 4；字的中线离浮层上下缘一样远（容差 1）
  const trigger = app.layout('id:empty-select-trigger')!
  const top = trigger.y + trigger.height + 4
  const empty = app.layout('id:empty-select-list-empty')!
  const text = app.layout('text:暂无选项')!
  const bottom = empty.y + empty.height
  const mid = text.y + text.height / 2
  expect(Math.abs((mid - top) - (bottom - mid))).toBeLessThanOrEqual(1)
  // 左右也居中
  expect(Math.abs((text.x + text.width / 2) - (empty.x + empty.width / 2))).toBeLessThanOrEqual(1)
  await app.wait(300)
  await shotOf(app, '.nsh/shots/menu-empty.png')
})
