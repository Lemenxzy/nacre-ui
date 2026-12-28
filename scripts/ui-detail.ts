#!/usr/bin/env node
// 组件细节护栏：component-standard.md 里能静态查的几条细节规则（5.1，§15 的 D1 D2 D3 D6 D10 D11 D12，11.7，加 FINDINGS 93 的指针写法），零容忍（没有基线，出现就失败）。
//
//   node scripts/ui-detail.ts           查 src（加 --app app 同时查应用的光标规则 D10），有违规就列出并失败（CI ui-check）
//   node scripts/ui-detail.ts --self    自测：每条规则对正例报、对反例不报
//
// 查不了的（反馈面大小、动效有没有配、对齐与对称）靠评审清单与真窗口截图，见 §15 每条的「怎么验」。
// 确属例外在同一行写 `ui-detail-allow <规则>: <原因>`。

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(root, 'src')

type Rule = {
  id: string
  /** §15 的条目号 */
  ref: string
  why: string
  /** 在一个类名串（引号或反引号里的一段）上判断 */
  test: (cls: string, file: string) => boolean
  /** all：app/ 也查（光标这类应用里也会手写的）；默认只查组件库 */
  scope?: 'all'
}

/** 手形只给链接，只经 motion.tsx 的 LINK_POINTER 常量给；控件用默认箭头（ADR 0040 第 4 条，取代 ADR 0023） */
const POINTER_OWNERS = new Set(['src/motion.tsx'])
const inUi = (file: string) => file.startsWith('src/')
// 画廊与文档页只查 EVERYWHERE 里的几条：它们是给读者看的示例，其余规则管的是组件实现
const dotOnly = (file: string) => file.startsWith('example/') || file.startsWith('docs/')

/** 这几条示例和文档页也查：读者会照抄 */
const EVERYWHERE = new Set(['middle-dot', 'shadow-line', 'status-glyph'])
/** 旧名在这里留作别名 */
const RING_ALIAS_OWNER = 'src/motion.tsx'

/** 信息色（info 蓝）只给「提示 / 信息」语义的组件：标签的 info 色调、提示条、一句状态 */
const INFO_OWNERS = new Set(['src/Tag.tsx', 'src/Alert.tsx', 'src/StatusText.tsx'])

