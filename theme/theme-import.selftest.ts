#!/usr/bin/env node
// theme-import 的反例自测：每个用例在临时目录里放一份源文件，断言成功 / 失败与输出里的关键字。
//   node theme/theme-import.selftest.ts
// 不叫 *.test.ts：那是 nsh test 的入口，会被当成应用测试加载。

import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { cpus, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const script = join(dirname(fileURLToPath(import.meta.url)), 'theme-import.ts')
const library = join(dirname(script), '..')

type Mode = 'light' | 'dark'
type Pair = { fg: string; ground: string; layers: [string, number][]; min?: number; mode?: Mode }
type Colors = Record<Mode, Record<string, string>>
/** 登记了的全部配对；组件库现在真正用着的颜色；补小主题用的一套纯灰 */
const PAIRS = JSON.parse(spawnSync(process.execPath, ['--no-warnings', script, '--pairs'], { encoding: 'utf8' }).stdout) as Pair[]
const colorsOf = (file: string) => (JSON.parse(readFileSync(join(library, file), 'utf8')) as { cssVars: Colors }).cssVars
const REAL = colorsOf('theme.json')
const PLAIN = colorsOf('theme/neutral.json')
const STANDARD = Object.keys(colorsOf('theme/src/olo.source.json').light)
const namesOf = (pair: Pair) => [pair.fg, pair.ground, ...pair.layers.map(([name]) => name)]

const pair = (light: Record<string, string>, dark: Record<string, string> = light) => ({ light, dark })
const baseColors = { background: '#ffffff', foreground: '#111111', primary: '#0b6b61', 'primary-foreground': '#ffffff' }
const darkColors = { background: '#111111', foreground: '#f5f5f5', primary: '#5ed9cc', 'primary-foreground': '#062320' }
const source = (extra: Record<string, unknown> = {}) => ({ cssVars: { theme: { radius: '0.5rem' }, ...pair(baseColors, darkColors), ...extra } })
// 扩展里放一个点缀色 brand，皮肤用例改它
const BRAND = {
  brand: { note: '点缀色', light: '#0b6b61', dark: '#5ed9cc' },
  'brand-text': { note: '点缀色文字', light: '#0b6b61', dark: '#5ed9cc' },
}
const extensions = (extra: Record<string, unknown> = {}) => ({ format: 1, theme: { 'font-sans': 'system-ui' }, tokens: BRAND, contrastWaivers: [], ...extra })

const menuExtensions = (fill = '#eeeeee', ink = '#111111', indicator = '#525252', glass = '#ffffffee') => extensions({ tokens: {
  ...BRAND,
  'menu-current': { note: '导航行淡底', light: fill, dark: '#333333' },
  'menu-current-foreground': { note: '导航行文字', light: ink, dark: '#fafafa' },
  'menu-indicator': { note: '键盘内环与勾', light: indicator, dark: '#c4c4c4' },
  'popover-glass': { note: '玻璃面', light: glass, dark: '#111111ee' },
} })
const menuSource = () => source({ light: { ...baseColors, popover: '#ffffff' }, dark: { ...darkColors, popover: '#111111' } })

type Case = { name: string; source: unknown; extensions: unknown; skin?: unknown; doc?: string; ok: boolean; output: string; /** 不补颜色，看缺了报不报 */ bare?: true }

/** 用例只写它关心的几个颜色，配对里要用到的其余颜色照中性皮肤补上：少一个就算没过 */
function filled(from: { source: unknown; extensions: unknown }): { source: unknown; extensions: unknown } {
  const made = structuredClone(from) as { source: { cssVars: Partial<Colors> }; extensions: { tokens?: Record<string, unknown> } }
  const { light, dark } = made.source.cssVars
  const tokens = made.extensions.tokens
  if (!light || !dark || !tokens) return made
  for (const name of new Set(PAIRS.flatMap(namesOf))) {
    if (STANDARD.includes(name)) { light[name] ??= PLAIN.light[name]; dark[name] ??= PLAIN.dark[name] }
    else tokens[name] ??= { note: '自测补上的', light: PLAIN.light[name], dark: PLAIN.dark[name] }
  }
  return made
}

// tokens.md 的最小样例：§1 一张色表（行写法与正式文档相同），§1.8 退役表不参与比对
const doc = (rows: string, retired = '') =>
  ['# tokens', '## 1. 颜色', '### 1.1 中性', '| token | light | dark | 说明 |', '|---|---|---|---|', rows, '### 1.8 退役', '| token | 现用处 |', '|---|---|', retired, '## 2. 圆角', '| `background` | `#000000` | `#000000` | 不在 §1，不比对 |'].join('\n')
const DOC_OK = '| `background` / `foreground` | `#ffffff` / `#111111` | `#111111` / `#f5f5f5` | x |'

const skin = (extra: Record<string, unknown> = {}) => ({
  format: 1,
  name: 'violet',
  base: 'olo',
  source: { repo: 'example/console', ref: 'main', commit: 'abc1234', files: ['tokens.css'] },
  cssVars: pair({ brand: '#4b2bb8' }, { brand: '#c9c2ff' }),
  ...extra,
})

/** 不透明的两个颜色差几倍，不取整。和 theme-import.ts 各写一份，对得上才说明报出来的是原值 */
function contrast(a: string, b: string): number {
  const light = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i], 0)
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const cases: Case[] = [
  { name: '菜单当前行浅深色对比度达标', source: menuSource(), extensions: menuExtensions(), ok: true, output: '已生成 theme.json' },
  { name: '菜单当前行前景不足 4.5:1 被拒', source: menuSource(), extensions: menuExtensions('#eeeeee', '#bbbbbb'), ok: false, output: 'menu-current-foreground / menu-current' },
  { name: '菜单内环对当前行不足 3:1 被拒', source: menuSource(), extensions: menuExtensions('#dddddd', '#111111', '#999999'), ok: false, output: 'menu-indicator / menu-current' },
  { name: '菜单当前行不能只测静态玻璃面', source: menuSource(), extensions: menuExtensions('#eeeeee', '#111111', '#525252', '#ffffff80'), ok: false, output: 'menu-indicator / popover-glass（叠在 #000000 上）' },
  { name: '最小合法主题', source: source(), extensions: extensions(), ok: true, output: '已生成 theme.json' },
  { name: '配对里的颜色缺了要报，不能跳过', source: source(), extensions: extensions(), bare: true, ok: false, output: '对比度 olo light muted-foreground / background：缺颜色 muted-foreground，值是「没有」' },
  { name: '叠色配对里缺一层也要报', source: source(), extensions: extensions(), bare: true, ok: false, output: '（选中行里的浅底标签）：缺颜色 row-selected，值是「没有」' },
  {
    name: 'oklch / hsl / 带 alpha 都接受',
    source: { cssVars: { theme: {}, ...pair({ ...baseColors, border: 'oklch(0.922 0 0 / 50%)', ring: 'hsl(262 83% 58%)', input: 'rgba(0,0,0,0.1)' }, { ...darkColors, border: 'oklch(1 0 0 / 10%)', ring: 'hsl(262, 83%, 78%)', input: 'rgb(255 255 255 / 0.1)' }) } },
    extensions: extensions(),
    ok: true,
    output: '已生成',
  },
  {
    name: 'tweakcn 的 shadow / font / tracking 丢弃并提示，radius 从 light / dark 提到 theme',
    source: { cssVars: { theme: { 'font-sans': 'Inter', 'tracking-normal': '0em', spacing: '0.25rem' }, ...pair({ ...baseColors, radius: '0.625rem', 'shadow-md': '0 1px 3px hsl(0 0% 0% / 0.1)' }, { ...darkColors, radius: '0.625rem', 'shadow-md': '0 1px 3px hsl(0 0% 0% / 0.1)' }) } },
    extensions: extensions(),
    ok: true,
    output: '丢弃 theme/src/olo.source.json cssVars.light.shadow-md',
  },
  { name: '远程引用被拒', source: source({ light: { ...baseColors, background: 'url(https://evil.example/x.png)' } }), extensions: extensions(), ok: false, output: '不允许的内容' },
  { name: '非颜色值被拒', source: source({ light: { ...baseColors, primary: 'teal' } }), extensions: extensions(), ok: false, output: '不是 hex / rgb(a) / hsl / oklch 颜色' },
  { name: '源里出现非标准 token', source: source({ light: { ...baseColors, 'bubble-self': '#eeeeee' } }), extensions: extensions(), ok: false, output: '不是 shadcn 标准 token' },
  { name: '缺 dark', source: { cssVars: { theme: {}, light: baseColors } }, extensions: extensions(), ok: false, output: '缺少 cssVars.dark' },
  { name: 'light / dark 的 radius 不同', source: source({ ...pair({ ...baseColors, radius: '0.5rem' }, { ...darkColors, radius: '1rem' }) }), extensions: extensions(), ok: false, output: 'radius 不同' },
  { name: '扩展覆盖标准 token', source: source(), extensions: extensions({ tokens: { primary: { note: 'x', light: '#000000', dark: '#000000' } } }), ok: false, output: '与 shadcn 标准 token 重名' },
  { name: '扩展缺 note', source: source(), extensions: extensions({ tokens: { panel: { note: '', light: '#000000', dark: '#000000' } } }), ok: false, output: '缺少 note' },
  // 纸面：页面与卡片底往品牌色混一点、容器线淡一档
  { name: '纸面：底往品牌混、线淡一档', source: source({ light: { ...baseColors, border: '#e5e5e5' }, dark: { ...darkColors, border: 'rgba(255,255,255,0.10)' } }), extensions: extensions({ paper: { note: '纸面', toward: 'brand', ...pair({ background: { mix: 0.015 }, border: { fade: 0.7, over: 'background' } } as never) } }), ok: true, output: '已生成 theme.json' },
  { name: '纸面：混太多被拒', source: source(), extensions: extensions({ paper: { note: '纸面', toward: 'brand', ...pair({ background: { mix: 0.5 } } as never) } }), ok: false, output: 'mix 应在 0–0.2 之间' },
  { name: '纸面：不存在的 token 被拒', source: source(), extensions: extensions({ paper: { note: '纸面', toward: 'brand', ...pair({ nope: { mix: 0.015 } } as never) } }), ok: false, output: '主题里没有 nope' },
  { name: '纸面：半透明底不能混', source: source({ light: { ...baseColors, background: 'rgba(255,255,255,0.5)' } }), extensions: extensions({ paper: { note: '纸面', toward: 'brand', ...pair({ background: { mix: 0.015 } } as never) } }), ok: false, output: '是半透明色，不能混' },
  { name: '纸面：缺 note', source: source(), extensions: extensions({ paper: { note: '', toward: 'brand', ...pair({ background: { mix: 0.015 } } as never) } }), ok: false, output: 'paper: 缺少 note' },
  {
    name: '扩展循环引用',
    source: source(),
    extensions: extensions({ tokens: { a: { note: 'a', light: { from: 'b' }, dark: '#000000' }, b: { note: 'b', light: { from: 'a' }, dark: '#000000' } } }),
    ok: false,
    output: '循环引用',
  },
  { name: '扩展引用不存在的 token', source: source(), extensions: extensions({ tokens: { a: { note: 'a', light: { from: 'nope' }, dark: '#000000' } } }), ok: false, output: '引用的 token nope 不存在' },
  { name: '对比度不足', source: source({ light: { ...baseColors, foreground: '#cccccc' } }), extensions: extensions(), ok: false, output: `对比度 olo light foreground / background = ${contrast('#cccccc', '#ffffff')}，低于 4.5` },
  {
    name: '危险实心钮白字对比度不足',
    source: source(),
    extensions: extensions({ tokens: { ...BRAND,
      'destructive-solid': { note: '危险实心', light: '#f87171', dark: '#b91c1c' },
      'destructive-solid-foreground': { note: '危险实心上的字', light: '#ffffff', dark: '#ffffff' },
    } }),
    ok: false,
    output: '对比度 olo light destructive-solid-foreground / destructive-solid',
  },
  {
    // 单看 warning-text / background 达标（≈5:1），叠上选中行底与 10% 的 warning 后不到 4.5
    name: '选中行里的浅底标签：叠色后对比度不足',
    source: source(),
    extensions: extensions({ tokens: { ...BRAND,
      'row-selected': { note: '选中行', light: '#d4d4d4', dark: '#262626' },
      warning: { note: '警示', light: '#f59e0b', dark: '#f59e0b' },
      'warning-text': { note: '警示字', light: '#b45309', dark: '#fbbf24' },
    } }),
    ok: false,
    output: '叠在 background（选中行里的浅底标签）',
  },
  {
    name: '选中行的警示标签静止合格，悬停后仍需满足文字对比度',
    source: source(),
    extensions: extensions({ tokens: { ...BRAND,
      'row-selected': { note: '选中行', light: '#e9e9e9', dark: '#262626' },
      warning: { note: '警示', light: '#ac7600', dark: '#efb746' },
      'warning-text': { note: '警示字', light: '#805a00', dark: '#f3c363' },
    } }),
    ok: false,
    output: '叠在 background（选中行里的交互标签）',
  },
  {
    // brand-text-selected 单看白底够深，叠上 8% 黑的选中底后不到 4.5
    name: '选中行里的搜索命中：叠色后对比度不足',
    source: source(),
    extensions: extensions({ tokens: { ...BRAND,
      'selected-tint': { note: '选中底', light: 'rgba(0,0,0,0.08)', dark: 'rgba(255,255,255,0.11)' },
      'brand-text-selected': { note: '选中行的品牌字', light: '#007a7a', dark: '#00caca' },
    } }),
    ok: false,
    output: '叠在 background（选中行里的搜索命中）',
  },
  {
    // 单看白底有 3.3:1，叠上自己的 10% 淡底后不到 3
    name: '淡底上的状态图标：叠色后对比度不足',
    source: source(),
    extensions: extensions({ tokens: { ...BRAND,
      info: { note: '说明', light: '#2b7fff', dark: '#2b7fff' },
      'info-strong': { note: '说明图标', light: '#4a8df0', dark: '#5daeff' },
    } }),
    ok: false,
    output: '叠在 background（淡底上的状态图标） = 2.',
  },
  {
    // 图标只要 3:1，不按文字的 4.5:1 判
    name: '淡底上的状态图标：过 3:1 就行',
    source: source(),
    extensions: extensions({ tokens: { ...BRAND,
      info: { note: '说明', light: '#2b7fff', dark: '#2b7fff' },
      'info-strong': { note: '说明图标', light: '#1a6fee', dark: '#5daeff' },
    } }),
    ok: true,
    output: '已生成',
  },
  {
    name: '多余的豁免要删',
    source: source(),
    extensions: extensions({ contrastWaivers: [{ fg: 'foreground', bg: 'background', mode: 'light', min: 3, reason: 'x' }] }),
    ok: false,
    output: '删掉这条豁免',
  },
  { name: 'format 不是 1', source: source(), extensions: extensions({ format: 2 }), ok: false, output: 'format 必须是 1' },
  { name: '皮肤生成完整主题', source: source(), extensions: extensions(), skin: skin(), ok: true, output: 'theme/violet.json' },
  { name: '皮肤改非品牌 token 被拒', source: source(), extensions: extensions(), skin: skin({ cssVars: pair({ brand: '#4b2bb8', background: '#000000' }, { brand: '#c9c2ff', background: '#ffffff' }) }), ok: false, output: '皮肤只能改品牌层' },
  { name: 'scope full 的皮肤可改灰阶与状态色（ADR 0048）', source: source(), extensions: extensions(), skin: skin({ scope: 'full', cssVars: pair({ brand: '#4b2bb8', foreground: '#111111' }, { brand: '#c9c2ff', foreground: '#f5f5f5' }) }), ok: true, output: 'violet.json' },
  { name: 'scope full 也不能借原型链上的名字混进新 token', source: source(), extensions: extensions(), skin: skin({ scope: 'full', cssVars: pair({ brand: '#4b2bb8', constructor: '#123456' }, { brand: '#c9c2ff', constructor: '#123456' }) }), ok: false, output: '默认主题里没有这个 token' },
  { name: 'scope 只能是 brand 或 full', source: source(), extensions: extensions(), skin: skin({ scope: 'all' }), ok: false, output: 'scope 只能是 brand 或 full' },
  { name: '皮肤可改主色 primary（品牌层，ADR 0014）', source: source(), extensions: extensions(), skin: skin({ cssVars: pair({ brand: '#4b2bb8', primary: '#0b6b61', 'primary-hover': '#095c53', 'primary-pressed': '#084d46' }, { brand: '#c9c2ff', primary: '#5ed9cc', 'primary-hover': '#76e0d5', 'primary-pressed': '#8ee6dd' }) }), ok: true, output: 'violet.json' },
  { name: '皮肤换了本色没给按下那一档被拒', source: source(), extensions: extensions({ tokens: { ...BRAND, 'brand-pressed': { note: '按下', light: '#08544c', dark: '#7fe3d8' } } }), skin: skin(), ok: false, output: 'light 改了 brand，没给 brand-pressed' },
  { name: '按下那一档引用别的 token 时皮肤不用给', source: source(), extensions: extensions({ tokens: { ...BRAND, 'brand-pressed': { note: '按下', light: { from: 'brand-text' }, dark: { from: 'brand-text' } } } }), skin: skin(), ok: true, output: 'violet.json' },
  { name: '皮肤带脚本字段被拒', source: source(), extensions: extensions(), skin: skin({ script: 'alert(1)' }), ok: false, output: '不认识的字段 script' },
  { name: '皮肤 base 不是 olo', source: source(), extensions: extensions(), skin: skin({ base: 'other' }), ok: false, output: 'base 只能是 olo' },
  { name: '皮肤缺来源', source: source(), extensions: extensions(), skin: skin({ source: { repo: 'x' } }), ok: false, output: 'source 要写明' },
  { name: '皮肤只有 light 没有 dark', source: source(), extensions: extensions(), skin: skin({ cssVars: { light: { brand: '#4b2bb8' }, dark: {} } }), ok: false, output: 'brand 只有 light' },
  { name: '皮肤 derived 列了没覆盖的 key', source: source(), extensions: extensions(), skin: skin({ derived: { note: 'x', dark: ['wash-a'] } }), ok: false, output: 'wash-a 不在 cssVars.dark 里' },
  { name: 'tokens.md 与色源一致', source: source(), extensions: extensions(), doc: doc(DOC_OK), ok: true, output: '2 个 token 一致' },
  { name: 'tokens.md 写法不同但同色（rgb 对 hex）', source: source(), extensions: extensions(), doc: doc('| `background` | `rgb(255, 255, 255)` | `#111` | x |'), ok: true, output: '1 个 token 一致' },
  { name: 'tokens.md 与色源不一致', source: source(), extensions: extensions(), doc: doc('| `background` | `#fafafa` | `#111111` | x |'), ok: false, output: 'light background 是 #fafafa，色源生成的是 #ffffff' },
  { name: 'tokens.md 写了主题里没有的 token', source: source(), extensions: extensions(), doc: doc(`${DOC_OK}\n| \`panel\` | \`#ffffff\` | \`#000000\` | x |`), ok: false, output: 'panel 在主题里不存在' },
  { name: 'tokens.md 退役表不比对', source: source(), extensions: extensions(), doc: doc(DOC_OK, '| `panel` | `#123456` |'), ok: true, output: '2 个 token 一致' },
  { name: 'tokens.md 读不到颜色', source: source(), extensions: extensions(), doc: doc('| `background` | = 白 | = 黑 | x |'), ok: false, output: '没读到任何颜色值' },
  { name: '无彩皮肤的灰色带了颜色', source: source({ light: { ...baseColors, muted: '#f4f4f4' }, dark: { ...darkColors, muted: '#262626' } }), extensions: extensions(), skin: skin({ achromatic: true, scope: 'full', cssVars: pair({ muted: '#eef0f6', 'primary-foreground': '#ffffff' }, { muted: '#262626', 'primary-foreground': '#0a0a0a' }) }), ok: false, output: '彩度 violet light muted' },
  { name: '无彩皮肤的灰色是纯灰', source: source({ light: { ...baseColors, muted: '#f4f4f4' }, dark: { ...darkColors, muted: '#262626' } }), extensions: extensions(), skin: skin({ achromatic: true, scope: 'full', cssVars: pair({ brand: '#4b2bb8', 'chart-brand': '#525252', muted: '#f4f4f4', 'primary-foreground': '#ffffff' }, { brand: '#c9c2ff', 'chart-brand': '#a3a3a3', muted: '#262626', 'primary-foreground': '#0a0a0a' }) }), ok: true, output: 'violet.json' },
  { name: '皮肤对比度不足', source: source(), extensions: extensions(), skin: skin({ cssVars: pair({ brand: '#4b2bb8', 'brand-text': '#eeeeee' }, { brand: '#c9c2ff', 'brand-text': '#c9c2ff' }) }), ok: false, output: '对比度 violet light brand-text / background' },
  { name: '皮肤焦点环对比度不足（非文字 3:1）', source: source({ light: { ...baseColors, ring: '#0b6b61' }, dark: { ...darkColors, ring: '#5ed9cc' } }), extensions: extensions(), skin: skin({ cssVars: pair({ ring: '#e6e6e6' }, { ring: '#5ed9cc' }) }), ok: false, output: '对比度 violet light ring / background' },
  { name: '分段键盘内环对选中面要达到 3:1', source: source({ light: { ...baseColors, ring: '#0b6b61' }, dark: { ...darkColors, ring: '#5ed9cc' } }), extensions: extensions({ tokens: { ...BRAND, 'selection-raised': { note: '当前段', light: '#0b6b61', dark: '#333333' } } }), ok: false, output: 'light ring / selection-raised' },
]

