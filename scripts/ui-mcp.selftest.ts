// scripts/ui-mcp.ts 的自测：起服务器，走一遍 MCP 握手与 5 个工具，断言关键内容。
//   node --no-warnings scripts/ui-mcp.selftest.ts
// CI ui-check 跑；改了 MCP 服务器、文档生成物或它读的源（style.ts、theme.json、SKILL.md）都会被这里拦住。

import { existsSync, readFileSync } from 'node:fs'
import { API } from '../example/gallery/api.generated.ts'
import { pageAliases } from '../docs/page-aliases.ts'
import { spawn } from 'node:child_process'
import { dirname, join } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const child = spawn(process.execPath, ['--no-warnings', join(ROOT, 'scripts/ui-mcp.ts')], { cwd: ROOT, stdio: ['pipe', 'pipe', 'pipe'] })
let stderr = ''
child.stderr.on('data', (chunk) => (stderr += chunk))

type Response = { id: number; result?: Record<string, any>; error?: { code: number; message: string } }
const waiting = new Map<number, (r: Response) => void>()
createInterface({ input: child.stdout }).on('line', (line) => {
  const msg = JSON.parse(line) as Response
  waiting.get(msg.id)?.(msg)
  waiting.delete(msg.id)
})

let nextId = 1
function request(method: string, params?: Record<string, unknown>): Promise<Response> {
  const id = nextId++
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${method} 超时；stderr：${stderr}`)), 10000)
    waiting.set(id, (r) => (clearTimeout(timer), resolve(r)))
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n')
  })
}
async function call(name: string, args: Record<string, unknown> = {}): Promise<string> {
  const r = await request('tools/call', { name, arguments: args })
  if (r.error || r.result?.isError) throw new Error(`${name} 出错：${JSON.stringify(r.error ?? r.result)}`)
  return r.result!.content[0].text as string
}

let failed = 0
function check(label: string, ok: boolean, detail = '') {
  if (ok) console.log(`✓ ${label}`)
  else {
    failed++
    console.error(`✗ ${label}${detail ? `：${detail}` : ''}`)
  }
}

try {
  const init = await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'selftest', version: '0' } })
  check('initialize 返回 tools 能力与服务名', init.result?.capabilities?.tools !== undefined && init.result?.serverInfo?.name === 'csp-ui')
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n')

  const list = await request('tools/list')
  const names = (list.result?.tools ?? []).map((t: { name: string }) => t.name).sort()
  check('tools/list 五个工具', names.join() === 'get_component,get_rules,get_tokens,list_components,search_components', names.join())

  const all = await call('list_components')
  check('list_components 含分类与组件', all.includes('## 操作') && all.includes('`Button`') && all.includes('key `select`'))

  const byName = await call('get_component', { name: 'SelectMenu' })
  check('get_component 按组件名取页（含示例与 API）', byName.startsWith('# 选择 Select') && byName.includes("from 'nacre-ui'") && byName.includes('| 属性 |'))
  for (const [name, entry] of [['ChatMessage', 'nacre-ui/chat'], ['CallPanelHeader', 'nacre-ui/call']]) {
    const page = await call('get_component', { name })
    check(name + ' 文档列出扩展入口', page.includes("from '" + entry + "'"))
  }
  const byKey = await call('get_component', { name: 'dropdown-menu' })
  check('get_component 按页 key 取页', byKey.startsWith('# 下拉菜单 DropdownMenu'))
  const en = await call('get_component', { name: 'Button', locale: 'en' })
  check('get_component locale en 取英文页（示例代码是英文字面量）', en.startsWith('# Button') && en.includes('## Import') && en.includes('Save'))
  const enList = await call('list_components', { locale: 'en' })
  check('list_components locale en', enList.startsWith('# Nacre UI components') && enList.includes('**Dialog**'))
  for (const [locale, listing] of [['zh-CN', all], ['en', enList]]) {
    for (const [oldKey, key] of pageAliases) {
      const canonical = await call('get_component', { name: key, locale })
      const previous = await call('get_component', { name: oldKey, locale })
      check(`${locale} 的 ${oldKey} 指向 ${key} 的完整文档，目录只列新入口`,
        previous === canonical && canonical.includes('## API') && !listing.includes('key `' + oldKey + '`') && listing.includes('key `' + key + '`'))
    }
  }
  for (const [locale, listing] of [['zh-CN', all], ['en', enList]]) {
    const entries = ['nacre-ui', 'nacre-ui/chat', 'nacre-ui/call']
    check(`${locale} 的组件目录给出三个公开包入口`, entries.every((entry) => listing.includes(`\`${entry}\``)) && !listing.includes('../../packages/ui'))
  }
  for (const [locale, file] of [['zh-CN', 'llms.txt'], ['en', 'llms.en.txt']]) {
    const index = readFileSync(join(ROOT, 'docs', file), 'utf8')
    const missing: string[] = []
    for (const name of Object.keys(API)) {
      const page = await call('get_component', { name, locale })
      if (!new RegExp(`\\b${name}\\b`).test(index) || !page.includes(`### ${name}\n`) || !page.includes("from 'nacre-ui'")) missing.push(name)
    }
    check(`${locale} 的目录与 MCP 能按每个公开组件名找到完整用法和 API`, missing.length === 0, missing.join(', '))
  }
  check('presence 页保留在线状态控件，Presence 组件仍可按名查动效', (await call('get_component', { name: 'presence' })).includes('### PresenceDot'))
  const enSearch = await call('search_components', { query: 'reassign', locale: 'en' })
  check('search_components 英文关键词命中对话框', enSearch.split('\n')[0].includes('key `dialog`'), enSearch.split('\n')[0])
  const missing = await call('get_component', { name: 'NoSuchThing' })
  check('get_component 不存在时给提示', missing.includes('没有叫 NoSuchThing'))

  const search = await call('search_components', { query: '多选 筛选' })
  check('search_components 中文关键词命中筛选栏', search.split('\n')[0].includes('key `filter`'), search.split('\n')[0])

  const color = await call('get_tokens', { kind: 'color', theme: 'neutral' })
  check('get_tokens 颜色表含选中态 token', color.includes('`selection-indicator`') && color.includes('主题 neutral'))
  const structure = await call('get_tokens', { kind: 'structure' })
  check('get_tokens 结构 token 与预设', structure.includes('--control-h-sm') && structure.includes('`lit`'))

  const rules = await call('get_rules')
  check('get_rules 读 SKILL.md 正文（去掉 frontmatter）', rules.includes('# csp-ui') && !rules.startsWith('---'))
  const nodeCommands = [...rules.matchAll(/\bnode (scripts\/[\w.-]+\.ts)\b/g)].map((match) => match[1])
  const missingTools = nodeCommands.filter((script) => !existsSync(join(ROOT, script)))
  check('独立包中可找到 get_rules 推荐的 Node 工具', nodeCommands.length > 0 && missingTools.length === 0, missingTools.join('、'))

  const read = async (uri: string) => (await request('resources/read', { uri })).result?.contents?.[0]
  const resources = (await request('resources/list')).result?.resources
  const templates = (await request('resources/templates/list')).result?.resourceTemplates
  check('声明静态资源与文档、JSON、示例模板', !!init.result?.capabilities.resources && resources.length >= 5 && templates.length === 3)
  for (const resource of resources) {
    const content = await read(resource.uri)
    check(`可读 ${resource.uri}`, content?.mimeType === resource.mimeType && content?.text.length > 0)
  }
  check('规则与工具同源', (await read('nacre://rules')).text === rules)
  const version = (JSON.parse(readFileSync(join(ROOT, 'nsh.json'), 'utf8')) as { version: string }).version
  check('服务版本即组件库版本', init.result?.serverInfo?.version === version)
  check('规则开头标出版本并指向更新日志', rules.startsWith(`> Nacre UI ${version}。`) && rules.includes('nacre://changelog'))
  const changelog = (await read('nacre://changelog')).text
  check('更新日志资源有当前版本一节', new RegExp(`^## ${version.replace(/\./g, '\\.')}（`, 'm').test(changelog))
  check('更新日志资源与包根目录 CHANGELOG.md 一致', changelog === readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8'))
  check('不传设备和原有桌面调用一致', await call('get_rules', { device: 'desktop' }) === rules)
  const mobileRules = await call('get_rules', { device: 'touch' })
  check('移动端规则可通过资源读取', (await read('nacre://rules/touch')).text === mobileRules)
  const mobile = JSON.parse(await call('get_tokens', { device: 'touch', kind: 'structure', format: 'json' }))
  const touchTheme = mobile.structure
  const heights = ['xs', 'sm', 'md', 'lg'].map(size => parseInt(touchTheme['control-h-' + size])).join(' / ')
  for (const locale of ['zh-CN', 'en']) {
    const guide = await call('get_rules', { device: 'touch', locale })
    const file = locale === 'en' ? 'docs/md/en/mobile.md' : 'docs/md/mobile.md'
    check('移动端规范和画廊、离线文档一致 ' + locale,
      guide === readFileSync(join(ROOT, file), 'utf8') && guide === (await read('nacre://docs/' + locale + '/mobile')).text
      && guide === await call('get_component', { name: 'mobile', locale }))
    check('移动端规范采用触控控件和页面参数 ' + locale,
      guide.includes(heights) && Object.keys(touchTheme).filter(key => key.startsWith('m-')).every(key => guide.includes(key)))
  }
  check('英文资源与画廊 Markdown 一致', (await read('nacre://docs/en/button')).text === en && en === readFileSync(join(ROOT, 'docs/md/en/button.md'), 'utf8'))
  check('旧地址资源也能访问', (await read('nacre://docs/zh-CN/menu-content')).text === byKey)
  check('英文目录与磁盘一致', (await read('nacre://index/en')).text === readFileSync(join(ROOT, 'docs/llms.en.txt'), 'utf8'))
  const data = (await request('tools/call', { name: 'get_component', arguments: { name: 'Field', format: 'json', locale: 'en' } })).result!
  const field = data.structuredContent
  check('JSON 工具、文本兼容层与资源一致', field?.key === 'field' && JSON.stringify(field) === data.content[0].text && data.content[0].text === (await read('nacre://components/en/field')).text)
  check('组件 JSON 有引入、API 与选型依据', field.imports.includes("'nacre-ui'") && field.api.Field.length && field.dos.length && field.donts.length && field.a11y.length)
  const ex = field.examples.find((item: { fn: string }) => item.fn === 'FieldHorizontal')
  const source = await call('get_component', { name: 'field', locale: 'en', example: ex.fn })
  check('单例与整页 TSX 同源', source.includes('function FieldHorizontal') && source === ex.code && source === (await read(ex.uri)).text && (await read(field.uri)).text.includes(source.trim()))
  const api = await call('get_component', { name: 'field', part: 'api' })
  check('仅查询 API', api.includes('### Field') && !api.includes('FieldUsage'))
  const advice = await call('get_component', { name: 'Field', part: 'guidance' })
  check('可单独读取选型和无障碍说明', advice.includes('## 该用 / 不该用') && advice.includes('## 无障碍') && !advice.includes('## API'))
  const catalog = JSON.parse((await read('nacre://catalog')).text)
  for (const locale of ['zh-CN', 'en']) {
    const inconsistent: string[] = []
    for (const { key, kind } of catalog.pages) {
      const page = JSON.parse((await read(`nacre://components/${locale}/${key}`)).text)
      const md = (await read(page.uri)).text
      if (kind === 'guide') {
        if (page.markdown !== md) inconsistent.push(key)
        continue
      }
      const notes = await call('get_component', { name: key, locale, part: 'guidance' })
      if (!md.includes(notes) || !md.includes(page.imports) || !page.components.every((name: string) => Array.isArray(page.api[name]))) inconsistent.push(key)
      for (const ex of page.examples) {
        if ((await read(ex.uri)).text !== ex.code || !md.includes(ex.code.trimEnd())) inconsistent.push(ex.uri)
      }
    }
    check(`${locale} 每一页的选型、引入、API 和示例都和文档一致`, !inconsistent.length, inconsistent.slice(0, 6).join(', '))
  }
  const actions = await call('list_components', { group: 'Actions', locale: 'en' })
  check('按分类列举', actions.includes('## Actions') && !actions.includes('## Inputs'))
  const selected = JSON.parse(await call('get_tokens', { format: 'json', kind: 'color', theme: 'whale', query: 'selection-indicator' }))
  check('JSON 颜色含两种外观并按名称过滤', selected.theme === 'whale' && selected.colors['selection-indicator'].light && selected.colors['selection-indicator'].dark && !selected.colors.background && !selected.structure)
  check('手机控件和页面 token 单独按端查询', mobile.structure['control-h-sm'] === '36px' &&
    mobile.structure['m-text-size'] === '16px' && mobile.structure['m-tile-shadow'] === '10px' && mobile.structure['m-press-overlay'] === '1' && !structure.includes('m-tile-shadow'))
  const compact = await call('get_tokens', { preset: 'compact', query: 'control-h', kind: 'structure' })
  check('按预设和名称查 token', compact.includes('--control-h-sm') && !compact.includes('--field-px') && compact !== await call('get_tokens', { preset: 'standard', query: 'control-h', kind: 'structure' }))
  for (const uri of ['nacre://docs/en/../../exports', 'nacre://examples/en/field/missing', 'nacre://tokens/missing']) {
    check('未知资源返回 -32002', (await request('resources/read', { uri })).error?.code === -32002)
  }
  for (const [name, args] of [['get_tokens', { theme: '../exports' }], ['get_component', { name: 'field', example: 'missing' }], ['get_component', {}], ['get_rules', { foo: true }], ['get_rules', { device: 'other' }]]) {
    check(`${name} 拒绝非法参数`, (await request('tools/call', { name, arguments: args })).result?.isError)
  }

  const bad = await request('tools/call', { name: 'nope', arguments: {} })
  check('未知工具返回 JSON-RPC 错误', bad.error?.code === -32602)
} catch (error) {
  failed++
  console.error(`✗ ${(error as Error).message}`)
} finally {
  child.kill()
}

if (failed) {
  console.error(`ui-mcp 自测：${failed} 项失败`)
  process.exit(1)
}
console.log('ui-mcp 自测通过')
