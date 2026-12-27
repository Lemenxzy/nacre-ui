// covers: ChartLegend, DonutChart
// 点图例的一行、环上的一段：选中、环心读数、打开的是同一项，各报一次
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const start = async (where: string, then = '') => {
  const app = await open('./fixtures/legend-press.tsx', { platform: 'macos', width: 420, height: 380, host: { params: { where, then, late: '1' } } })
  await app.waitFor('id:ring-item-y')
  await app.wait(700)
  return app
}
const state = (app: App) => app.texts().find((t) => t.startsWith('报 '))!
const read = (app: App) => String(app.accessibility('id:ring-plot')?.value)
const point = async (app: App, id: string) => {
  await app.hover(`id:${id}`)
  await app.wait(80)
}
const keys = async (app: App, ...list: string[]) => {
  for (const key of list) await app.keyboard.press(key)
  await app.wait(80)
}

for (const [where, called] of [['inside', '环自带的清单'], ['beside', '旁边的图例']] as const) {
  test(`${called}：点哪一行就选中它、环心换成它、打开它，各报一次`, async () => {
    const app = await start(where)
    for (const [key, now, reads] of [['y', '报 乙；外面 乙；打开 乙', '乙，占 42%，第 2 / 3 项'], ['z', '报 乙、丙；外面 丙；打开 乙、丙', '丙，占 33%，第 3 / 3 项']] as const) {
      await point(app, `ring-item-${key}`)
      await app.press(`id:ring-item-${key}`)
      await app.wait(200)
      expect([state(app), read(app)]).toEqual([now, reads])
    }
    await point(app, 'away')
    expect(state(app)).toBe('报 乙、丙、空；外面 空；打开 乙、丙')
  })

  for (const [then, does, ends] of [['lock', '撤掉 onOpen', '报 乙、乙；外面 乙；打开 乙'], ['drop', '撤掉这一行', '报 乙、乙、空'], ['swap', '换行序', '报 乙、乙']] as const) {
    test(`${called}：外面收到选中马上${does}，点的那一行照样打开一次`, async () => {
      const app = await start(where, then)
      // 先指着乙，外面再改选丙：接着原处点乙，选中和打开发生在同一下里
      await point(app, 'ring-item-y')
      await keys(app, 'z')
      await app.press('id:ring-item-y')
      await app.wait(600)
      // 撤行、换序以后别的行到了不动的指针下面，图自己选的会跟过去；无头不派发这一下。这里只核对点的那一下
      expect(state(app).startsWith(ends)).toBe(true)
      expect(state(app).split('；')[2]).toBe('打开 乙')
    })
  }

  for (const [how, moves] of [['指针移到乙再点', true], ['指针本来就停在乙上，原处点', false]] as const) {
    test(`${called}：键盘停在环上选着丙，${how}：最后亮着乙，打开一次（真窗口；无头不派发按键）`, async () => {
      const app = await start(where)
      if (!(await realPlatform(app))) return
      if (!moves) await point(app, 'ring-item-y')
      await keys(app, 'tab', 'end')
      if (moves) await point(app, 'ring-item-y')
      // 按住半秒再松手：真的鼠标按下和松开之间有空当，macOS 上环在按下时就失焦，中间会报一次空
      await app.longPress('id:ring-item-y')
      await app.wait(200)
      expect(state(app)).toMatch(/、乙；外面 乙；打开 乙$/)
      expect(read(app)).toBe('乙，占 42%，第 2 / 3 项')
    })
  }

  for (const [how, swap, told] of [
    ['外面改选了丙', (app: App) => keys(app, 'z'), '报 甲、甲；'],
    ['鼠标又指了乙', (app: App) => point(app, 'ring-item-y'), '报 甲、乙、甲；'],
    ['没有改选', async () => {}, '报 甲；'],
  ] as const) {
    test(`${called}：焦点停在甲那一行，${how}，按回车：选中和打开的都是甲（真窗口；无头不派发按键）`, async () => {
      const app = await start(where)
      if (!(await realPlatform(app))) return
      await keys(app, 'tab', 'tab')
      expect(state(app)).toBe('报 甲；外面 甲；打开 无')
      await swap(app)
      await keys(app, 'enter')
      expect([state(app), read(app)]).toEqual([`${told}外面 甲；打开 甲`, '甲，占 25%，第 1 / 3 项'])
      // 指过别的行再移开，回到焦点停着的甲
      await point(app, 'ring-item-z')
      await point(app, 'away')
      expect(state(app).split('；')[1]).toBe('外面 甲')
    })
  }

  test(`${called}：键盘停在环上，在乙上按下又拖走：不打开，也不留着乙（真窗口；无头不派发按键）`, async () => {
    const app = await start(where)
    if (!(await realPlatform(app))) return
    await point(app, 'ring-item-y')
    await keys(app, 'tab', 'end')
    await app.drag('id:ring-item-y', 'id:away')
    await app.wait(300)
    // macOS 按下时环就失焦，最后都灭；网页点图例环不失焦，回到键盘那一项
    expect(state(app)).toMatch(/外面 [空丙]；打开 无/)
  })
}

test('点环上的一段，外面收到选中马上撤掉 onOpen：照样打开按下的那一段，一次', async () => {
  const app = await start('beside', 'lock')
  const at = { position: { x: 48, y: 88 } }
  // 先点一次，指针就停在乙上；外面改选丙以后原处再点，选中和打开才落在同一下里
  await app.press('id:ring-plot', at)
  await app.wait(80)
  expect(state(app)).toBe('报 乙；外面 乙；打开 乙')
  await keys(app, 'z')
  await app.press('id:ring-plot', at)
  await app.wait(600)
  expect([state(app), read(app)]).toEqual(['报 乙、乙；外面 乙；打开 乙、乙', '乙，占 42%，第 2 / 3 项'])
})

// 环失焦后不能等一会儿再撤，也不能把「这一项是我选的」转给别的图例：下面两条就是那样做坏的
test('两张各管各的图分类用同一套键：走进昨日的图例再离开，外面给昨日选的还在，今日的撤掉（真窗口；无头不派发按键）', async () => {
  const app = await open('./fixtures/legend-cards.tsx', { platform: 'macos', width: 420, height: 420 })
  await app.waitFor('id:row-a')
  await app.wait(700)
  if (!(await realPlatform(app))) return
  await keys(app, 'tab', 'home', 'v')
  expect(app.texts()).toContain('今日 电话；昨日 电话；打开 无')
  await keys(app, 'tab', 'enter')
  await keys(app, 'shift+tab')
  await app.wait(200)
  expect(app.texts()).toContain('今日 空；昨日 电话；打开 电话')
})

test('焦点还在环上就点旁边的按钮，按钮撤走图、换了筛选：撤走的图不再改它（真窗口；无头不派发按键）', async () => {
  const app = await open('./fixtures/ring-leave.tsx', { platform: 'macos', width: 420, height: 380 })
  await app.waitFor('id:ring-plot')
  await app.wait(700)
  if (!(await realPlatform(app))) return
  await keys(app, 'tab', 'home')
  await app.press('id:go')
  await app.wait(300)
  expect(app.texts()).toContain('明细：电话')
})
