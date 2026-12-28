// covers: Tabs, DockTabs, DockIconTab
// 页签上的提示：跟着页签走，收进「更多」也看得到、读得到；处理完、数到 0 就没有；不给时和原来一样
import { expect, open, test } from 'nsh/test'
import { shot } from 'nacre-ui/testing'

const page = (params: Record<string, unknown> = {}, platform: 'macos' | 'ios' = 'macos') =>
  open('./fixtures/tab-badge.tsx', { platform, colorScheme: 'light', width: 640, height: 480, host: { params } })
type App = Awaited<ReturnType<typeof page>>
const label = (app: App, id: string) => app.accessibility(id)?.label
const right = (app: App, id: string) => { const box = app.layout(id)!; return box.x + box.width }

test('图标页签：点在图标右上角，竖排、横排、面板组的页签栏位置一样；读屏名后面跟着提示；没给的没有', async () => {
  const app = await page()
  await app.waitFor('id:rail-assistant-badge')
  const offset = (tab: string) => { const dot = app.layout(`id:${tab}-badge`)!; const box = app.layout(`id:${tab}`)!; return { x: Math.round(dot.x - (box.x + box.width / 2)), size: dot.width } }
  expect(offset('row-assistant')).toEqual({ x: 4, size: 6 })
  expect(offset('dock-assistant')).toEqual({ x: 4, size: 6 })
  expect(offset('rail-assistant')).toEqual({ x: 5, size: 6 })
  for (const tab of ['rail-assistant', 'row-assistant', 'dock-assistant']) expect(label(app, `id:${tab}`)).toBe('AI 助手，等你确认')
  expect(label(app, 'id:rail-ticket')).toBe('工单，3 条未读')
  expect(label(app, 'id:rail-member')).toBe('客户资料')
  expect(app.shows('id:rail-member-badge')).toBe(false)
  // 连体页签整枚的读屏名里也有
  expect(label(app, 'id:dock-group-ai')).toBe('智能回答 + AI 助手，等你确认')
  // 悬停提示说明点的是什么
  await app.hover('id:rail-assistant')
  await app.waitFor('text:AI 助手，等你确认')
})

test('处理完点就没有了，数到 0 也没有；读屏名跟着变回去', async () => {
  const app = await page()
  await app.waitFor('id:rail-assistant-badge')
  await app.press('id:done')
  for (const tab of ['rail-assistant', 'row-assistant', 'dock-assistant', 'line-assistant']) expect(app.shows(`id:${tab}-badge`)).toBe(false)
  expect(label(app, 'id:rail-assistant')).toBe('AI 助手')
  expect(app.shows('id:rail-ticket-badge')).toBe(true)
  await app.press('id:read')
  await app.waitFor('id:rail-ticket-badge', { state: 'gone' })
  await app.waitFor('id:line-ticket-badge', { state: 'gone' })
  expect(label(app, 'id:rail-ticket')).toBe('工单')
  expect(label(app, 'id:line-ticket')).toBe('工单 40')
})

test('文字页签：点或数字跟在名称后面，原来的计数还在前面；读屏先念计数再念提示', async () => {
  const app = await page()
  await app.waitFor('id:line-assistant-badge')
  for (const bar of ['line', 'pill']) {
    expect(app.layout(`id:${bar}-assistant-badge`)!.x).toBeGreaterThan(right(app, `id:${bar}-assistant >> text:跟进登记`))
    expect(label(app, `id:${bar}-assistant`)).toBe('跟进登记，等你确认')
    expect(app.layout(`id:${bar}-ticket-badge`)!.x).toBeGreaterThan(right(app, `id:${bar}-ticket >> text:40`))
    expect(label(app, `id:${bar}-ticket`)).toBe('工单 40，3 条未读')
    expect(label(app, `id:${bar}-member`)).toBe('客户资料 12')
  }
})

