#!/usr/bin/env node
// Nacre UI 的 MCP 服务器（stdio）：让 AI 编程助手按需查组件库的文档、API、token 与使用规则。
//
// node --no-warnings scripts/ui-mcp.ts（Node ≥ 22.18，零依赖）。静态文档通过资源发现，工具用于检索和裁剪。

import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { listing, component, exampleCode, markdownOf, pages, pageOf, type Locale } from './ui-mcp-data.ts'
import { canonicalPageKey } from '../docs/page-aliases.ts'
import { apiTable } from './ui-docs-markdown.ts'
import { API } from '../example/gallery/api.generated.ts'
import { STYLE_PRESETS, TOUCH_PAGE_TOKENS, structureTokens, touchStructureTokens } from '../src/style.ts'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const VERSION = (JSON.parse(readFileSync(join(PKG, 'nsh.json'), 'utf8')) as { version: string }).version
const PROTOCOL = '2025-06-18'

const THEMES = ['olo', 'whale', 'ocean', 'rose', 'amber', 'neutral']
const localeOf = (args: Record<string, unknown>): Locale => (args.locale === 'en' ? 'en' : 'zh-CN')
const LOCALE_PROP = { type: 'string', enum: ['zh-CN', 'en'], description: '文档语言，默认 zh-CN；en 读英文（还没写英文的页给中文）' }

// ---- 工具 ----
type Schema = { type: 'object'; properties: Record<string, { type: string; enum?: string[]; description?: string }>; required?: string[]; additionalProperties: false }
type Tool = { name: string; description: string; inputSchema: Schema; run: (args: Record<string, string>) => string | object }

function invoke(tool: Tool, input: unknown) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Expected an object')
  const args: Record<string, string> = {}
  for (const [key, value] of Object.entries(input)) {
    const { properties } = tool.inputSchema
    if (!Object.hasOwn(properties, key) || typeof value !== 'string' || !value.trim()) throw new Error(`Invalid argument: ${key}`)
    const choices = properties[key].enum
    if (choices && !choices.includes(value)) throw new Error(`${key}: ${choices.join(' | ')}`)
    args[key] = value.trim()
  }
  for (const key of tool.inputSchema.required ?? []) if (!args[key]) throw new Error(`Missing argument: ${key}`)
  return tool.run(args)
}

