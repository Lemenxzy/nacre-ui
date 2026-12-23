// covers: OverlayScope, ContextMenuHost, ToastHost
// 多窗口：确认框、右键菜单和提示显示在触发的窗口（测试选择器合并所有窗口，落在哪个窗口看遮罩铺满的尺寸：main 900、a 500、b 700）
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'
import { chooseContextMenuItem, closeContextMenu, onRealTarget, rightClickMenu } from 'nacre-ui/testing'

const WIDTH = { main: 900, a: 500, b: 700 }

async function start() {
  const app = await open('./fixtures/overlay-windows.tsx', { platform: 'macos', width: WIDTH.main, height: 600 })
  await app.waitFor('id:target-b')
  await app.wait(100)
  return app
}
const has = (app: App, entry: string) => app.waitUntil(() => (app.texts().find((text) => text.includes('=')) ?? '').split(' ').includes(entry))
const coverWidth = (app: App, id: string) => app.layout(`id:dialog-${id}-backdrop`)?.width

test('confirmDialog 盖住触发的窗口，两个窗口同时开着、各自回答', async () => {
  const app = await start()
  for (const id of ['a', 'main', 'b'] as const) {
    await app.press(`id:ask-${id}`)
    await app.waitFor(`id:dialog-${id}`)
    expect(coverWidth(app, id)).toBe(WIDTH[id])
  }
  await app.press('id:dialog-a-confirm')
  await has(app, 'a=yes')
  expect(app.shows('id:dialog-b')).toBe(true)
  expect(app.shows('id:dialog-main')).toBe(true)
  await app.press('id:dialog-b-cancel')
  await has(app, 'b=no')
  expect(app.shows('id:dialog-main')).toBe(true)
  await app.press('id:dialog-main-confirm')
  await has(app, 'main=yes')
})

test('Esc 只关聚焦窗口的确认框，不管哪个后弹', async () => {
  const app = await start()
  await app.press('id:ask-a')
  await app.waitFor('id:dialog-a')
  await app.press('id:ask-main')
  await app.waitFor('id:dialog-main')
  await app.wait(300)
  await app.rightClick('id:dialog-a')
  await app.wait(100)
  await app.keyboard.press('escape')
  await has(app, 'a=no')
  await app.wait(200)
  expect(app.shows('id:dialog-main')).toBe(true)
  await app.rightClick('id:dialog-main')
  await app.wait(100)
  await app.keyboard.press('escape')
  await has(app, 'main=no')
})

test('主窗口开着确认框时，在没有确认框的窗口按 Esc 不关它', async () => {
  const app = await start()
  await app.press('id:ask-main')
  await app.waitFor('id:dialog-main')
  await app.press('id:focus-a')
  await app.wait(300)
  await app.keyboard.press('escape')
  await app.wait(300)
  expect(app.shows('id:dialog-main')).toBe(true)
  await app.press('id:dialog-main-confirm')
  await has(app, 'main=yes')
})

test('Esc 只关聚焦窗口的气泡确认', async () => {
  const app = await start()
  // 真窗口里点另一个窗口就算点了气泡外面，两个气泡不会同时开着
  if (await onRealTarget(app)) return
  await app.press('id:near-a')
  await app.waitFor('id:at-a')
  await app.press('id:near-b')
  await app.waitFor('id:at-b')
  await app.rightClick('id:at-a')
  await app.wait(200)
  await app.keyboard.press('escape')
  await has(app, 'a=no')
  await app.wait(200)
  expect(app.shows('id:at-b')).toBe(true)
  await app.press('id:at-b-confirm')
  await has(app, 'b=yes')
})

