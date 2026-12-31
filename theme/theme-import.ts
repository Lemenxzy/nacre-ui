#!/usr/bin/env node
// 从包内色源生成基础主题与全部皮肤，并将 tailwind.json 同步到画廊清单。
// 从包根运行 node theme/theme-import.ts；--check 只比对，--preview whale 临时预览。
// --app <目录> 同时为使用方合并 themes/app.json 并同步其 nsh.json。
// --tokens-doc <文件> 对照使用方的设计数值表；--root <目录> 可指定包根（自测）。
// --pairs 只列出登记了哪些颜色配对，自测照着它逐对弄坏。

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import { DEFAULT_SEED, structureTokens } from '../src/style.ts'

function option(name: string): string | undefined {
  const at = process.argv.indexOf(name)
  if (at < 0) return undefined
  const value = process.argv[at + 1]
  if (!value || value.startsWith('--')) throw new Error(`缺少 ${name} 的参数`)
  return value
}

const root = resolve(option('--root') ?? join(dirname(fileURLToPath(import.meta.url)), '..'))
const SOURCE = 'theme/src/olo.source.json'
const EXTENSIONS = 'theme/extensions.json'
const SKIN_DIR = 'theme/src'
const SKIN_SUFFIX = '.skin.json'
const BASE_NAME = 'olo'
const MODES = ['light', 'dark'] as const
type Mode = (typeof MODES)[number]

/** shadcn / tweakcn 的标准颜色 token，也是生成文件里标准段的顺序 */
const STANDARD = [
  'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
  'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground',
  'accent', 'accent-foreground', 'destructive', 'destructive-foreground', 'border', 'input', 'ring',
  'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5',
  'sidebar', 'sidebar-foreground', 'sidebar-primary', 'sidebar-primary-foreground',
  'sidebar-accent', 'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring',
]

/**
 * tweakcn 会导出、但不进 theme.json 的 key。NSH 0.4.0 不读 shadow-* / tracking-*；
 * 字体按设计规范用系统字体（extensions.theme 给 font-sans）；间距阶梯属于布局，以画布为准。
 */
const DROPPED = /^(font-(sans|serif|mono)|shadow(-.+)?|letter-spacing|tracking-.+|spacing)$/

/** 必须过 WCAG AA 正文 4.5:1 的前景 / 背景配对；背景带透明度时先叠在 background 上。第三项写了 light 或 dark 的，只查那一种外观 */
const CONTRAST_PAIRS: Array<[string, string, Mode?]> = [
  ['foreground', 'background'],
  ['card-foreground', 'card'],
  ['popover-foreground', 'popover'],
  ['muted-foreground', 'background'],
  ['muted-foreground', 'card'],
  ['muted-foreground', 'popover'],
  ['muted-foreground', 'selection'],
  ['muted-foreground', 'highlight'],
  // 会话、邮件列表里打开的那一行
  ['foreground', 'row-selected'],
  ['text-secondary', 'row-selected'],
  ['muted-foreground', 'row-selected'],
  ['brand-text-selected', 'row-selected'],
  // 最淡一档的字（占位、空值）只放在这几种静止的底上；灰底、深色的凸起面和悬停、按下、选中的底上用 muted-foreground
  ['text-tertiary', 'background'],
  ['text-tertiary', 'card'],
  ['text-tertiary', 'popover'],
  ['text-tertiary', 'field'],
  ['text-tertiary', 'sidebar'],
  // 浅色的选择框占位也用这一档（surface.ts SELECT_PLACEHOLDER），平常、悬停、按下和打开时都要读得清
  ['text-tertiary', 'raised', 'light'],
  ['text-tertiary', 'raised-hover', 'light'],
  ['text-tertiary', 'raised-pressed', 'light'],
  ['text-secondary', 'selection'],
  ['text-secondary', 'highlight'],
  ['secondary-foreground', 'secondary'],
  ['accent-foreground', 'accent'],
  ['primary-foreground', 'primary'],
  ['primary-foreground', 'primary-hover'],
  ['primary-foreground', 'primary-pressed'],
  ['primary-solid-foreground', 'primary-solid'],
  ['primary-solid-foreground', 'primary-solid-hover'],
  ['primary-solid-foreground', 'primary-solid-pressed'],
  ['destructive-foreground', 'destructive'],
  ['destructive-solid-foreground', 'destructive-solid'],
  ['destructive-solid-foreground', 'destructive-solid-pressed'],
  ['destructive-foreground', 'destructive-hover'],
  ['destructive-foreground', 'destructive-pressed'],
  ['sidebar-foreground', 'sidebar'],
  // 点缀色（设计规范 §4.3）：链接与排队等待时间、未读数白字、自己的气泡；bg-brand 只做图表色块，不放字
  ['brand-text', 'background'],
  ['brand-text', 'card'],
  ['brand-foreground', 'brand-strong'],
  ['bubble-self-foreground', 'bubble-self'],
  ['foreground', 'bubble-other'],
  ['muted-foreground', 'bubble-other'],
  // 组头、时间、系统记录直接画在消息区底上
  ['foreground', 'chat-surface'],
  ['muted-foreground', 'chat-surface'],
  // 气泡里的名字与引用块的名字：两种名字色都可能落在两种气泡底上
  ['bubble-self-accent', 'bubble-self'],
  ['bubble-self-accent', 'bubble-other'],
  ['bubble-other-accent', 'bubble-self'],
  ['bubble-other-accent', 'bubble-other'],
  // 状态文字（Tag text / soft 变体、出错说明）：最暗的承载底是 muted（次按钮、标签底）
  ['success-text', 'muted'],
  ['warning-text', 'muted'],
  ['destructive-text', 'muted'],
  ['destructive-text', 'card'],
  ['info-text', 'muted'],
  ['info-text', 'card'],
  // 菜单导航行上的文字
  ['menu-current-foreground', 'menu-current'],
  // 打开 / 按下态底上的字段名、占位（有值筛选芯片、filled 触发器；2026-11-26 组件交互评审）
  ['muted-foreground', 'secondary-pressed'],
  ['muted-foreground', 'raised-pressed'],
  // 危险菜单项成为当前行时（DropdownMenu、MenuContent、GrowMenu；2026-11-27 组件交互复评：深色 4.23:1）
  ['destructive-text', 'menu-current'],
]
const AA = 4.5

/**
 * 非文字对比度（WCAG 1.4.11，≥ 3:1）：焦点环、控件边界。皮肤可以改 ring，换了品牌色焦点环仍要看得见
 * （组件库评分系列 B：焦点指示 < 3:1 判「高」）
 */