const TOOLS: Tool[] = [
  {
    name: 'list_components',
    description: '列出 Nacre UI（NSH 原生 TSX 组件库，packages/ui）的全部文档页与公开组件：分类、页 key、组件名、稳定性、一句话用途。写界面前先看有哪些组件可用。',
    inputSchema: { type: 'object', properties: { locale: LOCALE_PROP, group: { type: 'string', description: '可选分类，例如 操作 或 Actions' } }, additionalProperties: false },
    run: (args) => listing(localeOf(args), args.group),
  },
  {
    name: 'get_component',
    description: '按组件名或页 key 获取画廊的 Markdown。format=json 返回结构化 API、可运行示例、键盘与无障碍、该用和不该用。可只读属性表，或按函数名只取一个示例。',
    inputSchema: {
      type: 'object', required: ['name'], additionalProperties: false,
      properties: {
        name: { type: 'string', description: '组件名、页面 key 或旧别名' }, locale: LOCALE_PROP,
        format: { type: 'string', enum: ['markdown', 'json'] },
        part: { type: 'string', enum: ['all', 'api', 'guidance'], description: 'api 只取属性，guidance 只取选型、键盘和无障碍，默认 all' },
        example: { type: 'string', description: '例如 FieldHorizontal，单独返回 TSX 源码' },
      },
    },
    run: ({ name, format, part = 'all', example, ...args }) => {
      const page = pageOf(name)
      const locale = localeOf(args)
      if (page) {
        if (example) {
          if (part !== 'all' || format) throw new Error('Use example without part or format')
          return exampleCode(page, locale, example)
        }
        return component(page, locale, part, format === 'json')
      }
      const api = Object.keys(API).find((n) => n.toLowerCase() === name.toLowerCase())
      if (api) return format === 'json' ? { api: { [api]: API[api] } } : apiTable(api, locale)
      const near = searchHits(name).slice(0, 5).map((h) => h.page.key)
      return `没有叫 ${name} 的组件或页。${near.length ? `相近的：${near.join('、')}。` : ''}用 list_components 看全部。`
    },
  },
  {
    name: 'search_components',
    description: '按关键词在 Nacre UI 文档里找组件（中英文都行：「下拉」「多选」「toast」「焦点」）：返回匹配的页、命中的段落片段。不确定该用哪个组件时用。',
    inputSchema: { type: 'object', properties: { query: { type: 'string' }, locale: LOCALE_PROP }, required: ['query'], additionalProperties: false },
    run: (args) => {
      const locale = localeOf(args)
      const hits = searchHits(String(args.query ?? ''), locale)
      if (!hits.length) return locale === 'en' ? 'No match. Try other words, or list_components.' : '没有匹配。换个说法，或用 list_components 看全部。'
      return hits
        .slice(0, 8)
        .map((h) =>
          locale === 'en'
            ? `## ${h.page.en} (key \`${h.page.key}\`, score ${h.score})\n${h.page.summaryEn}\n${h.snippets.map((s) => `> ${s}`).join('\n')}`
            : `## ${h.page.title}（key \`${h.page.key}\`，得分 ${h.score}）\n${h.page.summary}\n${h.snippets.map((s) => `> ${s}`).join('\n')}`,
        )
        .join('\n\n')
    },
  },
  {
    name: 'get_tokens',
    description: '取 Nacre UI 的设计 token：语义颜色（浅 / 深，按主题：olo 青默认、whale 紫、amber 琥珀、neutral 中性）、结构 token（控件高 / 内边距 / 圆角，随风格种子变）、风格种子与预设。写样式只用这些 token 的类名（bg-background、text-muted-foreground、h-(--control-h-sm)），不写调色板类与魔法数。',
    inputSchema: {
      type: 'object',
      properties: {
        format: { type: 'string', enum: ['markdown', 'json'] },
        device: { type: 'string', enum: ['desktop', 'touch'], description: '结构默认取桌面，touch 取手机控件和可选的数据页排版、间距、投影' },
        preset: { type: 'string', enum: Object.keys(STYLE_PRESETS), description: '结构风格，默认 standard' },
        query: { type: 'string', description: '只返回名称包含该词的 token' },
        kind: { type: 'string', enum: ['color', 'structure', 'all'], description: '默认 all' },
        theme: { type: 'string', enum: THEMES, description: '颜色取哪套主题，默认 olo' },
      },
      additionalProperties: false,
    },
    run: tokens,
  },
  {
    name: 'get_rules',
    description: '读取 Nacre UI 组件用法。手机和触控预览传 device=touch，返回移动端设计规范，支持中英文。省略设备或传 desktop 保留原有组件库规则。',
    inputSchema: {
      type: 'object', additionalProperties: false,
      properties: {
        device: { type: 'string', enum: ['desktop', 'touch'] },
        locale: { ...LOCALE_PROP, description: '移动端规范的语言，默认 zh-CN' },
      },
    },
    run: rules,
  },
]

/** 规则开头标出当前版本：升级或碰到 API 对不上时，先读更新日志 */
const versionNote = () => `> Nacre UI ${VERSION}。升级或 API 对不上时先读更新日志：资源 \`nacre://changelog\`，或 \`get_component\` 传 \`changelog\`。\n\n`

function rules(args: Record<string, string> = {}) {
  if (args.device === 'touch') return markdownOf('mobile', localeOf(args))!
  return versionNote() + readFileSync(join(PKG, 'skills/csp-ui/SKILL.md'), 'utf8').replace(/^---[\s\S]*?---\n/, '')
}

