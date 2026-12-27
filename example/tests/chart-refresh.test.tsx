// covers: DonutChart, ChartLegend
// 指针停着不动时换了数据、滚动了图例，不算用户在指：外面选的、键盘走到的都留着；指针随后移进另一项，亮的就是它。
// 先后的穷举在 chart-pick.test.ts，这里是真的图形和行在指针下面换位置
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const state = (app: App) => app.texts().find((t) => t.startsWith('报 '))!
const press = async (app: App, ...keys: string[]) => {
  for (const key of keys) await app.keyboard.press(key)
  await app.wait(60)
}
const point = async (app: App, id: string) => {
  await app.hover(`id:${id}`)
  await app.wait(60)
}
/** 手动时钟：可以停在图形变的途中 */
const start = async () => {
  const app = await open('./fixtures/chart-refresh.tsx', { platform: 'macos', width: 420, height: 340, clock: { time: 1000 } })
  await app.waitFor('id:ring-plot')
  await app.wait(900)
  return app
}

for (const [key, chosen] of [['d', '甲'], ['e', '丙']] as const) {
  test(`环停下后指针下面从乙变成甲，外面选了${chosen}：直接移进乙就亮乙，回车打开的也是乙`, async () => {
    const app = await start()
    const real = await realPlatform(app)
    if (real) await press(app, 'tab')
    await point(app, 'edge')
    expect(state(app)).toBe('报 乙；外面 乙；打开 无')
    await press(app, key)
    await app.wait(900)
    expect(state(app)).toBe(`报 乙；外面 ${chosen}；打开 无`)
    for (const spot of ['over', 'left']) await point(app, spot)
    expect(state(app)).toBe('报 乙、乙；外面 乙；打开 无')
    if (real) {
      await press(app, 'enter')
      expect(state(app)).toBe('报 乙、乙；外面 乙；打开 乙')
    }
    await point(app, 'away')
    expect(state(app).split('；打开')[0]).toBe('报 乙、乙、空；外面 空')
  })

  test(`环停下后指针下面从乙变成甲，外面选了${chosen}：在甲里挪一点不抢，再移进乙才亮乙`, async () => {
    const app = await start()
    await point(app, 'edge')
    await press(app, key)
    await app.wait(900)
    await point(app, 'near')
    expect(state(app)).toBe(`报 乙；外面 ${chosen}；打开 无`)
    await point(app, 'left')
    expect(state(app)).toBe('报 乙、乙；外面 乙；打开 无')
  })

  test(`环还在变，指针下面已经是甲，外面选了${chosen}：这时直接移进乙，也亮乙`, async () => {
    const app = await start()
    await point(app, 'right')
    expect(state(app)).toBe('报 乙；外面 乙；打开 无')
    await press(app, key)
    await app.wait(140)
    await point(app, 'left')
    expect(state(app)).toBe('报 乙、乙；外面 乙；打开 无')
  })
}

test('指针停在环的乙上，键盘走到甲，再原处点一下：打开乙、亮乙，移开就不亮乙了（真窗口；无头不派发按键）', async () => {
  const app = await start()
  if (!(await realPlatform(app))) return
  await point(app, 'left')
  await press(app, 'tab', 'home')
  expect(state(app)).toBe('报 乙、甲；外面 甲；打开 无')
  await app.press('id:ring-plot', { position: { x: 30, y: 85 } })
  await app.wait(60)
  // macOS 上点下去会先失焦一次，键盘那一项不留；网页上留着。两边乙都要灭
  expect(state(app).split('；').slice(1)).toEqual(['外面 乙', '打开 乙'])
  await point(app, 'away')
  expect(state(app)).not.toContain('外面 乙')
})

test('图例换了行序，甲挪到不动的指针下面，外面选了丙：丙留着；移到乙的新位置就亮乙（真窗口；无头不会因为布局变了派发移入）', async () => {
  const app = await start()
  if (!(await realPlatform(app))) return
  // 进了这一行又在行里挪过：和最后停的地方比
  for (const spot of ['row-y-dot', 'row-y']) await point(app, spot)
  await press(app, 's')
  await app.wait(300)
  expect(state(app)).toBe('报 乙；外面 丙；打开 无')
  await point(app, 'row-y')
  expect(state(app)).toBe('报 乙、乙；外面 乙；打开 无')
  await point(app, 'away')
  expect(state(app)).toBe('报 乙、乙、空；外面 空；打开 无')
})

test('图例撤掉乙，丙挪到不动的指针下面，外面选了甲：甲留着；移开再移到丙就亮丙（真窗口；无头不会因为布局变了派发移入）', async () => {
  const app = await start()
  if (!(await realPlatform(app))) return
  await point(app, 'row-y')
  await press(app, 'u')
  await app.wait(300)
  expect(state(app)).toBe('报 乙；外面 甲；打开 无')
  await point(app, 'row-x')
  await point(app, 'row-z')
  expect(state(app)).toBe('报 乙、丙；外面 丙；打开 无')
})

test('图例换了行序，指针没动就点下面的甲：打开甲、亮甲，移开就灭，不当成键盘选的（真窗口；无头不会因为布局变了派发移入）', async () => {
  const app = await start()
  if (!(await realPlatform(app))) return
  await point(app, 'row-y')
  await press(app, 's')
  await app.wait(300)
  await app.press('id:row-x')
  await app.wait(60)
  expect(state(app)).toBe('报 乙、甲；外面 甲；打开 甲')
  await point(app, 'away')
  expect(state(app)).toBe('报 乙、甲、空；外面 空；打开 甲')
})

test('图例清空又填回来，外面选了丙：指针没动，丙留着；动一下移到甲就亮甲（真窗口；无头不会因为布局变了派发移入）', async () => {
  const app = await start()
  if (!(await realPlatform(app))) return
  await point(app, 'row-y')
  for (const key of ['c', 'b']) {
    await press(app, key)
    await app.wait(300)
  }
  expect(state(app)).toBe('报 乙；外面 丙；打开 无')
  await point(app, 'row-x')
  expect(state(app)).toBe('报 乙、甲；外面 甲；打开 无')
})

test('指针停在图例上，键盘往下走、图例跟着滚动：亮的一直是键盘走到的那一行，回车打开的也是它（真窗口；无头不派发按键）', async () => {
  const app = await open('./fixtures/chart-legend-scroll.tsx', { platform: 'macos', width: 420, height: 240 })
  if (!(await realPlatform(app))) return
  const says = () => app.texts().find((t) => t.startsWith('亮着 '))
  const top = () => app.layout('id:row-0')!.y
  await app.waitFor('id:row-1')
  await point(app, 'row-1')
  expect(says()).toBe('亮着 k1；打开 无')
  const before = top()
  for (let i = 0; i < 8; i++) {
    await app.keyboard.press('tab')
    await app.wait(300)
    expect(says()).toBe(`亮着 k${i}；打开 无`)
  }
  expect(top()).toBeLessThan(before - 40)
  await app.keyboard.press('enter')
  expect(says()).toBe('亮着 k7；打开 k7')
})

test('指针停在图例第 1 行，键盘走到第 0 行：指针在行里挪一点，亮回第 1 行（真窗口；无头不派发按键）', async () => {
  const app = await open('./fixtures/chart-legend-scroll.tsx', { platform: 'macos', width: 420, height: 240 })
  if (!(await realPlatform(app))) return
  await app.waitFor('id:row-1')
  await point(app, 'row-1')
  await press(app, 'tab')
  expect(app.texts()).toContain('亮着 k0；打开 无')
  await point(app, 'row-1-dot')
  expect(app.texts()).toContain('亮着 k1；打开 无')
})
