#!/usr/bin/env node
// 组件 API 表（ADR 0014；画廊每页的「API」一节）：从 packages/ui 源码读出每个公开组件的 props——
// 名字、类型、是否必填、默认值、说明——写成 packages/ui/example/gallery/api.generated.ts。
//
//   node scripts/ui-api.ts           重新生成
//   node scripts/ui-api.ts --check   只比对，生成物与源码不一致时退出码 1（CI 的 ui-check 跑这个）
//   node scripts/ui-api.ts --rules   每个公开属性都有说明（组件标准 13.2），英文页读到的是英文（14.3，写在 docs/property-text.ts）；
//                                    组件库、画廊、文档不用已弃用的属性名（1.1）。
//                                    后面可以跟组件名，只看这几个。确属例外在标签那一行或上一行写 `ui-api-allow: <原因>`
//   node scripts/ui-api.ts --self    自测：找属性名的那段对正例报、对反例不报；注释写成说明的几种写法
//
// 不依赖 TypeScript 编译器（仓库没有 node_modules）：只认组件库自己的写法——
//   export function X(props: XProps) / export function X(props: { … })
//   export type XProps = { … }（可带 `Omit<Other, 'a' | 'b'> & { … }` / `Other & { … }`）
// 属性的说明取它上面的 /** … */（`@deprecated 用 X` 写成「已弃用，用 X」，说明里已经写了就不重复；X 另存一份 use，英文说明用它）；默认值取 JSDoc 的 `@default`，没有时取组件体里第一处 `props.x ?? 值`。
// 解析不了的组件写进生成物的 unresolved，画廊页显示「见源码」，不静默漏掉。需要 Node ≥ 22.6。

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { english, propertyText } from '../docs/property-text.ts'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(PKG, 'src')
const MANIFEST = join(PKG, 'exports.json')
const OUTPUT = join(PKG, 'example/gallery/api.generated.ts')

export type ApiProp = { name: string; type: string; required: boolean; default?: string; doc?: string; deprecated?: true; use?: string }

function files(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) files(path, out)
    else if (/\.tsx?$/.test(name) && !/\.test\./.test(name)) out.push(path)
  }
  return out
}

const sources = new Map(files(SRC).map((f) => [f, readFileSync(f, 'utf8')]))

