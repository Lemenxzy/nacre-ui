/** 测试里算对比度：颜色取自 viewStyle、spanStyle，写成 #rrggbb 或 #rrggbbaa。半透明的先用 over 叠到下面的实色上，不能当实色算 */
type Color = readonly number[]

export const rgba = (hex: string): Color => [1, 3, 5, 7].map((at) => Number.parseInt(hex.slice(at, at + 2) || 'ff', 16) / 255)

/** top 叠在实色 under 上看到的颜色 */
export const over = (top: string, under: Color): Color => {
  const [r = 0, g = 0, b = 0, a = 1] = rgba(top)
  return [r, g, b].map((v, at) => v * a + under[at]! * (1 - a))
}

const light = (color: Color) => {
  const [r = 0, g = 0, b = 0] = color.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05
}

/** 两个实色的对比度 */
export const ratio = (a: Color, b: Color) => Math.max(light(a), light(b)) / Math.min(light(a), light(b))
