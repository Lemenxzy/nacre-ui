// covers: StatCard, StatStrip
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

const openCards = () => open('./fixtures/stat-card.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 700 })

test('指标卡、统计横条：数据到了，卡和格子都不变高', async () => {
  const app = await openCards()
  await app.waitFor('id:load-tile-skeleton')
  const ids = ['load-tile', 'load-tray', 'load-strip', 'load-figure']
  const before = ids.map((id) => app.layout(`id:${id}`)!.height)
  await app.press('id:load')
  await app.waitFor('id:load-tile >> text:1,284')
  expect(ids.map((id) => app.layout(`id:${id}`)!.height)).toEqual(before)
})

test('能选的卡：换选中项时标题和数字都不挪，读屏跟着报；有没有图标，标题和数字都在一条线上', async () => {
  const app = await openCards()
  await app.waitFor('id:pick-a')
  const at = (sel: string) => app.layout(sel)!
  const spots = () => ['id:pick-a >> text:接待量', 'id:pick-a-value', 'id:pick-b >> text:在线坐席', 'id:pick-b-value'].map((sel) => { const box = at(sel); return [box.x, box.y] })
  const before = spots()
  const middle = (sel: string) => { const box = at(sel); return box.y + box.height / 2 }
  expect(Math.abs(middle('id:pick-a >> text:接待量') - middle('id:pick-b >> text:在线坐席'))).toBeLessThan(0.5)
  expect(Math.abs(at('id:pick-a-value').y - at('id:pick-b-value').y)).toBeLessThan(0.5)
  expect(app.accessibility('id:pick-a')?.selected).toBe(true)
  await app.press('id:pick-b')
  await app.waitUntil(() => app.accessibility('id:pick-b')?.selected === true)
  expect(app.accessibility('id:pick-a')?.selected).toBe(false)
  // 勾淡入淡出，等它走完
  await app.waitUntil(() => app.viewStyle('id:pick-b-check')!.effectiveOpacity === 1 && app.viewStyle('id:pick-a-check')!.effectiveOpacity === 0)
  expect(spots()).toEqual(before)
})

test('读屏名：能点的卡接着念环比、副指标和说明，空占位念「暂无数据」，0 照常念', async () => {
  const app = await openCards()
  await app.waitFor('id:pick-a')
  expect(app.accessibility('id:pick-a')?.label).toBe('接待量 1,284，较昨日 +5.0%，人工接待 932，机器人接待 暂无数据')
  expect(app.accessibility('id:pick-off')?.label).toBe('满意度 暂无数据，没有权限')
  expect(app.accessibility('id:strip-zero')?.label).toBe('待处理留言 0')
  expect(app.accessibility('id:strip-empty')?.label).toBe('待办会话 暂无数据')
  expect(app.accessibility('id:strip-off')?.label).toBe('进行中会话 3，共 28')
})

test('没有可比的上一段：环比不给方向，不画箭头也不上涨跌色，字还在原来那一行', async () => {
  const app = await openCards()
  await app.waitFor('id:flat-tray-delta')
  expect(app.shows('id:flat-tile-trend')).toBe(false)
  expect(app.texts('id:flat-tile-delta')).toEqual(['较昨日 --'])
  expect(app.texts('id:flat-tray-delta')).toEqual(['--'])
  const color = (card: string, text: string) => app.spanStyle(`id:${card} >> text:${text}`)!.color
  const gray = color('flat-tray', '较昨日')
  expect([color('flat-tray', '--'), color('flat-tile', '较昨日 --')]).toEqual([gray, gray])
  expect(color('up-tray', '+5.0%') === gray).toBe(false)
  expect(app.layout('id:flat-tray-delta')!.y).toBe(app.layout('id:up-tray-delta')!.y)
})

test('点不了的卡和格子：读屏报禁用，按下没有反应；旁边的照常', async () => {
  const app = await openCards()
  await app.waitFor('id:strip-off')
  for (const id of ['pick-off', 'strip-off']) {
    expect(app.accessibility(`id:${id}`)?.disabled).toBe(true)
    await app.press(`id:${id}`).catch(() => {})
  }
  expect(app.texts('id:did')).toEqual(['没动作'])
  await app.press('id:strip-empty')
  await app.waitFor('text:打开待办')
})

test('上下两截的卡：标题和下面的副指标左缘在一条竖线上，迷你图和副指标的值右缘对齐', async () => {
  const app = await openPage('stat-card', { width: 1100, height: 900 })
  await app.waitFor('id:example-StatCardTrayGroup')
  const card = 'id:example-StatCardTrayGroup'
  const x = (text: string) => app.layout(`${card} >> text:${text}`)!.x
  expect(Math.abs(x('接待量') - x('在线'))).toBeLessThan(0.5)
  expect(Math.abs(x('接待量') - x('128'))).toBeLessThan(0.5)
})