function tokens({ device = 'desktop', kind = 'all', theme = 'olo', preset = 'standard', query = '', format }: Record<string, string>) {
  const seed = STYLE_PRESETS[preset as keyof typeof STYLE_PRESETS]
  const match = (key: string) => key.toLowerCase().includes(query.toLowerCase())
  const colors: Record<string, { light: string; dark: string }> = {}
  if (kind !== 'structure') {
    const file = theme === 'olo' ? join(PKG, 'theme.json') : join(PKG, 'theme', `${theme}.json`)
    const { cssVars } = JSON.parse(readFileSync(file, 'utf8')) as { cssVars: Record<'light' | 'dark', Record<string, string>> }
    for (const key of Object.keys(cssVars.light).filter(match).sort()) {
      colors[key] = { light: cssVars.light[key], dark: cssVars.dark[key] ?? cssVars.light[key] }
    }
  }
  const structure = kind === 'color' ? {} : Object.fromEntries(
    Object.entries(device === 'touch' ? { ...touchStructureTokens(seed), ...TOUCH_PAGE_TOKENS } : structureTokens(seed)).filter(([key]) => match(`--${key}`)),
  )
  if (format === 'json') {
    return {
      ...(kind !== 'structure' && { theme, colors }),
      ...(kind !== 'color' && { preset, seed, structure }),
    }
  }
  const out: string[] = []
  if (Object.keys(colors).length) {
    out.push(`# 颜色 token（主题 ${theme}）`, '')
    if (!query) out.push('用 `bg-<token>`、`text-<token>` 和 `border-<token>`。图标直接传 token 名，如 `color="muted-foreground"`。', '')
    out.push('| token | 浅 | 深 |', '|---|---|---|')
    for (const [key, pair] of Object.entries(colors)) out.push(`| \`${key}\` | \`${pair.light}\` | \`${pair.dark}\` |`)
    out.push('')
  }
  if (Object.keys(structure).length) {
    out.push(`# 结构 token（${preset}）`, '')
    if (device === 'touch') out.push('手机画廊在 touchStructureTokens() 上叠加 TOUCH_PAGE_TOKENS。m- 前缀用于可选的数据页，正文按角色调用 touchTextStyle()。聊天正文沿用 TEXT_SIZE.body。', '')
    if (!query) out.push('同一行用相同尺寸档。控件用 `h-(--control-h-sm)` 和 `rounded-(--r-control-sm)`，按钮用 `px-(--control-px-sm)`，有描边的输入框用 `px-(--field-inset-sm)`，无描边的触发器用 `pl-(--field-px-sm)`。字号用 `TEXT_SIZE`。', '')
    out.push('| token | 值 |', '|---|---|')
    for (const [key, value] of Object.entries(structure)) out.push(`| \`--${key}\` | ${value} |`)
    if (!query) {
      out.push('', '# 风格种子与预设', '')
      for (const [key, value] of Object.entries(STYLE_PRESETS)) out.push(`- \`${key}\` ${JSON.stringify(value)}`)
    }
  }
  return out.join('\n') || '未找到匹配的 token。'
}

