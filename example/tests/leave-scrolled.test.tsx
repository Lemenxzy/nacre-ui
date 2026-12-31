// covers: Popover, FloatingLayer, GrowMenu, Drawer, ScrollArea
import { expect, open, test } from './app'

/**
 * 收起后焦点还给打开它的按钮，按钮滚出了画面的话，焦点一过去页面就滚回那里（FINDINGS 504）。
 * 点空白处收起的人正看着别处，页面不许动；按 Esc 的照旧还。无头里放焦点不滚页面，靠回车按没按到按钮看焦点在不在它上面
 */
const LAYERS = { popover: 'Popover', plain: 'Popover（触发器写成元素）', float: 'FloatingLayer', grow: 'GrowMenu', drawer: 'Drawer' }

async function openScrolled(kind: keyof typeof LAYERS, to: number) {
  const app = await open('./fixtures/leave-scrolled.tsx', { platform: 'macos', width: 900, height: 500, storage: { kind }, host: {} })
  await app.waitFor('id:go')
  await app.press('id:go')
  await app.waitFor('id:layer')
  await app.wait(300)
  // 悬浮面板打开时不挪焦点，没进去过的收起也不还
  if (kind === 'float') await app.host.send('enter')
  await app.host.send('to', to)
  await app.wait(200)
  return app
}
type Page = Awaited<ReturnType<typeof openScrolled>>
/** 收完以后页面滚到哪；按一下回车，浮层有没有又打开。又打开就是焦点回到了按钮上 */
const after = async (app: Page) => {
  await app.waitFor('id:layer', { state: 'gone' })
  await app.wait(600)
  const at = app.texts('id:at').join('')
  await app.keyboard.press('return')
  await app.wait(300)
  return [at, app.shows('id:layer')]
}

for (const kind of ['popover', 'plain', 'float', 'grow', 'drawer'] as const) {
  test(`${LAYERS[kind]}：打开它的按钮滚出了画面，点空白处收起，页面不动；按 Esc 收起，焦点照旧回到按钮`, async () => {
    const away = await openScrolled(kind, 700)
    await away.press('id:blank')
    expect(await after(away)).toEqual(['700', false])
    const app = await openScrolled(kind, 700)
    await app.keyboard.press('escape')
    expect((await after(app))[1]).toBe(true)
  })

  test(`${LAYERS[kind]}：页面滚过一点、打开它的按钮还看得见，点空白处收起，焦点照样回到按钮`, async () => {
    const app = await openScrolled(kind, 10)
    await app.press('id:blank')
    expect((await after(app))[1]).toBe(true)
  })
}

// 按钮还在窗口里，只是滚到了工具栏底下，也看不见
for (const kind of ['popover', 'plain'] as const) {
  test(`${LAYERS[kind]}：打开它的按钮滚到了工具栏底下，点空白处收起，页面不动`, async () => {
    const app = await openScrolled(kind, 50)
    await app.press('id:blank')
    expect(await after(app)).toEqual(['50', false])
  })
}

test('Popover：从没打开过的，卸掉时不把焦点放到触发器上', async () => {
  const app = await open('./fixtures/leave-scrolled.tsx', { platform: 'macos', width: 900, height: 500, storage: { kind: 'float' }, host: {} })
  await app.waitFor('id:go')
  await app.host.send('apart')
  await app.wait(150)
  await app.host.send('apart')
  await app.wait(150)
  await app.keyboard.press('return')
  await app.wait(300)
  expect(app.shows('id:layer')).toBe(false)
})
