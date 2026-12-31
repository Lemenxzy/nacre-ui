// covers: QueryTable, RowActionsCell
import { expect, open, test } from './app'
import { inkOf, readPng } from './png'
import { windowTest } from './window'

const table = async () => {
  const app = await open('./fixtures/table-action-space.tsx', { width: 540, height: 340, platform: 'macos', colorScheme: 'light' })
  await app.waitFor('id:t-action-1-more')
  await app.wait(250)
  const subject = () => app.layout('role:columnheader[事项]')!.width
  const resize = async (width: number) => {
    await app.host.send('width', width)
    await app.wait(250)
  }
  return { app, subject, resize }
}

windowTest('操作列只在正文放得下时给没有菜单的行占位，缩回后仍能读完整句', async () => {
  const { app, subject, resize } = await table()
  for (const width of [380, 379, 381, 480, 380]) {
    await resize(width)
    const text = app.layout('id:t-data-table >> text:核对上月账单中的退款记录')!
    const natural = app.layout('id:natural')!
    const shot = readPng(await app.screenshot())
    const ink = (box: typeof natural) => inkOf(shot, box, shot.width / 540)
    const right = (id: string) => {
      const box = app.layout('id:t-action-' + id)!
      return box.x + box.width
    }
    expect(text.y).toBeLessThan(natural.y)
    expect(ink(text) / ink(natural)).toBeGreaterThan(0.96)
    expect(subject()).toBe(width - 80 - (width === 480 ? 144 : 112))
    expect(Math.abs(right('0-view') - right(width === 480 ? '1-edit' : '1-more'))).toBeLessThanOrEqual(1)
  }
  await app.hover('id:t-data-table >> text:核对上月账单中的退款记录')
  await app.wait(800)
  expect(app.count('text:核对上月账单中的退款记录')).toBe(2)
  await app.host.send('mode', 'long')
  const long = '核对上月账单中的退款记录'.repeat(3)
  await app.waitFor('text:' + long)
  await app.hover('text:编号')
  await app.hover('text:' + long)
  await app.wait(800)
  expect(app.texts().filter((text) => text.replace(/\n/g, '') === long).length).toBe(2)
})

test('窄表所有操作可用，受控列宽往返后正文重新分配，独立指定的留位仍生效', async () => {
  const { app, subject } = await table()
  await app.host.send('idWidth', 100)
  await app.waitUntil(() => subject() === 168)
  await app.host.send('idWidth', 80)
  await app.waitUntil(() => subject() === 188)
  await app.press('id:t-action-0-view')
  await app.waitFor('text:已执行查看完整记录')
  await app.press('id:t-action-1-edit')
  await app.waitFor('text:已执行改')
  await app.press('id:t-action-1-more')
  await app.waitFor('text:删')
  await app.press('text:删')
  await app.waitFor('text:已执行删')
  expect(app.layout('id:plain-edit')!.x - app.layout('id:reserved-edit')!.x).toBe(28)
})

test('两行都没有菜单时不占位，两行都有菜单时保留每一个真实入口', async () => {
  const { app, subject } = await table()
  await app.host.send('mode', 'plain')
  await app.waitFor('id:t-action-1-more', { state: 'gone' })
  expect(subject()).toBe(188)
  await app.host.send('mode', 'menus')
  await app.waitFor('id:t-action-0-more')
  await app.waitFor('id:t-action-1-more')
  expect(subject()).toBe(156)
  await app.host.send('mode', 'mixed')
  await app.waitFor('id:t-action-0-more', { state: 'gone' })
  expect(subject()).toBe(188)
  await app.host.send('mode', 'plain')
  await app.waitFor('id:t-action-1-more', { state: 'gone' })
  expect(subject()).toBe(188)
})

windowTest('同一张表从每行都有菜单的页翻回，足够宽时保持对齐，窄时先让两行正文都能读全', async () => {
  const { app, subject, resize } = await table()
  await app.host.send('mode', 'menus')
  await app.waitFor('id:t-action-0-more')
  const check = async (mode: string, width: number, column: number) => {
    await app.host.send('mode', mode)
    await resize(width)
    const shot = readPng(await app.screenshot())
    const ink = (id: string) => inkOf(shot, app.layout(id)!, shot.width / 540)
    expect(ink('id:t-data-table >> text:核对上月账单中的退款记录') / ink('id:natural')).toBeGreaterThan(0.96)
    expect([mode, width, subject()]).toEqual([mode, width, column])
  }
  await check('mixed', 380, 188)
  await check('plain', 380, 188)
  await check('plain', 480, 256)
  await check('second', 403, 211)
  await check('second', 404, 180)
  await check('second', 405, 181)
  await check('second', 380, 188)
  await app.press('id:t-action-1-more')
  await app.waitFor('text:删')
  await app.press('text:删')
  await app.waitFor('text:已执行删')
})
