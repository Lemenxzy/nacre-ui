#!/usr/bin/env node
// 组件库公开导出清单（ADR 0014；组件库产品化 P0）：packages/ui/index.ts 导出的每个符号都要在
// packages/ui/exports.json 里登记状态——stable（对外承诺，改签名按 major 走）/ experimental（可用但可能改）/
// internal（库内与本仓库应用在用，不进文档、不对外承诺）。新增导出忘了登记、清单里留着已删的名字，都会失败。
//
//   node scripts/ui-exports.ts           按当前导出补齐清单（新名字记为 internal，需要人改），删掉已不存在的
//   node scripts/ui-exports.ts --check   只比对，不一致时退出码 1（CI 的 ui-check 跑这个）
//
// 测试覆盖：每个公开组件（.tsx 导出的、非 internal 的 PascalCase 值）都要被至少一个 packages/ui 下的
// *.test.tsx 用 `// covers: A, B` 声明覆盖；covers 里写了不存在的组件名也算错。
// 打开应用只经 example/tests/app.ts 的 open（默认手动时钟，慢机器上不抢跑）。用例、帮手和夹具从 `nsh/test`
// 只许引类型和 expect、test 这几个名字，别的引法都算错。
//
// 只认顶层 `export function / const / class / type / interface / enum` 与 `export { a, b }`；
// 不做类型解析（API 表的类型由后续的 TypeChecker 生成脚本负责）。需要 Node ≥ 22.6。

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const entries: Record<string, string> = JSON.parse(readFileSync(join(PKG, 'nsh.json'), 'utf8')).exports
const MANIFEST = join(PKG, 'exports.json')
const STATUSES = ['stable', 'experimental', 'internal'] as const
type Status = (typeof STATUSES)[number]
type SymbolInfo = { kind: 'value' | 'type'; from: string }
type Manifest = { note: string; exports: Record<string, SymbolInfo & { status: Status; entry: string }> }

function resolveModule(from: string, spec: string): string {
  const base = join(dirname(from), spec)
  if (existsSync(base) && statSync(base).isFile()) return base
  for (const ext of ['.ts', '.tsx', '/index.ts']) if (existsSync(base + ext)) return base + ext
  throw new Error(`找不到模块 ${spec}（自 ${from}）`)
}

const DECL = /^export\s+(?:declare\s+)?(async\s+)?(function|const|let|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/gm
const NAMED = /^export\s+(type\s+)?\{([^}]*)\}\s*from\s*'([^']+)'/gm
const STAR = /^export\s+\*\s+from\s+'([^']+)'/gm

function collect(file: string, out: Map<string, SymbolInfo>, seen = new Set<string>()): void {
  if (seen.has(file)) return
  seen.add(file)
  const src = readFileSync(file, 'utf8')
  const rel = file.slice(PKG.length + 1)
  for (const m of src.matchAll(DECL)) {
    const kind = m[2] === 'type' || m[2] === 'interface' ? 'type' : 'value'
    out.set(m[3], { kind, from: rel })
  }
  for (const m of src.matchAll(NAMED)) {
    const target = resolveModule(file, m[3]).slice(PKG.length + 1)
    for (const part of m[2].split(',')) {
      const name = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/).pop()?.trim()
      if (name) out.set(name, { kind: m[1] || /^\s*type\s/.test(part) ? 'type' : 'value', from: target })
    }
  }
  for (const m of src.matchAll(STAR)) collect(resolveModule(file, m[1]), out, seen)
}

const found = new Map<string, SymbolInfo & { entry: string }>()
const boundaries: string[] = []
for (const [entry, file] of Object.entries(entries)) {
  if (file.endsWith('.json')) continue
  const names = new Map<string, SymbolInfo>()
  collect(join(PKG, file), names)
  for (const [name, info] of names) {
    if (found.has(name)) boundaries.push(`重复入口：${name} 出现在 ${found.get(name)!.entry} 与 ${entry}`)
    found.set(name, { ...info, entry })
  }
}

