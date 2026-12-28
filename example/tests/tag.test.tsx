// covers: Tag, ToneDot
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('Tag：可点计数；expanded 的标签切换文字与展开态；可选标签切换选中；删除钮删掉标签、焦点交给下一个删除钮；虚线标签添加', async () => {
  const app = await openPage('tag')
  await app.waitFor('id:example-TagPressable')
  await app.press('id:example-TagPressable >> id:tag-press')
  expect(app.texts()).toContain('已定位 1 次')
  expect(app.accessibility('id:example-TagPressable >> id:tag-more')?.expanded).toBe(false)
  await app.press('id:example-TagPressable >> id:tag-more')
  expect(app.accessibility('id:example-TagPressable >> id:tag-more')?.expanded).toBe(true)
  expect(app.texts()).toContain('收起')
  const state = () => app.texts().find((s) => s.startsWith('已选：')) ?? ''
  const words = () => Number(/共 (\d+) 个/.exec(state())?.[1])
  const pick = (id: string) => `id:example-TagSelectable >> id:${id}`
  const before = words()
  // 初始选中「需回电」：点一下取消，再点选中；选中的标签没有删除钮，没选中的才能删
  expect(state()).toContain('需回电')
  await app.press(pick('tag-pick-需回电'))
  expect(state()).not.toContain('需回电')
  await app.press(pick('tag-pick-VIP'))
  expect(state()).toContain('VIP')
  expect(app.shows(pick('tag-pick-VIP-remove'))).toBe(false)
  // 一排删除钮，读屏分得清删的是哪一个
  expect(app.accessibility(pick('tag-pick-资料待补-remove'))?.label).toBe('移除资料待补')
  await app.press(pick('tag-pick-资料待补-remove'))
  await app.waitUntil(() => words() === before - 1)
  // 删除后焦点交给下一个可删标签（VIP 已选中、没有删除钮，跳过它到「投诉倾向」）：空格接着删
  await app.keyboard.press('space')
  await app.waitUntil(() => words() === before - 2)
  expect(app.shows(pick('tag-pick-VIP'))).toBe(true)
  await app.press(pick('tag-add'))
  await app.waitUntil(() => words() === before - 1)
})

test('无底色状态只有配色时才为色点留出位置', async () => {
  const app = await openPage('tag')
  await app.waitFor('id:demo-dot-uncolored')
  const plain = app.layout('id:demo-dot-uncolored')!
  const dotted = app.layout('id:demo-dot-plain')!
  expect(app.viewStyle('id:demo-dot-plain')?.backgroundColor).toBeFalsy()
  expect(app.layout('id:demo-dot-uncolored >> text:未设置')!.x).toBe(plain.x)
  expect(app.layout('id:demo-dot-plain >> text:待授权')!.x).toBeGreaterThan(dotted.x)
})

test('truncate：悬停出全文提示；开着时文字变了提示跟着变；给了 tooltip 就用它', async () => {
  const app = await open('./fixtures/tag-truncate.tsx', { platform: 'macos', width: 600, height: 400, clock: {} })
  const shown = (text: string) => app.texts().filter((one) => one === text).length
  await app.waitFor('id:tag')
  await app.press('id:later')
  await app.hover('id:tag')
  await app.wait(1000)
  // 标签本身一份，提示里一份
  expect(shown('话后处理剩余 10 秒')).toBe(2)
  await app.wait(1500)
  expect(shown('话后处理剩余 10 秒')).toBe(0)
  expect(shown('话后处理剩余 9 秒')).toBe(2)
  await app.hover('id:away')
  await app.waitUntil(() => shown('话后处理剩余 9 秒') === 1)
  await app.press('id:custom')
  await app.hover('id:tag')
  await app.waitFor('text:写完小记再点完成')
  await app.hover('id:small')
  await app.waitUntil(() => shown('默认尺寸的长标签文字') === 2)
})

test('truncate：换文字只改字，不重建提示', async () => {
  const app = await open('./fixtures/tag-truncate.tsx', { platform: 'macos', width: 600, height: 400, clock: {} })
  await app.waitFor('id:tag')
  const before = app.workCounts().ops
  await app.press('id:tick')
  await app.wait(1000)
  // 重建提示时这里是 19 个操作
  expect(app.workCounts().ops - before).toBeLessThanOrEqual(5)
})
