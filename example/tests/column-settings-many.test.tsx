// covers: ColumnSettingsButton
import { expect, open, test } from './app'

test('ColumnSettings 列很多：清单区限高在内部滚动，行高与底部按钮仍在面板内', async () => {
  const app = await open('./fixtures/column-settings-many.tsx', { platform: 'macos', colorScheme: 'light', width: 600, height: 800 })
  await app.press('id:column-settings')
  await app.waitFor('id:column-settings-panel')
  const list = app.layout('id:column-settings-list')!
  const panel = app.layout('id:column-settings-panel')!
  const done = app.layout('id:column-settings-save')!
  const density = app.layout('id:column-settings-density')!
  expect(list.height).toBeLessThanOrEqual(336)
  expect(list.height).toBeGreaterThan(200)
  expect(done.y + done.height).toBeLessThanOrEqual(panel.y + panel.height + 1)
  expect(done.y).toBeGreaterThanOrEqual(panel.y)
  expect(density.y + density.height).toBeLessThanOrEqual(done.y)
  expect(density.height).toBeLessThanOrEqual(28)
  await app.window('main').screenshot('.nsh/shots/column-settings-many-light.png').catch(() => new Uint8Array())
  await app.setColorScheme('dark')
  await app.window('main').screenshot('.nsh/shots/column-settings-many-dark.png').catch(() => new Uint8Array())
})
