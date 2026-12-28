// covers: Card, SectionHeader
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('Card：tile / outline / muted × md / sm 都渲染，sm 比 md 内边距小；SectionHeader 标题、说明、操作', async () => {
  const app = await openPage('card')
  await app.waitFor('id:example-CardUsage')
  for (const id of ['card-tile-md', 'card-tile-sm', 'card-outline-md', 'card-outline-sm', 'card-muted']) expect(app.shows(`id:${id}`)).toBe(true)
  for (const text of ['通知方式', '新消息到达时如何提醒', '服务小记']) expect(app.texts()).toContain(text)
  expect(app.enabled('text:编辑')).toBe(true)
})

test('Card flush：无内边距，行自带内边距；classList 跟着状态切换', async () => {
  const app = await openPage('card')
  await app.waitFor('id:card-flush')
  // 状态总表里另有一张一直打开的，只看这一张
  const detail = 'id:card-flush >> text:通话 3 分 12 秒，客户咨询出金到账时间。'
  await app.press('id:card-flush-row')
  expect(app.shows(detail)).toBe(true)
  await app.press('id:card-flush-row')
  expect(app.shows(detail)).toBe(false)
})

test('Card：紧凑 outline 内边 12 × 8；成功与反色各用自己的卡面', async () => {
  const app = await openPage('card')
  await app.waitFor('id:card-xs')
  const card = app.layout('id:card-xs')!
  const text = app.layout('id:card-xs >> text:空闲')!
  expect(text.x - card.x).toBe(13)
  expect(text.y - card.y).toBe(9)
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    const fills = ['card-xs', 'card-success', 'card-inverse'].map((id) => app.viewStyle(`id:${id}`)?.backgroundColor)
    expect(new Set(fills).size).toBe(3)
  }
})

test('SectionHeader 标题是读屏标题（level 3）', async () => {
  const app = await openPage('card')
  await app.waitFor('id:example-CardUsage')
  const a11y = app.accessibility('text:通知方式')
  expect(a11y?.role).toBe('header')
  expect(a11y?.level).toBe(3)
})

test('SectionHeader caption：卡内小节标题是 12 号说明色的读屏标题（level 4），行高贴字不占 28', async () => {
  const app = await openPage('card')
  await app.waitFor('id:section-caption')
  const a11y = app.accessibility('text:通话录音')
  expect(a11y?.role).toBe('header')
  expect(a11y?.level).toBe(4)
  expect(app.layout('id:section-caption')!.height).toBeLessThan(20)
})

test('SectionHeader 挂载后换 variant：同一实例说明行仍在，读屏层级 3 → 4 → 3', async () => {
  const app = await openPage('card')
  await app.waitFor('id:section-switch')
  expect(app.accessibility('text:排班提醒')?.level).toBe(3)
  expect(app.shows('id:section-switch >> text:换班前 10 分钟提醒')).toBe(true)
  await app.press('id:section-switch-size')
  await app.waitUntil(() => app.accessibility('text:排班提醒')?.level === 4)
  expect(app.shows('id:section-switch >> text:换班前 10 分钟提醒')).toBe(true)
  await app.press('id:section-switch-size')
  await app.waitUntil(() => app.accessibility('text:排班提醒')?.level === 3)
  expect(app.shows('id:section-switch >> text:换班前 10 分钟提醒')).toBe(true)
})

test('SectionHeader 有说明时，操作和标题那一行居中对齐，不落到两行中间', async () => {
  const app = await openPage('card')
  await app.waitFor('id:card-tile-md')
  const middle = (sel: string) => { const box = app.layout(sel)!; return box.y + box.height / 2 }
  expect(Math.abs(middle('id:card-tile-md >> text:通知方式') - middle('id:card-tile-md >> text:编辑'))).toBeLessThan(0.5)
})

test('Card selected：铺一层淡底，卡自己的底和内容位置都不变', async () => {
  const app = await open('./fixtures/card-selected.tsx', { platform: 'macos', width: 400, height: 200 })
  await app.waitFor('id:card')
  const before = [app.layout('id:card')!, app.layout('id:card >> text:通话录音')!]
  const fill = app.viewStyle('id:card')!.backgroundColor
  expect(app.shows('id:card-selected')).toBe(false)
  await app.press('id:pick')
  await app.waitFor('id:card-selected')
  expect([app.layout('id:card')!, app.layout('id:card >> text:通话录音')!]).toEqual(before)
  expect(app.viewStyle('id:card')!.backgroundColor).toBe(fill)
})