// ---- 搜索：标题 / 组件名 / 摘要权重高，正文命中给片段 ----
function searchHits(query: string, locale: Locale = 'zh-CN') {
  const terms = query.toLowerCase().split(/[\s,，、]+/).filter(Boolean)
  if (!terms.length) return []
  return pages
    .map((page) => {
      // 中英两份都参与打分（中文问英文页、英文问中文页都能找到），片段取所选语言
      const md = markdownOf(page.key, locale) ?? ''
      const head = `${page.title} ${page.en} ${page.key} ${page.components.join(' ')}`.toLowerCase()
      const summary = `${page.summary} ${page.summaryEn}`.toLowerCase()
      let score = [page.key, ...page.components].some((s) => s.toLowerCase() === query.toLowerCase()) ? 50 : 0
      const examples = page.examples?.map((ex) => [ex.fn, ex.title, ex.en].join(' ')).join(' ').toLowerCase()
      const content = md.split('\n').filter((line) => !/^(#|>|```|import )/.test(line))
      const snippets: string[] = []
      for (const t of terms) {
        if (head.includes(t)) score += 10
        if (examples?.includes(t)) score += 5
        if (summary.includes(t)) score += 5
        // 标题行、摘要引用行已经计过分，正文片段只取其余段落
        const lines = content.filter((line) => line.toLowerCase().includes(t))
        score += Math.min(lines.length, 5)
        for (const l of lines.slice(0, 2)) if (snippets.length < 3 && !snippets.includes(l.trim())) snippets.push(l.trim().slice(0, 160))
      }
      return { page, score, snippets }
    })
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
}

// 仅匹配登记的资源。URI 不参与文件路径拼接。
const resources = [
  { uri: 'nacre://rules', name: 'Nacre UI rules', mimeType: 'text/markdown', read: rules },
  { uri: 'nacre://rules/touch', name: 'Nacre UI mobile guidelines', mimeType: 'text/markdown', read: () => rules({ device: 'touch' }) },
  { uri: 'nacre://changelog', name: 'Changelog', mimeType: 'text/markdown', read: () => markdownOf('changelog', 'zh-CN')! },
  { uri: 'nacre://catalog', name: 'Component catalog', mimeType: 'application/json', read: () => readFileSync(join(PKG, 'docs/generated/catalog.json'), 'utf8') },
  ...['en', 'zh-CN'].map((locale) => ({
    uri: `nacre://index/${locale}`, name: `Nacre UI index (${locale})`, mimeType: 'text/markdown',
    read: () => readFileSync(join(PKG, 'docs', locale === 'en' ? 'llms.en.txt' : 'llms.txt'), 'utf8'),
  })),
  ...THEMES.map((theme) => ({
    uri: `nacre://tokens/${theme}`, name: `Tokens (${theme})`, mimeType: 'text/markdown',
    read: () => tokens({ theme }),
  })),
]
const resourceTemplates = [
  { uriTemplate: 'nacre://docs/{locale}/{key}', name: 'Page (zh-CN or en)', mimeType: 'text/markdown' },
  { uriTemplate: 'nacre://components/{locale}/{key}', name: 'Component JSON (zh-CN or en)', mimeType: 'application/json' },
  { uriTemplate: 'nacre://examples/{locale}/{key}/{fn}', name: 'Example TSX (zh-CN or en)', mimeType: 'text/plain' },
]
function readResource(uri: string) {
  const resource = resources.find((r) => r.uri === uri)
  if (resource) return { uri, mimeType: resource.mimeType, text: resource.read() }
  const match = /^nacre:\/\/(docs|components|examples)\/(zh-CN|en)\/([\w-]+)(?:\/(\w+))?$/.exec(uri)
  if (!match) return
  const [, kind, language, key, fn] = match
  const locale = language as Locale
  const page = pages.find((p) => p.key === canonicalPageKey(key))
  if (!page) return
  if (kind === 'examples') {
    if (!page.examples?.some((ex) => ex.fn === fn)) return
    return { uri, mimeType: 'text/plain', text: exampleCode(page, locale, fn) }
  }
  if (fn) return
  if (kind === 'components') return { uri, mimeType: 'application/json', text: JSON.stringify(component(page, locale, 'all', true)) }
  return { uri, mimeType: 'text/markdown', text: markdownOf(page.key, locale) }
}

// ---- JSON-RPC over stdio ----
type Message = { jsonrpc: '2.0'; id?: number | string; method?: string; params?: Record<string, unknown> }
const send = (msg: unknown) => process.stdout.write(JSON.stringify(msg) + '\n')
const reply = (id: Message['id'], result: unknown) => send({ jsonrpc: '2.0', id, result })
const fail = (id: Message['id'] | null, code: number, message: string) => send({ jsonrpc: '2.0', id, error: { code, message } })

function handle(msg: Message): void {
  const { id, method, params } = msg
  if (method === undefined) return
  if (id === undefined) return // 通知（notifications/initialized 等）不回
  switch (method) {
    case 'initialize':
      return reply(id, {
        protocolVersion: PROTOCOL,
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: 'csp-ui', version: VERSION },
        instructions: 'Nacre UI 是 NSH 原生 TSX 应用（桌面与触控）的组件库。用 get_rules 查规范，get_tokens 查主题。手机、移动端和触控预览给两者传 device=touch。用 search_components 选型，get_component 查看示例与 API。',
      })
    case 'ping':
      return reply(id, {})
    case 'resources/list':
      return reply(id, { resources: resources.map(({ uri, name, mimeType }) => ({ uri, name, mimeType })) })
    case 'resources/templates/list':
      return reply(id, { resourceTemplates })
    case 'resources/read': {
      if (typeof params?.uri !== 'string') return fail(id, -32602, 'Missing resource URI')
      try {
        const resource = readResource(params.uri)
        return resource ? reply(id, { contents: [resource] }) : fail(id, -32002, 'Resource not found')
      } catch (error) {
        return fail(id, -32603, (error as Error).message)
      }
    }
    case 'tools/list':
      return reply(id, { tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) })
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === params?.name)
      if (!tool) return fail(id, -32602, `没有工具 ${String(params?.name)}`)
      try {
        const result = invoke(tool, params?.arguments ?? {})
        if (typeof result !== 'string') {
          return reply(id, { structuredContent: result, content: [{ type: 'text', text: JSON.stringify(result) }], isError: false })
        }
        const text = result
        return reply(id, { content: [{ type: 'text', text }], isError: false })
      } catch (error) {
        return reply(id, { content: [{ type: 'text', text: `出错：${(error as Error).message}` }], isError: true })
      }
    }
    default:
      return fail(id, -32601, `不支持的方法 ${method}`)
  }
}

const rl = createInterface({ input: process.stdin })
rl.on('line', (line) => {
  if (!line.trim()) return
  let msg: Message
  try {
    msg = JSON.parse(line) as Message
  } catch {
    return fail(null, -32700, '不是合法的 JSON')
  }
  handle(msg)
})
process.stderr.write(`csp-ui MCP：${pages.length} 页、${Object.keys(API).length} 个组件\n`)