test('图标页签放不下：带提示的收进「更多」，按钮上有点、读得出是哪一项；菜单里那一行写着提示的是什么；选回来点又在页签上', async () => {
  const app = await page({ width: 92 })
  await app.waitFor('id:row-more')
  expect(app.shows('id:row-assistant')).toBe(false)
  expect(label(app, 'id:row-more')).toBe('更多工具，AI 助手，等你确认，工单，3 条未读')
  await app.press('id:row-more')
  await app.waitFor('label:AI 助手，等你确认 >> text:等你确认')
  await app.press('role:menuitem >> text:AI 助手')
  await app.waitFor('id:row-assistant-badge')
  expect(label(app, 'id:row-more')).toBe('更多工具，工单，3 条未读')
  await app.press('id:done')
  await app.press('id:read')
  await app.waitUntil(() => label(app, 'id:row-more') === '更多工具')
})

test('文字页签放不下：「更多」后面有点，菜单里那一行写着提示的是什么', async () => {
  const app = await page({ width: 240 })
  await app.waitFor('id:line-more-badge')
  expect(app.shows('id:line-ticket')).toBe(false)
  expect(label(app, 'id:line-more')).toContain('工单，3 条未读')
  await app.press('id:line-more')
  await app.waitFor('role:menuitem >> text:3 条未读')
  await app.keyboard.press('escape')
  await app.waitFor('role:menuitem >> text:3 条未读', { state: 'gone' })
  await app.press('id:done')
  await app.press('id:read')
  await app.waitFor('id:line-more-badge', { state: 'gone' })
})

test('提示来了放不下就收进「更多」；处理完又放得下，页签自己回来', async () => {
  // 五个页签带提示比不带宽 38：取中间的宽度，带着放不下、不带放得下
  const probe = await page({ quiet: true })
  await probe.waitFor('id:line-ticket')
  const wide = Math.ceil(right(probe, 'id:line-ticket') - probe.layout('id:line-member')!.x)
  const app = await page({ width: wide + 6 })
  await app.waitFor('id:line-more')
  expect(app.shows('id:line-ticket')).toBe(false)
  await app.press('id:done')
  await app.press('id:read')
  await app.waitFor('id:line-ticket')
  await app.waitFor('id:line-more', { state: 'gone' })
})

test('面板拖成独立页签，点跟着走', async () => {
  const app = await page()
  await app.waitFor('id:dock-assistant-badge')
  const before = app.layout('id:dock-assistant')!
  await app.drag('id:dock-assistant', 'id:dock-ticket')
  await app.waitUntil(() => app.layout('id:dock-assistant')!.x !== before.x)
  const dot = app.layout('id:dock-assistant-badge')!
  const box = app.layout('id:dock-assistant')!
  expect(dot.x).toBeGreaterThan(box.x)
  expect(dot.x + dot.width).toBeLessThanOrEqual(box.x + box.width)
})

test('手机：文字页签横向滚动，点跟在名称后面，读屏名带上提示', async () => {
  const app = await page({}, 'ios')
  await app.waitFor('id:line-assistant-badge')
  expect(app.shows('id:line-more')).toBe(false)
  expect(app.layout('id:line-assistant-badge')!.x).toBeGreaterThan(right(app, 'id:line-assistant >> text:跟进登记'))
  expect(label(app, 'id:line-assistant')).toBe('跟进登记，等你确认')
})

test('截图：都放得下、放不下、带点的选中、「更多」打开（浅 / 深）', async () => {
  for (const [name, params] of [['', {}], ['narrow-', { width: 92 }]] as const) {
    const app = await page(params)
    await app.waitFor('id:rail-assistant-badge')
    for (const scheme of ['light', 'dark'] as const) await shot(app, `.nsh/shots/tab-badge-${name}${scheme}.png`)
    await app.press('id:rail-assistant')
    await app.waitFor('text:assistant')
    if (name) { await app.press('id:line-more'); await app.waitFor('role:menuitem >> text:3 条未读') }
    for (const scheme of ['light', 'dark'] as const) await shot(app, `.nsh/shots/tab-badge-${name}selected-${scheme}.png`)
  }
})