test('窗口关闭：没回答的确认按取消，菜单的 Promise 完成，别的窗口不受影响', async () => {
  const app = await start()
  await app.press('id:ask-main')
  await app.waitFor('id:dialog-main')
  await app.press('id:ask-a')
  await app.waitFor('id:dialog-a')
  await app.window('a').pressClose()
  await has(app, 'a=no')
  expect(app.windowIds()).toEqual(['main', 'b'])
  expect(app.shows('id:dialog-main')).toBe(true)
  await rightClickMenu(app, 'id:target-b')
  await app.window('b').pressClose()
  await has(app, 'menu-b=closed')
  await app.press('id:dialog-main-confirm')
  await has(app, 'main=yes')
  await app.press('id:ask-main')
  await app.waitFor('id:dialog-main')
})

test('右键菜单和菜单里的气泡确认都在右键的窗口', async () => {
  const app = await start()
  for (const id of ['a', 'b', 'main']) {
    await rightClickMenu(app, `id:target-${id}`)
    await app.wait(300)
    await closeContextMenu(app)
    await has(app, `menu-${id}=closed`)
    await rightClickMenu(app, `id:target-${id}`)
    await chooseContextMenuItem(app, `remove ${id}`)
    await app.waitFor(`id:at-${id}`)
    await app.press(`id:at-${id}-confirm`)
    await has(app, `${id}=yes`)
  }
})

test('右键没聚焦的窗口：菜单弹在指针所在的窗口，并让它聚焦', async () => {
  const app = await start()
  await app.press('id:menu-of-a-main')
  await app.hover('id:target-a')
  expect(app.window('main').state()?.focused).toBe(true)
  await app.waitFor('text:pointer')
  await app.waitUntil(() => app.window('a').state()?.focused === true)
  await app.window('a').pressClose()
  await app.waitUntil(() => !app.shows('text:pointer'))
})

test('指针停在主窗口时右键另一个窗口：看之后聚焦的窗口，不看旧的指针位置', async () => {
  const app = await start()
  await app.press('id:focus-main')
  await app.hover('id:target-main')
  await rightClickMenu(app, 'id:target-b')
  await app.window('b').pressClose()
  await has(app, 'menu-b=closed')
})

test('异步之后才弹：默认落在当时聚焦的窗口；带上发起窗口的宿主就回到那里，那个窗口已关按取消', async () => {
  const app = await start()
  await app.press('id:later-a')
  await app.press('id:focus-b')
  await app.waitFor('id:dialog-a')
  expect(coverWidth(app, 'a')).toBe(WIDTH.b)
  await app.press('id:dialog-a-confirm')
  await has(app, 'a=yes')
  await app.press('id:later-own-a')
  await app.press('id:focus-b')
  await app.waitFor('id:dialog-a')
  expect(coverWidth(app, 'a')).toBe(WIDTH.a)
  await app.press('id:dialog-a-cancel')
  await has(app, 'a=no')
  await app.press('id:later-own-b')
  await app.window('b').pressClose()
  await has(app, 'b=no')
  expect(app.shows('id:dialog-b')).toBe(false)
})

test("window: 'main' 总在主窗口；子窗口全关后回到主窗口", async () => {
  const app = await start()
  await app.press('id:main-a')
  await app.waitFor('id:dialog-app')
  expect(coverWidth(app, 'app')).toBe(WIDTH.main)
  await app.press('id:dialog-app-confirm')
  await has(app, 'app=yes')
  await app.press('id:close-a')
  await app.press('id:close-b')
  await app.waitUntil(() => app.windowIds().length === 1)
  await app.press('id:ask-main')
  await app.waitFor('id:dialog-main')
  expect(coverWidth(app, 'main')).toBe(WIDTH.main)
})

test('提示在触发的窗口；窗口关闭后没收起的移到主窗口', async () => {
  const app = await start()
  const center = () => {
    const box = app.layout('id:toast')!
    return Math.round(box.x + box.width / 2)
  }
  await app.press('id:toast-a')
  await app.waitFor('text:toast a')
  await app.wait(250)
  expect(app.count('id:toast')).toBe(1)
  expect(center()).toBe(WIDTH.a / 2)
  await app.press('id:close-a')
  await app.waitUntil(() => app.windowIds().length === 2)
  await app.waitFor('text:toast a')
  await app.wait(250)
  expect(center()).toBe(WIDTH.main / 2)
})
