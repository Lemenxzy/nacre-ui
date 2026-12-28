#!/usr/bin/env node
// 组件登记表（docs/component-map.json，component-standard.md 11.1、12.3）：每个公开组件属于哪一类、在哪页、有哪些示例和测试。
// 类别、页面、代测的父级（with）由人写；示例和测试从源码里查：示例是 docs/pages/*.examples.tsx 里用到它的函数，
// 测试是文件开头 `// covers:` 写了它的 *.test.tsx。示例先列组件自己那页的，再列别页的，别页的凑满 12 个为止。
//
//   node scripts/ui-map.ts           按源码更新示例和测试，删掉已不存在的组件；新组件要自己补类别和页面
//   node scripts/ui-map.ts --check   只比对，不一致时退出码 1（CI 的 ui-check 跑这个）
//   node scripts/ui-map.ts --self    自测：漏登记、登记了不存在的、示例过期、既没示例也没父级，都要抓得到
//
// 需要 Node ≥ 22.6。

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

type Entry = { category: string; pages: string[]; examples: string[]; tests: string[]; with?: string }
type ComponentMap = { note: string; from?: string; components: Record<string, Entry> }
/** 判断要用到的源：组件名、类别名、页名、示例函数 → 源码、测试文件 → covers 的名字 */
type Sources = { components: string[]; categories: string[]; pages: string[]; examples: Map<string, string>; tests: Map<string, string[]> }

const OTHERS = 12
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const FILE = join(root, 'docs/component-map.json')

const byName = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

function examplesOf(name: string, pages: string[], sources: Sources): string[] {
  const used = new RegExp(`<${name}\\b`)
  const all = [...sources.examples].filter(([, code]) => used.test(code)).map(([key]) => key).sort(byName)
  const own = all.filter((key) => pages.includes(key.split('/')[0]!))
  return [...own, ...all.filter((key) => !own.includes(key)).slice(0, Math.max(0, OTHERS - own.length))]
}

const testsOf = (name: string, sources: Sources): string[] => [...sources.tests].filter(([, names]) => names.includes(name)).map(([file]) => file).sort(byName)

export function update(map: ComponentMap, sources: Sources): ComponentMap {
  const components: Record<string, Entry> = {}
  for (const name of Object.keys(map.components).filter((n) => sources.components.includes(n))) {
    const entry = map.components[name]!
    components[name] = { category: entry.category, pages: entry.pages, examples: examplesOf(name, entry.pages, sources), tests: testsOf(name, sources), ...(entry.with ? { with: entry.with } : {}) }
  }
  return { note: map.note, components }
}

export function problems(map: ComponentMap, sources: Sources): string[] {
  const out: string[] = []
  if (sources.components.length === 0 || sources.categories.length === 0 || sources.examples.size === 0) return ['没读到组件、类别或示例，检查本身坏了']
  for (const name of sources.components) if (!map.components[name]) out.push(`${name} 没有登记：写上类别（component-standard.md §17）和所在页`)
  const fresh = update(map, sources)
  for (const [name, entry] of Object.entries(map.components)) {
    if (!sources.components.includes(name)) { out.push(`${name} 已经不是公开组件，跑一遍 node scripts/ui-map.ts 删掉`); continue }
    if (!sources.categories.includes(entry.category)) out.push(`${name} 的类别「${entry.category}」不在 component-standard.md §17 里`)
    for (const page of entry.pages) if (!sources.pages.includes(page)) out.push(`${name} 的页面 ${page} 不存在`)
    if (entry.with && !map.components[entry.with]) out.push(`${name} 的父级 ${entry.with} 没有登记`)
    const next = fresh.components[name]!
    if (JSON.stringify([entry.examples, entry.tests]) !== JSON.stringify([next.examples, next.tests])) out.push(`${name} 的示例或测试和源码对不上，跑一遍 node scripts/ui-map.ts`)
    if (next.examples.length === 0 && !entry.with) out.push(`${name} 没有示例，也没写由哪个父级代为展示（12.3）`)
    if (next.tests.length === 0) out.push(`${name} 没有测试（12.1）`)
  }
  return out
}

function testFiles(dir: string, rel: string): string[] {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = join(root, dir, name)
    if (name === 'node_modules' || name === 'fixtures' || name.startsWith('.')) return []
    if (statSync(path).isDirectory()) return testFiles(`${dir}/${name}`, `${rel}/${name}`)
    return /\.test\.tsx?$/.test(name) ? [`${rel}/${name}`] : []
  })
}