const run = (args: string[]) => new Promise<{ status: number | null; output: string }>((done) => {
  const child = spawn(process.execPath, args)
  let output = ''
  // 按字收，不按字节：输出长了会分几段来，一个汉字可能正好切在两段中间
  for (const stream of [child.stdout, child.stderr]) stream.setEncoding('utf8').on('data', (chunk) => (output += chunk))
  child.on('close', (status) => done({ status, output }))
})
/** 每条用例一个目录，互不相干，几条一起跑 */
async function each<T>(items: T[], work: (item: T) => Promise<void>): Promise<void> {
  const queue = [...items]
  await Promise.all(Array.from({ length: Math.max(2, Math.floor(cpus().length / 2)) }, async () => { for (let item = queue.shift(); item !== undefined; item = queue.shift()) await work(item) }))
}

let failed = 0
async function testCaseOf(testCase: Case): Promise<void> {
  const dir = mkdtempSync(join(tmpdir(), 'theme-import-'))
  try {
    mkdirSync(join(dir, 'theme/src'), { recursive: true })
    const files = testCase.bare ? testCase : filled(testCase)
    writeFileSync(join(dir, 'theme/src/olo.source.json'), JSON.stringify(files.source))
    writeFileSync(join(dir, 'theme/extensions.json'), JSON.stringify(files.extensions))
    if (testCase.skin) writeFileSync(join(dir, 'theme/src/violet.skin.json'), JSON.stringify(testCase.skin))
    writeFileSync(join(dir, 'tailwind.json'), '{}')
    mkdirSync(join(dir, 'example'))
    writeFileSync(join(dir, 'example/nsh.json'), '{"name":"gallery"}')
    const args = ['--no-warnings', script, '--root', dir]
    if (testCase.doc) {
      const doc = join(dir, 'tokens.md')
      writeFileSync(doc, testCase.doc)
      args.push('--tokens-doc', doc)
    }
    const { status, output } = await run(args)
    const ok = status === 0
    let pass = ok === testCase.ok && output.includes(testCase.output)
    if (pass && ok) {
      // 成功的用例再跑一次 --check，生成结果必须稳定
      const check = await run([...args, '--check'])
      const theme = JSON.parse(readFileSync(join(dir, 'theme.json'), 'utf8'))
      pass = check.status === 0 && theme.cssVars.theme['font-sans'] === 'system-ui'
      if (pass && testCase.skin) {
        // 预览写进 theme.json 后 --check 必须失败，再跑一次生成又能恢复
        const violet = JSON.parse(readFileSync(join(dir, 'theme/violet.json'), 'utf8'))
        const previewRun = await run([...args, '--preview', 'violet'])
        const previewed = JSON.parse(readFileSync(join(dir, 'theme.json'), 'utf8'))
        const guarded = (await run([...args, '--check'])).status === 1
        await run(args)
        const restored = (await run([...args, '--check'])).status === 0
        pass =
          previewRun.status === 0 &&
          previewed.cssVars.light.brand === '#4b2bb8' &&
          previewed.cssVars.light.background === '#ffffff' &&
          violet.cssVars.light.foreground === '#111111' &&
          guarded &&
          restored
      }
    }
    if (!pass) {
      failed += 1
      console.error(`✗ ${testCase.name}\n  期望 ${testCase.ok ? '成功' : '失败'}且输出含「${testCase.output}」，实际退出码 ${status}：\n${output.replace(/^/gm, '    ')}`)
    } else console.log(`✓ ${testCase.name}`)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

/**
 * 登记的每一对都要抓得到（docs/component-standard.md 12.4）：拿组件库现在用着的颜色，只把前景改成它压着的那块底，这一对必须报；不改就全过。
 * 几个前景放在一次里改，只认底和叠的几层都没动的那些对：对它们来说，仍然只有前景这 1 个值变了
 */
async function testEveryPair(): Promise<number> {
  const attempt = async (mode: Mode, changes: Map<string, string>) => {
    const dir = mkdtempSync(join(tmpdir(), 'theme-pairs-'))
    try {
      cpSync(join(library, 'theme'), join(dir, 'theme'), { recursive: true, filter: (path) => !path.endsWith('.skin.json') })
      cpSync(join(library, 'tailwind.json'), join(dir, 'tailwind.json'))
      mkdirSync(join(dir, 'example'))
      writeFileSync(join(dir, 'example/nsh.json'), '{"name":"gallery"}')
      const [sourceFile, extensionFile] = ['theme/src/olo.source.json', 'theme/extensions.json'].map((file) => join(dir, file))
      const colors = JSON.parse(readFileSync(sourceFile, 'utf8')) as { cssVars: Colors }
      const more = JSON.parse(readFileSync(extensionFile, 'utf8')) as { tokens: Record<string, Record<Mode, unknown>> }
      for (const [name, value] of changes) {
        if (STANDARD.includes(name)) colors.cssVars[mode][name] = value
        else more.tokens[name][mode] = value
      }
      writeFileSync(sourceFile, JSON.stringify(colors))
      writeFileSync(extensionFile, JSON.stringify(more))
      return await run(['--no-warnings', script, '--root', dir])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }
  const clean = await attempt('light', new Map())
  if (clean.status !== 0) { failed += 1; console.error(`✗ 一处没改，现在用着的颜色却没过：\n${clean.output}`) }
  let proven = 0
  await Promise.all((['light', 'dark'] as const).map(async (mode) => {
    const headOf = (pair: Pair) => (pair.layers.length ? `对比度 olo ${mode} ${pair.fg} / ${pair.layers.map(([name, alpha]) => `${name}@${alpha}`).join('+')} 叠在 ${pair.ground}（` : `对比度 olo ${mode} ${pair.fg} / ${pair.ground}`)
    let left = PAIRS.filter((pair) => (pair.mode ?? mode) === mode)
    while (left.length) {
      const first: Pair[] = []
      for (const pair of left) {
        const [changed, under] = [first.map((other) => other.fg), first.flatMap((other) => namesOf(other).slice(1))]
        if (!namesOf(pair).some((name) => changed.includes(name)) && !under.includes(pair.fg)) first.push(pair)
      }
      const changes = new Map(first.map((pair) => [pair.fg, REAL[mode][pair.ground]]))
      const lines = (await attempt(mode, changes)).output.split('\n')
      const caught = left.filter((pair) => changes.has(pair.fg) && !namesOf(pair).slice(1).some((name) => changes.has(name)) && lines.some((line) => line.includes(headOf(pair)) && / = [\d.]+，低于 /.test(line)))
      for (const pair of first.filter((one) => !caught.includes(one))) { failed += 1; console.error(`✗ 改坏了没报：${headOf(pair)}`) }
      proven += caught.length
      left = left.filter((pair) => !caught.includes(pair) && !first.includes(pair))
    }
  }))
  return proven
}
function testAppTheme(): void {
  const dir = mkdtempSync(join(tmpdir(), 'theme-consumer-'))
  const pkg = join(dir, 'ui')
  const app = join(dir, 'workbench')
  const write = (file: string, data: unknown) => writeFileSync(file, JSON.stringify(data))
  const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'))
  const run = (expected: number, ...args: string[]) => {
    const result = spawnSync(process.execPath, ['--no-warnings', script, '--root', pkg, '--app', app, ...args], { encoding: 'utf8' })
    assert.equal(result.status, expected, result.stderr)
    return result.stderr
  }
  try {
    mkdirSync(join(pkg, 'theme/src'), { recursive: true })
    mkdirSync(join(app, 'themes'), { recursive: true })
    const preset = { radius: { sm: 6 } }
    write(join(pkg, 'tailwind.json'), preset)
    mkdirSync(join(pkg, 'example'))
    write(join(pkg, 'example/nsh.json'), { name: 'gallery' })
    write(join(pkg, 'nsh.json'), { name: 'nacre-ui', version: '0.1.0' })
    write(join(app, 'nsh.json'), { name: 'workbench', build: 7 })
    const base = filled({ source: source(), extensions: extensions({ tokens: {
      ...BRAND, badge: { note: '随品牌换色', light: { from: 'brand' }, dark: { from: 'brand' } },
    } }) })
    write(join(pkg, 'theme/src/olo.source.json'), base.source)
    write(join(pkg, 'theme/src/violet.skin.json'), skin())
    write(join(pkg, 'theme/extensions.json'), base.extensions)
    const palette = {
      tokens: { brand: { light: '#123456', dark: '#abcdef' }, wash: { light: '#eeeeee', dark: '#111111' } },
      skins: { violet: { brand: { light: '#663399', dark: '#ddccff' } } },
    }
    write(join(app, 'themes/app.json'), palette)
    run(0)
    run(0, '--check')
    const shared = read(join(pkg, 'theme.json')).cssVars
    assert.equal(shared.light.badge, '#0b6b61')
    assert.equal('wash' in shared.dark, false)
    assert.equal(read(join(pkg, 'theme/violet.json')).cssVars.light.badge, '#4b2bb8')
    assert.equal(read(join(app, 'theme.json')).cssVars.dark.badge, '#abcdef')
    const violet = read(join(app, 'themes/violet.json')).cssVars
    assert.equal(violet.light.badge, '#663399')
    assert.equal(violet.dark.wash, '#111111')
    assert.deepEqual(read(join(app, 'nsh.json')), { name: 'workbench', build: 7, tailwind: preset })
    assert.deepEqual(read(join(pkg, 'example/nsh.json')).tailwind, preset)
    assert.deepEqual(read(join(pkg, 'nsh.json')), { name: 'nacre-ui', version: '0.1.0' })

    const configWithExtras = { name: 'workbench', build: 7, tailwind: { radius: { sm: 2, extra: 30 }, spacing: { row: 18 } } }
    write(join(app, 'nsh.json'), configWithExtras)
    write(join(app, 'themes/app.json'), { ...palette, tailwind: { radius: { sm: 9 } } })
    run(1, '--check')
    run(0)
    assert.deepEqual(read(join(app, 'nsh.json')).tailwind, { radius: { sm: 9, extra: 30 }, spacing: { row: 18 } })
    run(0, '--check')
    write(join(app, 'themes/app.json'), palette)
    run(0)
    assert.equal(read(join(app, 'nsh.json')).tailwind.radius.sm, 6)

    // 应用层同名皮肤：brand 皮肤只能改品牌层；对应皮肤声明 scope full 时可以改灰阶（ADR 0048）
    const greyOverride = { ...palette, skins: { violet: { ...palette.skins.violet, foreground: { light: '#121212', dark: '#f0f0f0' } } } }
    write(join(app, 'themes/app.json'), greyOverride)
    assert.match(run(1), /皮肤只能改共享主题的品牌层，不能改 foreground/)
    write(join(pkg, 'theme/src/violet.skin.json'), skin({ scope: 'full' }))
    run(0)
    assert.equal(read(join(app, 'themes/violet.json')).cssVars.light.foreground, '#121212')
    write(join(pkg, 'theme/src/violet.skin.json'), skin())
    write(join(app, 'themes/app.json'), palette)
    run(0)

    const missingKeys = [
      [join(pkg, 'theme.json'), 'light', 'primary'],
      [join(app, 'themes/violet.json'), 'dark', 'wash'],
      [join(app, 'theme.json'), 'theme', 'radius'],
    ] as const
    for (const [file, group, key] of missingKeys) {
      const theme = read(file)
      delete theme.cssVars[group][key]
      write(file, theme)
    }
    const diagnostics = run(1, '--check')
    for (const [file, group, key] of missingKeys) {
      assert.ok(diagnostics.includes(`${file} 缺少 cssVars.${group}.${key}`), diagnostics)
      assert.equal(key in read(file).cssVars[group], false)
    }
    run(0)
    run(0, '--check')

    run(0, '--preview', 'violet')
    assert.deepEqual(read(join(app, 'theme.json')).cssVars, violet)
    assert.deepEqual(read(join(pkg, 'theme.json')).cssVars, shared)
    run(1, '--check')
    run(0)
    const configFile = join(app, 'nsh.json')
    write(configFile, { name: 'workbench', build: 7, tailwind: {}, cssVars: {} })
    assert.equal(run(1, '--check').trim(), `✗ ${configFile} 与生成结果不一致`)
    assert.deepEqual(read(configFile).tailwind, {})
    run(0)
    assert.deepEqual(read(configFile).cssVars, {})
    write(join(app, 'themes/app.json'), { tokens: { wash: { light: '#eeeeee' } } })
    run(1)
    assert.equal(read(join(app, 'theme.json')).cssVars.dark.wash, '#111111')
    write(join(app, 'themes/app.json'), { ...palette, skins: { violet: { background: { light: '#000', dark: '#fff' } } } })
    run(1)
    write(join(app, 'themes/app.json'), { ...palette, skins: { typo: {} } })
    run(1)
    // { from }：应用 token 取同一主题里另一个 token 的值，皮肤改了被引用的 token 就跟着变（cutout 跟 ground-tint）
    const ground = { light: '#f0f0f0', dark: '#101010' }
    write(join(app, 'themes/app.json'), {
      tokens: { ...palette.tokens, ground, rim: { light: { from: 'ground' }, dark: { from: 'ground' } } },
      skins: { violet: { ...palette.skins.violet, ground: { light: '#f5f0ff', dark: '#140f1f' } } },
    })
    run(0)
    assert.equal(read(join(app, 'theme.json')).cssVars.light.rim, '#f0f0f0')
    assert.equal(read(join(app, 'themes/violet.json')).cssVars.light.rim, '#f5f0ff')
    assert.equal(read(join(app, 'themes/violet.json')).cssVars.dark.rim, '#140f1f')
    write(join(app, 'themes/app.json'), { tokens: { ...palette.tokens, rim: { light: { from: 'nope' }, dark: { from: 'nope' } } } })
    assert.ok(run(1).includes('引用的 token nope 不存在'))
    write(join(app, 'themes/app.json'), { tokens: { ...palette.tokens, a: { light: { from: 'b' }, dark: '#000000' }, b: { light: { from: 'a' }, dark: '#000000' } } })
    assert.ok(run(1).includes('循环引用'))
    // 只有应用才有的颜色在应用自己的表里查；表里的颜色缺了要报，不能跳过
    const rail = { fg: 'foreground', ground: 'rail', layers: [], where: '图标栏' }
    const railed = (light: string) => ({ ...palette, tokens: { ...palette.tokens, rail: { light, dark: '#111111' } }, contrast: [rail] })
    write(join(app, 'themes/app.json'), railed('#ffffff'))
    run(0)
    write(join(app, 'themes/app.json'), railed('#222222'))
    assert.ok(run(1).includes(`对比度 app/olo light foreground /  叠在 rail（图标栏） = ${contrast('#111111', '#222222')}，低于 4.5`))
    write(join(app, 'themes/app.json'), { ...palette, contrast: [rail] })
    assert.ok(run(1).includes('对比度 app/violet dark foreground /  叠在 rail（图标栏）：缺颜色 rail，值是「没有」'))
    write(join(app, 'themes/app.json'), palette)
    run(0)
    console.log('✓ 应用扩展、派生色、皮肤优先级、预览隔离与 Tailwind 同步')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const [, broken] = await Promise.all([each(cases, testCaseOf), testEveryPair()])
if (failed > 0) {
  console.error(`${failed} 处失败（${cases.length} 个用例，逐对改坏 ${broken} 次）`)
  process.exit(1)
}
console.log(`✓ 登记的 ${PAIRS.length} 对，浅色、深色各改坏 1 次，${broken} 次都报了；不改就全过`)
testAppTheme()
console.log(`${cases.length + 1} 个用例全部通过`)
