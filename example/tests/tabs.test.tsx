// covers: Tabs, TabPanel
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre-ui/testing'

const selectedOf = (app: Awaited<ReturnType<typeof openPage>>, selector: string) => app.accessibility(selector)?.selected ?? null

test('文档页签支持方向键切换，关闭后台页不切走，最后保留首页', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-files-first')
  await app.press('id:tabs-files-home')
  await app.keyboard.press('right')
  expect(selectedOf(app, 'id:tabs-files-first')).toBe(true)
  await app.keyboard.press('end')
  expect(selectedOf(app, 'id:tabs-files-second')).toBe(true)
  await app.press('id:tabs-files-first-close')
  await app.waitFor('id:tabs-files-first', { state: 'gone' })
  expect(selectedOf(app, 'id:tabs-files-second')).toBe(true)
  await app.press('id:tabs-files-second-close')
  expect(selectedOf(app, 'id:tabs-files-home')).toBe(true)
  expect(app.shows('id:tabs-files-home-close')).toBe(false)
})

test('拖动文档页签改变顺序，固定首页，拖动后台文档不会选中它', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-files-second')
  const home = 'id:tabs-files-home'
  const first = 'id:tabs-files-first'
  const second = 'id:tabs-files-second'
  const x = (id: string) => app.layout(id)!.x
  await app.drag(second, { x: -30 })
  expect(selectedOf(app, first)).toBe(true)
  expect(x(first)).toBeLessThan(x(second))
  await app.drag(second + '-close', first)
  expect(x(first)).toBeLessThan(x(second))
  await app.drag(second, home)
  await app.waitUntil(() => x(second) < x(first))
  expect(selectedOf(app, first)).toBe(true)
  await app.drag(home, first)
  expect(x(home)).toBeLessThan(x(second))
  await app.drag(second, first)
  await app.waitUntil(() => x(first) < x(second))
  expect(x(home)).toBeLessThan(x(first))
  await app.press(second)
  expect(selectedOf(app, second)).toBe(true)
  await app.press(first + '-close')
  expect(app.shows(first)).toBe(false)
})

test('聚焦文档后可用 Ctrl+Shift 加左右键调整顺序，普通方向键按新顺序切换', async () => {
  const app = await openPage('tabs')
  const first = 'id:tabs-files-first'
  const second = 'id:tabs-files-second'
  await app.waitFor(second)
  await app.press(first)
  await app.keyboard.press('ctrl+shift+right')
  expect(selectedOf(app, first)).toBe(true)
  expect(app.layout(first)!.x).toBeGreaterThan(app.layout(second)!.x)
  await app.keyboard.press('left')
  expect(selectedOf(app, second)).toBe(true)
})

test('文档首页随语言内容调整占宽，其他标签仍可切换', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-files-home')
  const width = () => app.layout('id:tabs-files-home')?.width ?? 0
  const initial = width()
  await app.press('id:gallery-locale-list')
  await app.press('text:English')
  await app.waitUntil(() => width() > initial)
  await app.press('id:tabs-files-second')
  expect(selectedOf(app, 'id:tabs-files-second')).toBe(true)
})

test('TabPanel：当前内容有页签名称，切走后不占布局，切回来保留输入', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-panels-note')
  expect(app.shows('role:tabpanel[客户资料]')).toBe(true)
  expect(app.shows('role:tabpanel[备注]')).toBe(false)
  await app.press('id:tabs-panels-note')
  await app.type('id:tabs-note-draft', '下午回电')
  await app.press('id:tabs-panels-profile')
  expect(app.shows('id:tabs-note-draft')).toBe(false)
  await app.press('id:tabs-panels-note')
  expect(app.shows('role:tabpanel[备注]')).toBe(true)
  expect(app.value('id:tabs-note-draft')).toBe('下午回电')
})

test('Tabs：tablist 语义，点一项切过去，栏高 40 / md 44', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-usage-profile')
  expect(app.accessibility('id:tabs-usage')?.role).toBe('tablist')
  expect(selectedOf(app, 'id:tabs-usage-profile')).toBe(true)
  await app.press('id:tabs-usage-trading')
  expect(selectedOf(app, 'id:tabs-usage-trading')).toBe(true)
  expect(selectedOf(app, 'id:tabs-usage-profile')).toBe(false)
  expect(app.texts()).toContain('交易流水')
  expect(app.layout('id:tabs-usage-bar')?.height).toBe(40)
  expect(app.layout('id:tabs-usage-trading')?.height).toBe(28)
  expect(app.layout('id:tabs-overflow-bar')?.height).toBe(44)
  expect(app.shows('id:tabs-usage-more')).toBe(false)
  // 指示条贴着页签组的底边画：组的底边和整条栏的底边重合，它才压在底线上，不叠成一条粗线
  const bottom = (id: string) => { const box = app.layout(`id:${id}`)!; return box.y + box.height }
  expect(bottom('tabs-usage')).toBe(bottom('tabs-usage-bar'))
})

