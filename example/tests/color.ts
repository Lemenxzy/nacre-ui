import base from '../../theme.json'
import amber from '../../theme/amber.json'
import neutral from '../../theme/neutral.json'
import ocean from '../../theme/ocean.json'
import rose from '../../theme/rose.json'
import whale from '../../theme/whale.json'

// 主题取值的测试共用：六套皮肤的颜色，叠色、对比度和色差怎么算

export type Vars = Record<string, string>
/** 红绿蓝 0 到 255，透明度 0 到 1 */
export type RGBA = [number, number, number, number]
export const MODES = ['light', 'dark'] as const
export const SKINS: Record<string, { light: Vars; dark: Vars }> = Object.fromEntries(
  Object.entries({ olo: base, amber, neutral, ocean, rose, whale }).map(([name, theme]) => [name, theme.cssVars as { light: Vars; dark: Vars }]),
)

export function parse(value: string): RGBA {
  if (value.startsWith('#')) return [...[1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)), 1] as RGBA
  const [r, g, b, a = 1] = value.match(/[\d.]+/g)!.map(Number)
  return [r, g, b, a]
}
/** 半透明的颜色先叠在底上；底必须是实色 */
export const over = (top: string, ground: RGBA): RGBA => {
  const [r, g, b, a] = parse(top)
  return [r, g, b].map((v, i) => v * a + ground[i] * (1 - a)).concat(1) as RGBA
}
const linear = (color: RGBA) => color.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
export function oklab(color: RGBA): number[] {
  const [r, g, b] = linear(color)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}
/** OKLab 色差 */
export const apart = (a: RGBA, b: RGBA) => Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i]))
const luminance = (color: RGBA) => linear(color).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
/** WCAG 对比度 */
export const contrast = (a: RGBA, b: RGBA) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
