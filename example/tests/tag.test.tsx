// covers: Tag, ToneDot
import type { App } from 'nsh/test'
import { describe, expect, open, test } from './app'
import { MODES, SKINS, apart, over, parse } from './color'
import type { Vars } from './color'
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

test('状态带圆点；等级和分类不带点，三种一样高', async () => {
  const app = await openPage('tag')
  await app.waitFor('id:demo-status')
  const at = (id: string, text: string) => app.layout(`id:${id} >> text:${text}`)!.x - app.layout(`id:${id}`)!.x
  // 左内边距 8、点 6、间距；另两种只有左内边距 6
  expect(at('demo-status', '待授权')).toBeGreaterThan(14)
  expect(at('demo-status-neutral', '未设置')).toBe(at('demo-status', '待授权'))
  expect(at('demo-level', '重大')).toBe(6)
  expect(at('demo-category', '入金')).toBe(6)
  const heights = ['demo-status', 'demo-level', 'demo-category'].map((id) => app.layout(`id:${id}`)!.height)
  expect(new Set(heights).size).toBe(1)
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

describe('灰底标签和它压着的底分得开（组件标准 3.16、3.2）', () => {
  const STEP = 0.025
  /** 标签会压着的底，从下往上叠 */
  const GROUNDS = {
    '指针停着的行': ['background', 'hover-tint'],
    '卡片里指针停着的行': ['card', 'hover-tint'],
    '会话列表里打开着的行': ['background', 'row-selected'],
    '表格里打开着的行': ['background', 'selected-tint'],
    '资料卡片': ['card'],
  }
  /** 屏幕上量到的颜色，写成 color.ts 认得的样子 */
  const painted = (hex: string) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')},${parseInt(hex.slice(7) || 'ff', 16) / 255})`
  /** 六套皮肤乘深浅，逐组取一次颜色 */
  const each = async (measure: (app: App, colors: Vars, group: string) => Promise<void>) => {
    const app = await open('./fixtures/tag-gray-ground.tsx', { platform: 'macos', width: 400, height: 300, colorScheme: 'light' })
    for (const skin of Object.keys(SKINS)) {
      await app.waitFor(`text:${skin}`)
      for (const mode of MODES) {
        await app.setColorScheme(mode)
        await measure(app, SKINS[skin][mode], `${skin} ${mode}`)
      }
      await app.press('id:next')
    }
  }
  const fill = (app: App, id: string) => painted(app.viewStyle(`id:${id}`)!.backgroundColor!)

  test('只读的：五种位置、十二组颜色都不低于 0.025', async () => {
    const faint: string[] = []
    let groups = 0
    await each(async (app, colors, group) => {
      groups++
      for (const [place, layers] of Object.entries(GROUNDS)) {
        const ground = layers.slice(1).reduce((under, token) => over(colors[token], under), parse(colors[layers[0]]))
        const gap = apart(over(fill(app, 'read'), ground), ground)
        if (gap < STEP) faint.push(`${group} ${place} ${gap.toFixed(4)}`)
      }
    })
    expect(groups).toBe(12)
    expect(faint).toEqual([])
  })

  test('能点的：窗口底和卡片上，停上去都比平时深一档', async () => {
    const faint: string[] = []
    await each(async (app, colors, group) => {
      await app.hover('id:skin')
      const rest = fill(app, 'press')
      await app.hover('id:press')
      const hovered = fill(app, 'press')
      for (const ground of ['background', 'card']) {
        const gap = apart(over(hovered, parse(colors[ground])), over(rest, parse(colors[ground])))
        if (gap < STEP) faint.push(`${group} ${ground} ${gap.toFixed(4)}`)
      }
    })
    expect(faint).toEqual([])
  })
})
