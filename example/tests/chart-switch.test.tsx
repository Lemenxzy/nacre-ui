// covers: ComboChart, DonutChart, ChartLegend, Sparkline
// 挂上以后属性才变：回调后来才给或撤掉、labels 撤掉再给、数据清空再回来。读数不凭空出现，Esc 不被没东西可收的图占着。
// 普通无头里收不到按键，直接返回；要带 `--target macos`（可加 `--headless`）或 `--target web`
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const state = (app: App) => app.texts().find((t) => t.startsWith('焦点 '))!
const value = (app: App, id: string) => (app.shows(`id:${id}`) ? String(app.accessibility(`id:${id}`)?.value ?? '') : '没了')
const press = async (app: App, ...keys: string[]) => {
  for (const key of keys) await app.keyboard.press(key)
  await app.wait(120)
}
const land = async (app: App, name: string) => {
  for (let k = 0; k < 14 && !state(app).startsWith(`焦点 ${name}；`); k++) await press(app, 'tab')
  expect(state(app).split('；')[0]).toBe(`焦点 ${name}`)
}
const start = async () => {
  const app = await open('./fixtures/chart-switch.tsx', { platform: 'macos', width: 560, height: 640 })
  return (await realPlatform(app)) ? app : null
}

for (const [name, id, key, reading, plain] of [
  ['line', 'line', 'n', '三 2', '一 1；二 3；三 2'],
  ['line', 'line', 'e', '三 2', '一 1；二 3；三 2'],
  ['combo', 'combo-plot', 'e', '二；来电 2', ''],
  ['ring', 'ring-plot', 'e', '乙，占 63%，第 2 / 2 项', '甲；乙'],
] as const)
  test(`${name} 正读着时${key === 'n' ? ' labels 撤掉再给' : '数据清空再回来'}：读数不自己回来，Esc 归页面`, async () => {
    const app = await start()
    if (!app) return
    await land(app, name)
    await press(app, 'end')
    expect(value(app, id)).toBe(reading)
    await press(app, key, key)
    expect(value(app, id)).toBe(plain)
    await press(app, 'escape')
    expect(state(app)).toMatch(/页面收到 Esc 1 次/)
    // 再读一次还是好的
    await land(app, 'pick')
    await land(app, name)
    await press(app, 'end')
    expect(value(app, id)).toBe(reading)
    await press(app, 'escape')
    expect([value(app, id), state(app).split('；')[1]]).toEqual([plain, '页面收到 Esc 1 次'])
  })

test('环和图例的 onActiveChange 后来才给：给了以后照样报，撤销也报', async () => {
  const app = await start()
  if (!app) return
  await land(app, 'ring')
  await press(app, 'end', 'c')
  expect(state(app).split('；')[2]).toBe('没报')
  await press(app, 'home', 'escape')
  expect(state(app).split('；')[2]).toBe('环甲、环空')
  await app.hover('id:row-y')
  await app.hover('id:first')
  expect(state(app).split('；').slice(2, 4)).toEqual(['环甲、环空、例乙、例空', '图例亮着 空'])
})

test('图例的行正有焦点时 onOpen 撤掉：焦点没了，那一行也收掉', async () => {
  const app = await start()
  if (!app) return
  await press(app, 'c')
  await land(app, 'legend')
  expect(state(app).split('；')[3]).toBe('图例亮着 甲')
  await press(app, 'o')
  expect(state(app).split('；').slice(0, 4)).toEqual(['焦点 无', '页面收到 Esc 0 次', '例甲、例空', '图例亮着 空'])
})

test('环只给 active 和 onOpen：指着不换，点了由外面换；没有东西可撤，Esc 一下就归页面', async () => {
  const app = await start()
  if (!app) return
  await app.hover('id:pick-y')
  expect(value(app, 'pick-plot')).toBe('甲，占 38%，第 1 / 2 项')
  await app.press('id:pick-plot', { position: { x: 9, y: 48 } })
  await land(app, 'pick')
  expect([state(app).split('；')[4], value(app, 'pick-plot')]).toEqual(['点选 乙', '乙，占 63%，第 2 / 2 项'])
  await press(app, 'escape')
  expect([state(app).split('；')[1], value(app, 'pick-plot')]).toEqual(['页面收到 Esc 1 次', '乙，占 63%，第 2 / 2 项'])
})

test('指着能换的环，走到乙、回车固定住（撤下 onActiveChange）：乙留着，Esc 一下就归页面；又能换了照样先撤自己选的', async () => {
  const app = await start()
  if (!app) return
  const now = () => [state(app).split('；')[1], state(app).split('；')[4]]
  await press(app, 'v')
  await land(app, 'pick')
  await press(app, 'end', 'enter')
  expect(now()).toEqual(['页面收到 Esc 0 次', '点选 乙'])
  await press(app, 'escape')
  expect(now()).toEqual(['页面收到 Esc 1 次', '点选 乙'])
  // 又能换了：留下的乙是外面的，还是不占 Esc
  await press(app, 'v', 'escape')
  expect(now()).toEqual(['页面收到 Esc 2 次', '点选 乙'])
  await press(app, 'home', 'escape')
  expect(now()).toEqual(['页面收到 Esc 2 次', '点选 空'])
  await press(app, 'escape')
  expect(now()[0]).toBe('页面收到 Esc 3 次')
})
