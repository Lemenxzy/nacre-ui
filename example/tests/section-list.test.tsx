// covers: SectionList
import { closeContextMenu, contextMenuEntries, rightClickMenu } from 'nacre-ui/testing'
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('SectionList：按天插组头；点行打开、↑↓ 换打开的那条；组尾多留 12；滚过才吸顶带投影，回到原位就不画', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListSections')
  await app.waitFor('id:sections-section-今天')
  expect(app.accessibility('id:sections-section-今天')?.role).toBe('header')
  expect(app.accessibility('id:sections-m0')?.selected).toBe(true)

  await app.press('id:sections-m2')
  expect(app.accessibility('id:sections-m2')?.selected).toBe(true)
  expect(app.accessibility('id:sections-m0')?.selected).toBe(false)
  await app.keyboard.press('down')
  expect(app.accessibility('id:sections-m3')?.selected).toBe(true)
  await app.keyboard.press('up')
  await app.keyboard.press('up')
  expect(app.accessibility('id:sections-m1')?.selected).toBe(true)

  // 今天组最后一行（5）到「昨天」组头的距离，比「今天」组头到本组首行多 12
  await app.scroll('id:sections-scroll', 300)
  await app.waitFor('id:sections-section-昨天')
  const today = app.layout('id:sections-m5')!
  const yesterday = app.layout('id:sections-section-昨天')!
  const first = app.layout('id:sections-m6')!
  expect(Math.round((yesterday.y - (today.y + today.height)) - (first.y - (yesterday.y + yesterday.height)))).toBe(12)

  await app.waitFor('id:sections-pinned-section')
  await app.scroll('id:sections-scroll', -2000)
  await app.waitFor('id:sections-pinned-section', { state: 'gone' })
})

test('SectionList：↓ 一路走到下一组，列表跟着滚、打开的那条始终看得见', async () => {
  const app = await openPage('list')
  await app.waitFor('id:sections-m0')
  await app.press('id:sections-m0')
  for (let i = 0; i < 8; i++) await app.keyboard.press('down')
  expect(app.accessibility('id:sections-m8')?.selected).toBe(true)
  const row = app.layout('id:sections-m8')!
  const box = app.layout('id:sections-scroll')!
  expect(row.y).toBeGreaterThanOrEqual(box.y)
  expect(row.y + row.height).toBeLessThanOrEqual(box.y + box.height + 1)
})

test('SectionList 默认只在焦点在行上时接 ↑↓：焦点去了别的列表，方向键不再换这里打开的那条', async () => {
  const app = await openPage('list')
  await app.waitFor('id:sections-m0')
  await app.press('id:sections-m2')
  await app.keyboard.press('down')
  expect(app.accessibility('id:sections-m3')?.selected).toBe(true)
  // 点了同页另一个列表的行，焦点离开 SectionList
  await app.press('id:list-b')
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  expect(app.accessibility('id:sections-m3')?.selected).toBe(true)
})

test('SectionList：footer 跟在末尾滚动（加载更多）；↓ 走过最后一条交给 onMovePastEnd，取到下一页后打开新页第一条', async () => {
  const app = await openPage('list')
  await app.waitFor('id:sections-m0')
  await app.press('id:sections-m0')
  for (let i = 0; i < 17; i++) await app.keyboard.press('down')
  expect(app.accessibility('id:sections-m17')?.selected).toBe(true)
  await app.waitFor('id:sections-more')
  await app.keyboard.press('down')
  await app.waitFor('id:sections-m18')
  expect(app.accessibility('id:sections-m18')?.selected).toBe(true)
  expect(app.shows('id:sections-more')).toBe(false)
})

test('SectionList：已打开一条时右键别的行、取消菜单，↓ 仍从打开的那条往下走（同 Finder、Mail）', async () => {
  const app = await openPage('list')
  await app.waitFor('id:sections-m0')
  await app.press('id:sections-m0')
  await rightClickMenu(app, 'id:sections-m4')
  expect(contextMenuEntries(app)).not.toBeNull()
  await closeContextMenu(app)
  await app.keyboard.press('down')
  expect(app.accessibility('id:sections-m1')?.selected).toBe(true)
})

test('SectionList 预览行：头像左缘与组头文字对齐，头像到正文 12；单行摘要也有 20 高；吸住的组头只有一层投影、不叠分界线', async () => {
  const app = await openPage('list')
  await app.waitFor('id:sections-m0')
  const header = app.layout('id:sections-section-今天')!
  const label = app.layout('id:sections-section-今天 >> text:今天')!
  const avatar = app.layout('id:sections-avatar-m0')!
  const body = app.layout('id:sections-body-m0')!
  expect(Math.round(label.x - header.x)).toBe(24)
  expect(Math.round(avatar.x)).toBe(Math.round(label.x))
  expect(Math.round(body.x - (avatar.x + avatar.width))).toBe(12)
  // 标题 20 + 行间 4 + 单行摘要 20
  expect(Math.round(body.height)).toBe(44)
  const excerpt = app.layout('id:sections-body-m0-excerpt')!
  const title = app.layout('id:sections-body-m0-title')!
  expect(Math.round(excerpt.y + excerpt.height / 2 - (title.y + 24 + 10))).toBe(0)

  await app.scroll('id:sections-scroll', 300)
  await app.waitFor('id:sections-pinned-section')
  const shadow = app.viewStyle('id:sections-pinned-section')?.boxShadow ?? []
  expect(shadow.length).toBe(1)
  expect(shadow[0].y).toBeGreaterThan(0)
  expect(shadow[0].inset).toBe(false)
})
