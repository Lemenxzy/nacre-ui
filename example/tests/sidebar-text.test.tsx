// 二级导航的纯文字行、行尾的数量与外链标记、整栏收起（Sidebar collapsedAs="hidden"）；组件覆盖登记在 sidebar-account.test.tsx
import type { App } from 'nsh/test'
import { expect, open, test } from 'nsh/test'

const fixture = () => open('./fixtures/sidebar-text.tsx', { platform: 'macos', width: 560, height: 360 })
const log = (app: App, text: string) => app.waitFor(`text:${text}`, { timeout: 1500 })
/** 整栏收起后不在屏幕上，量不到，按 0 算 */
const width = (app: App) => app.layout('id:nav')?.width ?? 0

test('没有图标的行：文字与组标题左缘对齐，数量和外链标记靠行尾，有图标的行照旧', async () => {
  const app = await fixture()
  await app.waitFor('id:members')
  const title = app.layout('text:团队')!
  for (const label of ['成员', '角色与权限', '审计记录']) expect(app.layout(`text:${label}`)!.x).toBe(title.x)
  expect(app.layout('text:概览')!.x).toBe(title.x + 24)
  const row = app.layout('id:roles')!
  for (const id of ['roles-count', 'audit-external']) {
    const mark = app.layout(`id:${id}`)!
    expect(mark.x + mark.width).toBe(row.x + row.width - 8)
  }
  expect(app.accessibility('id:audit')?.label).toBe('审计记录，在网页中打开')
  expect(app.shows('id:members-short')).toBe(false)
})

test('键盘：↑↓ 跨组走，折叠的组跳过；组的开合由外面给，收起再展开整栏后还记得', async () => {
  const app = await fixture()
  await app.press('id:members')
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await log(app, 'current audit group open other 0')
  await app.press('id:group-toggle')
  await log(app, 'current audit group closed other 0')
  await app.press('id:audit')
  await app.keyboard.press('up')
  await app.keyboard.press('enter')
  await log(app, 'current audit group closed other 0')
  await app.press('id:toggle')
  await app.waitUntil(() => width(app) === 0, { timeout: 2000 })
  await app.press('id:toggle')
  await app.waitUntil(() => width(app) === 180, { timeout: 2000 })
  await log(app, 'current audit group closed other 0')
  expect(app.accessibility('id:group-toggle')?.label).toBe('展开团队')
})

test('整栏收起：宽度到 0，里面的项按不到、Tab 进不去；展开后原样回来', async () => {
  const app = await fixture()
  await app.waitFor('id:members')
  const before = app.layout('id:audit')!
  await app.press('id:toggle')
  await app.waitUntil(() => width(app) === 0 && !app.shows('id:members'), { timeout: 2000 })
  // Tab 走到栏外最后一个再往前，直接绕回栏外第一个：收起的栏里没有能停的
  await app.keyboard.press('shift+tab')
  await app.keyboard.press('enter')
  await log(app, 'current members group open other 1')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await log(app, 'current members group open other 2')
  await app.press('id:toggle')
  await app.waitUntil(() => width(app) === 180, { timeout: 2000 })
  await app.waitFor('id:members')
  expect(app.layout('id:audit')).toEqual(before)
  await app.press('id:roles')
  await log(app, 'current roles group open other 2')
})

test('收成一列图标：没有图标的行显示名字的第一个字或 shortLabel，读屏仍读全名，照样能点', async () => {
  const app = await fixture()
  await app.press('id:as-icons')
  await app.press('id:toggle')
  await app.waitUntil(() => width(app) === 48, { timeout: 2000 })
  await app.waitFor('id:members-short')
  expect(app.texts()).toContain('成')
  expect(app.texts()).toContain('审计')
  expect(app.shows('id:home-short')).toBe(false)
  // 两个字也在 32 见方的格子正中，与有图标的行同一条竖中线
  for (const id of ['members', 'audit']) {
    const cell = app.layout(`id:${id}`)!
    const short = app.layout(`id:${id}-short`)!
    expect(cell.width).toBe(app.layout('id:home')!.width)
    expect(Math.abs(short.x + short.width / 2 - (cell.x + cell.width / 2))).toBeLessThanOrEqual(0.5)
  }
  expect(app.accessibility('id:audit')?.label).toBe('审计记录，在网页中打开')
  await app.press('id:audit')
  await log(app, 'current audit group open other 0')
})

test('触控宽度下，没有图标的行也和组标题左缘对齐', async () => {
  const app = await open('./fixtures/sidebar-text.tsx', { platform: 'ios', width: 560, height: 540 })
  await app.waitFor('id:members')
  // 可折叠的组标题是一行按钮，文字的左缘就是标题的左缘
  for (const label of ['成员', '角色与权限', '审计记录']) expect(app.layout(`text:${label}`)!.x).toBe(app.layout('text:团队')!.x)
})
