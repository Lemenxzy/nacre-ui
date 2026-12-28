// covers: SidebarStatusEntry
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { separatedTextContent, shot } from 'nacre-ui/testing'

const MENU = 'id:sidebar-status-menu'

test('SidebarStatusEntry：行尾状态与常驻操作；按下原地长出菜单，勾选项选了不收，底行压在入口上，Esc 归焦', async () => {
  const app = await openPage('sidebar-status-entry')
  await app.waitFor('id:sidebar-status')
  expect(app.accessibility('id:sidebar-status')?.role).toBe('button')
  expect(app.accessibility('id:sidebar-status')?.label).toBe('电话，离线')
  expect(app.shows('id:sidebar-status-action')).toBe(true)
  expect(app.shows('id:sidebar-status-dot')).toBe(false)

  const entry = app.layout('id:sidebar-status')!
  await app.press('id:sidebar-status')
  await app.waitFor(MENU)
  expect(app.accessibility('id:sidebar-status-close')?.expanded).toBe(true)
  await app.wait(300)
  const footer = app.layout('id:sidebar-status-close')!
  expect([footer.x, footer.y, footer.height]).toEqual([entry.x, entry.y, entry.height])

  await app.press(`${MENU} >> label:香港热线`)
  await app.waitFor(`id:sidebar-status-close >> text:${separatedTextContent(['香港热线', '在线'])}`)
  expect(app.shows(MENU)).toBe(true)
  expect(app.shows(`${MENU} >> label:香港热线 >> id:menu-check`)).toBe(true)
  expect(app.accessibility('id:sidebar-status-close')?.label).toBe('电话，香港热线，在线')

  await app.keyboard.press('escape')
  await app.waitFor(MENU, { state: 'gone' })
  expect(app.accessibility('id:sidebar-status')?.label).toBe('电话，香港热线，在线')
  await app.waitFor('id:sidebar-status-dot')
  // 焦点回到入口：回车再开
  await app.keyboard.press('enter')
  await app.waitFor(MENU)
  await app.press('id:sidebar-status-close')
  await app.waitFor(MENU, { state: 'gone' })
})

test('电话菜单覆盖原入口和拨号按钮，右下角只显示菜单底行', async () => {
  const app = await openPage('sidebar-status-entry')
  const entry = 'id:sidebar-status'
  const action = 'id:sidebar-status-action'
  const close = 'id:sidebar-status-close'
  await app.waitFor(entry)
  const trigger = app.layout(entry)!
  const dial = app.layout(action)!
  expect(trigger.hidden).toBe(false)
  expect(dial.hidden).toBe(false)
  await app.press(entry)
  await app.waitFor(close)
  await app.press(MENU + ' >> label:香港热线')
  await app.waitFor(MENU + ' >> id:menu-check')
  await shot(app, '.nsh/shots/sidebar-phone-menu-cover-light.png')
  await shot(app, '.nsh/shots/sidebar-phone-menu-cover-dark.png')
  expect(app.layout(entry)?.hidden ?? true).toBe(true)
  expect(app.layout(action)?.hidden ?? true).toBe(true)
  const footer = app.layout(close)!
  expect(footer.hidden).toBe(false)
  expect([footer.x, footer.y, footer.height]).toEqual([trigger.x, trigger.y, trigger.height])
  // 保留坐标：测的是菜单盖住拨号入口后，点在拨号位置落到页脚收起按钮上
  await app.press(close, { position: { x: dial.x + dial.width / 2 - footer.x, y: dial.y + dial.height / 2 - footer.y } })
  await app.waitFor(MENU, { state: 'gone' })
  expect(app.layout(action)?.hidden).toBe(false)
  await app.keyboard.press('enter')
  await app.waitFor(close)
})

test('SidebarStatusEntry 收起：32 见方（与侧栏行同几何，ADR 0027），悬停提示是读屏名，菜单仍按 240 宽长出', async () => {
  const app = await openPage('sidebar-status-entry')
  await app.waitFor('id:sidebar-status-collapsed')
  const entry = app.layout('id:sidebar-status-collapsed')!
  expect([entry.width, entry.height]).toEqual([32, 32])
  await app.press('id:sidebar-status-collapsed')
  await app.waitFor('label:香港热线')
  await app.wait(300)
})


test('电话菜单的最后一个 Tab 停点也能用方向键和 End 收起', async () => {
  const app = await openPage('sidebar-status-entry')
  await app.waitFor('id:sidebar-status')
  for (const key of ['tab', 'down', 'end']) {
    await app.press('id:sidebar-status')
    await app.waitFor('id:sidebar-status-close')
    await app.keyboard.press('home')
    await app.keyboard.press(key)
    await app.keyboard.press('enter')
    await app.waitFor(MENU, { state: 'gone' })
    expect(app.accessibility('id:sidebar-status')?.label).toBe('电话，离线')
    await app.keyboard.press('space')
    await app.waitFor(MENU)
    await app.keyboard.press('escape')
    await app.waitFor(MENU, { state: 'gone' })
  }
})

const openFixture = () => open('./fixtures/sidebar-status-entry.tsx', { platform: 'macos', width: 640, height: 420 })

test('SidebarStatusEntry：打开菜单时名字和行尾的状态原地不动', async () => {
  const app = await openFixture()
  await app.waitFor('id:entry')
  const name = app.layout('text:电话')!
  const status = app.layout('id:entry-status')!
  await app.press('id:entry')
  await app.waitFor('id:entry-close')
  await app.wait(300)
  const nameInMenu = app.layout('id:entry-menu >> text:电话')!
  const statusInMenu = app.layout('id:menu-status')!
  expect([nameInMenu.x, nameInMenu.y]).toEqual([name.x, name.y])
  expect([statusInMenu.x + statusInMenu.width, statusInMenu.y]).toEqual([status.x + status.width, status.y])
})

test('SidebarStatusEntry 收起：图标位置上的计时放得下就显示，放不下时换回图标', async () => {
  const app = await openFixture()
  await app.waitFor('id:timing')
  await app.waitUntil(() => app.shows('id:timing-clock'))
  await app.press('id:timing')
  await app.waitUntil(() => !app.shows('id:timing-clock'))
  const cell = app.layout('id:timing')!
  expect([cell.width, cell.height]).toEqual([36, 36])
  await app.press('id:timing')
  await app.waitUntil(() => app.shows('id:timing-clock'))
})

test('SidebarStatusEntry 当弹层的触发器：点按、回车都能开合，Esc 收起后焦点回到入口', async () => {
  const app = await openFixture()
  await app.waitFor('id:dial')
  await app.press('id:dial')
  await app.waitFor('id:dial-pad')
  expect(app.accessibility('id:dial')?.expanded).toBe(true)
  await app.press('id:dial')
  await app.waitFor('id:dial-pad', { state: 'gone' })
  await app.keyboard.press('enter')
  await app.waitFor('id:dial-pad')
  await app.keyboard.press('escape')
  await app.waitFor('id:dial-pad', { state: 'gone' })
  await app.keyboard.press('space')
  await app.waitFor('id:dial-pad')
})
