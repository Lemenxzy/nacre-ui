// covers: QueryTable, Dialog, Popover, ScrollArea, SectionList
// 表格的格子里自己画的按钮，和从它们打开的对话框、气泡、确认
import type { App } from 'nsh/test'
import { expect, open, test } from 'nsh/test'

async function fixture() {
  const app = await open('./fixtures/cell-popups.tsx', { platform: 'macos', width: 900, height: 560, reducedMotion: true })
  await app.waitFor('id:edit-r1')
  await app.wait(200)
  return app
}
const did = (app: App) => app.texts('id:did').join('')
/** 表格读出来的当前行；没有当前行时是 null */
const current = (app: App) => /当前第 (\d+) 行/.exec(app.accessibility('id:table-data-table')?.name ?? '')?.[1] ?? null

test('格子里开的对话框、气泡：里面的按钮都按得到，不会点到底下的行', async () => {
  const app = await fixture()
  await app.press('id:edit-r3')
  await app.waitFor('id:dialog-body')
  await app.wait(300)
  await app.press('id:dialog-body')
  await app.press('id:dialog-ok')
  await app.waitFor('id:dialog-ok', { state: 'gone' })
  await app.press('id:more-r3')
  await app.waitFor('id:popover-body')
  await app.wait(300)
  await app.press('id:popover-body')
  await app.waitFor('id:popover-body', { state: 'gone' })
  await app.press('id:pick-r3')
  await app.waitFor('id:people-row-2')
  await app.wait(300)
  await app.press('id:people-row-2')
  await app.waitFor('id:people-row-2', { state: 'gone' })
  expect(did(app)).toBe('正文 按钮行 气泡 第 3 人')
})

test('格子里有按钮：按 Tab 进来再按两下 ↓，回车打开第三行', async () => {
  const app = await fixture()
  for (const key of ['tab', 'tab', 'down', 'down', 'enter']) {
    await app.keyboard.press(key)
    await app.wait(100)
  }
  expect(current(app)).toBe('3')
  expect(did(app)).toBe('打开 r3')
})

test('格子里的按钮问确认：Esc 收起后，第一行没有被标成当前行，回车能再问一次', async () => {
  const app = await fixture()
  await app.press('id:remove-r3')
  await app.waitFor('text:删除 r3？')
  await app.wait(300)
  await app.keyboard.press('escape')
  await app.waitFor('text:删除 r3？', { state: 'gone' })
  await app.wait(200)
  expect(current(app)).toBe(null)
  await app.keyboard.press('enter')
  await app.waitFor('text:删除 r3？')
  expect(did(app)).toBe('')
})
