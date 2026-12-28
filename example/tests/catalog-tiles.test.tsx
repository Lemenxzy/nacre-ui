import { test, expect } from 'nsh/test'
import gallery from '../../docs/gallery.json'
import { PAGES } from '../gallery/pages'
import { TILES } from '../gallery/tiles'
import { NOTES } from '../gallery/tiles/notes'
import { LEAD } from '../gallery/tiles/turns'
import { openPage } from './gallery'

test('每个组件页在目录里都有画面和四种语言的一句说明', () => {
  const keys = PAGES.filter((page) => page.doc?.kind === 'component').map((page) => page.key)
  expect(keys.filter((key) => !TILES[key])).toEqual([])
  expect(keys.filter((key) => NOTES[key]?.filter(Boolean).length !== 4)).toEqual([])
  expect(Object.keys(TILES).filter((key) => !keys.includes(key))).toEqual([])
})

// 目录按精选的次序排，前四格的画面里都有按钮、输入框这类能停键盘的真组件
const [, second, third] = gallery.featured

test('目录里每一格只有卡片和星标两个键盘停点，画面里的真组件不留住焦点', async () => {
  const app = await openPage('catalog')
  await app.waitFor(`id:catalog-star-${second}`)
  await app.keyboard.press('mod+k')
  // 每格卡片、星标各一下；命令面板画面里的输入框和选项不占停点
  for (let i = 0; i < 4; i++) await app.keyboard.press('tab')
  await app.keyboard.press('space')
  await app.waitUntil(() => app.accessibility(`id:catalog-star-${second}`)?.label?.startsWith('取消收藏') === true)
  await app.keyboard.press('shift+tab')
  await app.keyboard.press('enter')
  await app.waitFor(`id:gallery-page-${second}`)
})

test('从一格的星标往后走，直接到下一格的卡片', async () => {
  const app = await openPage('catalog')
  await app.keyboard.press('mod+k')
  for (let i = 0; i < 5; i++) await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor(`id:gallery-page-${third}`)
})

test('指针停在哪格，哪格马上播；移走后放完这一圈回到静止帧', async () => {
  const app = await openPage('catalog', { clock: {} })
  await app.type('id:catalog-search', 'ConfirmPopover')
  await app.waitFor('id:catalog-open-popover')
  await app.hover('id:catalog-open-popover')
  // 不等静止帧停满，确认、撤回两步接着就来
  await app.clock!.runFor(LEAD + TILES.popover!.steps[2]! + 600)
  await app.waitFor('text:已撤回这条消息')
  await app.hover('id:catalog-search')
  await app.clock!.runFor(TILES.popover!.steps.reduce((sum, ms) => sum + ms, 0))
  await app.waitFor('text:撤回这条消息？')
})

test('键盘停上去和指针一样马上播', async () => {
  const app = await openPage('catalog', { clock: {} })
  await app.waitFor('text:58%')
  await app.keyboard.press('mod+k')
  await app.keyboard.press('tab')
  await app.clock!.runFor(LEAD + 100)
  await app.waitFor('text:96%')
})

test('没人碰的时候几格轮着来：前两格先动，第三格等前面让位', async () => {
  const app = await openPage('catalog', { clock: {} })
  await app.waitFor('text:好的，谢谢！')
  const until = async (done: () => boolean) => { for (let i = 0; i < 200 && !done(); i++) await app.clock!.runFor(100); expect(done()).toBe(true) }
  await until(() => app.shows('text:96%'))
  await until(() => !app.shows('text:切换在线状态'))
  expect(app.shows('text:好的，谢谢！')).toBe(true)
  // 图表总览放完一圈停回静止帧，才轮到消息那格
  await until(() => app.shows('text:58%'))
  await until(() => !app.shows('text:好的，谢谢！'))
  expect(app.shows('text:58%')).toBe(true)
})

test('开了减少动态效果，全部停在静止帧，指针停上去也不播', async () => {
  const app = await openPage('catalog', { clock: {}, reducedMotion: true })
  await app.waitFor('text:58%')
  await app.hover('id:catalog-open-charts')
  await app.clock!.runFor(8000)
  expect(app.shows('text:58%')).toBe(true)
  expect(app.shows('text:96%')).toBe(false)
})
