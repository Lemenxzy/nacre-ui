// covers: ReorderArea, ReorderHandle, SectionList
import { expect, open, test } from './app'
import { MODES, SKINS, contrast, over, parse } from './color'

async function openFixture() {
  const app = await open('./fixtures/row-reorder.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 620, host: {} })
  await app.waitFor('id:rows-handle-0')
  return app
}
type App = Awaited<ReturnType<typeof openFixture>>
/** 从一行的抓手拖到另一行抓手的上缘：落在那一行前面 */
const above = (app: App, from: string, to: string) => ({ y: app.layout(`id:${to}`)!.y - app.layout(`id:${from}`)!.y - 10 })
const read = (app: App, id: string) => app.texts(`id:${id}`).join('')

test('拖抓手换位：拖动中有落点线和跟手小卡，松手落在线的位置，不打开行', async () => {
  const app = await openFixture()
  const top = app.layout('id:r1')!
  await app.dragAndHold('id:rows-handle-2', above(app, 'rows-handle-2', 'rows-handle-0'))
  await app.waitFor('id:rows-reorder-line')
  expect(read(app, 'rows-reorder-card')).toBe('r3')
  const line = app.layout('id:rows-reorder-line')!
  expect(Math.abs(line.y - top.y)).toBeLessThan(6)
  await app.drop()
  await app.waitFor('text:移动 2>0')
  expect(read(app, 'order')).toBe('r3,r1,r2,r4,r5')
  await app.waitUntil(() => app.count('id:rows-reorder-card') === 0)
  expect(app.count('id:rows-reorder-line')).toBe(0)
  await app.drag('id:rows-handle-0', { y: 150 })
  await app.waitUntil(() => read(app, 'log') !== '移动 2>0')
  expect(read(app, 'order').startsWith('r3')).toBe(false)
  expect(read(app, 'opened')).toBe('打开 0')
})

test('只点一下、拖回原处、拖出列表外松手都不换位', async () => {
  const app = await openFixture()
  await app.drag('id:rows-handle-1', { y: 1 })
  await app.drag('id:rows-handle-1', { y: 8 })
  await app.dragAndHold('id:rows-handle-1', { x: -5, y: -200 })
  expect(app.count('id:rows-reorder-line')).toBe(0)
  await app.drop()
  expect(read(app, 'log')).toBe('移动 ')
  expect(read(app, 'opened')).toBe('打开 0')
})

test('Esc 取消；拖动中行有增减或不能排了也取消', async () => {
  const app = await openFixture()
  await app.dragAndHold('id:rows-handle-2', above(app, 'rows-handle-2', 'rows-handle-0'))
  await app.waitFor('id:rows-reorder-line')
  await app.keyboard.press('escape')
  expect(app.count('id:rows-reorder-line')).toBe(0)
  await app.drop()
  expect(read(app, 'log')).toBe('移动 ')
  for (const key of ['mod+1', 'mod+2']) {
    await app.dragAndHold('id:rows-handle-2', above(app, 'rows-handle-2', 'rows-handle-0'))
    await app.waitFor('id:rows-reorder-line')
    await app.keyboard.press(key)
    expect(app.count('id:rows-reorder-line')).toBe(0)
    await app.drop()
    expect(read(app, 'log')).toBe('移动 ')
  }
})

for (const [name, key] of [['切走页面', 'mod+3'], ['窗口失焦', 'mod+4']] as const) {
  test(`拖动中${name}：取消，回来后松手也不换位，还能接着拖`, async () => {
    const app = await openFixture()
    await app.dragAndHold('id:rows-handle-2', above(app, 'rows-handle-2', 'rows-handle-0'))
    await app.waitFor('id:rows-reorder-line')
    await app.keyboard.press(key)
    await app.keyboard.press(key)
    await app.waitFor('id:rows-handle-0')
    expect(app.count('id:rows-reorder-line')).toBe(0)
    await app.drop()
    expect(read(app, 'log')).toBe('移动 ')
    await app.drag('id:rows-handle-2', above(app, 'rows-handle-2', 'rows-handle-0'))
    await app.waitFor('text:移动 2>0')
  })
}

test('换位时行不重建，抓手和行的位置跟着新顺序', async () => {
  const app = await openFixture()
  const before = read(app, 'builds')
  await app.drag('id:rows-handle-3', above(app, 'rows-handle-3', 'rows-handle-0'))
  await app.waitFor('text:移动 3>0')
  await app.waitUntil(() => app.layout('id:r4')!.y < app.layout('id:r1')!.y)
  expect(read(app, 'builds')).toBe(before)
  const row = app.layout('id:r1')!
  const handle = app.layout('id:rows-handle-1')!
  expect(handle.y >= row.y && handle.y < row.y + row.height).toBe(true)
})

test('拖到下边缘自动滚动，被拖的行滚出去回收后还能落下', async () => {
  const app = await openFixture()
  const area = app.layout('id:rows-reorder')!
  const handle = app.layout('id:rows-handle-0')!
  // 从抓手中间按下，停在列表下边缘里面 10
  await app.dragAndHold('id:rows-handle-0', { y: area.y + area.height - 10 - (handle.y + handle.height / 2) })
  await app.waitUntil(() => app.count('id:r25') > 0, { timeout: 8000 })
  // 滚出去的行过一会儿才回收（量到过 0.5 到 1.3 秒），等它没了再松手，才测得到「行没了，拖动不断」
  await app.waitFor('id:r1', { state: 'gone', timeout: 8000 })
  await app.drop()
  await app.waitUntil(() => read(app, 'log') !== '移动 ')
  expect(Number(read(app, 'log').split('>')[1])).toBeGreaterThan(15)
  expect(read(app, 'order').startsWith('r2,r3')).toBe(true)
})

test('不能排：抓手读屏名写原因，拖不动；只有一行不出抓手', async () => {
  const app = await openFixture()
  const handle = () => app.accessibility('id:rows-handle-0')
  expect([handle()?.role, handle()?.label, handle()?.disabled]).toEqual(['button', '拖动调整顺序，r1', false])
  expect(app.accessibility('id:rows-handle-1')?.label).toBe('拖动调整顺序，r2')
  await app.press('id:toggle')
  expect([handle()?.role, handle()?.label, handle()?.disabled]).toEqual(['button', '清空筛选后才能排序，r1', true])
  // 整体只降一次，到 40%
  expect(app.viewStyle('id:rows-handle-0')?.effectiveOpacity).toBeCloseTo(0.4)
  await app.drag('id:rows-handle-2', 'id:rows-handle-0')
  expect(read(app, 'log')).toBe('移动 ')
  await app.press('id:only-one')
  expect(app.count('id:rows-handle-0')).toBe(0)
})

test('普通列表用 ReorderArea 和 ReorderHandle：能拖，抓手不挪动行内容', async () => {
  const app = await openFixture()
  await app.drag('id:plain-handle-2', above(app, 'plain-handle-2', 'plain-handle-0'))
  await app.waitUntil(() => app.layout('id:plain-丙')!.y < app.layout('id:plain-甲')!.y)
  const handle = app.layout('id:plain-handle-0')!
  const text = app.layout('text:丙')!
  // 图标占行首的 8，字从它右边起
  expect(handle.x + 8).toBeLessThanOrEqual(text.x + 0.5)
})

test('能按住的范围是 24 × 24，在行里面；平常的图标对行的底 3:1 以上', async () => {
  const app = await openFixture()
  for (const [handle, row] of [['rows-handle-0', 'r1'], ['plain-handle-0', 'plain-甲']]) {
    const box = app.layout(`id:${handle}`)!
    const outer = app.layout(`id:${row}`)!
    expect([box.width, box.height, box.clipped]).toEqual([24, 24, false])
    expect([box.x >= outer.x, box.y >= outer.y, box.y + box.height <= outer.y + outer.height]).toEqual([true, true, true])
  }
  const opacity = app.viewStyle('id:rows-handle-0')!.effectiveOpacity
  for (const modes of Object.values(SKINS)) {
    for (const mode of MODES) {
      const v = modes[mode]
      // 平常的行，和选中、打开着的行
      for (const ground of [parse(v.card), parse(v.background), ...['selected-tint', 'row-selected'].map((tint) => over(v[tint], parse(v.background)))]) {
        const [r, g, b] = parse(v['muted-foreground'])
        expect(contrast(over(`rgba(${r},${g},${b},${opacity})`, ground), ground)).toBeGreaterThanOrEqual(3)
      }
    }
  }
})

test('松手只认松手那一点：列表里 1、10、32 处落得下，外面 1、10、32 处不换位', async () => {
  const app = await openFixture()
  const area = app.layout('id:plain')!
  const x = area.x + 60
  const from = app.layout('id:plain-handle-0')!.y + 12
  const bottom = area.y + area.height
  const middle = app.layout('id:plain-乙')!
  const order = () => ['甲', '乙', '丙'].sort((a, b) => app.layout(`id:plain-${a}`)!.y - app.layout(`id:plain-${b}`)!.y).join('')
  let times = 0
  const pull = async (move: number, up: number) => {
    await app.host.send('pull', [[x, from], [x, move], [x, up]])
    times++
    await app.waitUntil(() => read(app, 'pulled') === `拉过 ${times}`)
  }
  // 最后一次移动还在列表里，松手时已经出去了
  for (const out of [1, 10, 32]) {
    await pull(bottom - 5, bottom + out)
    expect([out, order()]).toEqual([out, '甲乙丙'])
    await pull(bottom + out, bottom + out)
    expect([out, order()]).toEqual([out, '甲乙丙'])
    await pull(bottom - 5, area.y - out)
    expect([out, order()]).toEqual([out, '甲乙丙'])
  }
  // 最后一次移动停在原处，松手时到了别的行
  await pull(from + 6, middle.y + middle.height - 2)
  expect(order()).toBe('乙甲丙')
  for (const inner of [1, 10, 32]) {
    const [first, second, third] = order()
    const last = app.layout(`id:plain-${third}`)!
    // 在末行的上半截就落在它前面，下半截落在最后
    const expected = bottom - inner < last.y + last.height / 2 ? [second, first, third] : [second, third, first]
    await pull(bottom + 40, bottom - inner)
    expect([inner, order()]).toEqual([inner, expected.join('')])
  }
})

// 普通列表甲乙丙，按住甲往下拖到末尾。中途换了记录、换了顺序就作废，只改行里的字不算
const LIST_CHANGES = [['第一行换成另一条', 'mod+5', ''], ['换了顺序', 'mod+6', ''], ['只改了行里的字', 'mod+7', '甲>2'], ['什么都没变', null, '甲>2']] as const
const moves = (app: App) => read(app, 'moves').replace('换位 ', '')
const lastEdge = (app: App) => app.layout('id:plain')!.y + app.layout('id:plain')!.height - 4
for (const [name, key, expected] of LIST_CHANGES) {
  test(`按住抓手还没拖起来，${name}：松手${expected ? '换位一次' : '不换位'}`, async () => {
    const app = await openFixture()
    const handle = app.layout('id:plain-handle-0')!
    const down = lastEdge(app) - handle.y
    // 只挪 1，还没到起拖的距离
    await app.touch([{ id: 7, actions: [{ type: 'down', target: 'id:plain-handle-0' }, { type: 'move', position: { x: 12, y: 13 } }, { type: 'pause', duration: 60 }] }])
    if (key) await app.keyboard.press(key)
    if (key === 'mod+7') await app.waitFor('text:甲 改过 1 次')
    await app.touch([{ id: 7, actions: [{ type: 'move', position: { x: 12, y: down / 2 } }, { type: 'move', position: { x: 12, y: down } }] }])
    const line = app.count('id:plain-line')
    await app.touch([{ id: 7, actions: [{ type: 'up' }] }])
    await app.wait(200)
    expect([moves(app), line]).toEqual([expected, expected ? 1 : 0])
  })

  test(`拖到一半，${name}：松手${expected ? '换位一次' : '不换位'}`, async () => {
    const app = await openFixture()
    const handle = app.layout('id:plain-handle-0')!
    await app.dragAndHold('id:plain-handle-0', { y: lastEdge(app) - handle.y - 12 })
    await app.waitFor('id:plain-line')
    if (key) await app.keyboard.press(key)
    if (key === 'mod+7') await app.waitFor('text:甲 改过 1 次')
    const line = app.count('id:plain-line')
    await app.drop()
    await app.wait(200)
    expect([moves(app), line]).toEqual([expected, expected ? 1 : 0])
  })
}

// 手停着不动，列表自己变窄、行自己变高：按松手那一刻的位置算
for (const [name, key, x, expected] of [
  ['左边往里收，手落在外面', 'mod+8', 100, ''],
  ['左边往里收，手还在里面', 'mod+8', 200, '甲>2'],
  ['右边往里收，手落在外面', 'mod+9', 200, ''],
  ['右边往里收，手还在里面', 'mod+9', 60, '甲>2'],
] as const) {
  test(`拖动中列表变窄，${name}：松手${expected ? '换位一次' : '不换位'}`, async () => {
    const app = await openFixture()
    const handle = app.layout('id:plain-handle-0')!
    const before = app.layout('id:plain')!
    await app.dragAndHold('id:plain-handle-0', { x, y: lastEdge(app) - handle.y - 12 })
    await app.waitFor('id:plain-line')
    await app.keyboard.press(key)
    await app.waitUntil(() => app.layout('id:plain')!.width === 96)
    const now = app.layout('id:plain')!
    const at = handle.x + 12 + x
    expect([at > before.x && at < before.x + before.width, at > now.x && at < now.x + now.width]).toEqual([true, expected !== ''])
    await app.wait(120)
    const line = app.count('id:plain-line')
    await app.drop()
    await app.wait(200)
    expect([moves(app), line]).toEqual([expected, expected ? 1 : 0])
  })
}

test('拖动中整个列表被往下推：手已经在列表上面，松手不换位', async () => {
  const app = await openFixture()
  const handle = app.layout('id:plain-handle-0')!
  const y = lastEdge(app)
  await app.dragAndHold('id:plain-handle-0', { y: y - handle.y - 12 })
  await app.waitFor('id:plain-line')
  await app.keyboard.press('mod+u')
  await app.waitUntil(() => app.layout('id:plain')!.y > y)
  await app.drop()
  await app.wait(200)
  expect(moves(app)).toBe('')
})

test('拖动中整个列表被往下推，手接着动：落点线和落点都按新的位置', async () => {
  const app = await openFixture()
  const handle = app.layout('id:plain-handle-0')!
  const move = (y: number) => app.touch([{ id: 7, actions: [{ type: 'move', position: { x: 12, y: y - handle.y } }, { type: 'pause', duration: 60 }] }])
  await app.touch([{ id: 7, actions: [{ type: 'down', target: 'id:plain-handle-0' }] }])
  await move(lastEdge(app))
  await app.keyboard.press('mod+u')
  await app.waitUntil(() => app.layout('id:plain-甲')!.y > handle.y + 100)
  const second = app.layout('id:plain-乙')!
  await move(second.y + second.height / 2 + 6)
  await move(second.y + second.height / 2 + 8)
  await app.wait(60)
  const off = Math.abs(app.layout('id:plain-line')!.y - app.layout('id:plain-丙')!.y)
  await app.touch([{ id: 7, actions: [{ type: 'up' }] }])
  await app.wait(200)
  expect([moves(app), off < 4]).toEqual(['甲>1', true])
})

test('松手以后量不到列表在哪：不换位', async () => {
  const app = await openFixture()
  const handle = app.layout('id:plain-handle-0')!
  await app.dragAndHold('id:plain-handle-0', { y: lastEdge(app) - handle.y - 12 })
  await app.waitFor('id:plain-line')
  await app.keyboard.press('mod+i')
  await app.drop()
  await app.wait(200)
  expect([moves(app), app.count('id:plain-line')]).toEqual(['', 0])
})

test('拖动中第一行变高：手下面换成了别的行，松手按新的位置落', async () => {
  const app = await openFixture()
  const handle = app.layout('id:plain-handle-2')!
  const second = app.layout('id:plain-乙')!
  // 拖着丙停在乙的上半截：落在乙前面
  await app.dragAndHold('id:plain-handle-2', { y: second.y + 6 - handle.y - 12 })
  await app.waitFor('id:plain-line')
  await app.keyboard.press('mod+0')
  await app.waitUntil(() => app.layout('id:plain-甲')!.height === 120)
  // 手下面现在是甲的上半截：落在甲前面
  const first = app.layout('id:plain-甲')!
  expect(second.y + 6).toBeLessThan(first.y + first.height / 2)
  await app.wait(120)
  const off = Math.abs(app.layout('id:plain-line')!.y - first.y)
  await app.drop()
  await app.waitUntil(() => moves(app) !== '')
  expect([moves(app), off < 4]).toEqual(['丙>0', true])
})

// r1 拖到 r4 前面，同一个松手点。松手前滚的照算，松手以后滚的不许改落点，分不清先后的不换
for (const [when, log, order] of [
  ['不滚', '移动 0>2', 'r2,r3,r1,r4,r5'],
  ['同一轮', '移动 0>2', 'r2,r3,r1,r4,r5'],
  ['0 毫秒后', '移动 0>2', 'r2,r3,r1,r4,r5'],
  ['下一帧', '移动 0>2', 'r2,r3,r1,r4,r5'],
  ['滚动刚报上来就松手', '移动 0>8', 'r2,r3,r4,r5,r6'],
  ['滚动刚报上来就松手，又滚', '移动 ', 'r1,r2,r3,r4,r5'],
  ['松手前滚好了', '移动 0>8', 'r2,r3,r4,r5,r6'],
] as const) {
  test(`松手前后列表滚动，${when}：${log === '移动 ' ? '不换位' : `换位一次，${log.slice(3)}`}`, async () => {
    const app = await openFixture()
    const handle = app.layout('id:rows-handle-0')!
    await app.dragAndHold('id:rows-handle-0', { x: 45, y: 170 })
    await app.waitFor('id:rows-reorder-line')
    await app.wait(120)
    expect(Math.abs(app.layout('id:rows-reorder-line')!.y - app.layout('id:r4')!.y)).toBeLessThan(3)
    if (when === '松手前滚好了') {
      await app.host.send('reveal', 14)
      await app.wait(200)
    }
    await app.host.send('release', [handle.x + handle.width / 2 + 45, handle.y + handle.height / 2 + 170, when])
    await app.wait(400)
    await app.drop()
    await app.wait(100)
    expect([read(app, 'log'), read(app, 'order'), app.count('id:rows-reorder-line')]).toEqual([log, order, 0])
  })
}

test('拖动中列表变窄、变宽：落点线跟着变，两头和行对齐', async () => {
  const app = await openFixture()
  const line = () => {
    const [bar, row] = [app.layout('id:plain-line')!, app.layout('id:plain-乙')!]
    return [bar.x - row.x, row.x + row.width - bar.x - bar.width]
  }
  const handle = app.layout('id:plain-handle-0')!
  await app.dragAndHold('id:plain-handle-0', { x: 200, y: lastEdge(app) - handle.y - 12 })
  await app.waitFor('id:plain-line')
  const [before, width] = [line(), app.layout('id:plain-line')!.width]
  for (const [frame, size] of [['w-24', 96], ['w-64', 256]] as const) {
    await app.host.send('frame', frame)
    await app.waitUntil(() => app.layout('id:plain')!.width === size)
    await app.wait(150)
    expect([frame, line(), app.layout('id:plain-line')!.width]).toEqual([frame, before, width - (256 - size)])
  }
  await app.drop()
  await app.waitUntil(() => moves(app) === '甲>2')
})

for (const [platform, width, density, height] of [['ios', 320, 'default', 28], ['android', 390, 'default', 28], ['ios', 320, 'compact', 24]] as const) {
  test(`文档里的示例在手机上：「上移」「下移」各自 44 × 44 都按得到，不叠（${platform}，宽 ${width}，按钮 ${height}）`, async () => {
    const app = await open('./fixtures/list-reorder.tsx', { host: { params: { lang: 'zh-CN', density } }, platform, colorScheme: 'light', width, height: 400 })
    await app.waitFor('id:list-reorder')
    const button = (way: 'up' | 'down') => app.layout(`id:list-reorder-${way}-hk`)!
    expect([button('up').height, button('down').height]).toEqual([height, height])
    const top = (id: string) => app.layout(`id:list-reorder-down-${id}`)!.y
    const names = () => ['vip', 'hk', 'option', 'all'].sort((a, b) => top(a) - top(b)).join()
    // 按在 44 × 44 的四条边里面一点：被旁边的按钮接走，press 会报出是谁
    const middle = height / 2
    for (const [x, y] of [[-21.9, 0], [21.9, 0], [0, -21.9], [0, 21.9]] as const) {
      const position = { x: middle + x, y: middle + y }
      await app.press('id:list-reorder-up-hk', { position })
      await app.waitUntil(() => names() === 'hk,vip,option,all')
      await app.press('id:list-reorder-down-hk', { position })
      await app.waitUntil(() => names() === 'vip,hk,option,all')
    }
  })
}

test('文档里的示例只用键盘也能排：抓手不在 Tab 序列里，行尾的「下移」按几次就下移几行', async () => {
  const app = await open('./fixtures/list-reorder.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'macos', colorScheme: 'light', width: 400, height: 300 })
  await app.waitFor('id:list-reorder-handle-0')
  const names = () => ['vip', 'hk', 'option', 'all'].sort((a, b) => app.layout(`id:list-reorder-down-${a}`)!.y - app.layout(`id:list-reorder-down-${b}`)!.y)
  // 第一行的「上移」不能按，抓手不停：第一下 Tab 就到第一行的「下移」
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitUntil(() => names().join() === 'hk,vip,option,all')
  await app.keyboard.press('enter')
  await app.waitUntil(() => names().join() === 'hk,option,vip,all')
  // 抓手的名字跟着新顺序走
  expect(app.accessibility('id:list-reorder-handle-2')?.label).toBe('拖动调整顺序，高净值专线')
})
