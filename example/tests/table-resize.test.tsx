// covers: QueryTable
import { expect, open, test } from './app'
import { headlessTest } from './window'

const orders = () => open('./fixtures/table-resize.tsx', { width: 500, height: 178, platform: 'macos' })
const handle = 'id:resize:amount'
const amount = 'role:columnheader[金额]'

headlessTest('调宽时还没松手就能收到每一步，松手不重复', async () => {
  const app = await orders()
  await app.waitFor(handle)
  await app.dragAndHold(handle, { x: 40 })
  const changes = '已收到 110、120、130、140'
  expect(app.texts()).toContain(changes)
  expect(app.layout(amount)!.width).toBe(140)
  await app.drop()
  expect(app.texts()).toContain(changes)
})

test('受控列宽回写时拖动不中断，自动适配的日期仍完整，再拖还能改（FINDINGS 498）', async () => {
  const app = await orders()
  const value = 'text:2026/12/29 09:00'
  await app.waitFor(value)
  const date = () => app.layout('role:columnheader[日期]')!.width
  const before = date()
  await app.drag(handle, { x: 100 })
  expect(app.layout(amount)!.width).toBe(200)
  expect(app.texts()).toContain('已收到 110、120、130、140、150、160、170、180、190、200')
  expect(date()).toBe(before)
  await app.drag(handle, { x: -60 })
  expect(app.layout(amount)!.width).toBe(140)
  expect(date()).toBe(before)
  expect(app.layout(value)!.width + 24).toBeLessThanOrEqual(before + 1)
})
