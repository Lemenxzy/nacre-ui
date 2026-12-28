// covers: RowActionsCell
// 等接口的确认和键盘：这期间键盘归了别处（另一个确认、对话框、菜单、输入框、表格的另一行），旧接口回来得再晚也不抢；没去别处才还给表格或按钮
import type { App } from 'nsh/test'
import { expect, open, test } from 'nsh/test'

const fixture = () => open('./fixtures/row-confirm.tsx', { platform: 'macos', width: 760, height: 640 })
const calls = (app: App, text: string) => app.waitFor(`text:calls ${text}`, { timeout: 1500 })
const gone = (app: App, id: string) => app.waitFor(`id:${id}`, { state: 'gone' })
const ok = (app: App) => app.host.send('reply', {})
const fail = (app: App, reason: string) => app.host.send('reply', { reason })

const ROWS = [{ id: 'a', name: '售后' }, { id: 'b', name: '开户' }, { id: 'c', name: '出入金' }]
/** 在一张表上对一行点停用并确认，接口先不返回。气泡往下弹，会盖住下面几行：接着要点别的行时从最后一行开始 */
async function stopWaiting(from: 'menu' | 'button', table = 'table', mirrored = false, at = 0) {
  const app = await fixture()
  if (mirrored) {
    await app.host.send('mirror', {})
    await app.waitFor('id:mirror-action-0-stop')
  }
  const row = ROWS[at]!
  await app.press(`id:${table}-table >> text:${row.name}`)
  if (from === 'menu') {
    await app.rightClick(`id:${table}-table >> text:${row.name}`)
    await app.waitFor('id:context-menu-item-1')
    await app.press('id:context-menu-item-1')
  } else await app.press(`id:${table}-action-${at}-stop`)
  await app.waitFor(`text:停用「${row.name}」？`)
  await app.press('id:row-confirm-confirm')
  await calls(app, `stop ${row.id}`)
  return app
}
const answers: [string, (app: App) => Promise<void>][] = [['成功', ok], ['失败', (app) => fail(app, '没有权限')]]

for (const [name, answer] of answers) {
  test(`右键的确认在等接口时被另一行的确认换掉，旧接口${name}：键盘仍归新的确认，它收起后归它的按钮`, async () => {
    // 右键的表、弹新确认的表：同一张，或两张画着同样的行
    for (const [table, next] of [['table', 'table'], ['mirror', 'table'], ['table', 'mirror']]) {
      const app = await stopWaiting('menu', table, next !== table)
      await app.press(`id:${next}-action-1-stop`)
      await app.waitFor('text:停用「开户」？')
      await app.wait(200)
      await answer(app)
      await app.wait(100)
      await app.keyboard.press('enter')
      await gone(app, 'row-confirm')
      await app.wait(100)
      await app.keyboard.press('enter')
      await app.waitFor('text:停用「开户」？')
      expect(app.shows('text:calls stop a')).toBe(true)
      app.dispose()
    }
  })

  test(`右键的确认被换掉，新的确认也取消了，旧接口才${name}：键盘留在新确认的按钮上`, async () => {
    for (const [table, next] of [['table', 'table'], ['mirror', 'table'], ['table', 'mirror']]) {
      const app = await stopWaiting('menu', table, next !== table)
      await app.press(`id:${next}-action-1-stop`)
      await app.waitFor('text:停用「开户」？')
      await app.wait(200)
      await app.keyboard.press('escape')
      await gone(app, 'row-confirm')
      await app.wait(100)
      await answer(app)
      await app.wait(100)
      await app.keyboard.press('enter')
      await app.waitFor('text:停用「开户」？')
      expect(app.shows('text:calls stop a')).toBe(true)
      app.dispose()
    }
  })

  test(`等接口时又开了对话框或菜单，接口${name}：键盘仍归后开的那个`, async () => {
    for (const from of ['menu', 'button'] as const) {
      const dialog = await stopWaiting(from)
      await dialog.press('id:table-action-1-more')
      await dialog.press('label:清空')
      await dialog.waitFor('text:清空「开户」？')
      await dialog.wait(250)
      await answer(dialog)
      await dialog.wait(100)
      // 危险确认的焦点一开始就在取消上
      await dialog.keyboard.press('enter')
      await dialog.waitFor('text:清空「开户」？', { state: 'gone' })
      expect(dialog.shows('text:calls stop a')).toBe(true)
      dialog.dispose()

      const menu = await stopWaiting(from)
      await menu.press('id:table-action-1-more')
      await menu.waitFor('label:清空')
      await menu.wait(200)
      await answer(menu)
      await menu.wait(100)
      await menu.keyboard.press('down')
      await menu.keyboard.press('enter')
      // 菜单打开时有没有高亮第一项各平台不同，选中哪一项都算
      await menu.waitUntil(() => menu.texts().some((text) => text.includes('「开户」？')), { timeout: 1500 })
      expect(menu.shows('text:calls stop a')).toBe(true)
      menu.dispose()
    }
  })

  test(`等接口时去输入框里打字，接口${name}：不打断输入`, async () => {
    for (const from of ['menu', 'button'] as const) {
      const app = await stopWaiting(from)
      await app.type('id:note', 'a')
      await answer(app)
      await app.wait(100)
      await app.keyboard.press('b')
      await app.waitUntil(() => app.value('id:note') === 'ab', { timeout: 1500 })
      app.dispose()
    }
  })

  test(`等接口时点了表格的另一行，接口${name}：上下键和回车跟着那一行走`, async () => {
    for (const [from, table, next] of [['button', 'table', 'table'], ['menu', 'table', 'table'], ['menu', 'table', 'mirror']] as const) {
      const app = await stopWaiting(from, table, next !== table, 2)
      await app.press(`id:${next}-table >> text:售后`)
      await app.wait(100)
      await answer(app)
      await app.wait(100)
      // 失败的气泡还开着，它开着时方向键不归表格：先收起
      if (app.shows('id:row-confirm')) await app.keyboard.press('escape')
      await gone(app, 'row-confirm')
      await app.wait(100)
      await app.keyboard.press('down')
      await app.keyboard.press('enter')
      await calls(app, `stop c, ${next === 'mirror' ? 'mirror-open' : 'open'} b`)
      app.dispose()
    }
  })
}

