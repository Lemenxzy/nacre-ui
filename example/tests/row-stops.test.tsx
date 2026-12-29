// covers: BarList, ComboChart
// 一组能点的行在 Tab 顺序里只占一站，组里用方向键走（组件标准 8.3）。普通无头里 Tab 不经过按键表，
// 要带 `--target macos`（可加 `--headless`）
import { expect, open, test } from './app'
import type { App } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const start = async () => {
  const app = await open('./fixtures/row-stops.tsx', { platform: 'macos', width: 420, height: 720 })
  await app.waitFor('id:chart-legend-s0')
  await app.wait(700)
  return (await realPlatform(app)) ? app : null
}
const keys = async (app: App, ...list: string[]) => {
  for (const key of list) await app.keyboard.press(key)
  await app.wait(80)
}
const opened = async (app: App, ...list: string[]) => {
  await keys(app, ...list, 'enter')
  return app.texts('id:opened')[0]
}

test('横条：上下键一行一行走，Home、End 到头尾，按一下 Tab 就到下一份；往回走停在上次那一行', async () => {
  const app = await start()
  if (!app) return
  expect(await opened(app, 'tab', 'tab')).toBe('横条1')
  expect(await opened(app, 'down')).toBe('横条2')
  expect(await opened(app, 'end')).toBe('横条3')
  // 到底了再按不绕回去
  expect(await opened(app, 'down')).toBe('横条3')
  expect(await opened(app, 'home')).toBe('横条1')
  expect(await opened(app, 'down')).toBe('横条2')
  expect(await opened(app, 'tab')).toBe('目标1')
  expect(await opened(app, 'down')).toBe('目标2')
  expect(await opened(app, 'shift+tab')).toBe('横条2')
  expect(await opened(app, 'shift+tab')).toBe('前')
})

test('图例：左右、上下键都能走，空格开关；按一下 Tab 到图上，再按一下就出去', async () => {
  const app = await start()
  if (!app) return
  const on = () => ['s0', 's1', 's2'].map((key) => app.accessibility(`id:chart-legend-${key}`)?.checked)
  await keys(app, 'tab', 'tab', 'tab', 'tab', 'space')
  expect(on()).toEqual(['false', 'true', 'true'])
  await keys(app, 'right', 'down', 'space')
  expect(on()).toEqual(['false', 'true', 'false'])
  await keys(app, 'left', 'up', 'space')
  expect(on()).toEqual(['true', 'true', 'false'])
  expect(await opened(app, 'tab', 'tab')).toBe('后')
})