/** 从 `{` 起找到配对的 `}`（跳过字符串与注释） */
function matchBrace(src: string, open: number): number {
  let depth = 0
  for (let i = open; i < src.length; i++) {
    const c = src[i]
    if (c === "'" || c === '"' || c === '`') {
      const q = c
      for (i++; i < src.length && src[i] !== q; i++) if (src[i] === '\\') i++
    } else if (c === '/' && src[i + 1] === '*') i = src.indexOf('*/', i) + 1
    else if (c === '/' && src[i + 1] === '/') i = src.indexOf('\n', i)
    else if (c === '{' || c === '(' || c === '[' || c === '<') depth++
    else if (c === '}' || c === ')' || c === ']' || (c === '>' && src[i - 1] !== '=')) {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

/** 换成哪个新名字：`@deprecated 用 X` 里的 X，代码段或者到标点为止的一个词 */
const replacementOf = (doc: string) => /@deprecated\s*改?用\s*(`[^`]+`|[^\s，；：。*]+)/.exec(doc)?.[1].replace(/`/g, '')

const clean = (doc: string) => {
  const lines = doc
    .replace(/^\/\*\*|\*\/$/g, '')
    // 标签和说明写在同一行时，标签另起一行
    .replace(/[ \t]+(?=@(?:deprecated|default(?:Value)?)\b)/g, '\n')
    .split('\n')
    .map((l) => l.replace(/^\s*\*\s?/, '').trim())
  const note = lines.filter((l) => l && !l.startsWith('@')).join(' ')
  const tag = lines.find((l) => l.startsWith('@deprecated'))?.replace(/^@deprecated\s*/, '')
  if (tag === undefined) return note
  // 说明里已经写了改用哪个，就不再重复一遍
  const plain = (text: string) => text.replace(/[`\s。]/g, '')
  if (/^改?用/.test(tag) && plain(note).includes(plain(tag).replace(/^改/, ''))) return note
  return `${note} 已弃用，${tag.replace(/^改?用\s*/, '用 ')}`.trim()
}

/** 对象字面量类型的成员（body 是 `{` 与 `}` 之间的文字） */
function members(body: string): ApiProp[] {
  const out: ApiProp[] = []
  let i = 0
  let doc = ''
  while (i < body.length) {
    const rest = body.slice(i)
    const ws = /^[\s;,]+/.exec(rest)
    if (ws) {
      i += ws[0].length
      continue
    }
    if (rest.startsWith('/**')) {
      const end = body.indexOf('*/', i) + 2
      doc = body.slice(i, end)
      i = end
      continue
    }
    if (rest.startsWith('//')) {
      i = body.indexOf('\n', i) + 1 || body.length
      continue
    }
    const head = /^(readonly\s+)?([A-Za-z_$][\w$]*)(\?)?\s*:\s*/.exec(rest)
    if (!head) break
    i += head[0].length
    // 类型一直读到顶层的 ; 或换行（换行后下一行是新成员或注释时）
    let j = i
    let depth = 0
    for (; j < body.length; j++) {
      const c = body[j]
      if (c === "'" || c === '"' || c === '`') {
        const q = c
        for (j++; j < body.length && body[j] !== q; j++) if (body[j] === '\\') j++
      } else if ('{([<'.includes(c)) depth++
      else if ('})]'.includes(c) || (c === '>' && body[j - 1] !== '=')) depth--
      else if (depth === 0 && (c === ';' || c === ',')) break
      else if (depth === 0 && c === '\n' && /^\s*([A-Za-z_$][\w$]*\??\s*:|\/\*\*|\/\/|$)/.test(body.slice(j + 1))) break
    }
    const type = body.slice(i, j).replace(/\s+/g, ' ').trim()
    const defaultTag = /@default(?:Value)?\s+([^\n*]+)/.exec(doc)?.[1]?.trim()
    out.push({ name: head[2], type, required: !head[3], ...(defaultTag ? { default: defaultTag } : {}), ...(doc && clean(doc) ? { doc: clean(doc) } : {}), ...(/@deprecated\b/.test(doc) ? { deprecated: true as const, ...(replacementOf(doc) ? { use: replacementOf(doc) } : {}) } : {}) })
    doc = ''
    i = j + 1
  }
  return out
}

/** 按名字找类型别名，展开成成员表；`Omit<A, 'x'> & B & { … }` 逐段合并 */
function resolveType(text: string, seen = new Set<string>()): ApiProp[] | null {
  const t = text.trim()
  const variants = splitTop(t, '|')
  if (variants.length > 1) {
    const members = new Map<string, ApiProp[]>()
    for (const variant of variants) {
      const props = resolveType(variant, new Set(seen))
      if (!props) return null
      for (const prop of props) members.set(prop.name, [...(members.get(prop.name) ?? []), prop])
    }
    return [...members.values()].map((props) => {
      const types = [...new Set(props.flatMap((prop) => prop.type.includes('=>') ? [prop.type] : splitTop(prop.type, '|')))]
      return {
        ...props[0],
        type: types.length === 1 ? types[0] : types.map((type) => type.includes('=>') ? `(${type})` : type).join(' | '),
        required: props.length === variants.length && props.every((prop) => prop.required),
      }
    })
  }
  if (t.startsWith('{')) {
    const end = matchBrace(t, 0)
    return end < 0 ? null : members(t.slice(1, end))
  }
  const parts = splitTop(t, '&')
  if (parts.length > 1) {
    const merged = new Map<string, ApiProp>()
    for (const part of parts) {
      const list = resolveType(part, seen)
      if (!list) return null
      for (const p of list) merged.set(p.name, p)
    }
    return [...merged.values()]
  }
  const omit = /^Omit<\s*([A-Za-z_$][\w$]*)\s*,\s*([^>]+)>$/.exec(t)
  if (omit) {
    const dropped = new Set([...omit[2].matchAll(/'([^']+)'/g)].map((m) => m[1]))
    return resolveType(omit[1], seen)?.filter((p) => !dropped.has(p.name)) ?? null
  }
  // 泛型参数（SegmentedProps<T>）不展开，按别名本身的成员读，类型里保留 T
  const generic = /^([A-Za-z_$][\w$]*)<[\s\S]*>$/.exec(t)
  if (generic && generic[1] !== 'Omit') return resolveType(generic[1], seen)
  if (/^[A-Za-z_$][\w$]*$/.test(t)) {
    if (seen.has(t)) return null
    seen.add(t)
    for (const src of sources.values()) {
      const m = new RegExp(`^export type ${t}(?:<[^=]*>)?\\s*=\\s*`, 'm').exec(src) ?? new RegExp(`^type ${t}\\s*=\\s*`, 'm').exec(src)
      if (m) return resolveType(readTypeExpr(src, m.index + m[0].length), seen)
      const iface = new RegExp(`^export interface ${t}\\s*\\{`, 'm').exec(src)
      if (iface) {
        const open = iface.index + iface[0].length - 1
        return members(src.slice(open + 1, matchBrace(src, open)))
      }
    }
  }
  return null
}

/** 从 `=` 后读出整个类型表达式（到顶层的换行且下一行不是 `&` / `|` 续行） */
function readTypeExpr(src: string, at: number): string {
  let depth = 0
  for (let i = at; i < src.length; i++) {
    const c = src[i]
    if (c === "'" || c === '"' || c === '`') {
      const q = c
      for (i++; i < src.length && src[i] !== q; i++) if (src[i] === '\\') i++
    } else if ('{([<'.includes(c)) depth++
    else if ('})]'.includes(c) || (c === '>' && src[i - 1] !== '=')) depth--
    else if (depth === 0 && c === '\n' && !/^\s*[&|]/.test(src.slice(i + 1))) return src.slice(at, i)
  }
  return src.slice(at)
}

function splitTop(text: string, sep: string): string[] {
  const out: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === "'" || c === '"') {
      const q = c
      for (i++; i < text.length && text[i] !== q; i++);
    } else if ('{([<'.includes(c)) depth++
    else if ('})]'.includes(c) || (c === '>' && text[i - 1] !== '=')) depth--
    else if (depth === 0 && c === sep) {
      out.push(text.slice(start, i))
      start = i + 1
    }
  }
  out.push(text.slice(start))
  return out.map((s) => s.trim()).filter(Boolean)
}

