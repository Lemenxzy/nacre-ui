// covers: Tabs
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre-ui/testing'

const selectedOf = (app: Awaited<ReturnType<typeof openPage>>, selector: string) => app.accessibility(selector)?.selected ?? null

test('Tabs rail：点一项切过去；collapsible 时再点当前项收起、再点任一项打开', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:rail-tabs-usage-member')
  expect(app.accessibility('id:rail-tabs-usage')?.role).toBe('tablist')
  expect(app.accessibility('id:rail-tabs-usage-member')?.label).toBe('客户资料')
  expect(selectedOf(app, 'id:rail-tabs-usage-member')).toBe(true)
  await app.press('id:rail-tabs-usage-note')
  expect(selectedOf(app, 'id:rail-tabs-usage-note')).toBe(true)
  expect(selectedOf(app, 'id:rail-tabs-usage-member')).toBe(false)
  expect(app.texts()).toContain('服务小记')
  // 再点当前项：收起，没有当前项
  await app.press('id:rail-tabs-usage-note')
  await app.waitUntil(() => !app.accessibility('id:rail-tabs-usage-panel'))
  for (const v of ['member', 'copilot', 'note', 'quickReply']) expect(selectedOf(app, `id:rail-tabs-usage-${v}`)).toBe(false)
  await app.press('id:rail-tabs-usage-copilot')
  expect(selectedOf(app, 'id:rail-tabs-usage-copilot')).toBe(true)
  expect(app.texts()).toContain('智能回答')
})

test('Tabs rail：不给 collapsible 时再点当前项不变；横排同一份值', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:rail-tabs-fixed-copilot')
  await app.press('id:rail-tabs-fixed-copilot')
  expect(selectedOf(app, 'id:rail-tabs-fixed-copilot')).toBe(true)
  await app.press('id:rail-tabs-row-quickReply')
  expect(selectedOf(app, 'id:rail-tabs-fixed-quickReply')).toBe(true)
  expect(selectedOf(app, 'id:rail-tabs-row-quickReply')).toBe(true)
})

test('Tabs rail：整组一个 Tab 停点，↑↓ 在项间移动并切过去，Home / End 到首尾；回车按当前项收起', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:rail-tabs-usage-member')
  await app.press('id:rail-tabs-usage-copilot')
  await app.press('id:rail-tabs-usage-member')
  await app.keyboard.press('down')
  await app.waitUntil(() => selectedOf(app, 'id:rail-tabs-usage-copilot') === true)
  await app.keyboard.press('end')
  await app.waitUntil(() => selectedOf(app, 'id:rail-tabs-usage-quickReply') === true)
  await app.keyboard.press('up')
  await app.waitUntil(() => selectedOf(app, 'id:rail-tabs-usage-note') === true)
  await app.keyboard.press('home')
  await app.waitUntil(() => selectedOf(app, 'id:rail-tabs-usage-member') === true)
  // 竖排时 ←→ 不归它；方向键也不会把当前项收起
  await app.keyboard.press('right')
  await app.wait(50)
  expect(selectedOf(app, 'id:rail-tabs-usage-member')).toBe(true)
  expect(app.texts()).toContain('客户资料')
  // 回车按当前项：collapsible 时收起
  await app.keyboard.press('enter')
  await app.waitUntil(() => !app.accessibility('id:rail-tabs-usage-panel'))
  // Tab 一次就离开这一组：↓ 不再切它
  await app.keyboard.press('tab')
  await app.keyboard.press('down')
  await app.wait(50)
  for (const v of ['member', 'copilot', 'note', 'quickReply']) expect(selectedOf(app, `id:rail-tabs-usage-${v}`)).toBe(false)
})

test('Tabs rail：恰好七格不占用更多位，少一点才溢出，选中的工具随窗口恢复', async () => {
  const full = 7 * 28 + 6 * 4
  const app = await open('./fixtures/rail-overflow.tsx', { platform: 'macos', width: full, height: 320 })
  await app.waitFor('id:tools-bell')
  expect(app.shows('id:tools-more')).toBe(false)
  await app.setViewport(full - 1, 320)
  await app.waitFor('id:tools-more')
  expect(app.shows('id:tools-bell')).toBe(false)
  await app.press('id:tools-more')
  await app.waitFor('text:bell')
  expect(app.shows('text:mail')).toBe(true)
  expect(app.shows('text:user')).toBe(false)
  await app.press('text:bell')
  await app.waitUntil(() => selectedOf(app, 'id:tools-bell') === true)
  const edge = app.layout('id:tools-more')!
  const bell = app.layout('id:tools-bell')!
  expect(bell.x + bell.width <= edge.x && edge.x + edge.width < full).toBe(true)
  await app.setViewport(full, 320)
  await app.waitFor('id:tools-more', { state: 'gone' })
  expect(app.shows('id:tools-mail')).toBe(true)
  expect(selectedOf(app, 'id:tools-bell')).toBe(true)
  await app.press('id:tools-bell')
  await app.keyboard.press('left')
  await app.waitUntil(() => selectedOf(app, 'id:tools-mail') === true)
  await app.setViewport(40, 320)
  await app.waitFor('id:tools-more')
  expect(app.shows('id:tools-mail')).toBe(false)
  await app.setViewport(full, 320)
  await app.waitFor('id:tools-mail')
  expect(selectedOf(app, 'id:tools-mail')).toBe(true)
})

test('Tabs rail：截图（浅 / 深）', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:example-TabsRail')
  await app.press('id:rail-tabs-usage-copilot')
  await app.scroll('id:example-TabsRail', 300)
  await shot(app, '.nsh/shots/rail-tabs-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shot(app, '.nsh/shots/rail-tabs-dark.png')
})
