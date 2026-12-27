// covers: RowActionsCell, SelectionBar
// RowAction 的约定「返回 Promise 时结束前不可再点」：收进「…」菜单的操作也要遵守，菜单重开、操作移到内联后读同一份执行中状态
import { expect, open, test } from 'nsh/test'

const fixture = () => open('./fixtures/row-actions-busy.tsx', { platform: 'macos', colorScheme: 'light', width: 480, height: 360 })

test('RowActionsCell：菜单里的异步操作执行中禁用，重开菜单仍禁用，移到内联也禁用；结束后放开、可再点', async () => {
  const app = await fixture()
  await app.press('id:cell-more')
  await app.waitFor('label:同步')
  await app.press('label:同步')
  await app.waitFor('text:runs 1')
  // 重新打开菜单：同一操作仍在执行，禁用、点了不再跑
  await app.press('id:cell-more')
  await app.waitFor('label:同步')
  expect(app.accessibility('label:同步')?.disabled).toBe(true)
  expect(app.enabled('label:同步')).toBe(false)
  await app.keyboard.press('escape')
  await app.waitFor('label:同步', { state: 'gone' })
  // 操作从「…」移到内联按钮：同一行同一 key，仍是执行中
  await app.press('id:widen')
  await app.waitFor('id:cell-sync')
  expect(app.enabled('id:cell-sync')).toBe(false)
  await app.press('id:finish')
  await app.waitUntil(() => app.enabled('id:cell-sync'))
  await app.press('id:cell-sync')
  await app.waitFor('text:runs 2')
})

test('RowActionsCell：同一个格子换成另一行（翻页复用格子）时，不把上一行的执行中带过来', async () => {
  const app = await fixture()
  await app.press('id:widen')
  await app.waitFor('id:cell-sync')
  await app.press('id:cell-sync')
  await app.waitFor('text:runs 1')
  expect(app.enabled('id:cell-sync')).toBe(false)
  await app.press('id:next-row')
  await app.waitUntil(() => app.enabled('id:cell-sync'))
  await app.press('id:cell-sync')
  await app.waitFor('text:runs 2')
})

test('SelectionBar：没说勾选的是哪几条时按这一条批量栏自己记，执行中不可再点，也不影响行尾的同名操作', async () => {
  const app = await fixture()
  await app.press('id:widen')
  await app.waitFor('id:cell-sync')
  await app.press('id:bar-sync')
  await app.waitFor('text:runs 1')
  expect([app.enabled('id:bar-sync'), app.enabled('id:cell-sync')]).toEqual([false, true])
  await app.press('id:finish')
  await app.waitUntil(() => app.enabled('id:bar-sync'))
})
