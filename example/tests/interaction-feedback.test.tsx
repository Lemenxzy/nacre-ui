import { expect, open, test } from './app'
import { shotOf } from './shotOf'

test('Segmented 重新激活当前页签只保持焦点，切到另一项只通知一次', async () => {
  const app = await open('./fixtures/interaction-feedback.tsx', { platform: 'macos', width: 480, height: 320 })
  await app.press('id:scope-all')
  expect(app.texts()).toContain('0')
  await app.press('id:scope-mine')
  await app.press('id:scope-mine')
  expect(app.texts()).toContain('1')
  expect(app.accessibility('id:scope-mine')?.selected).toBe(true)
  await shotOf(app, '/tmp/loc-sync/nacre-review/interaction-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/nacre-review/interaction-dark.png')
})

test('CopyButton 只在有内容时可操作，清空时撤销成功态', async () => {
  const app = await open('./fixtures/interaction-feedback.tsx', { platform: 'macos', width: 480, height: 320 })
  expect(app.accessibility('id:copy')?.disabled).toBe(true)
  await app.press('id:toggle')
  await app.press('id:copy')
  await app.waitUntil(() => app.accessibility('id:copy')?.label === '已复制')
  expect(app.clipboard()).toBe('C123')
  await app.press('id:toggle')
  expect(app.accessibility('id:copy')?.disabled).toBe(true)
  expect(app.accessibility('id:copy')?.label).toBe('复制')
})
