import { expect, open, test } from './app'

test('theme contract reports the missing runtime token in both appearances', async () => {
  const app = await open('./fixtures/theme-contract.tsx', { platform: 'macos', width: 400, height: 280, colorScheme: 'light' })
  await app.waitFor('text:complete')
  await app.press('id:remove')
  expect(app.texts()).toContain('Error: Nacre UI theme (light): cssVars.light.tile-top')
  await app.setColorScheme('dark')
  await app.press('id:check')
  expect(app.texts()).toContain('Error: Nacre UI theme (dark): cssVars.dark.tile-top')
})

test('旧主题整组缺省时沿用自定危险色，部分缺失时给出缺项', async () => {
  const app = await open('./fixtures/theme-contract.tsx', { platform: 'macos', width: 460, height: 360, colorScheme: 'light' })
  for (const mode of ['light', 'dark'] as const) {
    await app.setColorScheme(mode)
    await app.press('id:legacy')
    await app.waitFor('text:complete')
    expect(app.spanStyle('id:danger >> text:Delete')!.color).toBe('#991234ff')
    await app.press('id:partial')
    expect(app.texts()).toContain(`Error: Nacre UI theme (${mode}): cssVars.${mode}.danger-action-deep`)
  }
})