/** 组件体里 `props.x ?? 值` 的第一处，作为默认值 */
function defaults(body: string): Map<string, string> {
  const out = new Map<string, string>()
  for (const m of body.matchAll(/props\.([A-Za-z_$][\w$]*)\s*\?\?\s*('[^']*'|"[^"]*"|-?\d+(?:\.\d+)?|true|false|null)/g)) {
    // 拼类名时的 `?? ''` 不是默认值
    if (m[2] === "''" || m[2] === '""' || m[2] === 'null') continue
    if (!out.has(m[1])) out.set(m[1], m[2])
  }
  return out
}

const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8')) as { exports: Record<string, { status: string; kind: string; from: string }> }
const components = Object.entries(manifest.exports)
  .filter(([name, v]) => v.kind === 'value' && v.from.endsWith('.tsx') && /^[A-Z][a-z]/.test(name) && v.status !== 'internal')
  .map(([name, v]) => ({ name, file: join(PKG, v.from) }))
  .sort((a, b) => a.name.localeCompare(b.name))

const api: Record<string, ApiProp[]> = {}
const unresolved: string[] = []
for (const { name, file } of components) {
  const src = sources.get(file) ?? (existsSync(file) ? readFileSync(file, 'utf8') : '')
  // 带重载的组件最后一条是实现签名，包含各外观的完整属性。
  const fn = [...src.matchAll(new RegExp(`^export function ${name}(?:<[^(]*>)?\\(`, 'gm'))].at(-1)
  if (!fn) {
    unresolved.push(name)
    continue
  }
  const open = fn.index + fn[0].length - 1
  const close = matchBrace(src, open)
  const params = src.slice(open + 1, close).trim()
  const bodyOpen = src.indexOf('{', close)
  const body = src.slice(bodyOpen, matchBrace(src, bodyOpen) + 1)
  if (!params) {
    api[name] = []
    continue
  }
  const typed = /^props\s*:\s*([\s\S]+)$/.exec(params)
  const list = typed ? resolveType(typed[1]) : null
  if (!list) {
    unresolved.push(name)
    continue
  }
  const dflt = defaults(body)
  api[name] = list.map((p) => (p.default === undefined && dflt.has(p.name) ? { ...p, default: dflt.get(p.name) } : p))
}

const text = `// 由 scripts/ui-api.ts 生成，不要手改：改组件的 props 或 JSDoc 后跑 node scripts/ui-api.ts
export type ApiProp = { name: string; type: string; required: boolean; default?: string; doc?: string; deprecated?: true; use?: string }

export const API: Record<string, ApiProp[]> = ${JSON.stringify(api, null, 2)}

/** 解析不了 props 的组件（画廊显示「见源码」） */
export const UNRESOLVED: string[] = ${JSON.stringify(unresolved)}
`

/** 标签里直接写出的属性名：`<Badge label="…" dot />` → label、dot；花括号、字符串里的不算 */
function attributes(src: string, open: number): string[] {
  const out: string[] = []
  let depth = 0
  for (let i = open; i < src.length; i++) {
    const c = src[i]
    if (c === "'" || c === '"' || c === '`') {
      const q = c
      for (i++; i < src.length && src[i] !== q; i++) if (src[i] === '\\' && q !== '"') i++
    } else if (c === '/' && src[i + 1] === '*') i = src.indexOf('*/', i) + 1
    else if (c === '/' && src[i + 1] === '/') i = src.indexOf('\n', i)
    else if ('{([<'.includes(c)) depth++
    else if (c === '>' && src[i - 1] === '=') continue
    else if ('})]>'.includes(c)) {
      if (depth === 0) return out
      depth--
    } else if (depth === 0 && /[A-Za-z_$]/.test(c)) {
      const name = /^[\w$:-]+/.exec(src.slice(i))![0]
      out.push(name)
      i += name.length - 1
    }
  }
  return out
}

/** 一个文件里用到的已弃用属性：[行号, 组件, 属性] */
function oldNames(src: string, old: Record<string, string[]>): [number, string, string][] {
  const out: [number, string, string][] = []
  const lines = src.split('\n')
  for (const m of src.matchAll(/<([A-Z][\w$]*)(?:<[^>()]*>)?(?=[\s/>])/g)) {
    const names = old[m[1]]
    if (!names) continue
    const line = src.slice(0, m.index).split('\n').length
    if (/ui-api-allow:\s*\S/.test(lines[line - 1]) || /ui-api-allow:\s*\S/.test(lines[line - 2] ?? '')) continue
    for (const name of attributes(src, m.index! + m[0].length)) if (names.includes(name)) out.push([line, m[1], name])
  }
  return out
}

const HAN = /[\u3400-\u9fff]/

/** 英文页会露出中文的属性；英文写给了已经没有的属性 */
function englishIssues(table: Record<string, ApiProp[]>, notes: Record<string, Record<string, string>>): { missing: string[]; orphan: string[] } {
  const missing = Object.entries(table).flatMap(([name, props]) =>
    props.filter((prop) => HAN.test(propertyText('en', name, prop))).map((prop) => `${name}.${prop.name}`))
  const orphan = Object.entries(notes).flatMap(([name, props]) =>
    Object.keys(props).filter((prop) => !table[name]?.some((known) => known.name === prop)).map((prop) => `${name}.${prop}`))
  return { missing, orphan }
}

if (process.argv.includes('--self')) {
  const old = { Badge: ['label', 'dot'], Chevron: ['open'] }
  const cases: [string, string[]][] = [
    ['<Badge label="新" />', ['label']],
    ['<Badge\n  tone="brand"\n  dot\n/>', ['dot']],
    ['<Chevron open={open()} />', ['open']],
    ['<Badge accessibilityLabel="新" variant="dot" />', []],
    ['<Badge count={items.filter((label) => label.dot).length} />', []],
    ['<Badge title={`label ${dot}`} />', []],
    ['<Badge tone="brand">label dot</Badge>', []],
    ['<BadgeRow label="别的组件" />', []],
    ['// ui-api-allow: 兼容示例\n<Badge label="新" />', []],
    ['<ChevronBox icon={<Chevron open />} />', ['open']],
  ]
  // 说明：[注释, 应写成, 改用哪个]
  const docs: [string, string, string | undefined][] = [
    ['/** 读屏名 */', '读屏名', undefined],
    ['/** 尺寸 @default \'sm\' */', '尺寸', undefined],
    ['/**\n   * 旧名，改用 `accessibilityLabel`；两个都给时以它为准。\n   * @deprecated 用 `accessibilityLabel`\n   */', '旧名，改用 `accessibilityLabel`；两个都给时以它为准。', 'accessibilityLabel'],
    ['/** @deprecated 用 loading */', '已弃用，用 loading', 'loading'],
    ['/** 旧写法，效果一样 @deprecated 用 `variant="dot"` */', '旧写法，效果一样 已弃用，用 `variant="dot"`', 'variant="dot"'],
    ['/**\n * 旧写法，现在没有效果\n * @deprecated 去掉即可\n */', '旧写法，现在没有效果 已弃用，去掉即可', undefined],
    ['/** @deprecated 用 `textSize`：别处的 size 是控件尺寸 */', '已弃用，用 `textSize`：别处的 size 是控件尺寸', 'textSize'],
  ]
  const wrong = docs.filter(([doc, note, use]) => clean(doc) !== note || replacementOf(doc) !== use)
  for (const [doc] of wrong) console.error(`✗ ${JSON.stringify(doc)} → ${JSON.stringify([clean(doc), replacementOf(doc)])}`)
  const notes = englishIssues({
    Segmented: [
      { name: 'options', type: '', required: true, doc: '各段' },
      { name: '新加的', type: '', required: false, doc: '还没写英文' },
      { name: '旧名', type: '', required: false, doc: '旧写法', deprecated: true, use: 'variant' },
      { name: '只有代码', type: '', required: false, doc: '`sm`' },
    ],
  }, { Segmented: { options: 'Segments', gone: 'Removed' }, Vanished: { a: 'b' } })
  if (notes.missing.join() !== 'Segmented.新加的' || notes.orphan.join() !== 'Segmented.gone,Vanished.a') {
    console.error(`✗ 英文说明查漏：${JSON.stringify(notes)}`)
    process.exit(1)
  }
  const failed = cases.filter(([src, names]) => oldNames(src, old).map((hit) => hit[2]).join() !== names.join())
  for (const [src] of failed) console.error(`✗ ${JSON.stringify(src)} → ${JSON.stringify(oldNames(src, old))}`)
  if (failed.length || wrong.length) process.exit(1)
  console.log(`✓ ui-api 自测通过（${cases.length + docs.length + 1} 例）`)
} else if (process.argv.includes('--rules')) {
  const only = process.argv.slice(process.argv.indexOf('--rules') + 1).filter((arg) => !arg.startsWith('-'))
  const names = only.length ? only : Object.keys(api)
  let missing = 0
  for (const name of names) {
    const list = (api[name] ?? []).filter((prop) => !prop.doc).map((prop) => prop.name)
    missing += list.length
    if (list.length) console.error(`✗ ${name} 缺说明：${list.join('、')}`)
  }
  const old = Object.fromEntries(names.map((name) => [name, (api[name] ?? []).filter((prop) => prop.deprecated).map((prop) => prop.name)]).filter(([, list]) => list.length))
  const used = ['src', 'docs', 'example/gallery'].flatMap((dir) => files(join(PKG, dir)))
    .concat(['example/App.tsx', 'example/Gallery.tsx'].map((file) => join(PKG, file)))
    .filter((file) => file.endsWith('.tsx') && existsSync(file))
    .flatMap((file) => oldNames(readFileSync(file, 'utf8'), old).map(([line, name, prop]) => `${file.slice(PKG.length + 1)}:${line}  <${name} ${prop}>`))
  for (const line of used) console.error(`✗ 用了已弃用的属性名：${line}`)
  const foreign = englishIssues(Object.fromEntries(names.map((name) => [name, api[name] ?? []])), only.length ? {} : english)
  for (const prop of foreign.missing) console.error(`✗ ${prop} 没有英文说明`)
  for (const prop of foreign.orphan) console.error(`✗ ${prop} 已经没有了，英文说明还在`)
  const untranslated = foreign.missing.length + foreign.orphan.length
  if (missing || used.length || untranslated) {
    console.error(`${missing} 个属性没有说明（在属性上面写一行 /** … */，组件标准 13.2）、${untranslated} 条英文说明要补或删（docs/property-text.ts，14.3）、${used.length} 处用了已弃用的属性名（1.1）`)
    process.exit(1)
  }
  console.log(`✓ ${names.length} 个组件的属性都有中英文说明，没有用已弃用的属性名`)
} else if (process.argv.includes('--check')) {
  if (!existsSync(OUTPUT) || readFileSync(OUTPUT, 'utf8') !== text) {
    console.error('✗ packages/ui/example/gallery/api.generated.ts 与组件源码不一致：跑 node scripts/ui-api.ts 重新生成')
    process.exit(1)
  }
  console.log(`✓ API 表与源码一致：${Object.keys(api).length} 个组件${unresolved.length ? `，${unresolved.length} 个解析不了：${unresolved.join(', ')}` : ''}`)
} else {
  writeFileSync(OUTPUT, text)
  const count = Object.values(api).reduce((n, list) => n + list.length, 0)
  console.log(`已写 packages/ui/example/gallery/api.generated.ts：${Object.keys(api).length} 个组件、${count} 个属性${unresolved.length ? `；解析不了：${unresolved.join(', ')}` : ''}`)
}