function readSources(): Sources {
  const manifest = JSON.parse(readFileSync(join(root, 'exports.json'), 'utf8')).exports as Record<string, { kind: string; from: string; status: string }>
  const components = Object.entries(manifest).filter(([name, info]) => info.kind === 'value' && info.from.endsWith('.tsx') && info.status !== 'internal' && /^[A-Z][a-z]/.test(name)).map(([name]) => name).sort(byName)
  const standard = readFileSync(join(root, 'docs/component-standard.md'), 'utf8')
  const table = standard.slice(standard.indexOf('\n## 17'), standard.indexOf('\n## 18'))
  const categories = [...table.matchAll(/^\| \*{0,2}([^|*（(]+?)\*{0,2}(?:（[^|]*）)? \|/gm)].map((m) => m[1]!.trim())
  const pageDir = join(root, 'docs/pages')
  const pages = readdirSync(pageDir).filter((f) => /^[\w-]+\.ts$/.test(f)).map((f) => f.slice(0, -3))
  const examples = new Map<string, string>()
  for (const file of readdirSync(pageDir).filter((f) => f.endsWith('.examples.tsx'))) {
    const page = file.slice(0, -'.examples.tsx'.length)
    for (const part of readFileSync(join(pageDir, file), 'utf8').split(/^(?=export function |function |const |export const )/m)) {
      const name = /^export function (\w+)/.exec(part)?.[1]
      if (name) examples.set(`${page}/${name}`, part)
    }
  }
  const tests = new Map<string, string[]>()
  for (const file of testFiles('example', 'example')) {
    const names = [...readFileSync(join(root, file), 'utf8').matchAll(/^\/\/ covers: (.+)$/gm)].flatMap((m) => m[1]!.split(',').map((s) => s.trim()))
    if (names.length) tests.set(file, names)
  }
  return { components, categories, pages, examples, tests }
}

function selftest(): string[] {
  const sources: Sources = {
    components: ['Badge', 'Mark'], categories: ['静态', '部件'], pages: ['badge'],
    examples: new Map([['badge/BadgeUsage', '<Badge count={1} />'], ['card/CardUsage', '<Badge />']]),
    tests: new Map([['example/tests/badge.test.tsx', ['Badge', 'Mark']]]),
  }
  const good: ComponentMap = { note: '', components: {
    Badge: { category: '静态', pages: ['badge'], examples: ['badge/BadgeUsage', 'card/CardUsage'], tests: ['example/tests/badge.test.tsx'] },
    Mark: { category: '部件', pages: ['badge'], examples: [], tests: ['example/tests/badge.test.tsx'], with: 'Badge' },
  } }
  const change = (edit: (map: ComponentMap) => void) => { const copy = structuredClone(good); edit(copy); return problems(copy, sources) }
  const cases: [string, string[], string][] = [
    ['漏登记', change((m) => { delete m.components.Mark }), 'Mark 没有登记'],
    ['登记了不存在的', change((m) => { m.components.Gone = m.components.Badge! }), 'Gone 已经不是公开组件'],
    ['示例过期', change((m) => { m.components.Badge!.examples = ['badge/BadgeOld'] }), 'Badge 的示例或测试和源码对不上'],
    ['没示例也没父级', change((m) => { delete m.components.Mark!.with }), 'Mark 没有示例'],
    ['类别写错', change((m) => { m.components.Badge!.category = '按钮' }), '不在 component-standard.md §17 里'],
    ['页面不存在', change((m) => { m.components.Badge!.pages = ['nope'] }), '页面 nope 不存在'],
    ['源是空的', problems(good, { ...sources, examples: new Map() }), '检查本身坏了'],
  ]
  const bad = cases.filter(([, found, want]) => !found.some((line) => line.includes(want))).map(([name]) => `自测没抓到：${name}`)
  const clean = problems(good, sources)
  return clean.length ? [...bad, `自测误报：${clean.join('；')}`] : bad
}

if (process.argv.includes('--self')) {
  const bad = selftest()
  for (const line of bad) console.error(line)
  if (!bad.length) console.log('✓ 自测 7 条都抓得到，正常的不误报')
  process.exit(bad.length ? 1 : 0)
}
if (!existsSync(FILE)) { console.error('缺 docs/component-map.json'); process.exit(1) }
const map = JSON.parse(readFileSync(FILE, 'utf8')) as ComponentMap
const sources = readSources()
if (!process.argv.includes('--check')) {
  const next = update(map, sources)
  writeFileSync(FILE, `${JSON.stringify(next, null, 1)}\n`)
  console.log(`已更新 docs/component-map.json：${Object.keys(next.components).length} 个组件`)
}
const found = problems(process.argv.includes('--check') ? map : update(map, sources), sources)
for (const line of found) console.error(line)
if (found.length) process.exit(1)
console.log(`✓ ${sources.components.length} 个公开组件都登记了，示例和测试与源码一致`)
