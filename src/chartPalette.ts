import { effect, signal, token, untracked } from 'nsh'
import { chartFill } from './chartKit'
import type { ChartSeries, ChartTone } from './chartKit'

/** 图表的默认系列色：24 个，顺序固定，换皮肤、换深浅都跟着主题变 */

const BASE = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'] as const

/**
 * 第 6–24 个由前 5 个推出来：[色相转多少度, 明度往前景色靠多少, 彩度乘多少]，按 chart-1…5 轮着来。
 * 明度只往前景色靠，所以对卡片的对比度不会低于原色（都在 3:1 以上），细线也看得清。
 * 数值是对着内置皮肤的浅色、深色一起搜出来的：任意两色 OKLab 色差 ≥ 5，相邻两色 ≥ 14
 */
const DERIVED: readonly (readonly [number, number, number])[] = [
  [-15, 0.3, 1], [-35, 0.45, 1], [-30, 0.25, 1], [-35, 0.15, 1], [-40, 0.45, 1],
  [-20, 0.05, 1], [-20, 0.05, 1], [0, 0.45, 0.8], [15, 0.25, 1], [-15, 0.45, 0.8],
  [20, 0.1, 1], [40, 0.15, 0.65], [20, 0.2, 1], [35, 0.5, 1], [25, 0.05, 1],
  [25, 0.1, 0.65], [-45, 0.05, 1], [-25, 0.5, 1], [-10, 0.45, 1],
]

type Lch = { l: number; c: number; h: number }

function toLch(hex: string): Lch {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const d = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(a, d), h: Math.atan2(d, a) }
}

/** 转回屏幕色；超出屏幕能显示的范围就降彩度，不改色相和明度 */
function toHex({ l, c, h }: Lch): string {
  for (let chroma = c; ; chroma = Math.max(0, chroma - 0.004)) {
    const a = chroma * Math.cos(h)
    const b = chroma * Math.sin(h)
    const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
    const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
    const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
    const rgb = [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z]
    if (chroma > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) continue
    return `#${rgb.map((v) => {
      const u = Math.min(1, Math.max(0, v))
      return Math.round(255 * (u <= 0.0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0')
    }).join('')}`
  }
}

/** 算过的几套主题。推算一遍不便宜，而每画一段、每写一行图例都要取色 */
const known = new Map<string, readonly string[]>()

/** 24 个默认系列色：前 5 个是主题的 chart-1…5，其余由它们推出 */
export function chartPalette(): readonly string[] {
  const base = BASE.map((name) => token(name) as string)
  const foreground = token('foreground') as string
  const theme = [...base, foreground].join()
  const done = known.get(theme)
  if (done) return done
  const ink = toLch(foreground).l
  const lch = base.map(toLch)
  const colors = [...base, ...DERIVED.map(([turn, toward, keep], i) => {
    const from = lch[i % BASE.length]
    return toHex({ l: from.l + (ink - from.l) * toward, c: from.c * keep, h: from.h + (turn * Math.PI) / 180 })
  })]
  // 主题编辑器里拖滑块会一直出新主题，只留最近几套
  if (known.size >= 8) known.clear()
  known.set(theme, colors)
  return colors
}

/** 同一个颜色的几种十六进制写法算一个：大小写、#rgb 简写、末尾不透明的 ff */
const plain = (color: string) => {
  const hex = color.trim().toLowerCase()
  const full = /^#[0-9a-f]{3,4}$/.test(hex) ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex
  return /^#[0-9a-f]{6}ff$/.test(full) ? full.slice(0, 7) : full
}

/** color 可以是任何颜色写法（报表作者选的），优先于 tone、series；都不给就自动取 */
export type SeriesLook = { key: string; tone?: ChartTone; series?: ChartSeries; soft?: boolean; color?: string }

/** 说了用哪个颜色：语义色、系列色，或者只说淡一档（淡的是品牌色） */
const toned = (s: SeriesLook) => s.tone !== undefined || s.series !== undefined || s.soft === true

/**
 * 每个系列的颜色。没指定的按出现的先后各占一个默认色，绕开别人指定的；指定了颜色的不占。之后换顺序、增减别的系列都不换色，
 * 只有和别的系列撞了色、又还有空着的默认色时才让开；24 个都有人用了才重复，先重复用得最少的。
 * 只有一个系列时用品牌色；本来有几个、后来只剩一个时，剩下的那个不换色。
 * 环形图和旁边的图例要同一套颜色时，在外面建一份，两边都传它给的 color
 */
export function createSeriesColors(series: () => readonly SeriesLook[]): (key: string) => string {
  const slots = signal(new Map<string, number>())
  let several = false
  effect(() => {
    const all = series()
    const palette = chartPalette().map(plain)
    const chosen = all.flatMap((s) => (s.color ? [plain(s.color)] : toned(s) ? [plain(chartFill(s))] : []))
    const auto = all.flatMap((s) => (s.color || toned(s) ? [] : [s.key]))
    if (all.length > 1) several = true
    untracked(() => {
      const before = slots()
      const next = new Map([...before].filter(([key]) => auto.includes(key)))
      /** 每个默认色此刻有几个系列在用 */
      const uses = palette.map((c) => chosen.filter((x) => x === c).length)
      for (const slot of next.values()) uses[slot]++
      const place = (key: string) => {
        const slot = uses.indexOf(Math.min(...uses))
        next.set(key, slot)
        uses[slot]++
      }
      // 两个自动取的撞了色，后来的那个让
      for (const key of auto.filter((k) => next.has(k)).reverse()) {
        const held = next.get(key)!
        if (uses[held] < 2 || !uses.includes(0)) continue
        uses[held]--
        place(key)
      }
      for (const key of auto) if (!next.has(key)) place(key)
      // 没变就不写：写一次，用到颜色的地方就全部重算一遍
      if (next.size !== before.size || [...next].some(([key, slot]) => before.get(key) !== slot)) slots.set(next)
    })
  })
  return (key) => {
    const all = series()
    const own = all.find((s) => s.key === key)
    if (own?.color) return own.color
    if (own && toned(own)) return chartFill(own)
    if (all.length === 1 && !several) return chartFill({ tone: 'brand' })
    return chartPalette()[slots().get(key) ?? 0]
  }
}