const NON_TEXT_PAIRS: Array<[string, string]> = [
  ['ring', 'background'],
  ['ring', 'card'],
  ['ring', 'selection-raised'],
  ['sidebar-ring', 'sidebar'],
  ['ring', 'popover'],
  ['ring', 'selected-tint'],
  ['warning', 'background'],
  ['warning', 'card'],
  ['success-strong', 'fill-strong'],
  ['control-border', 'field'],
  ['control-border', 'background'],
  ['control-border', 'card'],
  ['control-border', 'chat-surface'],
  ['ring', 'chat-surface'],
  ['bubble-self-accent', 'chat-surface'],
  // 键盘内环的两侧都要清楚；菜单勾在当前行与普通行上也要可辨。
  ['menu-indicator', 'menu-current'],
  ['menu-indicator', 'popover'],
  ['menu-indicator', 'popover-glass'],
  ...['1', '2', '3', '4', '5', 'brand'].flatMap((n): Array<[string, string]> => [[`chart-${n}`, 'background'], [`chart-${n}`, 'card']]),
]
const NON_TEXT = 3

/**
 * 玻璃浮层背后可能是任何颜色：浅色玻璃压在纯黑上、深色玻璃压在纯白上是最坏情况（普通 sRGB 透明合成）。
 * 焦点环与勾在合成面上同样要达到 3:1
 */
const GLASS_WORST: Record<Mode, string> = { light: '#000000', dark: '#ffffff' }
const GLASS_PAIRS: Array<[string, string]> = [['menu-indicator', 'popover-glass']]

/**
 * 组件里叠出来的底：按 layers 依次叠在 ground 上（每层乘给定透明度），文字要过 4.5:1；图标给 min，过 3:1。
 * 选中行的浅底标签静止时叠 10%，有操作的提醒标签悬停或按下时叠 14%（Tag.tsx）。
 */
type StackedPair = { fg: string; ground: string; layers: Array<[string, number]>; where: string; min?: number }
const STACKED_PAIRS: StackedPair[] = [
  ...['warning', 'destructive', 'success', 'info'].map((tone): StackedPair => ({ fg: `${tone}-text`, ground: 'background', layers: [['row-selected', 1], [tone, 0.1]], where: '选中行里的浅底标签' })),
  ...['warning', 'destructive'].map((tone): StackedPair => ({ fg: `${tone}-text`, ground: 'background', layers: [['row-selected', 1], [tone, 0.14]], where: '选中行里的交互标签' })),
  // 浅红底按钮按下叠到 27%（Button.tsx ACTIVE）：再深，浅色里的红字就不到 4.5:1
  ...['background', 'popover', 'card'].map((ground): StackedPair => ({ fg: 'destructive-text', ground, layers: [['destructive', 0.27]], where: '按住的浅红底按钮' })),
  // 浅黄底按钮按下叠到 28%（Button.tsx WARNING）
  ...['background', 'popover', 'card'].map((ground): StackedPair => ({ fg: 'warning-text', ground, layers: [['warning', 0.28]], where: '按住的浅黄底按钮' })),
  // 选中行可能落在窗口底、浮层、卡片、次级面（Card muted）上，或叠在 fill-subtle 淡底上；贴边行用 row-selected
  ...['background', 'popover', 'card', 'secondary'].map((ground): StackedPair => ({ fg: 'brand-text-selected', ground, layers: [['selected-tint', 1]], where: '选中行里的搜索命中' })),
  { fg: 'brand-text-selected', ground: 'background', layers: [['fill-subtle', 1], ['selected-tint', 1]], where: '淡底上选中行里的搜索命中' },
  { fg: 'brand-text-selected', ground: 'background', layers: [['row-selected', 1]], where: '贴边选中行里的搜索命中' },
  // 提示条和 IconBadge 的成功、说明图标：旁边是中性色的字，图标在自己语气的 10% 淡底上（StatusIcon.tsx）
  ...['success', 'info'].flatMap((tone) => ['background', 'card', 'popover', 'bubble-other'].map((ground): StackedPair => ({ fg: `${tone}-strong`, ground, layers: [[tone, 0.1]], where: '淡底上的状态图标', min: NON_TEXT }))),
]

/**
 * 皮肤能改的 token（ADR 0005 第 4 条）：点缀色 brand*、自己的气泡 bubble-self*、壳底左侧光晕 wash-a。
 * 中性阶梯、sidebar*（除 sidebar-primary* / sidebar-ring）、状态色、圆角、字号都不随皮肤变；主色 primary* 属于品牌层（ADR 0016）。
 * bubble-self 由各皮肤单独指定，保证气泡上的正文、引文与图标对比度（ADR 0056）。
 */
// 主色 primary*（主按钮、勾选、开关、半选）也在品牌层（ADR 0014 / 0016）：主色跟品牌走，青、紫、琥珀是品牌色，中性皮肤是近黑
const SKIN_KEYS = /^(brand(-.+)?|bubble-self(-.+)?|wash-a|(sidebar-)?ring|(sidebar-)?primary(-.+)?|highlight|row-selected|selection(-.+)?|menu-current(-foreground)?|menu-indicator)$/
/** 跟着本色走的状态档：皮肤换了本色，这几档也要换 */
const STATES = ['hover', 'pressed'] as const
const SKIN_FIELDS = new Set(['format', 'name', 'base', 'source', 'scope', 'achromatic', 'cssVars', 'derived', 'contrastWaivers'])
/** 无彩皮肤里灰色 token 允许的 OKLCH 彩度上限（取整到 8 位 sRGB 的误差约 0.001）；基础主题里彩度低于 GRAY_CHROMA 的才算灰色（灰阶最高约 0.034；头像字母底 letter-bg-* 约 0.044，是有意的淡色） */
const ACHROMATIC_MAX = 0.004
const GRAY_CHROMA = 0.04
/** 头像字母底与作者色按名字分色，是有意的淡彩，不算灰色 */
const IDENTITY_TOKEN = /^(letter|author)-/

