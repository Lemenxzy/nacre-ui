// covers: Dock, DockIconTab, Sidebar, SidebarGroup, SidebarItem, SidebarAccount, SidebarStatusEntry, GrowMenuTrigger, GrowMenuFooter, Tabs, TabPanel, TouchAction
// 导航这一组按组件标准改名的属性：弃用的旧名仍然有效，和新名同时给时听新名的
import { expect, open, test } from 'nsh/test'

const openFixture = async () => {
  const app = await open('./fixtures/prop-aliases-nav.tsx', { platform: 'macos', width: 1580, height: 760 })
  await app.waitFor('id:item-md')
  return app
}
type App = Awaited<ReturnType<typeof openFixture>>
const size = (app: App, id: string) => { const box = app.layout(`id:${id}`)!; return [box.width, box.height] }

test('Sidebar：rail、collapsed 等同 variant 的 rail、collapsed；variant 说展开就展开', async () => {
  const app = await openFixture()
  expect(size(app, 'rail-old')).toEqual(size(app, 'rail-new'))
  expect(size(app, 'rail-old-item')).toEqual(size(app, 'rail-new-item'))
  expect(size(app, 'narrow-old')).toEqual(size(app, 'narrow-new'))
  expect(size(app, 'narrow-old-item')).toEqual(size(app, 'narrow-new-item'))
  expect(app.layout('id:both-item')!.width).toBeGreaterThan(100)
})

test('Sidebar：collapsed 加 collapsedAs="hidden" 等同 variant 的 hidden，整栏收掉；没收起时 collapsedAs 不起作用', async () => {
  const app = await openFixture()
  for (const id of ['hidden-new', 'hidden-old']) {
    expect(app.layout(`id:${id}`)?.width ?? 0).toBe(0)
    expect(app.shows(`id:${id}-item`)).toBe(false)
  }
  expect(app.layout('id:hidden-open-item')!.width).toBeGreaterThan(100)
})

test('SidebarGroup、SidebarItem：collapsed 收成图标，variant 优先；size 的 default 等同 md', async () => {
  const app = await openFixture()
  expect(size(app, 'item-old')).toEqual([32, 32])
  expect(app.texts('id:group-old').includes('旧组')).toBe(false)
  expect(app.layout('id:item-both')!.width).toBeGreaterThan(100)
  expect(size(app, 'item-default')).toEqual(size(app, 'item-md'))
})

test('SidebarAccount：collapsed 收成一个头像；rail、width 给了也不影响；statusTone 的 muted 等同 neutral', async () => {
  const app = await openFixture()
  expect(size(app, 'account-old')).toEqual(size(app, 'account-new'))
  expect(app.layout('id:account-narrow')!.width).toBe(32)
  expect(app.spanStyle('text:挂起着').color).toBe(app.spanStyle('text:挂起中').color)
})

test('SidebarStatusEntry：title 是看得见的名字、label 当读屏名；旧的 collapsed、tone 仍收成对应的样子', async () => {
  const app = await openFixture()
  expect(size(app, 'entry-old')).toEqual(size(app, 'entry-new'))
  expect(app.accessibility('id:entry-old')?.label).toBe('电话，在线')
  const fill = (id: string) => app.viewStyle(`id:${id}-surface`)?.backgroundColor
  expect(fill('entry-ringing-old')).toBe(fill('entry-ringing'))
  expect(fill('entry-solid-old')).toBe(fill('entry-solid'))
  expect(fill('entry-solid')).not.toBe(fill('entry-ringing'))
})

test('GrowMenuTrigger、GrowMenuFooter：footer 等同 variant 的 footer；subtitleTone 的 muted 等同 neutral', async () => {
  const app = await openFixture()
  expect(size(app, 'footer-old')).toEqual(size(app, 'footer-new'))
  expect(app.spanStyle('text:小休着').color).toBe(app.spanStyle('text:小休中').color)
})

test('GrowMenuTrigger、TouchAction：label 当读屏名，accessibilityLabel 优先', async () => {
  const app = await openFixture()
  expect(app.accessibility('id:footer-old')?.label).toBe('收起，旧名')
  expect(app.accessibility('id:footer-new')?.label).toBe('收起，新名')
  expect(app.accessibility('id:action-old')?.label).toBe('返回，旧名')
  expect(app.accessibility('id:action-new')?.label).toBe('返回，新名')
})

test('Dock：compact 并成一组，variant 优先；DockIconTab 的 label 当读屏名，accessibilityLabel 优先', async () => {
  const app = await openFixture()
  await app.waitFor('id:both-b')
  // 并成一组时两个页签挨着，分栏时第二个页签在右边那一栏
  const apart = (name: string) => app.layout(`id:${name}-b`)!.x - app.layout(`id:${name}-a`)!.x
  expect(apart('new')).toBeLessThan(60)
  expect(apart('old')).toBe(apart('new'))
  expect(apart('both')).toBeGreaterThan(100)
  expect(app.accessibility('id:old-a')?.label).toBe('旧名 a')
  expect(app.accessibility('id:new-a')?.label).toBe('新名 a')
})

test('Tabs rail：size 的 default 等同 md，compact 等同 sm，size 优先；TabPanel 的 active 等同 selected', async () => {
  const app = await openFixture()
  expect(size(app, 'tabs-md-info')).toEqual([52, 46])
  expect(size(app, 'tabs-default-info')).toEqual([52, 46])
  expect(size(app, 'tabs-sm-info')).toEqual([28, 28])
  expect(size(app, 'tabs-compact-info')).toEqual([28, 28])
  expect(size(app, 'tabs-size-wins-info')).toEqual([52, 46])
  expect(app.shows('新名的内容')).toBe(true)
  expect(app.shows('旧名的内容')).toBe(true)
  expect(app.shows('藏起的内容')).toBe(false)
})
