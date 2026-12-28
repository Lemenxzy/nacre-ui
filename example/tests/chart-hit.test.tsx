// covers: ComboChart, DonutChart, BarList
// 图上能点的行：桌面上下至少接住 24，手机 44；上下两行的点击区不重叠，点在交界两侧各归各的
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'

for (const [platform, width, hit] of [['macos', 420, 24], ['ios', 390, 44], ['android', 390, 44]] as const) {
  const start = async () => {
    const app = await open('./fixtures/chart-hit.tsx', { platform, width, height: 1800 })
    await app.waitFor('id:wrap-legend-s0')
    await app.wait(900)
    return app
  }
  /** 点在这一行中线上方、下方差一点到 hit 一半的地方 */
  const edges = async (app: App, id: string, check: (at: string) => void) => {
    const box = app.layout(`id:${id}`)!
    for (const [at, dy] of [['上沿', 0.5 - hit / 2], ['下沿', hit / 2 - 0.5]] as const) {
      await app.press(`id:${id}`, { position: { x: box.width / 2, y: box.height / 2 + dy } })
      await app.wait(60)
      check(at)
    }
  }

  for (const [chart, called, rows] of [['wrap', '换行的图例', ['s0', 's4']], ['many', '顶替图例的表', ['s0', 's1', 's2']]] as const)
    test(`${platform} ${called}：点名字上下 ${hit / 2} 以内，开关的都是这一个系列`, async () => {
      const app = await start()
      const on = (key: string) => app.accessibility(`id:${chart}-legend-${key}`)?.checked
      for (const key of rows) {
        const others = () => rows.filter((k) => k !== key).map(on)
        const before = others()
        await edges(app, `${chart}-legend-${key}`, (at) => {
          expect([at, on(key)]).toEqual([at, at === '上沿' ? 'false' : 'true'])
          expect(others()).toEqual(before)
        })
      }
    })

  for (const [name, called, id] of [['环', '环形图的清单', 'ring-item'], ['条', '横条', 'bar'], ['标', '带目标线的横条', 'goal']] as const)
    test(`${platform} ${called}：点一行上下 ${hit / 2} 以内，打开的都是这一行`, async () => {
      const app = await start()
      for (const key of ['a', 'b', 'a'])
        await edges(app, `${id}-${key}`, () => expect(app.texts().find((text) => text.startsWith('打开'))).toBe(`打开 ${name} ${key}`))
    })
}