type Value = string | { from: string }
type Extension = { note: string; light: Value; dark: Value }
type Waiver = { fg: string; bg: string; mode: Mode; min: number; reason: string }
/** 纸面规则：mix 往 toward 混这么多（oklab）；fade 把线按这个比例淡下去（不透明的线合成在 over 上，半透明的乘透明度） */
type PaperRule = { mix: number } | { fade: number; over: string }
type Paper = { note: string; toward: string; light: Record<string, PaperRule>; dark: Record<string, PaperRule> }
type Extensions = {
  format: 1
  theme: Record<string, string>
  tokens: Record<string, Extension>
  paper?: Paper
  contrastWaivers: Waiver[]
}
type Theme = { cssVars: { theme: Record<string, string>; light: Record<string, string>; dark: Record<string, string> } }
type Overrides = Record<Mode, Record<string, string>>
type SkinSource = {
  format: 1
  name: string
  base: string
  source: { repo: string; ref: string; commit: string; files: string[] }
  /**
   * brand（默认）：只换品牌层（SKIN_KEYS）；full：皮肤对应一份完整的设计规范（灰阶、状态色、图表色都按那份规范），
   * 可以改默认主题里的任何颜色 token（ADR 0048）
   */
  scope?: 'brand' | 'full'
  /**
   * 黑白灰皮肤（中性）：基础主题里是灰色的 token，在这套皮肤里也必须是纯灰，不跟品牌皮肤的偏色走（ADR 0118）
   */
  achromatic?: boolean
  cssVars: Partial<Overrides>
  derived?: { note: string; light?: string[]; dark?: string[] }
  contrastWaivers?: Waiver[]
}
type Skin = { file: string; data: SkinSource; overrides: Overrides }

// 基础主题和每个皮肤都会走一遍扩展解析，同一个问题只报一次
const errors = new Set<string>()
const notices = new Set<string>()
const fail = (message: string) => errors.add(message)

// ---------- 值的安全与格式 ----------

