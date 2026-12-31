// NSH 要求文件型图片位于消费应用内。将原始 SVG 封装为可直接传给 Image 的资源。
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { svgBounds } from './svgBounds.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const names: string[] = JSON.parse(readFileSync(join(root, 'assets/icon-order.json'), 'utf8'))
assert.equal(new Set(names).size, names.length, '图标目录中有重名')

/** 画出画布的写明画到了哪，没画出去的返回空。坐标都按 viewBox 算：导航栏那一套的 viewBox 是 20，宽高写的是 40 */
function outside(svg: string): string {
  const view = /\sviewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)
  assert.ok(view, '图标要写 viewBox，从 0 0 起')
  const { left, top, right, bottom } = svgBounds(svg)
  const inside = left >= -0.02 && top >= -0.02 && right <= Number(view[1]) + 0.02 && bottom <= Number(view[2]) + 0.02
  return inside ? '' : `左 ${left.toFixed(2)}、上 ${top.toFixed(2)}、右 ${right.toFixed(2)}、下 ${bottom.toFixed(2)}`
}
// 先证明抓得到：20 的画布上一条画到 20.5 的线（宽高写 40，拿宽高比就漏了）
assert.ok(outside('<svg width="40" height="40" viewBox="0 0 20 20"><path stroke="#000" stroke-width="1" d="M4 4h16"/></svg>'))
assert.equal(outside('<svg width="40" height="40" viewBox="0 0 20 20"><path stroke="#000" stroke-width="1" d="M4 4h15.5"/></svg>'), '')

function table(folder: string, variable: string, subset = false): string {
  const directory = join(root, 'assets', folder)
  const files = readdirSync(directory).filter((name) => name.endsWith('.svg')).sort()
  // 导航栏只覆盖常用图标，名称仍须来自公共图标集。
  const keys = subset ? names.filter((name) => files.includes(name + '.svg')) : names
  assert.deepEqual(files, keys.map((name) => name + '.svg').sort(), folder + ' 与 icon-order.json 的图标不一致')
  const entries = keys.map((name) => {
    const file = join(directory, name + '.svg')
    const svg = readFileSync(file)
    const tag = /<svg\b[^>]*>/.exec(svg.toString('utf8'))?.[0]
    const dimension = (key: string) => {
      const value = Number(new RegExp('\\s' + key + '="([\\d.]+)"').exec(tag ?? '')?.[1])
      assert.ok(Number.isFinite(value) && value > 0, file + ' 缺少有效的 ' + key)
      return value
    }
    // 连描边在内都要在画布里，越界的部分显示时会被切平（组件标准 2.7）
    const over = outside(svg.toString('utf8'))
    assert.ok(!over, `${file} 画到了画布外面：${over}`)
    return `  '${name}': asset('${svg.toString('base64')}', ${dimension('width')}, ${dimension('height')}),`
  })
  return 'export const ' + variable + ' = {\n' + entries.join('\n') + '\n}\n'
}

// 插画与库内绘制用的形状（分隔圆点）：按文件名登记，不进图标目录
function folder(dir: string, variable: string): string {
  const directory = join(root, 'assets', dir)
  const entries = readdirSync(directory).filter((name) => name.endsWith('.svg')).sort().map((file) => {
    const svg = readFileSync(join(directory, file))
    const tag = /<svg\b[^>]*>/.exec(svg.toString('utf8'))?.[0] ?? ''
    const width = Number(/\swidth="([\d.]+)"/.exec(tag)?.[1])
    const height = Number(/\sheight="([\d.]+)"/.exec(tag)?.[1])
    assert.ok(width > 0 && height > 0, file + ' 缺少有效的 width / height')
    return `  '${file.slice(0, -4)}': asset('${svg.toString('base64')}', ${width}, ${height}),`
  })
  return 'export const ' + variable + ' = {\n' + entries.join('\n') + '\n}\n'
}

// 插画要跟主题换色：源文件写定稿的浅色（鲸紫），这里换成占位符，运行时按主题填（src/illustration.ts）
const PAINT: readonly (readonly [string, string])[] = [['#7245f2', 'accent'], ['#ccccff', 'highlight'], ['#ececf0', 'card'], ['#d9d9e0', 'line'], ['#dcdce3', 'lineStrong'], ['#cdced6', 'dot']]
function illustrations(): string {
  const directory = join(root, 'assets/illustrations')
  const entries = readdirSync(directory).filter((name) => name.endsWith('.svg')).sort().map((file) => {
    // 眼睛是带宽高的 rect，一直是白的，原样留着（底卡也是 rect，颜色不是白）；其余白色是盖在底卡上的面
    let svg = readFileSync(join(directory, file), 'utf8').trim()
    svg = svg.replace(/(?<!<rect[^>]*)#ffffff/g, '{surface}')
    for (const [color, name] of PAINT) svg = svg.replaceAll(color, `{${name}}`)
    assert.ok(!/#(?!ffffff)[0-9a-f]{6}/i.test(svg), file + ' 有没登记的颜色')
    return `  '${file.slice(0, -4)}': '${svg}',`
  })
  return [
    'export const ILLUSTRATIONS = {',
    ...entries,
    '}\n',
    '/** 把占位色换成当前主题的颜色 */',
    'export function paintIllustration(name: keyof typeof ILLUSTRATIONS, paint: Record<string, string>) {',
    "  return asset(btoa(ILLUSTRATIONS[name].replace(/\\{(\\w+)\\}/g, (_, key: string) => paint[key]!)), 192, 112)",
    '}\n',
  ].join('\n')
}

const output = [
  '// 由 scripts/icons.ts 从 assets/ 生成。',
  'function asset(svg: string, width: number, height: number) {',
  "  return { url: 'data:image/svg+xml;base64,' + svg, size: { width, height } }",
  '}\n',
  table('icons', 'UNIFORM_ICONS'),
  table('icons-vw', 'ICONS_VARIABLE'),
  table('icons-rail', 'RAIL_ICONS', true),
  illustrations(),
  folder('shapes', 'SHAPES'),
].join('\n')
const target = join(root, 'src/icons.generated.ts')
if (process.argv.includes('--check')) {
  assert.equal(readFileSync(target, 'utf8') === output, true, '图标生成物已过期，请运行 node scripts/icons.ts')
} else {
  writeFileSync(target, output)
}
