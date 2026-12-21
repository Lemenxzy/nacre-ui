import { expect, open, test } from 'nsh/test'

test('theme contract reports the missing runtime token in both appearances', async () => {
  const app = await open('./fixtures/theme-contract.tsx', { platform: 'macos', width: 400, height: 280, colorScheme: 'light' })
  await app.waitFor('text:complete')
  await app.press('id:remove')
  expect(app.texts()).toContain('Error: Nacre UI theme (light): cssVars.light.tile-top')
  await app.setColorScheme('dark')
  await app.press('id:check')
  expect(app.texts()).toContain('Error: Nacre UI theme (dark): cssVars.dark.tile-top')
})
