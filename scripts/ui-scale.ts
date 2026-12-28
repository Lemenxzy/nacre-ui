#!/usr/bin/env node
// 组件库刻度护栏：类名里不写任意像素值（`p-[13px]`、`rounded-[12px]`、`text-[17px]`），走间距刻度、
// 主题 token（`p-(--space-panel)`、`rounded-(--r-control-md)`）、圆角档（tailwind.json 的 xs … xl）和字阶。
// 原始颜色只在主题定义里：surface.ts 的投影档、style.ts 的输入框「井」色，组件不写 rgba / #hex。
// 图标只取 10、12、14、16、18、20（component-standard 2.7），文档示例和画廊也查，读者会照抄。
//
//   node scripts/ui-scale.ts           检查，有违规就失败（CI ui-check）
//   node scripts/ui-scale.ts --self    自测：图标的规则对正例报、对反例不报
//
// 例外只给物理或外部几何：1.5pt 描边与焦点环（component-standard 5.2），以及照搬平台控件的尺寸（iOS 开关、
// 分段的内缩）、光学居中等。例外在同一行或上一行写 `scale-allow: <原因>`，原因给评审看。注释里的数值不算。
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(root, 'src')
/** 主题定义：投影档与覆盖色在这里集中写原始值 */
const COLOR_DEFINITIONS = new Set(['src/surface.ts', 'src/style.ts'])

const LITERAL = /(?:^|[\s'"`{(])(-?(?:[a-z-]+:)*[a-z-]+-\[(\d+(?:\.\d+)?)px\])/g
const COLOR = /\brgba?\(|['"`]#[0-9a-fA-F]{3,8}['"`]/g
/** 1.5pt 描边：焦点环（`outline`，画在里面时往里收同样的 1.5pt；旧写法是 `ring`）、单选 / 勾选框的触控描边、状态点的环（component-standard 5.2） */
const STROKE = /^(?:[a-z-]+:)*(?:outline|-outline-offset|ring|border|h)-\[1\.5px\]$/

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return walk(path)
    return /\.(ts|tsx)$/.test(name) && !name.includes('.generated.') ? [path] : []
  })
}

/** 去掉注释但保留行号：块注释换成同样多的换行 */
const stripComments = (src: string) => src
  .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ''))
  .replace(/(^|[^:'"`])\/\/.*$/gm, '$1')

/** 图标的档位；手机导航栏 22、底部标签 24 只在 touch/Navigation.tsx 里 */
const ICON_STEPS = new Set([10, 12, 14, 16, 18, 20])
const NAV_ICONS = { file: 'src/touch/Navigation.tsx', sizes: new Set([22, 24]) }
const ICON = /<Icon\b((?:[^>{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)>/g
const ICON_SIZE = /\bsize=\{((?:[^{}]|\{[^{}]*\})*)\}/

/** `<Icon size={…}>` 里写死的、不在档位里的数；尺寸从变量来的查不了，看图 */
function oddIcons(code: string, path: string): { line: number; size: number }[] {
  return [...code.matchAll(ICON)].flatMap((tag) => {
    const line = code.slice(0, tag.index).split('\n').length
    const sizes = [...(tag[1].match(ICON_SIZE)?.[1] ?? '').matchAll(/(?<![\w.])\d+(?:\.\d+)?(?![\w.])/g)].map((m) => Number(m[0]))
    return sizes.filter((size) => !ICON_STEPS.has(size) && !(path === NAV_ICONS.file && NAV_ICONS.sizes.has(size))).map((size) => ({ line, size }))
  })
}

if (process.argv.includes('--self')) {
  const cases: [code: string, path: string, odd: number[]][] = [
    ['<Icon name="sparkles" size={13} color="muted-foreground" />', 'docs/pages/card.examples.tsx', [13]],
    ["<Icon name={mixed ? 'minus' : 'check'} size={TOUCH ? 11 : 12} />", 'src/Checkbox.tsx', [11]],
    ['<Icon\n  name="star"\n  size={22}\n/>', 'docs/pages/list.examples.tsx', [22]],
    ['<Icon name="menu" size={22} />', 'src/touch/Navigation.tsx', []],
    ['<Icon name={props.name} size={props.size ?? 12} />', 'src/motion.tsx', []],
    ['<Icon name={name()} size={iconToken(size())} />', 'src/Button.tsx', []],
    ['<Avatar name="Maya" size={26} />', 'example/gallery/TileArt.tsx', []],
  ]
  const wrong = cases.filter(([code, path, odd]) => oddIcons(code, path).map((i) => i.size).join() !== odd.join())
  if (wrong.length) {
    console.error(`✗ 图标档位自测没过：\n  ${wrong.map(([code]) => code).join('\n  ')}`)
    process.exit(1)
  }
  console.log(`✓ 图标档位自测 ${cases.length} 条都对`)
  process.exit(0)
}

const problems: string[] = []
for (const file of [SRC, join(root, 'docs/pages'), join(root, 'example/gallery')].flatMap(walk)) {
  const path = relative(root, file)
  const raw = readFileSync(file, 'utf8').split('\n')
  const source = stripComments(raw.join('\n'))
  const allowed = (i: number) => /scale-allow:\s*\S/.test(raw[i]) || (i > 0 && /scale-allow:\s*\S/.test(raw[i - 1]))
  for (const { line, size } of oddIcons(source, path)) if (!allowed(line - 1)) problems.push(`${path}:${line}  图标 ${size}`)
  // 其余几条管的是组件实现
  if (!path.startsWith('src/')) continue
  source.split('\n').forEach((line, i) => {
    if (allowed(i)) return
    for (const m of line.matchAll(LITERAL)) {
      if (STROKE.test(m[1])) continue
      problems.push(`${path}:${i + 1}  ${m[1]}`)
    }
    if (!COLOR_DEFINITIONS.has(path)) for (const m of line.matchAll(COLOR)) problems.push(`${path}:${i + 1}  原始颜色 ${m[0]}`)
  })
}

if (problems.length) {
  console.error(`✗ 组件库有 ${problems.length} 处任意像素值、原始颜色或档位外的图标：\n  ${problems.join('\n  ')}`)
  console.error('改用间距刻度（4pt 一步，可到 0.5 步）、主题 token、圆角档 xs … xl 或字阶，图标取 10、12、14、16、18、20；确属物理 / 外部几何的，同一行或上一行写 `scale-allow: <原因>`')
  process.exit(1)
}
console.log('✓ 组件库没有未登记的任意像素值和原始颜色，图标都在档位里')
