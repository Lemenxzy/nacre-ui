// covers: FixedTextField, Dialog, Drawer, Popover
import { expect, open, test } from './app'

const openFields = () => open('./fixtures/fixed-text-field.tsx', { platform: 'macos', width: 640, height: 640, colorScheme: 'light', clipboard: '' })

test('Esc 收起所在的对话框、抽屉、气泡', async () => {
  const app = await openFields()
  for (const [open, field] of [['dialog', 'in-dialog'], ['dialog', 'in-header'], ['dialog', 'in-footer'], ['drawer', 'in-drawer'], ['popover', 'in-popover']]) {
    await app.press(`id:open-${open}`)
    await app.waitFor(`id:${field}`)
    await app.type(`id:${field}`, '字')
    await app.keyboard.press('escape')
    await app.wait(500)
    expect([field, app.layout(`id:${field}`) ?? null]).toEqual([field, null])
  }
})

test('气泡里按 Esc 收起，还没收完就按回车，归打开它的按钮', async () => {
  const app = await openFields()
  await app.press('id:open-popover')
  await app.waitFor('id:in-popover')
  await app.type('id:in-popover', '字')
  app.clock!.pause()
  await app.keyboard.press('escape')
  await app.clock!.runFor(40)
  const state = () => [app.shows('id:in-popover'), app.texts('id:popover-state').join('')]
  // 还在收
  expect(state()).toEqual([true, '收着'])
  await app.keyboard.press('return')
  app.clock!.resume()
  await app.wait(600)
  expect(state()).toEqual([true, '开着'])
})

test('抽屉里的对话框：Esc 只收对话框，留着抽屉', async () => {
  const app = await openFields()
  await app.press('id:open-drawer')
  await app.waitFor('id:in-drawer')
  await app.press('id:open-nested')
  await app.waitFor('id:in-nested')
  await app.type('id:in-nested', '字')
  await app.keyboard.press('escape')
  await app.wait(500)
  expect(app.layout('id:in-nested') ?? null).toBe(null)
  expect(app.layout('id:in-drawer') === null).toBe(false)
})

test('不能随手关的对话框：标题、正文、按钮行里按 Esc 都不关', async () => {
  const app = await openFields()
  await app.press('id:open-locked')
  for (const field of ['in-header', 'in-dialog', 'in-footer']) {
    await app.waitFor(`id:${field}`)
    await app.type(`id:${field}`, '字')
    await app.keyboard.press('escape')
    await app.wait(400)
    expect(app.layout(`id:${field}`) === null).toBe(false)
  }
})

test('抽屉打开后变得关不掉：输入框里按 Esc 交出焦点，后面的按键不再打进去；又能关了就收起', async () => {
  const app = await openFields()
  await app.press('id:open-drawer')
  await app.waitFor('id:in-drawer')
  await app.press('id:toggle-stuck')
  await app.type('id:in-drawer', '字')
  await app.keyboard.press('escape')
  await app.wait(300)
  const before = app.texts().join('|')
  await app.keyboard.press('x')
  await app.wait(200)
  expect([app.shows('id:in-drawer'), app.texts().join('|')]).toEqual([true, before])
  await app.press('id:toggle-stuck')
  await app.type('id:in-drawer', '字')
  await app.keyboard.press('escape')
  await app.wait(500)
  expect(app.shows('id:in-drawer')).toBe(false)
})