// 从核心入口追踪依赖，覆盖间接导入、类型引用、转出和副作用导入。
const extensionFiles = new Set(
  [...found.values()].filter((s) => s.entry === 'nacre-ui/chat' || s.entry === 'nacre-ui/call').map((s) => join(PKG, s.from)),
)
const seenCore = new Set<string>()
function checkCore(file: string): void {
  if (seenCore.has(file) || file.endsWith('.json')) return
  seenCore.add(file)
  const source = readFileSync(file, 'utf8')
  const modules = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b(?:from|import)\s*\(?\s*(['"])([^'"\n]+)\1/g
  for (const m of source.matchAll(modules)) {
    const spec = m[2]
    if (!spec || (!spec.startsWith('.') && !Object.hasOwn(entries, spec))) continue
    const target = spec.startsWith('.') ? resolveModule(file, spec) : join(PKG, entries[spec])
    if (extensionFiles.has(target) || target.startsWith(join(PKG, 'src/chat') + sep) ||
        target === join(PKG, entries['nacre-ui/chat']) || target === join(PKG, entries['nacre-ui/call'])) {
      boundaries.push(`核心引用扩展：${file.slice(PKG.length + 1)} → ${spec}`)
    } else checkCore(target)
  }
}
checkCore(join(PKG, entries['nacre-ui']))

const check = process.argv.includes('--check')
const manifest: Manifest = existsSync(MANIFEST)
  ? JSON.parse(readFileSync(MANIFEST, 'utf8'))
  : { note: '', exports: {} }

const problems: string[] = [...boundaries]
for (const [name, info] of found) {
  const entryRow = manifest.exports[name]
  if (!entryRow) problems.push(`未登记：${name}（${info.from}）`)
  else if (entryRow.entry !== info.entry || entryRow.kind !== info.kind || entryRow.from !== info.from) problems.push(`符号来源已变：${name} → ${info.entry} (${info.from})`)
  else if (!STATUSES.includes(entryRow.status)) problems.push(`状态非法：${name} = ${entryRow.status}`)
}
for (const name of Object.keys(manifest.exports)) if (!found.has(name)) problems.push(`已不再导出：${name}`)

const TESTS = join(PKG, 'example/tests')
/** packages/ui 下所有测试文件，和 example/tests 里给它们用的帮手、夹具（跳过 .nsh 生成物） */
function testFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === '.nsh' || name === 'node_modules') continue
    const path = join(dir, name)
    if (statSync(path).isDirectory()) testFiles(path, out)
    else if (/\.test\.tsx?$/.test(name) || (dir.startsWith(TESTS) && /\.tsx?$/.test(name))) out.push(path)
  }
  return out
}
const COVERS = /^\/\/\s*covers:\s*(.+)$/gm
const PLAIN = ['afterAll', 'afterEach', 'beforeAll', 'beforeEach', 'describe', 'expect', 'test']
const NAMED_FROM_TEST = /\b(import|export)\s+(type\s+)?\{([^}]*)\}\s*from\s*(['"])nsh\/test\4/g
/** 列出许用的写法，剩下的都算：整个引进来、动态引、转手再导出，不用一种一种去拦 */
const reachesOpen = (code: string) =>
  /(['"])nsh\/test\1|\(\s*`nsh\/test`/.test(
    code.replace(NAMED_FROM_TEST, (all, _verb, type, names: string) =>
      type || names.split(',').map((name) => name.trim()).every((name) => !name || name.startsWith('type ') || PLAIN.includes(name.split(/\s/)[0]!)) ? '' : all),
  )
const isComponent = (name: string, info: { kind: string; from: string }) =>
  info.kind === 'value' && info.from.endsWith('.tsx') && /^[A-Z][a-z]/.test(name) && manifest.exports[name]?.status !== 'internal'
const covered = new Set<string>()
for (const file of testFiles(PKG)) {
  const code = readFileSync(file, 'utf8')
  if (file !== join(TESTS, 'app.ts') && reachesOpen(code)) problems.push(`绕开了用例入口：${file.slice(PKG.length + 1)}`)
  for (const m of code.matchAll(COVERS)) {
    for (const name of m[1].split(',').map((x) => x.trim()).filter(Boolean)) {
      const info = found.get(name)
      if (!info || !isComponent(name, info)) problems.push(`covers 写了不是公开组件的名字：${name}（${file.slice(PKG.length + 1)}）`)
      covered.add(name)
    }
  }
}
const components = [...found].filter(([name, info]) => isComponent(name, info)).map(([name]) => name)
for (const name of components) if (!covered.has(name)) problems.push(`没有测试：${name}（在某个 packages/ui 的 *.test.tsx 里写 // covers: ${name}）`)

if (boundaries.length && !check) throw new Error(boundaries.join('\n'))
if (check) {
  if (problems.length) {
    console.error(`✗ 导出清单或用例不合要求（${problems.length} 处）：`)
    for (const p of problems) console.error(`  ${p}`)
    console.error('  导出不一致：跑 node scripts/ui-exports.ts 补齐后，把新名字的 status 改成 stable / experimental / internal')
    console.error('  没有测试：给组件写测试，并在文件开头写 // covers: 组件名')
    console.error('  绕开了用例入口：从 nsh/test 只许引类型和 expect、test 这几个；open 改成 import { expect, open, test } from \'./app\'，原因写在 example/tests/app.ts')
    process.exit(1)
  }
  const count = (s: Status) => Object.values(manifest.exports).filter((e) => e.status === s).length
  console.log(`✓ 公开导出清单一致：${found.size} 个符号（stable ${count('stable')}、experimental ${count('experimental')}、internal ${count('internal')}）；${components.length} 个公开组件都有测试`)
} else {
  const next: Manifest['exports'] = {}
  for (const name of [...found.keys()].sort((a, b) => a.localeCompare(b))) {
    const info = found.get(name)!
    next[name] = { status: manifest.exports[name]?.status ?? 'internal', ...info }
  }
  manifest.exports = next
  manifest.note ||= '组件库公开导出清单（scripts/ui-exports.ts 维护）。stable：对外承诺；experimental：可用但可能改；internal：库内与本仓库应用在用，不进文档、不对外承诺。'
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')
  console.log(`已写 packages/ui/exports.json：${found.size} 个符号${problems.length ? `，变动 ${problems.length} 处` : ''}`)
}
