import { expect, open, test } from 'nsh/test'
import { shot } from 'nacre-ui/testing'
import theme from 'nacre-ui/theme.json'
import preset from 'nacre-ui/tailwind.json'

test('path installation renders core, chat, call and both icon styles', async () => {
  const app = await open('./App.tsx', { platform: 'macos', width: 420, height: 450 })
  await app.waitFor('text:Message received')
  expect(app.texts()).toContain('Support')
  expect(app.texts()).toContain(theme.cssVars.light.primary)
  expect(app.texts()).toContain(String(preset.radius.sm))
  expect(app.texts()).toContain('24 × 24')
  await app.waitFor('text:uniform')
  await shot(app, '.nsh/shots/consumer-light.png')
  await app.press('id:switch')
  await app.waitFor('text:variable')
  await shot(app, '.nsh/shots/consumer-dark.png')
})
