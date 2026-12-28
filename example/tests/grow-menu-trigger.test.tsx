// covers: GrowMenuTrigger
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
test('GrowMenuTrigger 自定义内容与收起行、Esc 归焦', async () => {
  const app = await openPage('grow-menu')
  await app.waitFor('id:status-trigger')
  expect(app.accessibility('id:status-trigger')?.label).toBe('切换状态，在线 02:15')
  await app.press('id:status-trigger')
  await app.waitFor('id:status-close')
  await app.press('id:status-close')
  await app.waitUntil(() => !app.shows('id:status-panel'))
  await app.keyboard.press('enter')
  await app.waitFor('id:status-close')
  await app.keyboard.press('escape')
  await app.waitUntil(() => !app.shows('id:status-panel'))
  await app.keyboard.press('space')
  await app.waitFor('id:status-close')
  for (const status of ['休息', '在线']) {
    await app.press('id:status-panel >> text:' + status)
    await app.waitFor('id:status-panel', { state: 'gone' })
    expect(app.accessibility('id:status-trigger')?.label).toBe(`切换状态，${status} 00:00`)
    expect(app.shows('id:status-trigger >> text:' + status)).toBe(true)
    expect(app.shows('id:status-trigger >> text:00:00')).toBe(true)
    if (status === '休息') {
      await app.keyboard.press('space')
      await app.waitFor('id:status-close')
    }
  }
})
