// covers: QueryTable, RowActionsCell
// 表格还没有当前行时点格子里的菜单：菜单一次就开、不会随格子重建关掉（FINDINGS 208，只有真窗口才出，用 --target macos 跑）。
// 表格放在对话框、气泡里时，外层也是浮层，不能和格子里开的混在一起：Tab 进来照常有当前行
import type { App } from 'nsh/test'
import { expect, open, test } from 'nsh/test'

type Where = 'page' | 'dialog' | 'popover'
async function fixture(where: Where = 'page', plain = false) {
  const app = await open('./fixtures/row-more-menu.tsx', { platform: 'macos', width: 900, height: 560, host: { params: { where, plain } } })
  if (where !== 'page') await app.press('id:before')
  await app.waitFor(plain ? 'text:售后' : 'id:table-action-0-more')
  // 对话框、气泡打开后先接过焦点
  if (where !== 'page') await app.wait(400)
  return app
}
/** 表格读出来的当前行；没有当前行时是 null */
const current = (app: App) => /当前第 (\d+) 行/.exec(app.accessibility('id:table-data-table')?.name ?? '')?.[1] ?? null
/** 半秒里一直开着，中途没有关掉重开 */
async function staysOpen(app: App, item: string) {
  await app.waitFor(item)
  for (let i = 0; i < 10; i++) {
    expect(app.shows(item)).toBe(true)
    await app.wait(50)
  }
}

for (const where of ['page', 'dialog', 'popover'] as const) {
  const place = { page: '页面', dialog: '对话框', popover: '气泡' }[where]
  for (const row of [0, 2]) {
    test(`${place}里第 ${row + 1} 行的「更多」：第一次点就开着，不把第一行设成当前行；Esc 收起后当前行是这一行，回车能再打开`, async () => {
      const app = await fixture(where)
      await app.press(`id:table-action-${row}-more`)
      await staysOpen(app, 'label:归档')
      expect(current(app)).toBe(null)
      await app.keyboard.press('escape')
      await app.waitFor('label:归档', { state: 'gone' })
      await app.wait(100)
      expect(current(app)).toBe(String(row + 1))
      await app.keyboard.press('enter')
      await staysOpen(app, 'label:归档')
      await app.press('label:归档')
      await app.waitFor(`text:archive ${'abc'[row]}`)
    })
  }

  test(`${place}里自定义格子的菜单：第一行也是第一次点就开着`, async () => {
    const app = await fixture(where)
    await app.press('id:status-a')
    await staysOpen(app, 'label:停用')
    expect(current(app)).toBe(null)
    await app.press('label:停用')
    await app.waitFor('text:停用 a')
  })

  test(`${place}里 Tab 进表格：第一行成为当前行，↓ 从它往下走，回车打开走到的那一行`, async () => {
    const app = await fixture(where, true)
    // 页面里先到表格前面的按钮；对话框、气泡打开后焦点在面上，下一次 Tab 就进表格
    if (where === 'page') await app.keyboard.press('tab')
    await app.keyboard.press('tab')
    await app.waitUntil(() => current(app) === '1')
    await app.keyboard.press('down')
    await app.waitUntil(() => current(app) === '2')
    await app.keyboard.press('enter')
    await app.waitFor('text:打开 b')
  })
}

for (const row of [0, 2]) {
  test(`自定义格子里的下拉，第 ${row + 1} 行：Esc 收起后不把第一行设成当前行，回车能再打开`, async () => {
    const app = await fixture()
    await app.press(`id:level-${'abc'[row]}`)
    await staysOpen(app, 'text:紧急')
    expect(current(app)).toBe(null)
    await app.keyboard.press('escape')
    await app.waitFor('text:紧急', { state: 'gone' })
    await app.wait(200)
    expect(current(app)).toBe(null)
    await app.keyboard.press('enter')
    await staysOpen(app, 'text:紧急')
  })
}

test('格子里的菜单收起后，Tab 离开再回来仍把第一行设成当前行', async () => {
  const app = await fixture()
  await app.press('id:table-action-2-more')
  await app.waitFor('label:归档')
  await app.press('label:归档')
  await app.waitFor('text:archive c')
  await app.wait(200)
  await app.press('id:before')
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.waitUntil(() => current(app) === '1')
})

test('画在格子里的对话框：第一行也是第一次点就开着', async () => {
  const app = await fixture()
  await app.press('id:edit-a')
  await staysOpen(app, 'id:edit-ok')
  expect(current(app)).toBe(null)
  await app.press('id:edit-ok')
  await app.waitFor('id:edit-ok', { state: 'gone' })
})

test('Tab 落在第一行的行尾操作上：当前行跟到这一行，焦点留在按钮上，回车执行它', async () => {
  const app = await open('./fixtures/row-more-menu.tsx', { platform: 'macos', width: 900, height: 560, host: { params: { where: 'page', actionsOnly: true } } })
  await app.waitFor('id:table-action-0-view')
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.wait(200)
  expect(current(app)).toBe('1')
  await app.keyboard.press('enter')
  await app.waitFor('text:view a')
})
