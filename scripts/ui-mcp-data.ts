// 只读生成物。画廊、磁盘文档与 MCP 返回相同的导入语句、示例和属性说明。
import catalog from '../docs/generated/catalog.json' with { type: 'json' }
import guidance from '../docs/generated/guidance.json' with { type: 'json' }
import { PAGE_IMPORTS } from '../docs/generated/imports.ts'
import { PAGE_MARKDOWN } from '../docs/generated/markdown.ts'
import { PAGE_MARKDOWN_EN } from '../docs/generated/markdown-en.ts'
import { EXAMPLE_CODE } from '../docs/generated/examples.ts'
import { EXAMPLE_CODE_I18N } from '../docs/generated/examples-i18n.ts'
import { GROUPS } from '../docs/groups.ts'
import { canonicalPageKey } from '../docs/page-aliases.ts'
import { propertyText } from '../docs/property-text.ts'
import { API } from '../example/gallery/api.generated.ts'
import { apiTable, usageNotes } from './ui-docs-markdown.ts'

export type Locale = 'zh-CN' | 'en'
export const pages = GROUPS.flatMap((group) => catalog.pages.filter((p) => p.group === group))
type Page = typeof pages[number]
export const markdownOf = (key: string, locale: Locale) => (locale === 'en' ? PAGE_MARKDOWN_EN : PAGE_MARKDOWN)[key]
export const pageOf = (name: string) => pages.find((p) => p.key === name)
  ?? pages.find((p) => p.components.some((c) => c.toLowerCase() === name.toLowerCase()))
  ?? pages.find((p) => p.key === canonicalPageKey(name.toLowerCase()))

export function listing(locale: Locale, filter = '') {
  const en = locale === 'en'
  const lines = [en ? '# Nacre UI components' : '# Nacre UI 组件', '', en ? '`nacre-ui`, `nacre-ui/chat`, `nacre-ui/call`' : '`nacre-ui`，`nacre-ui/chat`，`nacre-ui/call`', '']
  let group = ''
  for (const p of pages) {
    if (filter && ![p.group, p.groupEn].some((g) => g.toLowerCase() === filter.toLowerCase())) continue
    if (group !== p.group) {
      group = p.group
      lines.push(`## ${en ? p.groupEn : group}`, '')
    }
    const labels = [`key \`${p.key}\``, ...p.components.map((c) => `\`${c}\``), p.status ?? 'guide']
    lines.push(`- **${en ? p.en : p.title}** (${labels.join(en ? ', ' : '，')}) ${en ? p.summaryEn : p.summary}`)
  }
  if (!group) throw new Error(`Unknown group: ${filter}. Try list_components without a filter.`)
  if (!filter && catalog.api.length) lines.push('', '## API', '', catalog.api.join(', '))
  return lines.join('\n')
}

export function exampleCode(page: Page, locale: Locale, fn: string) {
  if (!page.examples?.some((ex) => ex.fn === fn)) throw new Error(`Unknown example: ${fn}. Try format=json.`)
  const key = `${page.key}/${fn}`
  return EXAMPLE_CODE_I18N[locale][key] ?? EXAMPLE_CODE[key]
}

export function component(page: Page, locale: Locale, part: string, json: boolean) {
  const { key, components } = page
  const en = locale === 'en'
  if (!json && part === 'all') return markdownOf(key, locale)
  const header = {
    key, kind: page.kind, title: en ? page.en : page.title, summary: en ? page.summaryEn : page.summary,
    group: en ? page.groupEn : page.group, uri: `nacre://docs/${locale}/${key}`,
  }
  if (page.kind === 'guide') {
    if (part !== 'all') throw new Error('Guide pages only support part=all')
    return { ...header, markdown: markdownOf(key, locale) }
  }
  const notes = guidance[key as keyof typeof guidance][locale]
  if (part === 'guidance') return json ? { key, ...notes } : usageNotes(notes, locale)
  if (!json && part === 'api') return components.map((c) => apiTable(c, locale)).join('\n\n')
  const api = Object.fromEntries(components.map((c) => [
    c, (API[c] ?? []).map((p) => ({ ...p, doc: propertyText(locale, c, p.name, p.doc) })),
  ]))
  if (part === 'api') return { key, api }
  const examples = page.examples!.map((ex) => ({
    fn: ex.fn, title: en ? ex.en : ex.title, device: ex.device ?? page.device,
    uri: `nacre://examples/${locale}/${key}/${ex.fn}`, code: exampleCode(page, locale, ex.fn),
  }))
  return {
    ...header, components, imports: PAGE_IMPORTS[key], status: page.status, device: page.device,
    usage: examples[0].fn, examples, api, ...notes, related: page.related ?? [],
  }
}