export const RULES: Rule[] = [
  {
    id: 'composite-ring',
    ref: 'D1',
    why: '复合控件（菜单、列表框、命令面板、级联、表格）的当前项只用底色，不加描边 / 内环',
    test: (cls) => /\bmenu-current\b/.test(cls) && /(?:^|[\s:])(?:ring|outline)-(?:\[|\d|inset|menu|ring)/.test(cls),
  },
  {
    id: 'menu-indicator-ring',
    ref: 'D1',
    why: 'menu-indicator 只给勾与标记，不画环',
    test: (cls) => /\b(?:ring|outline)-menu-indicator\b/.test(cls),
  },
  {
    id: 'overlay-frame',
    ref: 'D2',
    why: '不在容器内容上叠画内缩的焦点框（absolute inset-N + 粗描边），焦点落在当前项；控件自己贴边的环（inset-0）不算',
    test: (cls) => /\babsolute\b/.test(cls) && /\binset-(?:[1-9]|\[)/.test(cls) && /\bborder-2\b/.test(cls) && /\bborder-ring\b/.test(cls),
  },
  {
    id: 'foreground-fill',
    ref: 'D3',
    why: '进度、当前、最新这类状态指示用主题强调色（brand-strong），不用前景黑实底',
    test: (cls) => /(?:^|\s)bg-foreground(?![/\w-])/.test(cls),
  },
  {
    id: 'info-hue',
    ref: 'D3',
    why: 'info 蓝只给信息语义（Tag info 色调、Alert、StatusText）；分界线、提示行跟主题强调色',
    test: (cls, file) => !INFO_OWNERS.has(file) && /(?:^|[\s:])(?:bg|text|border)-info(?:-text)?\b/.test(cls),
  },
  {
    id: 'raw-pointer',
    ref: 'D10',
    why: '控件用默认箭头；手形只给链接（role="link"），经 LINK_POINTER（motion.tsx）或库组件给，不手写 cursor-pointer（ADR 0040）',
    scope: 'all',
    test: (cls, file) => !POINTER_OWNERS.has(file) && /(?:^|[\s:])cursor-pointer\b/.test(cls),
  },
  {
    id: 'busy-cursor',
    ref: 'D10',
    why: '不用等待 / 进行中光标：进行中靠控件自己的 loader 与 busy，macOS 应用不改指针',
    scope: 'all',
    test: (cls) => /(?:^|[\s:])cursor-(?:wait|progress)\b/.test(cls),
  },
]

/** 在去掉注释的源码上整段判断的规则（内联 style 的光标、可拖的视图有没有给光标） */
type SourceRule = { rule: Rule; find: (clean: string, file: string, raw: string) => number[] }

const lineAt = (src: string, index: number) => src.slice(0, index).split('\n').length

/** 从 `<Tag` 之后找到这个开始标签的 `>`：跳过字符串、模板串（含 ${}）和 {} 表达式 */
function tagEnd(src: string, from: number): number {
  const stack: string[] = []
  for (let k = from; k < src.length; k++) {
    const c = src[k]
    const top = stack[stack.length - 1]
    if (top === '"' || top === "'") {
      if (c === '\\') k++
      else if (c === top) stack.pop()
    } else if (top === '`') {
      if (c === '\\') k++
      else if (c === '`') stack.pop()
      else if (c === '$' && src[k + 1] === '{') {
        stack.push('{')
        k++
      }
    } else if (c === '"' || c === "'" || c === '`') stack.push(c)
    else if (c === '{') stack.push('{')
    else if (c === '}') stack.pop()
    else if (c === '>' && stack.length === 0 && src[k - 1] !== '=') return k
  }
  return -1
}

/** 链接（role="link"）开始标签里没有 LINK_POINTER 的行号：链接去外部资源，悬停要是手形（ADR 0040；控件不给手形） */
const LINK_ROLE = /\brole=(?:"link"|\{[^}]*'link'[^}]*\})/
function linkWithoutPointer(clean: string): number[] {
  const lines: number[] = []
  for (const m of clean.matchAll(/<(View|Text|ListRow)\b/g)) {
    const start = m.index ?? 0
    const end = tagEnd(clean, start + m[0].length)
    if (end < 0) continue
    const tag = clean.slice(start, end + 1)
    if (!LINK_ROLE.test(tag)) continue
    // ListRow 自己按 role 给 LINK_POINTER
    if (m[1] === 'ListRow' || /\bLINK_POINTER\b/.test(tag)) continue
    lines.push(lineAt(clean, start))
  }
  return lines
}

