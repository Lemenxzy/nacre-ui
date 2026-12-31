import { expect, open, test } from './app'

// 转圈进场再等画面停下，夹具的 300 毫秒就过去了。停住时钟连按，再让加载结束
const start = async () => {
  const app = await open('./fixtures/button-loading-focus.tsx', { platform: 'macos', width: 320, height: 200, clock: {} })
  await app.waitFor('id:save')
  app.clock!.pause()
  const finish = async (id: string) => {
    await app.clock!.runFor(300)
    expect(app.accessibility(id)?.busy).toBe(false)
  }
  return { app, finish }
}

// 加载中只报 busy、不设 disabled：键盘焦点留在按钮上，加载中连按只触发一次，做完直接再按还落在这个按钮上
test('Button、IconButton 加载中焦点不掉，连按只触发一次', async () => {
  const { app, finish } = await start()
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(app.accessibility('id:save')?.busy).toBe(true)
  expect(app.enabled('id:save')).toBe(true)
  await app.keyboard.press('enter')
  await app.keyboard.press('space')
  expect(app.texts()).toContain('save=1 refresh=0')
  await finish('id:save')
  await app.keyboard.press('enter')
  await app.waitFor('text:save=2 refresh=0')

  await finish('id:save')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(app.accessibility('id:refresh')?.busy).toBe(true)
  expect(app.enabled('id:refresh')).toBe(true)
  await app.keyboard.press('enter')
  expect(app.texts()).toContain('save=2 refresh=1')
  await finish('id:refresh')
  await app.keyboard.press('enter')
  await app.waitFor('text:save=2 refresh=2')
})

// 工作台里约 60 处按钮同时传 loading 和 disabled；禁用的控件拿不住键盘焦点，所以按加载算
test('Button 同时传 loading 和 disabled：焦点不掉，加载中不重复触发', async () => {
  const { app, finish } = await start()
  for (let i = 0; i < 3; i++) await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(app.accessibility('id:both')?.busy).toBe(true)
  await app.keyboard.press('enter')
  expect(app.texts()).toContain('both=1')
  await finish('id:both')
  await app.keyboard.press('enter')
  await app.waitFor('text:both=2')
})
