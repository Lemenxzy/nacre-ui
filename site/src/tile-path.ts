/**
 * 片段里的图形路径。和 SVG 的写法一样，只有圆弧另记成 `@圆心x 圆心y 半径 起角 终角`（弧度，终角小于起角是逆时针）。
 * SVG 的圆弧只记起点和终点，两帧之间补的时候终点走直线、离开圆周，浏览器就挪圆心去凑，整个环跟着晃。
 * 记角度，补出来的每一帧都在同一个圆上。录制脚本 scripts/tile-film.mjs 和播放器 tile-film.ts 都用它。
 */
const NUMBER = /-?\d+(?:\.\d+)?/g
const ARC = /@(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)/g
const round = (value: number, digits: number) => String(Math.round(value * 10 ** digits) / 10 ** digits)

/** 一段圆弧，四位小数：角度差万分之一，在这些图的半径上不到百分之一个像素 */
export const arc = (...values: [cx: number, cy: number, r: number, from: number, to: number]): string => '@' + values.map((value) => round(value, 4)).join(' ')

/** 换成浏览器认得的 SVG 路径。一段最多三分之一圈：快满一圈时起点和终点挨着，写成一段的话四舍五入就能带偏圆心 */
export const svg = (path: string): string => path.replace(ARC, (_, ...groups: string[]) => {
  const [cx, cy, r, from, to] = groups.slice(0, 5).map(Number) as [number, number, number, number, number]
  const at = (angle: number) => `${round(cx + r * Math.cos(angle), 2)} ${round(cy + r * Math.sin(angle), 2)}`
  const parts = Math.max(1, Math.ceil(Math.abs(to - from) / 2.1))
  let out = at(from)
  for (let i = 1; i <= parts; i++) out += `A${r} ${r} 0 0 ${to > from ? 1 : 0} ${at(from + (to - from) * i / parts)}`
  return out
})

/** 两帧之间走到 at（0 到 1）时的路径 */
export const tween = (from: string, to: string, at: number): string => {
  const start = from.match(NUMBER) ?? []
  let i = 0
  return to.replace(NUMBER, (value) => {
    const a = Number(start[i++])
    return round(a + (Number(value) - a) * at, 4)
  })
}
