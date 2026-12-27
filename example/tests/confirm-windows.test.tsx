// 两个窗口画着同一条记录时的确认：不重复执行，失败提示出在原来的窗口；组件覆盖登记在 confirm-async、row-confirm
import { expect, open, test } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const fixture = async () => {
  const app = await open('./fixtures/confirm-windows.tsx', { platform: 'macos', width: 900, height: 620 })
  await app.waitFor('id:focus-child')
  await app.wait(100)
  return app
}

test('两个窗口各开着同一个操作的确认：先点的在执行时，后点的等同一次结果，不再执行一遍', async () => {
  const app = await fixture()
  await app.press('id:row-main-purge')
  await app.waitFor('id:purge-main')
  await app.press('id:row-child-purge')
  await app.waitFor('id:purge-child')
  await app.press('id:purge-child-confirm')
  await app.waitFor('text:main calls child result -')
  await app.press('id:purge-main-confirm')
  await app.waitUntil(() => !app.enabled('id:purge-main-cancel'), { timeout: 1500 })
  await app.waitFor('text:main calls child result -')
  await app.host.send('reply', {})
  await app.waitFor('id:purge-main', { state: 'gone' })
  await app.waitFor('id:purge-child', { state: 'gone' })
  expect(app.shows('text:main calls child result -')).toBe(true)
})

test('confirmDialog 给了同一个 key：另一个窗口里正在执行，这边再点确认不执行，按取消收起；接口回来后能再问', async () => {
  const app = await fixture()
  await app.host.send('keyed-main', {})
  await app.host.send('keyed-child', {})
  await app.waitFor('id:keyed-main-confirm')
  await app.press('id:keyed-child-confirm')
  await app.waitFor('text:main calls child result -')
  await app.press('id:keyed-main-confirm')
  await app.waitFor('id:keyed-main', { state: 'gone' })
  await app.waitFor('text:main calls child result main:false')
  await app.host.send('keyed-main', {})
  await app.wait(200)
  expect(app.shows('id:keyed-main')).toBe(false)
  await app.host.send('reply', { reason: '没有权限' })
  await app.waitFor('text:没有权限')
  await app.host.send('keyed-main', {})
  await app.waitFor('id:keyed-main-confirm')
  await app.press('id:keyed-main-confirm')
  await app.waitFor('text:main calls child,main result main:false')
})

test('等接口时被同一窗口的另一个确认顶掉，焦点又去了别的窗口：失败提示仍出在原来的窗口', async () => {
  const app = await fixture()
  await app.press('id:ask-child')
  await app.press('id:ask-child-dialog-confirm')
  await app.waitFor('text:main calls child result -')
  await app.host.send('replace-child', {})
  await app.waitFor('id:next-child')
  await app.press('id:focus-main')
  await app.waitUntil(() => app.window('main').state()?.focused === true)
  await app.host.send('reply', { reason: '没有权限' })
  await app.waitFor('text:没有权限')
  await app.waitFor('text:main calls child result false')
  await app.wait(200)
  // 子窗口宽 540、主窗口宽 900：提示在哪个窗口居中，就是出在哪个窗口
  const toast = app.layout('id:toast')!
  expect(Math.round(toast.x + toast.width / 2)).toBe(270)
  expect(app.shows('id:next-child')).toBe(true)
})

test('一个窗口里弹了确认，另一个窗口的表格不丢键盘：切回去按回车，照样打开当前行', async () => {
  const app = await fixture()
  await app.press('id:table-child-table >> text:售后')
  await app.keyboard.press('down')
  await app.press('id:table-main-action-0-purge')
  await app.waitFor('id:purge-main')
  await app.wait(200)
  await app.keyboard.press('escape')
  await app.waitFor('id:purge-main', { state: 'gone' })
  // 普通无头里几个窗口共用一个焦点，按了主窗口，另一个窗口的表格就失焦（FINDINGS 339）；macOS 上各窗口记各自的
  if (!(await realPlatform(app))) return
  await app.host.send('activate-child', {})
  await app.waitUntil(() => app.window('child').state()?.focused === true)
  await app.wait(100)
  await app.keyboard.press('enter')
  await app.waitFor('text:main calls child-open-y result -')
})
