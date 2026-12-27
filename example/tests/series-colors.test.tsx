// 默认系列色：createSeriesColors、chartPalette
import { expect, open, test } from 'nsh/test'

/** 同一个颜色的几种写法（大小写、带不带不透明的 ff）算一个 */
const plain = (color: string) => color.toLowerCase().replace(/^(#.{6})ff$/, '$1')

test('自动取的不和手动指定的撞色，24 个以内都不重复；手动指定的不占着默认色', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    const app = await open('./fixtures/series-colors.tsx', { platform: 'macos', width: 900, height: 600, colorScheme })
    const read = (id: string) => String(app.accessibility(`id:${id}`)?.name).split(' ').map(plain)
    for (const [id, n] of [['last', 24], ['five', 20], ['short', 2], ['upper', 2], ['full', 24]] as const) {
      const colors = read(id)
      expect([colorScheme, id, colors.length, new Set(colors).size]).toEqual([colorScheme, id, n, n])
    }
    // 超过 24 个才重复，每个最多用两次
    const more = read('more')
    expect([new Set(more).size, Math.max(...more.map((c) => more.filter((x) => x === c).length))]).toEqual([24, 2])
    const before = read('later')
    await app.press('id:own')
    const own = read('later')
    expect(own.slice(1)).toEqual(before.slice(1))
    await app.press('id:add')
    expect(read('later')).toEqual([...own, before[0]])
  }
})
