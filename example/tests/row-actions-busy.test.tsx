// covers: RowActionsCell, SelectionBar
// RowAction 的约定「返回 Promise 时结束前不可再点」：收进「…」菜单的操作也要遵守，菜单重开、操作移到内联后读同一份执行中状态
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'

const fixture = () => open('./fixtures/row-actions-busy.tsx', { platform: 'macos', colorScheme: 'light', width: 480, height: 480 })
const busy = (app: App, ...ids: string[]) => ids.map((id) => app.accessibility(`id:${id}`)?.busy)

test('RowActionsCell：菜单里的异步操作执行中禁用，重开菜单仍禁用，移到内联后转圈、再按不重复；结束后可再点', async () => {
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
  // 操作从「…」移到内联按钮：同一行同一 key，仍是执行中。只报忙、不禁用（键盘焦点才留得住），再按也不重复跑
  await app.press('id:widen')
  await app.waitFor('id:cell-sync')
  expect(app.accessibility('id:cell-sync')?.busy).toBe(true)
  await app.press('id:cell-sync')
  expect(app.shows('text:runs 1')).toBe(true)
  await app.press('id:finish')
  await app.waitUntil(() => app.accessibility('id:cell-sync')?.busy === false)
  await app.press('id:cell-sync')
  await app.waitFor('text:runs 2')
})

test('RowActionsCell：同一个格子换成另一行（翻页复用格子）时，不把上一行的执行中带过来', async () => {
  const app = await fixture()
  await app.press('id:widen')
  await app.waitFor('id:cell-sync')
  await app.press('id:cell-sync')
  await app.waitFor('text:runs 1')
  expect(app.accessibility('id:cell-sync')?.busy).toBe(true)
  await app.press('id:next-row')
  await app.waitUntil(() => app.accessibility('id:cell-sync')?.busy === false)
  await app.press('id:cell-sync')
  await app.waitFor('text:runs 2')
})

test('SelectionBar：没说勾选的是哪几条时按这一条批量栏自己记，执行中不可再点，也不影响行尾的同名操作', async () => {
  const app = await fixture()
  await app.press('id:widen')
  await app.waitFor('id:cell-sync')
  await app.press('id:bar-sync')
  await app.waitFor('text:runs 1')
  expect(['bar-sync', 'cell-sync'].map((id) => app.accessibility(`id:${id}`)?.busy)).toEqual([true, false])
  await app.press('id:bar-sync')
  expect(app.shows('text:runs 1')).toBe(true)
  await app.press('id:finish')
  await app.waitUntil(() => app.accessibility('id:bar-sync')?.busy === false)
})

test('run 里自己先弹确认：还在问的时候不报忙，取消后能再问；点了确认，行尾和批量栏才都算在执行', async () => {
  const app = await fixture()
  for (const from of ['ask-disable', 'ask-bar-disable', 'ask-archive']) {
    await app.press(`id:${from}`)
    await app.waitFor('id:own')
    expect([from, ...busy(app, 'ask-disable', 'ask-bar-disable', 'ask-archive')]).toEqual([from, false, false, false])
    await app.press('id:own-cancel')
    await app.waitFor('id:own', { state: 'gone' })
  }
  expect(app.shows('text:runs 0')).toBe(true)
  await app.press('id:ask-bar-disable')
  await app.press('id:own-confirm')
  await app.waitFor('text:runs 1')
  expect(busy(app, 'ask-disable', 'ask-bar-disable', 'ask-archive')).toEqual([true, true, false])
  await app.host.send('finish')
  await app.waitUntil(() => busy(app, 'ask-disable', 'ask-bar-disable').every((one) => one === false))
})

test('自己弹的确认带 onConfirm：等结果时算在执行，失败后留在原处等人重试就又不算', async () => {
  const app = await fixture()
  await app.press('id:ask-resend')
  await app.press('id:own-confirm')
  await app.waitFor('text:runs 1')
  expect(busy(app, 'ask-resend')).toEqual([true])
  await app.host.send('fail')
  await app.waitFor('id:own-error')
  expect(busy(app, 'ask-resend')).toEqual([false])
  await app.press('id:own-confirm')
  await app.waitFor('text:runs 2')
  expect(busy(app, 'ask-resend')).toEqual([true])
  await app.host.send('finish')
  await app.waitFor('id:own', { state: 'gone' })
  await app.waitUntil(() => busy(app, 'ask-resend')[0] === false)
})