const UNSAFE = /url\(|https?:|javascript:|expression\(|[<>;{}\\]|@import/i
const NUM = String.raw`-?(?:\d+\.?\d*|\.\d+)`
const PCT = String.raw`${NUM}%`
const NUM_OR_PCT = String.raw`(?:${PCT}|${NUM})`
const ALPHA = String.raw`(?:\s*/\s*${NUM_OR_PCT})?`
const COLOR_FORMS = [
  /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i,
  new RegExp(String.raw`^rgba?\(\s*${NUM_OR_PCT}\s*,\s*${NUM_OR_PCT}\s*,\s*${NUM_OR_PCT}\s*(?:,\s*${NUM_OR_PCT}\s*)?\)$`, 'i'),
  new RegExp(String.raw`^rgba?\(\s*${NUM_OR_PCT}\s+${NUM_OR_PCT}\s+${NUM_OR_PCT}${ALPHA}\s*\)$`, 'i'),
  new RegExp(String.raw`^hsla?\(\s*${NUM}(?:deg)?\s*,?\s*${PCT}\s*,?\s*${PCT}\s*(?:(?:,|/)\s*${NUM_OR_PCT}\s*)?\)$`, 'i'),
  new RegExp(String.raw`^oklch\(\s*${NUM_OR_PCT}\s+${NUM_OR_PCT}\s+${NUM}(?:deg)?${ALPHA}\s*\)$`, 'i'),
]
const LENGTH = new RegExp(String.raw`^${NUM}(?:rem|px)?$`)

function checkSafe(where: string, value: unknown): value is string {
  if (typeof value !== 'string') {
    fail(`${where}: 值必须是字符串，实际是 ${JSON.stringify(value)}`)
    return false
  }
  if (UNSAFE.test(value)) {
    fail(`${where}: 含不允许的内容（远程引用、脚本或 CSS 语句）：${value}`)
    return false
  }
  return true
}

function checkColor(where: string, value: unknown): value is string {
  if (!checkSafe(where, value)) return false
  if (!COLOR_FORMS.some((form) => form.test(value.trim()))) {
    fail(`${where}: 不是 hex / rgb(a) / hsl / oklch 颜色：${value}`)
    return false
  }
  return true
}

// ---------- 颜色换算（sRGB，0–1）与对比度 ----------

type RGBA = [number, number, number, number]

function parseNumber(token: string, scale: number): number {
  return token.endsWith('%') ? (parseFloat(token) / 100) * scale : parseFloat(token)
}

function parseAlpha(token: string | undefined): number {
  return token === undefined ? 1 : parseNumber(token, 1)
}

function linearToSrgb(x: number): number {
  return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055
}

function parseColor(value: string): RGBA {
  const v = value.trim().toLowerCase()
  if (v.startsWith('#')) {
    let hex = v.slice(1)
    if (hex.length <= 4) hex = [...hex].map((c) => c + c).join('')
    const n = (i: number) => parseInt(hex.slice(i, i + 2), 16) / 255
    return [n(0), n(2), n(4), hex.length === 8 ? n(6) : 1]
  }
  const args = v.slice(v.indexOf('(') + 1, -1).split(/[\s,/]+/).filter(Boolean)
  if (v.startsWith('rgb')) {
    return [parseNumber(args[0], 255) / 255, parseNumber(args[1], 255) / 255, parseNumber(args[2], 255) / 255, parseAlpha(args[3])]
  }
  if (v.startsWith('hsl')) {
    const h = (((parseFloat(args[0]) % 360) + 360) % 360) / 360
    const s = parseFloat(args[1]) / 100
    const l = parseFloat(args[2]) / 100
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    const hue = (t: number) => {
      const u = t < 0 ? t + 1 : t > 1 ? t - 1 : t
      if (u < 1 / 6) return p + (q - p) * 6 * u
      if (u < 1 / 2) return q
      if (u < 2 / 3) return p + (q - p) * (2 / 3 - u) * 6
      return p
    }
    return [hue(h + 1 / 3), hue(h), hue(h - 1 / 3), parseAlpha(args[3])]
  }
  // oklch → oklab → 线性 sRGB → sRGB（Björn Ottosson 的矩阵）
  const L = parseNumber(args[0], 1)
  const C = parseNumber(args[1], 0.4)
  const H = (parseFloat(args[2]) * Math.PI) / 180
  const a = C * Math.cos(H)
  const b = C * Math.sin(H)
  const l_ = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m_ = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s_ = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const lin = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ]
  const [r, g, bl] = lin.map((x) => Math.min(1, Math.max(0, linearToSrgb(x))))
  return [r, g, bl, parseAlpha(args[3])]
}

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

/** sRGB（0–1）→ oklab（Björn Ottosson） */
function toOklab([r, g, b]: RGBA): [number, number, number] {
  const [lr, lg, lb] = [r, g, b].map(srgbToLinear)
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function fromOklab([L, a, b]: [number, number, number]): [number, number, number] {
  const l_ = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m_ = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s_ = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const lin = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ]
  return lin.map((x) => Math.min(1, Math.max(0, linearToSrgb(x)))) as [number, number, number]
}

const hex = (channels: number[]) => `#${channels.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')}`

/** 同 CSS color-mix(in oklab, base, toward amount)：base 必须不透明 */
function mixOklab(base: string, toward: string, amount: number): string | undefined {
  const from = parseColor(base)
  const to = parseColor(toward)
  if (from[3] < 1) return undefined
  const a = toOklab(from)
  const b = toOklab(to)
  return hex(fromOklab([0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * amount) as [number, number, number]))
}

/** 线淡下去：半透明的线乘透明度；不透明的线按这个比例合成在 ground 上（同 Tailwind 的 border-border/70 画在卡片上） */
function fadeLine(line: string, ground: string, amount: number): string {
  const top = parseColor(line)
  if (top[3] < 1) {
    const channel = (c: number) => Math.round(c * 255)
    return `rgba(${channel(top[0])},${channel(top[1])},${channel(top[2])},${Number((top[3] * amount).toFixed(3))})`
  }
  return hex(over([top[0], top[1], top[2], amount], parseColor(ground)).slice(0, 3))
}

function over(top: RGBA, bottom: RGBA): RGBA {
  const a = top[3]
  return [top[0] * a + bottom[0] * (1 - a), top[1] * a + bottom[1] * (1 - a), top[2] * a + bottom[2] * (1 - a), 1]
}

function luminance([r, g, b]: RGBA): number {
  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

function contrast(fg: string, bg: string, base: string): number {
  const ground = over(parseColor(bg), parseColor(base))
  const ink = over(parseColor(fg), ground)
  const [hi, lo] = [luminance(ink), luminance(ground)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// ---------- 读入与合并 ----------

function readJson<T>(path: string): T {
  try {
    return JSON.parse(readFileSync(resolve(root, path), 'utf8')) as T
  } catch (error) {
    console.error(`读不了 ${path}：${error instanceof Error ? error.message : String(error)}`)
    process.exit(1)
  }
}

function importSource(source: unknown): Theme['cssVars'] {
  const vars = (source as { cssVars?: Record<string, Record<string, unknown>> })?.cssVars
  const out: Theme['cssVars'] = { theme: {}, light: {}, dark: {} }
  if (!vars || typeof vars !== 'object') {
    fail(`${SOURCE}: 缺少 cssVars`)
    return out
  }
  for (const key of Object.keys(vars)) {
    if (key !== 'theme' && key !== 'light' && key !== 'dark') fail(`${SOURCE}: cssVars 下不认识 ${key}`)
  }

  const hoisted: Record<string, string> = {}
  for (const [key, value] of Object.entries(vars.theme ?? {})) {
    const where = `${SOURCE} cssVars.theme.${key}`
    if (DROPPED.test(key)) notices.add(`丢弃 ${where}`)
    else if (key === 'radius') {
      if (checkSafe(where, value) && LENGTH.test(value)) out.theme.radius = value
      else fail(`${where}: radius 必须是长度（rem / px / 数字）：${String(value)}`)
    } else fail(`${where}: 不认识的 key`)
  }

  for (const mode of MODES) {
    const block = vars[mode]
    if (!block || typeof block !== 'object') {
      fail(`${SOURCE}: 缺少 cssVars.${mode}`)
      continue
    }
    for (const [key, value] of Object.entries(block)) {
      const where = `${SOURCE} cssVars.${mode}.${key}`
      if (DROPPED.test(key)) notices.add(`丢弃 ${where}`)
      else if (key === 'radius') {
        // tweakcn 会在 light / dark 里各写一份 radius，NSH 只需要一份：提到 theme 段，两边必须相同
        if (!checkSafe(where, value) || !LENGTH.test(value)) fail(`${where}: radius 必须是长度：${String(value)}`)
        else if (hoisted.radius !== undefined && hoisted.radius !== value) fail(`${where}: light 与 dark 的 radius 不同`)
        else hoisted.radius = value
      } else if (!STANDARD.includes(key)) fail(`${where}: 不是 shadcn 标准 token；桌面端自有 token 写进 ${EXTENSIONS}`)
      else if (checkColor(where, value)) out[mode][key] = value
    }
  }
  if (hoisted.radius !== undefined) {
    if (out.theme.radius !== undefined && out.theme.radius !== hoisted.radius) fail(`${SOURCE}: theme.radius 与 light / dark 的 radius 不同`)
    out.theme.radius = hoisted.radius
  }
  return out
}

function applyExtensions(base: Theme['cssVars'], ext: Extensions, overrides?: Overrides): Theme['cssVars'] {
  if (ext.format !== 1) fail(`${EXTENSIONS}: format 必须是 1，实际是 ${String(ext.format)}`)
  const theme = { ...base.theme }
  for (const [key, value] of Object.entries(ext.theme ?? {})) {
    if (key in theme) fail(`${EXTENSIONS} theme.${key}: 已由 tweakcn 源提供，不能在扩展里覆盖`)
    else if (checkSafe(`${EXTENSIONS} theme.${key}`, value)) theme[key] = value
  }

  const out: Theme['cssVars'] = { theme, light: {}, dark: {} }
  for (const mode of MODES) {
    const resolved: Record<string, string> = {}
    for (const key of STANDARD) if (key in base[mode]) resolved[key] = base[mode][key]
    // 皮肤的值先放进去：扩展 token 里 from 指向它们的会跟着变
    Object.assign(resolved, overrides?.[mode] ?? {})
    // 皮肤换了品牌色却没给图表主色：用皮肤自己的品牌色，不串成基础主题的颜色
    const ownBrand = overrides?.[mode].brand
    if (ownBrand !== undefined && resolved['chart-brand'] === undefined) resolved['chart-brand'] = ownBrand

    const resolving = new Set<string>()
    const resolveToken = (name: string, trail: string): string | undefined => {
      if (name in resolved) return resolved[name]
      const token = ext.tokens[name]
      if (!token) {
        fail(`${trail}: 引用的 token ${name} 不存在`)
        return undefined
      }
      if (resolving.has(name)) {
        fail(`${trail}: 循环引用 ${[...resolving, name].join(' → ')}`)
        return undefined
      }
      resolving.add(name)
      const value = token[mode]
      const where = `${EXTENSIONS} tokens.${name}.${mode}`
      let result: string | undefined
      if (value && typeof value === 'object' && 'from' in value) result = resolveToken(value.from, where)
      else if (checkColor(where, value)) result = value
      resolving.delete(name)
      if (result !== undefined) resolved[name] = result
      return result
    }

    // 纸面：页面与卡片底往品牌色偏一点，
    // 容器的线淡一档，卡和线的反差变小、整页成一个色调。皮肤换了品牌色，纸面跟着换；扩展 token 里 from 它们的也跟着变
    const paper = ext.paper
    if (paper) {
      if (!paper.note?.trim()) fail(`${EXTENSIONS} paper: 缺少 note（用途说明）`)
      const toward = resolveToken(paper.toward, `${EXTENSIONS} paper.toward`)
      for (const [key, rule] of Object.entries(paper[mode] ?? {})) {
        const where = `${EXTENSIONS} paper.${mode}.${key}`
        const value = resolved[key]
        if (value === undefined) fail(`${where}: 主题里没有 ${key}`)
        else if ('mix' in rule) {
          if (!(rule.mix > 0 && rule.mix < 0.2)) fail(`${where}: mix 应在 0–0.2 之间（纸面只偏一点）`)
          else if (toward !== undefined) {
            const mixed = mixOklab(value, toward, rule.mix)
            if (mixed === undefined) fail(`${where}: ${key} 是半透明色，不能混`)
            else resolved[key] = mixed
          }
        } else {
          const ground = resolved[rule.over]
          if (!(rule.fade > 0 && rule.fade <= 1)) fail(`${where}: fade 应在 0–1 之间`)
          else if (ground === undefined) fail(`${where}: 主题里没有 ${rule.over}`)
          else resolved[key] = fadeLine(value, ground, rule.fade)
        }
      }
    }

    for (const [name, token] of Object.entries(ext.tokens ?? {})) {
      if (STANDARD.includes(name)) fail(`${EXTENSIONS} tokens.${name}: 与 shadcn 标准 token 重名，标准 token 只能由 tweakcn 源提供`)
      else if (!token.note?.trim()) fail(`${EXTENSIONS} tokens.${name}: 缺少 note（用途说明）`)
      else resolveToken(name, `${EXTENSIONS} tokens.${name}.${mode}`)
    }
    out[mode] = resolved
  }

  const light = Object.keys(out.light)
  const dark = Object.keys(out.dark)
  for (const key of light) if (!dark.includes(key)) fail(`${key}: 只有 light，没有 dark`)
  for (const key of dark) if (!light.includes(key)) fail(`${key}: 只有 dark，没有 light`)
  return out
}

/**
 * label 是报错里的主题名。own 是这个主题自己登记的豁免，没用上就要删；
 * inherited 是皮肤从基础主题继承来的豁免，皮肤没碰到那组配色时用得上，用不上不报。
 * more 是应用自己登记的配对。配对里的颜色少一个就是没过：没法算，不能当过（docs/component-standard.md 12.4）。
 */
function checkContrast(label: string, vars: Theme['cssVars'], own: Waiver[], inherited: Waiver[] = [], more: StackedPair[] = []): void {
  const waivers = [...own, ...inherited]
  const used = new Set<Waiver>()
  const lacks = (mode: Mode, names: string[], pair: string) => {
    const gone = [...new Set(names)].filter((name) => !Object.hasOwn(vars[mode], name))
    for (const name of gone) fail(`对比度 ${label} ${mode} ${pair}：缺颜色 ${name}，值是「没有」`)
    return gone.length > 0
  }
  for (const mode of MODES) {
    const tokens = vars[mode]
    const pairs: Array<[string, string, number]> = [...CONTRAST_PAIRS.filter(([, , only]) => !only || only === mode).map(([fg, bg]) => [fg, bg, AA] as [string, string, number]), ...NON_TEXT_PAIRS.map(([fg, bg]) => [fg, bg, NON_TEXT] as [string, string, number])]
    const glass: Array<[string, string, number, string]> = GLASS_PAIRS.map(([fg, bg]) => [fg, bg, NON_TEXT, GLASS_WORST[mode]])
    for (const [fg, bg, min, ground] of [...pairs.map(([fg, bg, min]) => [fg, bg, min, undefined] as [string, string, number, string | undefined]), ...glass]) {
      if (lacks(mode, [fg, bg, 'background'], `${fg} / ${bg}`)) continue
      const ratio = contrast(tokens[fg], tokens[bg], ground ?? tokens.background)
      if (ratio >= min) continue
      const waiver = waivers.find((w) => w.fg === fg && w.bg === bg && w.mode === mode)
      if (waiver) used.add(waiver)
      const where = ground === undefined ? '' : `（叠在 ${ground} 上）`
      if (!waiver) fail(`对比度 ${label} ${mode} ${fg} / ${bg}${where} = ${ratio}，低于 ${min}`)
      else if (ratio < waiver.min) fail(`对比度 ${label} ${mode} ${fg} / ${bg} = ${ratio}，低于豁免下限 ${waiver.min}（${waiver.reason}）`)
      else notices.add(`对比度豁免 ${label} ${mode} ${fg} / ${bg} = ${ratio}：${waiver.reason}`)
    }
  }
  for (const mode of MODES) {
    const tokens = vars[mode]
    for (const pair of [...STACKED_PAIRS, ...more]) {
      const stack = `${pair.fg} / ${pair.layers.map(([name, alpha]) => `${name}@${alpha}`).join('+')} 叠在 ${pair.ground}（${pair.where}）`
      if (lacks(mode, [pair.fg, pair.ground, ...pair.layers.map(([name]) => name)], stack)) continue
      let ground = parseColor(tokens[pair.ground])
      for (const [name, alpha] of pair.layers) {
        const layer = parseColor(tokens[name])
        ground = over([layer[0], layer[1], layer[2], layer[3] * alpha], ground)
      }
      const ink = over(parseColor(tokens[pair.fg]), ground)
      const [hi, lo] = [luminance(ink), luminance(ground)].sort((x, y) => y - x)
      const ratio = (hi + 0.05) / (lo + 0.05)
      const min = pair.min ?? AA
      if (ratio < min) fail(`对比度 ${label} ${mode} ${stack} = ${ratio}，低于 ${min}`)
    }
  }
  for (const waiver of own) {
    if (!used.has(waiver)) fail(`${label} contrastWaivers: ${waiver.mode} ${waiver.fg} / ${waiver.bg} 已达标或不在检查范围，删掉这条豁免`)
  }
}

function loadSkins(base: Theme['cssVars'], ext: Extensions): Skin[] {
  let files: string[] = []
  try {
    files = readdirSync(join(root, SKIN_DIR)).filter((file) => file.endsWith(SKIN_SUFFIX)).sort()
  } catch {
    return []
  }
  return files.map((file) => {
    const path = `${SKIN_DIR}/${file}`
    const data = readJson<SkinSource>(path)
    const overrides: Overrides = { light: {}, dark: {} }
    for (const key of Object.keys(data)) if (!SKIN_FIELDS.has(key)) fail(`${path}: 不认识的字段 ${key}（主题包只能含 token 值与来源说明）`)
    if (data.format !== 1) fail(`${path}: format 必须是 1，实际是 ${String(data.format)}`)
    if (data.scope !== undefined && data.scope !== 'brand' && data.scope !== 'full') fail(`${path}: scope 只能是 brand 或 full，实际是 ${String(data.scope)}`)
    if (data.achromatic !== undefined && typeof data.achromatic !== 'boolean') fail(`${path}: achromatic 只能是 true 或 false`)
    const full = data.scope === 'full'
    const expected = file.slice(0, -SKIN_SUFFIX.length)
    if (data.name !== expected) fail(`${path}: name 必须与文件名一致（${expected}），实际是 ${String(data.name)}`)
    if (data.name === BASE_NAME) fail(`${path}: 皮肤不能叫 ${BASE_NAME}，那是默认主题`)
    if (data.base !== BASE_NAME) fail(`${path}: base 只能是 ${BASE_NAME}，实际是 ${String(data.base)}`)
    const src = data.source
    if (!src || !src.repo || !src.commit || !Array.isArray(src.files)) fail(`${path}: source 要写明 repo、commit 与 files`)
    else for (const [field, value] of Object.entries(src)) checkSafe(`${path} source.${field}`, Array.isArray(value) ? value.join(' ') : value)

    for (const mode of MODES) {
      const block = data.cssVars?.[mode]
      if (!block || typeof block !== 'object') {
        fail(`${path}: 缺少 cssVars.${mode}`)
        continue
      }
      for (const [key, value] of Object.entries(block)) {
        const where = `${path} cssVars.${mode}.${key}`
        if (!full && !SKIN_KEYS.test(key)) fail(`${where}: 皮肤只能改品牌层（brand*、primary*、sidebar-primary*、bubble-self*、wash-a、ring、sidebar-ring、highlight、row-selected、selection*、menu-current*、menu-indicator，ADR 0005 / 0010 / 0014 / 0016）`)
        else if (!Object.hasOwn(base[mode], key) && !Object.hasOwn(ext.tokens, key)) fail(`${where}: 默认主题里没有这个 token`)
        else if (checkColor(where, value)) overrides[mode][key] = value
      }
      for (const key of data.derived?.[mode] ?? []) {
        if (!Object.hasOwn(block, key)) fail(`${path} derived.${mode}: ${key} 不在 cssVars.${mode} 里`)
      }
    }
    if (data.derived && !data.derived.note?.trim()) fail(`${path}: derived 要写 note，说明推导方法`)
    for (const key of Object.keys(overrides.light)) if (!Object.hasOwn(overrides.dark, key)) fail(`${path}: ${key} 只有 light，没有 dark`)
    for (const key of Object.keys(overrides.dark)) if (!Object.hasOwn(overrides.light, key)) fail(`${path}: ${key} 只有 dark，没有 light`)
    for (const mode of MODES) {
      for (const key of Object.keys(overrides[mode])) {
        for (const state of STATES) {
          const name = `${key}-${state}`
          if (typeof ext.tokens?.[name]?.[mode] === 'string' && !Object.hasOwn(overrides[mode], name)) {
            fail(`${path}: ${mode} 改了 ${key}，没给 ${name}。默认主题里它是写死的颜色，悬停或按下时会串成默认主题的颜色`)
          }
        }
      }
    }
    return { file: path, data, overrides }
  })
}

// ---------- 与 tokens.md 比对（防漂移） ----------

type DocValue = { token: string; mode: (typeof MODES)[number]; value: string; line: number }

const isColor = (value: string) => COLOR_FORMS.some((form) => form.test(value.trim()))
const ticked = (cell: string) => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1].trim())

/**
 * 读 tokens.md §1（不含 §1.8 退役）里写明了颜色值的 token：
 * - 表格行：首列是 token 名（`a` / `b`，`-foreground` 这类简写接在第一个名字后），第 2、3 列是 light / dark 的值；
 *   值不是颜色（如「= success」的说明）的行跳过。
 * - §1.4 图表、§1.6 头像是正文：按「`chart-N #hex`」「`avatar` / `avatar-foreground`：… 深色 …」取。
 */
function readTokensDoc(text: string): DocValue[] {
  const lines = text.split('\n')
  const start = lines.findIndex((l) => /^## 1\. /.test(l))
  if (start < 0) return []
  const out: DocValue[] = []
  let section = ''
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i]
    if (/^## /.test(line)) break
    if (/^### /.test(line)) {
      section = line
      continue
    }
    if (section.startsWith('### 1.8')) continue
    const at = i + 1
    if (line.startsWith('|')) {
      const cells = line.split('|').slice(1, -1).map((c) => c.trim())
      if (cells.length < 3 || /^-+$/.test(cells[0]) || cells[0] === 'token') continue
      const raw = ticked(cells[0])
      if (raw.length === 0) continue
      const names = raw.map((name) => (name.startsWith('-') ? raw[0] + name : name))
      const light = ticked(cells[1])
      const dark = ticked(cells[2])
      if (light.length !== names.length || dark.length !== names.length) continue
      if (![...light, ...dark].every(isColor)) continue
      names.forEach((token, k) => {
        out.push({ token, mode: 'light', value: light[k], line: at })
        out.push({ token, mode: 'dark', value: dark[k], line: at })
      })
      continue
    }
    if (section.startsWith('### 1.4')) {
      const split = line.indexOf('深色')
      for (const m of line.matchAll(/`(chart-\d) (#[0-9a-f]{3,8})`/gi)) {
        out.push({ token: m[1], mode: split >= 0 && (m.index ?? 0) > split ? 'dark' : 'light', value: m[2], line: at })
      }
    }
    const avatar = /`avatar` \/ `avatar-foreground`：`(#[0-9a-f]+)` \/ `(#[0-9a-f]+)`，深色 `(#[0-9a-f]+)` \/ `(#[0-9a-f]+)`/i.exec(line)
    if (avatar) {
      out.push({ token: 'avatar', mode: 'light', value: avatar[1], line: at })
      out.push({ token: 'avatar-foreground', mode: 'light', value: avatar[2], line: at })
      out.push({ token: 'avatar', mode: 'dark', value: avatar[3], line: at })
      out.push({ token: 'avatar-foreground', mode: 'dark', value: avatar[4], line: at })
    }
  }
  return out
}

const sameColor = (a: string, b: string) => {
  const x = parseColor(a)
  const y = parseColor(b)
  return x.every((v, i) => Math.abs(v - y[i]) < 0.6 / 255)
}

/** 默认主题（olo）每个写进 tokens.md 的值都要与生成结果相同；tokens.md 写了而主题里没有的 token 也算漂移 */
function checkTokensDoc(vars: Theme['cssVars'], file: string): void {
  const text = readFileSync(file, 'utf8')
  const entries = readTokensDoc(text)
  if (entries.length === 0) {
    fail(`${file}: §1 里没读到任何颜色值，表格格式可能变了`)
    return
  }
  for (const entry of entries) {
    const actual = vars[entry.mode][entry.token]
    if (actual === undefined) fail(`${file}:${entry.line}: ${entry.token} 在主题里不存在（tokens.md 写了 ${entry.mode} ${entry.value}）`)
    else if (!sameColor(actual, entry.value)) {
      fail(`${file}:${entry.line}: ${entry.mode} ${entry.token} 是 ${entry.value}，色源生成的是 ${actual}；先改 tokens.md，再改色源（ADR 0005）`)
    }
  }
  const covered = new Set(entries.map((entry) => entry.token)).size
  notices.add(`与 ${file} 比对：${covered} 个 token 一致`)
}

// 应用扩展给每个颜色一对浅深值。先叠皮肤，再叠应用默认与该皮肤的覆写，
// 最后解析共用色源里的 from，让派生色跟随应用覆写后的品牌色。
type Palette = Record<string, Record<Mode, string | { from: string }>>
/** contrast：只有应用才有的颜色和谁挨着，写法同 STACKED_PAIRS。组件库的主题里没有这些颜色，只在应用的主题里查 */
type AppTheme = { tokens?: Palette; skins?: Record<string, Palette>; tailwind?: Record<string, unknown>; contrast?: StackedPair[] }

function appColors(palette: Palette | undefined, label: string): Overrides {
  const values: Overrides = { light: {}, dark: {} }
  if (!palette || typeof palette !== 'object' || Array.isArray(palette)) {
    fail(`${label}: 必须是 token 表`)
    return values
  }
  for (const [key, color] of Object.entries(palette)) {
    for (const mode of MODES) {
      const value = color?.[mode]
      // { from: token }：取同一主题（含皮肤）里另一个 token 的值，皮肤改了它就跟着变（cutout 跟 ground-tint）
      if (value && typeof value === 'object' && typeof value.from === 'string') values[mode][key] = `${FROM}${value.from}`
      else if (checkColor(`${label} ${key}.${mode}`, value)) values[mode][key] = value as string
    }
  }
  return values
}

const FROM = 'from:'

/** 把应用覆写里的 { from } 换成同一份覆写（皮肤已叠好）或共享主题里那个 token 的值 */
function resolveAppRefs(overrides: Overrides, base: Theme['cssVars'], label: string): Overrides {
  const out: Overrides = { light: { ...overrides.light }, dark: { ...overrides.dark } }
  for (const mode of MODES) {
    const lookup = (key: string, seen: string[]): string | undefined => {
      const value = out[mode][key] ?? base[mode][key]
      if (value === undefined) {
        fail(`${label} ${seen[0]}.${mode}: 引用的 token ${key} 不存在`)
        return undefined
      }
      if (!value.startsWith(FROM)) return value
      const next = value.slice(FROM.length)
      if (seen.includes(next)) {
        fail(`${label} ${seen[0]}.${mode}: 循环引用 ${[...seen, next].join(' → ')}`)
        return undefined
      }
      return lookup(next, [...seen, next])
    }
    for (const [key, value] of Object.entries(out[mode])) {
      if (!value.startsWith(FROM)) continue
      const resolved = lookup(value.slice(FROM.length), [key, value.slice(FROM.length)])
      if (resolved !== undefined) out[mode][key] = resolved
    }
  }
  return out
}

if (process.argv.includes('--pairs')) {
  const flat = (rows: Array<[string, string, Mode?]>, min: number) => rows.map(([fg, ground, mode]) => ({ fg, ground, layers: [], min, mode }))
  console.log(JSON.stringify([...flat(CONTRAST_PAIRS, AA), ...flat(NON_TEXT_PAIRS, NON_TEXT), ...flat(GLASS_PAIRS, NON_TEXT), ...STACKED_PAIRS]))
  process.exit(0)
}

const appArg = option('--app')
const appDir = appArg && resolve(appArg)
const doc = option('--tokens-doc')
const preview = option('--preview')
const checkOnly = process.argv.includes('--check')
if (checkOnly && preview) throw new Error('--check 和 --preview 不能同时使用')

const extensions = readJson<Extensions>(EXTENSIONS)
// 结构 token（ADR 0015）：默认主题里声明的值必须等于默认种子推出来的值，组件库 style.ts 与 extensions.json 不能各改各的
// （自测用的临时根目录没有结构 token，跳过）
if (Object.keys(extensions.theme ?? {}).some((key) => key.startsWith('control-h-'))) {
  for (const [key, value] of Object.entries(structureTokens(DEFAULT_SEED))) {
    if (extensions.theme[key] !== value) fail(`${EXTENSIONS} theme.${key}: 应为 ${value}（packages/ui/src/style.ts 默认种子），实际 ${extensions.theme[key] ?? '缺'}`)
  }
}
const source = importSource(readJson<unknown>(SOURCE))
const vars = applyExtensions(source, extensions)
const baseWaivers = extensions.contrastWaivers ?? []
checkContrast(BASE_NAME, vars, baseWaivers)
const skins = loadSkins(vars, extensions)
const appFile = appDir && join(appDir, 'themes/app.json')
const app = appFile && existsSync(appFile) ? readJson<AppTheme>(appFile) : undefined
const colors = appDir ? appColors(app?.tokens ?? {}, 'themes/app.json tokens') : undefined
const appSkins = new Map<string, Overrides>()
for (const [name, palette] of Object.entries(app?.skins ?? {})) {
  if (!skins.some((skin) => skin.data.name === name)) fail(`themes/app.json skins: 未知皮肤 ${name}`)
  const overrides = appColors(palette, `themes/app.json skins.${name}`)
  // 对应的组件库皮肤声明了 scope: full 时，应用层同名皮肤也可以改非品牌层（ADR 0048）
  const fullSkin = skins.find((skin) => skin.data.name === name)?.data.scope === 'full'
  for (const key of Object.keys(overrides.light)) {
    if (Object.hasOwn(vars.light, key) && !fullSkin && !SKIN_KEYS.test(key)) fail(`themes/app.json skins.${name}: 皮肤只能改共享主题的品牌层，不能改 ${key}`)
    if (!Object.hasOwn(vars.light, key) && !Object.hasOwn(colors?.light ?? {}, key)) fail(`themes/app.json skins.${name}: 默认主题缺少 ${key}`)
  }
  appSkins.set(name, overrides)
}

const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n'
const outputs = new Map<string, { content: string; cssVars?: Theme['cssVars'] }>()
const preset = readJson<Record<string, unknown>>('tailwind.json')

function mergePreset(base: Record<string, unknown>, additions: Record<string, unknown>): Record<string, unknown> {
  const merged = { ...base }
  for (const [group, value] of Object.entries(additions)) {
    const existing = merged[group]
    const isMap = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x)
    merged[group] = isMap(existing) && isMap(value) ? { ...existing, ...value } : value
  }
  return merged
}

/** 无彩皮肤：基础主题里是灰色的 token（纸面混色之后），这里彩度也不能超过 ACHROMATIC_MAX；半透明色看自身颜色 */
function checkAchromatic(label: string, base: Theme['cssVars'], vars: Theme['cssVars']): void {
  const chroma = (value: string) => {
    const [, a, b] = toOklab(parseColor(value))
    return Math.hypot(a, b)
  }
  for (const mode of MODES) {
    for (const [key, value] of Object.entries(vars[mode])) {
      const baseValue = base[mode][key]
      if (baseValue === undefined || IDENTITY_TOKEN.test(key) || chroma(baseValue) >= GRAY_CHROMA) continue
      const c = chroma(value)
      if (c > ACHROMATIC_MAX) fail(`彩度 ${label} ${mode} ${key} = ${value}（OKLCH 彩度 ${c}），无彩皮肤的灰色不能超过 ${ACHROMATIC_MAX}`)
    }
  }
}

function addThemeFile(file: string, data: Theme & Record<string, unknown>): void {
  outputs.set(file, { content: json(data), cssVars: data.cssVars })
}

function addThemes(dir: string, skinDir: string, defaults?: Overrides): void {
  const base = defaults ? applyExtensions(source, extensions, resolveAppRefs(defaults, vars, 'themes/app.json tokens')) : vars
  if (defaults) checkContrast('app/olo', base, baseWaivers, [], app?.contrast)
  if (doc && dir === (appDir ?? root)) checkTokensDoc(base, resolve(doc))
  let selected = base
  for (const skin of skins) {
    const name = skin.data.name
    const appSkin = defaults && appSkins.get(name)
    const merged = applyExtensions(source, extensions, resolveAppRefs({
      light: { ...skin.overrides.light, ...defaults?.light, ...appSkin?.light },
      dark: { ...skin.overrides.dark, ...defaults?.dark, ...appSkin?.dark },
    }, vars, `themes/app.json skins.${name}`))
    checkContrast(defaults ? `app/${name}` : name, merged, skin.data.contrastWaivers ?? [], baseWaivers, defaults ? app?.contrast : [])
    if (skin.data.achromatic === true) checkAchromatic(defaults ? `app/${name}` : name, base, merged)
    if (name === preview) selected = merged
    addThemeFile(join(dir, skinDir, `${name}.json`), {
      format: 1, name, base: skin.data.base, source: skin.data.source, cssVars: merged,
    })
  }
  addThemeFile(join(dir, 'theme.json'), { cssVars: selected })
  // nsh.json 还由应用维护版本、能力等。只有 tailwind 段过期才重写它。
  const configPath = dir === root ? join(dir, 'example/nsh.json') : join(dir, 'nsh.json')
  const config = readJson<Record<string, unknown>>(configPath)
  // 应用自建字号、缓动或其他组须保留。共享键的覆盖由应用色源显式声明，使 --check 能发现漂移。
  const tailwind = dir === appDir
    ? mergePreset(mergePreset((config.tailwind ?? {}) as Record<string, unknown>, preset), app?.tailwind ?? {})
    : preset
  if (!isDeepStrictEqual(config.tailwind, tailwind)) outputs.set(configPath, { content: json({ ...config, tailwind }) })
}

function reportMissingKeys(file: string, expected: Theme['cssVars'], content: string): void {
  let saved: Partial<Theme> | null
  try {
    saved = JSON.parse(content)
  } catch {
    console.error(`  ${file} 不是有效的 JSON`)
    return
  }
  for (const group of ['theme', ...MODES] as const) {
    const declared = saved?.cssVars?.[group] ?? {}
    for (const key of Object.keys(expected[group])) {
      if (!Object.hasOwn(declared, key)) console.error(`  ${file} 缺少 cssVars.${group}.${key}`)
    }
  }
}

addThemes(root, 'theme')
if (appDir) addThemes(appDir, 'themes', colors)
if (preview && !skins.some((skin) => skin.data.name === preview)) fail(`--preview ${preview}: 没有 ${SKIN_DIR}/${preview}${SKIN_SUFFIX}`)

for (const notice of notices) console.log(`  ${notice}`)
if (errors.size) {
  for (const message of errors) console.error(`✗ ${message}`)
  // 等写完再退：报得多的时候，Linux 上写到一半就退，后面几条看不到
  await Promise.all([process.stdout, process.stderr].map((stream) => new Promise<void>((done) => stream.write('', () => done()))))
  process.exit(1)
}

if (preview) {
  const file = join(appDir ?? root, 'theme.json')
  writeFileSync(file, outputs.get(file)!.content)
  console.log(`! ${file} 现在是 ${preview} 皮肤的预览，截完图后重新生成即可恢复`)
} else {
  for (const [file, { content, cssVars }] of outputs) {
    const saved = existsSync(file) ? readFileSync(file, 'utf8') : undefined
    if (saved === content) continue
    if (checkOnly) {
      console.error(`✗ ${file} 与生成结果不一致`)
      if (cssVars && saved !== undefined) reportMissingKeys(file, cssVars, saved)
      process.exitCode = 1
    } else {
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, content)
    }
  }
  if (!process.exitCode) {
    const files = ['theme.json', ...skins.map((skin) => `theme/${skin.data.name}.json`)]
    console.log(`✓ ${checkOnly ? '已核对' : '已生成'} ${files.join('、')} 和 Tailwind 预设（${Object.keys(vars.light).length} 个组件库颜色 × 2）`)
  }
}