test('等接口时、失败后切走了页面：气泡留着写明原因，但焦点不在确认钮上，这时按回车不会再提交', async () => {
  for (const from of ['menu', 'button'] as const) {
    for (const failed of ['后', '前'] as const) {
      const app = await stopWaiting(from)
      const steps = [() => app.host.send('page', { visible: false }), () => fail(app, '没有权限')]
      for (const step of failed === '后' ? steps : steps.reverse()) {
        await step()
        await app.wait(200)
      }
      await app.waitFor('text:没有权限')
      await app.keyboard.press('enter')
      await app.wait(100)
      expect(app.shows('text:calls stop a')).toBe(true)
      app.dispose()
    }
  }
})

test('右键的确认等到结果、中间没去别处：成功后上下键和回车还给表格；失败后回车就是重试', async () => {
  const app = await stopWaiting('menu')
  await fail(app, '没有权限')
  await app.waitFor('text:没有权限')
  await app.wait(100)
  await app.keyboard.press('enter')
  await calls(app, 'stop a, stop a')
  await ok(app)
  await gone(app, 'row-confirm')
  await app.wait(100)
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await calls(app, 'stop a, stop a, open b')
})

test('右键弹的是居中对话框：等到结果后，上下键和回车一样还给表格', async () => {
  const app = await fixture()
  await app.press('text:售后')
  await app.rightClick('text:售后')
  await app.waitFor('label:清空')
  await app.press('label:清空')
  await app.waitFor('id:row-confirm-confirm')
  await app.wait(200)
  await app.press('id:row-confirm-confirm')
  await calls(app, 'purge a false')
  await ok(app)
  await gone(app, 'row-confirm')
  await app.wait(200)
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await calls(app, 'purge a false, open b')
})

test('确认被换掉后就松开它的按钮，不等接口返回；这条记录仍算在执行，不能再点', async () => {
  const app = await stopWaiting('button', 'table', false, 2)
  await app.waitFor('text:asked 1')
  await app.press('id:table-action-1-stop')
  await app.waitFor('text:停用「开户」？')
  await app.waitFor('text:asked 1')
  await app.keyboard.press('escape')
  await gone(app, 'row-confirm')
  await app.waitFor('text:asked 0')
  const busy = () => app.accessibility('id:table-action-2-stop')?.busy === true
  expect(busy()).toBe(true)
  await app.press('id:table-action-2-stop')
  await app.wait(200)
  expect(app.shows('id:row-confirm')).toBe(false)
  await ok(app)
  await app.waitUntil(() => !busy(), { timeout: 1500 })
})