test('Tabs：放不下的收进「更多」，从菜单选中的项换到可见末位', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-overflow-more')
  expect(app.shows('id:tabs-overflow-service')).toBe(false)
  const bar = app.layout('id:tabs-overflow-bar')!
  const more = app.layout('id:tabs-overflow-more')!
  expect(more.x + more.width).toBeLessThanOrEqual(bar.x + bar.width)
  await app.press('id:tabs-overflow-more')
  await app.wait(200)
  await app.keyboard.press('end')
  await app.keyboard.press('return')
  await app.waitFor('id:tabs-overflow-service')
  expect(selectedOf(app, 'id:tabs-overflow-service')).toBe(true)
  expect(app.texts()).toContain('服务')
  expect(app.shows('id:tabs-overflow-profile')).toBe(true)
  await shot(app, '.nsh/shots/tabs-overflow-light.png')
})

test('Tabs：整组一个 Tab 停点，← → 在可见项间切换，Home / End 到首尾', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-usage-profile')
  for (let i = 0; i < 3; i++) await app.keyboard.press('f6')
  await app.keyboard.press('tab')
  await app.keyboard.press('right')
  await app.waitUntil(() => selectedOf(app, 'id:tabs-usage-assets') === true)
  for (const key of ['down', 'up'] as const) {
    await app.keyboard.press(key)
    expect(selectedOf(app, 'id:tabs-usage-assets')).toBe(true)
  }
  await app.keyboard.press('end')
  await app.waitUntil(() => selectedOf(app, 'id:tabs-usage-service') === true)
  await app.keyboard.press('home')
  await app.waitUntil(() => selectedOf(app, 'id:tabs-usage-profile') === true)
  await app.keyboard.press('left')
  await app.waitUntil(() => selectedOf(app, 'id:tabs-usage-service') === true)
})

test('Tabs pill：项高 24、点选切换', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-pill-profile')
  expect(app.accessibility('id:tabs-pill')?.role).toBe('tablist')
  expect(selectedOf(app, 'id:tabs-pill-profile')).toBe(true)
  expect(app.layout('id:tabs-pill-profile')?.height).toBe(24)
  expect(app.layout('id:tabs-pill-bar')?.height).toBe(24)
  await app.press('id:tabs-pill-assets')
  expect(selectedOf(app, 'id:tabs-pill-assets')).toBe(true)
  expect(selectedOf(app, 'id:tabs-pill-profile')).toBe(false)
  expect(app.texts()).toContain('资产')
})

test('Tabs pill：放不下的收进「更多」，← → 与 Home / End 切换', async () => {
  const app = await openPage('tabs')
  await app.waitFor('id:tabs-pill-more')
  const bar = app.layout('id:tabs-pill-bar')!
  const more = app.layout('id:tabs-pill-more')!
  expect(more.x + more.width).toBeLessThanOrEqual(bar.x + bar.width)
  expect(more.height).toBe(24)
  expect(app.shows('id:tabs-pill-service')).toBe(false)
  for (let i = 0; i < 3; i++) await app.keyboard.press('f6')
  for (let i = 0; i < 7; i++) await app.keyboard.press("tab")
  await app.keyboard.press('right')
  await app.waitUntil(() => selectedOf(app, 'id:tabs-pill-assets') === true)
  await app.keyboard.press('home')
  await app.waitUntil(() => selectedOf(app, 'id:tabs-pill-profile') === true)
  await app.keyboard.press('end')
  await app.waitUntil(() => selectedOf(app, 'id:tabs-pill-profile') === false)
})

for (const platform of ['macos', 'ios'] as const) {
  test(`Tabs：${platform} 切换外观后沿用受控选中项与对应的读屏名`, async () => {
    const app = await open('./fixtures/tab-variants.tsx', { platform, width: 400, height: 480 })
    await app.waitFor('id:panel-member')
    expect(app.accessibility('id:panel-member')?.label).toBe('客户资料 2')
    await app.press('id:panel-note')
    await app.press('id:toggle')
    await app.waitFor('id:panel-selection')
    expect(app.shows('id:panel-bar')).toBe(false)
    expect(app.accessibility('id:panel')?.role).toBe('tablist')
    expect(app.accessibility('id:panel-note')?.selected).toBe(true)
    expect(app.accessibility('id:panel-member')?.label).toBe('客户资料')
    await app.press('id:panel-member')
    await app.press('id:toggle')
    await app.waitFor('id:panel-bar')
    expect(app.shows('id:panel-selection')).toBe(false)
    expect(app.accessibility('id:panel-member')?.selected).toBe(true)
    expect(app.accessibility('id:panel-member')?.label).toBe('客户资料 2')
  })
}