/** 大写开头、收两个及以上参数的函数声明的行号：热重载把它当组件包一层、只传 props（§15 D12） */
function multiArgComponents(clean: string): number[] {
  const lines: number[] = []
  for (const m of clean.matchAll(/\bfunction\s+[A-Z]\w*\s*(?:<[^>(]*>)?\s*\(/g)) {
    let depth = 0
    let params = 1
    let empty = true
    for (let k = (m.index ?? 0) + m[0].length; k < clean.length; k++) {
      const c = clean[k]
      if (c === '(' || c === '{' || c === '[' || c === '<') depth++
      else if ((c === ')' || c === '}' || c === ']' || (c === '>' && clean[k - 1] !== '=')) && depth > 0) depth--
      else if (c === ')') break
      else if (c === ',' && depth === 0) params++
      else if (!/\s/.test(c)) empty = false
    }
    if (!empty && params > 1) lines.push(lineAt(clean, m.index ?? 0))
  }
  return lines
}

/** 模糊为 0、又看得见（偏移或扩散不为 0）的阴影：x y 0 [扩散] 颜色 */
const FLAT_SHADOW = /(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+0(?:px)?\s+(?:(-?[\d.]+)(?:px)?\s+)?(?=rgba?\(|#[\da-f]|\$\{|var\()/gi
function shadowLines(clean: string, file: string): number[] {
  const at = (re: RegExp, keep: (m: RegExpMatchArray) => boolean = () => true) => [...clean.matchAll(re)].filter(keep).map((m) => lineAt(clean, m.index ?? 0))
  const lines = [
    ...at(FLAT_SHADOW, (m) => [m[1], m[2], m[3] ?? '0'].some((v) => Number(v) !== 0)),
    ...at(/(?:^|[\s:'"`])ring-(?:\[|\d|inset\b)/gm),
    ...at(/\bfocusShadow\b/g),
    ...(file === RING_ALIAS_OWNER ? [] : at(/\bFOCUS_RING(?:_[A-Z]+)*\b/g)),
  ]
  return [...new Set(lines)].sort((a, b) => a - b)
}

export const SOURCE_RULES: SourceRule[] = [
  {
    rule: {
      id: 'shadow-line',
      ref: '5.1',
      why: '描边、焦点环、高光不用模糊为 0 的阴影画（也包括 ring-* 类和旧名 FOCUS_RING*）：在 macOS 上化成一团渐变。边用 border，焦点环用 motion.tsx 的 FOCUS_OUTLINE*',
      test: () => false,
    },
    find: (clean, file) => (inUi(file) || dotOnly(file) ? shadowLines(clean, file) : []),
  },
  {
    rule: {
      id: 'pointer-auto',
      ref: 'FINDINGS 93',
      why: "不明写 pointerEvents: 'auto'：组件会被放进表格单元格和悬停卡片，那里只要有一块写了它，同一格里别的按钮和悬停都收不到指针。要关时写 'none'，不关就不写（undefined）",
      test: () => false,
    },
    find: (clean, file) => (inUi(file) ? [...clean.matchAll(/\bpointerEvents\s*:[^,}\n]*['"]auto['"]|\bpointer-events-auto\b/g)].map((m) => lineAt(clean, m.index ?? 0)) : []),
  },
  {
    rule: {
      id: 'middle-dot',
      ref: 'D11',
      why: '分隔不用字符 U+00B7（也不用 •、‧、∙、⋅、･ 和它们的转义写法；日文名字里的「・」不算）：界面用 SeparatedText / SeparatorDot 画圆点，读屏名与提示用 joinText；注释里也不写，免得复制回代码',
      test: () => false,
    },
    // 连注释一起查（raw）：组件库源码、画廊与文档页
    find: (_clean, file, raw) => (inUi(file) || dotOnly(file) ? [...raw.matchAll(/[·•‧∙⋅･]|\\u(?:00b7|\{b7\}|202[27]|2219|22c5|ff65)|\\xb7|&(?:middot|bull|sdot);|&#(?:183|x0*b7|8226);/gi)].map((m) => lineAt(raw, m.index ?? 0)) : []),
  },
  {
    rule: RULES.find((r) => r.id === 'raw-pointer') as Rule,
    find: (clean, file) => (POINTER_OWNERS.has(file) ? [] : [...clean.matchAll(/cursor\s*:\s*['"]pointer['"]/g)].map((m) => lineAt(clean, m.index ?? 0))),
  },
  {
    rule: {
      id: 'link-pointer',
      ref: 'D10',
      why: '链接（role="link"）悬停是手形：class 里带 LINK_POINTER；按钮、行、页签等控件用默认箭头，不带手形（ADR 0040）',
      test: () => false,
    },
    // 只查组件库：app 里的链接该用库组件（InlineLink、ListRow role="link"）。触屏实现没有指针，不查
    find: (clean, file) => (inUi(file) && !/\/touch\//.test(file) ? linkWithoutPointer(clean) : []),
  },
  {
    rule: RULES.find((r) => r.id === 'busy-cursor') as Rule,
    find: (clean) => [...clean.matchAll(/cursor\s*:\s*['"](?:wait|progress)['"]/g)].map((m) => lineAt(clean, m.index ?? 0)),
  },
  {
    rule: {
      id: 'drag-cursor',
      ref: 'D10',
      why: '能拖的视图（pan）要给光标：改宽 col-resize / row-resize，挪位置 grab / grabbing',
      scope: 'all',
      test: () => false,
    },
    // 触屏实现（touch/、mobile/）没有指针，不查；pan={ 前后 8 行里要出现 cursor
    find: (clean, file) => {
      if (/\/(?:touch|mobile)\//.test(file)) return []
      const lines = clean.split('\n')
      return [...clean.matchAll(/\bpan=\{/g)]
        .map((m) => lineAt(clean, m.index ?? 0))
        .filter((line) => !lines.slice(Math.max(0, line - 9), line + 8).some((l) => /\bcursor\b/.test(l)))
    },
  },
  {
    rule: {
      id: 'component-arity',
      ref: 'D12',
      why: '大写开头的函数是组件，只收一个 props：开发热重载把它包一层、只传 props，第二个参数变成 undefined；要多收参数的帮手函数用小写开头',
      scope: 'all',
      test: () => false,
    },
    find: (clean) => multiArgComponents(clean),
  },
  {
    rule: {
      id: 'status-glyph',
      ref: '11.7',
      why: '状态图标不直接画线性的 warning / info / circle-x：用 StatusIcon，图标加一句话用 StatusText；说明 ⓘ 用 HelpTip',
      scope: 'all',
      test: () => false,
    },
    find: (clean) => [...clean.matchAll(/<Icon\b/g)].flatMap((m) => {
      const start = m.index ?? 0
      const name = /\bname=(?:"[^"]*"|'[^']*'|\{[^}]*\})/.exec(clean.slice(start, tagEnd(clean, start + m[0].length) + 1))?.[0] ?? ''
      return /["'](?:warning|info|circle-x)["']/.test(name) ? [lineAt(clean, start)] : []
    }),
  },
]

/** 去掉注释：注释里提到类名不算 */
const stripComments = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`])\/\/.*$/gm, '$1')

/** 引号、反引号里的串（类名、classList 的键） */
const STRINGS = /'([^'\n]*)'|"([^"\n]*)"|`([^`]*)`/g

export type Hit = { file: string; line: number; rule: Rule; text: string }

export function scan(file: string, source: string): Hit[] {
  const raw = source.split('\n')
  const clean = stripComments(source)
  const hits: Hit[] = []
  const ui = inUi(file)
  for (const m of dotOnly(file) ? [] : clean.matchAll(STRINGS)) {
    const cls = m[1] ?? m[2] ?? m[3] ?? ''
    if (!/[a-z]-/.test(cls)) continue
    const line = clean.slice(0, m.index).split('\n').length
    for (const rule of RULES) {
      if (!ui && rule.scope !== 'all') continue
      if (!rule.test(cls, file)) continue
      if (raw[line - 1]?.includes(`ui-detail-allow ${rule.id}`)) continue
      hits.push({ file, line, rule, text: cls.trim().slice(0, 120) })
    }
  }
  for (const { rule, find } of SOURCE_RULES) {
    if (dotOnly(file) && !EVERYWHERE.has(rule.id)) continue
    for (const line of find(clean, file, source)) {
      if (raw[line - 1]?.includes(`ui-detail-allow ${rule.id}`)) continue
      hits.push({ file, line, rule, text: (raw[line - 1] ?? '').trim().slice(0, 120) })
    }
  }
  return hits
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (name.startsWith('.') || name === 'node_modules') return []
    if (statSync(path).isDirectory()) return walk(path)
    return /\.(ts|tsx)$/.test(name) && !name.includes('.generated.') && !name.includes('.test.') ? [path] : []
  })
}

function selfTest(): void {
  const cases: { rule: string; bad: string; good: string; file?: string }[] = [
    { rule: 'composite-ring', bad: "'focus:bg-menu-current focus-visible:ring-[1.5px] focus-visible:ring-inset'", good: "'focus:bg-menu-current active:bg-menu-current'" },
    { rule: 'composite-ring', bad: "'focus:bg-menu-current outline-ring focus-visible:outline-[1.5px]'", good: "'focus:bg-menu-current active:bg-menu-current'" },
    { rule: 'menu-indicator-ring', bad: "'ring-1 ring-menu-indicator'", good: "'text-menu-indicator'" },
    { rule: 'menu-indicator-ring', bad: "'outline-1 outline-menu-indicator'", good: "'text-menu-indicator'" },
    { rule: 'overlay-frame', bad: '"absolute inset-1 rounded-lg border-2 border-ring"', good: '"absolute inset-0 rounded-md border-2 border-ring opacity-0"' },
    { rule: 'foreground-fill', bad: '`h-full rounded-full bg-foreground ${x}`', good: "'bg-foreground/55 hover:bg-foreground/70'" },
    { rule: 'info-hue', bad: '"flex-1 h-px bg-info/40"', good: '"flex-1 h-px bg-brand-subtle-border"', file: 'src/chat/X.tsx' },
    { rule: 'raw-pointer', bad: '"rounded-md cursor-pointer hover:bg-hover-tint"', good: '"rounded-md hover:bg-hover-tint"', file: 'app/x/X.tsx' },
    { rule: 'raw-pointer', bad: "{ cursor: 'pointer' }", good: "{ cursor: 'col-resize' }", file: 'app/x/X.tsx' },
    { rule: 'link-pointer', bad: '<Text role="link" onPress={open} class="underline">a</Text>', good: '<Text role="link" onPress={open} class={`underline ${LINK_POINTER}`}>a</Text>' },
    { rule: 'link-pointer', bad: '<View role="link" class="p-1" onPress={go} />', good: '<View role="button" class="p-1" onPress={go} />' },
    { rule: 'busy-cursor', bad: '"cursor-wait opacity-70"', good: '"opacity-70"' },
    { rule: 'middle-dot', bad: "`${a} \u00B7 ${b}` // \u00B7", good: "joinText([a, b])" },
    { rule: 'middle-dot', bad: "const dot = '\\u00b7' + '\u2022'", good: "const dot = SHAPES.dot" },
    { rule: 'component-arity', bad: 'null\nfunction Vertical(props: P, expanded: Signal<boolean>) {}', good: 'null\nfunction vertical(props: P, expanded: Signal<boolean>) {}\nfunction Row(props: { onPress: (a: string, b: number) => void; x: Map<string, number> }) {}', file: 'app/x/X.tsx' },
    { rule: 'component-arity', bad: 'null\nexport function Pick<T,>(props: { items: T[] }, ref: Ref) {}', good: 'null\nexport function Pick<T,>(props: { items: T[] }) {}' },
    { rule: 'shadow-line', bad: "'0 0 0 2px rgba(0,0,0,0.2)'", good: "'0 1px 2px rgba(0,0,0,0.05), 0 0 0 0 rgba(0,0,0,0)'" },
    { rule: 'shadow-line', bad: "`inset 0 1px 0 ${tint}`", good: "'0 8px 20px -8px rgba(0,0,0,0.08)'", file: 'example/gallery/X.tsx' },
    { rule: 'shadow-line', bad: "'focus-visible:ring-[1.5px] ring-ring'", good: "'outline-ring focus-visible:outline-[1.5px]'", file: 'docs/pages/x.examples.tsx' },
    { rule: 'shadow-line', bad: '`rounded-md ${FOCUS_RING_INSET}`', good: '`rounded-md ${FOCUS_OUTLINE_INSET} text-spring-1 string-2`' },
    { rule: 'pointer-auto', bad: "{ opacity: 1, pointerEvents: leaving() ? 'none' : 'auto' }", good: "{ opacity: 1, pointerEvents: leaving() ? 'none' : undefined, overflow: 'auto' }" },
    { rule: 'pointer-auto', bad: "'absolute inset-0 pointer-events-auto'", good: "'absolute inset-0 pointer-events-none'" },
    { rule: 'status-glyph', bad: "<Icon name={failed() ? 'warning' : 'file'} size={14} />", good: "<Icon name={failed() ? 'close' : 'file'} size={14} /><StatusIcon tone=\"warning\" />", file: 'app/x/X.tsx' },
    { rule: 'drag-cursor', bad: '<View\n  class="w-2"\n  pan={{ x: dx }}\n/>', good: "<View\n  style={{ cursor: 'col-resize' }}\n  pan={{ x: dx }}\n/>" },
  ]
  let failed = 0
  for (const c of cases) {
    const file = c.file ?? 'src/X.tsx'
    const bad = scan(file, `const a = ${c.bad}`).some((h) => h.rule.id === c.rule)
    const good = scan(file, `const a = ${c.good}`).some((h) => h.rule.id === c.rule)
    if (!bad || good) {
      failed++
      console.error(`✗ ${c.rule}：正例${bad ? '报了' : '没报'}，反例${good ? '误报' : '没报'}`)
    }
  }
  const allowed = scan('src/X.tsx', "const a = 'bg-foreground' // ui-detail-allow foreground-fill: 反色遮罩").length === 0
  const commented = scan('src/X.tsx', "// 'bg-foreground'\nconst a = 1").length === 0
  if (!allowed || !commented) {
    failed++
    console.error('✗ 豁免注释或注释剥离不生效')
  }
  const owner = scan('src/Alert.tsx', "const a = 'bg-info/10'").length === 0
    && scan('src/motion.tsx', "const a = 'cursor-pointer disabled:cursor-not-allowed'").length === 0
    && scan('app/x/X.tsx', 'const a = <View onPress={go} />').length === 0
    && scan('app/x/X.tsx', "const a = 'bg-foreground'").length === 0
    && scan('src/touch/X.tsx', 'const a = <View pan={{ x: dx }} />').length === 0
    && scan('example/X.tsx', "const a = 'cursor-pointer'").length === 0
    && scan('docs/pages/x.ts', 'const a = "\u00B7"').length === 1
  if (!owner) {
    failed++
    console.error('✗ 豁免文件 / 作用范围被误报（info、POINTER 定义处、app 只查光标且不查 onPress、触屏不查拖动光标）')
  }
  if (failed) process.exit(1)
  console.log(`✓ ui-detail 自测通过（${cases.length} 条规则 × 正反例）`)
}

if (process.argv.includes('--self')) {
  selfTest()
} else {
  const appAt = process.argv.indexOf('--app')
  const dirs = [{ path: SRC, prefix: 'src' }, { path: join(root, 'example'), prefix: 'example' }, { path: join(root, 'docs', 'pages'), prefix: 'docs/pages' }]
  if (appAt >= 0) {
    if (!process.argv[appAt + 1]) throw new Error('--app 需要应用源码目录')
    dirs.push({ path: resolve(process.argv[appAt + 1]), prefix: 'app' })
  }
  const hits = dirs.flatMap(({ path, prefix }) => walk(path).flatMap((file) =>
    scan(`${prefix}/${relative(path, file).split(sep).join('/')}`, readFileSync(file, 'utf8')),
  ))
  if (hits.length) {
    for (const h of hits) console.error(`✗ ${h.file}:${h.line}  [${h.rule.ref} ${h.rule.id}] ${h.rule.why}\n    ${h.text}`)
    console.error(`\n${hits.length} 处违反组件细节规则（docs/component-standard.md §15）。确属例外在该行写 ui-detail-allow <规则>: <原因>`)
    process.exit(1)
  }
  console.log(`✓ 组件细节护栏：${new Set([...RULES, ...SOURCE_RULES.map((r) => r.rule)].map((r) => r.id)).size} 条规则，${dirs.map((dir) => dir.prefix).join('、')} 没有违规`)
}
