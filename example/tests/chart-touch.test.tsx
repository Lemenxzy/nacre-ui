// covers: DonutChart, ChartLegend
// 手机上没有悬停，全靠点。平台写死 iOS、Android，只在无头里跑
import { expect, open, test } from 'nsh/test'

test('点环上一段就亮它、打开它，点圆心就灭', async () => {
  const app = await open('./fixtures/chart-refresh.tsx', { platform: 'ios', width: 390, height: 844 })
  await app.waitFor('id:ring-plot')
  await app.wait(900)
  for (const [x, y, said] of [[30, 85, '报 乙；外面 乙；打开 乙'], [48, 48, '报 乙、空；外面 空；打开 乙']] as const) {
    await app.press('id:ring-plot', { position: { x, y } })
    await app.wait(60)
    expect(app.texts()).toContain(said)
  }
})

for (const platform of ['ios', 'android'] as const) {
  test(`${platform} 点环上的一段，外面收到选中马上撤掉 onOpen：照样打开按下的那一段，一次`, async () => {
    const app = await open('./fixtures/legend-press.tsx', { platform, width: 390, height: 844, host: { params: { where: 'beside', then: 'lock' } } })
    await app.waitFor('id:ring-plot')
    await app.wait(900)
    await app.press('id:ring-plot', { position: { x: 48, y: 88 } })
    await app.wait(600)
    expect(app.texts()).toContain('报 乙；外面 乙；打开 乙')
    expect(app.accessibility('id:ring-plot')?.value).toBe('乙，占 42%，第 2 / 3 项')
  })

  for (const [where, called] of [['inside', '环自带的清单'], ['beside', '旁边的图例']] as const) {
    const start = async (then = '') => {
      const app = await open('./fixtures/legend-press.tsx', { platform, width: 390, height: 844, host: { params: { where, then } } })
      await app.waitFor('id:ring-item-y')
      await app.wait(900)
      return app
    }
    test(`${platform} 点${called}的一行：选中它、环心换成它、打开它，各报一次`, async () => {
      const app = await start()
      for (const [key, now, reads] of [['y', '报 乙；外面 乙；打开 乙', '乙，占 42%，第 2 / 3 项'], ['z', '报 乙、丙；外面 丙；打开 乙、丙', '丙，占 33%，第 3 / 3 项']] as const) {
        await app.press(`id:ring-item-${key}`)
        await app.wait(300)
        expect(app.texts()).toContain(now)
        expect(app.accessibility('id:ring-plot')?.value).toBe(reads)
      }
      expect(app.texts()).toContain('33%')
    })

    for (const [then, does, ends] of [['lock', '撤掉 onOpen', '报 乙；外面 乙；打开 乙'], ['drop', '撤掉这一行', '报 乙、空；外面 空；打开 乙'], ['swap', '换行序', '报 乙；外面 乙；打开 乙']] as const) {
      test(`${platform} 点${called}的一行，外面收到选中马上${does}：照样打开一次`, async () => {
        const app = await start(then)
        await app.press('id:ring-item-y')
        await app.wait(600)
        expect(app.texts()).toContain(ends)
      })
    }
  }
}
