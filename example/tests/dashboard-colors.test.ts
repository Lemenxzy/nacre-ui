import { expect, test } from 'nsh/test'
import { boardColors, boardColorsFor, channelColors } from '../../docs/dashboard'
import { MODES, oklab, parse } from './color'

// 去掉蓝调前量到的 OKLab 明度，末项是坐席横条。转换成 8 位灰度只许差半个色阶左右。
const original = {
  light: [0.37284, 0.54284, 0.67274, 0.81678, 0.66328],
  dark: [0.87028, 0.71155, 0.58810, 0.50224, 0.58474],
}
for (const mode of MODES) {
  test(`中性看板 ${mode} 的渠道和坐席横条都是纯灰，明度不变`, () => {
    const colors = [...channelColors.neutral[mode], boardColorsFor('neutral', mode).bar]
    expect(colors.length).toBe(5)
    colors.forEach((color, i) => {
      const [r, g, b] = parse(color)
      expect([g, b]).toEqual([r, r])
      expect(Math.abs(oklab(parse(color))[0]! - original[mode][i]!)).toBeLessThan(0.002)
    })
  })

  test(`换回其他配色 ${mode} 后，坐席横条仍用原有的蓝灰`, () => {
    for (const palette of ['amber', 'olo', 'whale'] as const) {
      expect(boardColorsFor(palette, mode).bar).toBe(boardColors[mode].bar)
    }
  })

  test(`中性看板 ${mode} 四个渠道的相邻明度差保留原有的至少 0.08，顺序不变`, () => {
    const levels = channelColors.neutral[mode].map((color) => oklab(parse(color))[0]!)
    for (let i = 1; i < levels.length; i++) {
      expect((levels[i]! - levels[i - 1]!) * (mode === 'light' ? 1 : -1)).toBeGreaterThanOrEqual(0.08)
    }
  })
}
