import type { ComponentDoc } from '../docs/types.ts'
import { chromeOf, type DocLocale } from '../docs/locale.ts'
import { propertyText } from '../docs/property-text.ts'
import { API } from '../example/gallery/api.generated.ts'

const esc = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ')

export function apiTable(name: string, locale: DocLocale = 'zh-CN'): string {
  const c = chromeOf(locale)
  const rows = API[name]
  if (!rows) return `### ${name}\n\n${c.seeSource}`
  if (rows.length === 0) return `### ${name}\n\n${c.noProps}`
  const lines = rows.map((p) => `| \`${p.name}\`${p.required ? ' *' : ''} | \`${esc(p.type)}\` | ${p.default ? `\`${esc(p.default)}\`` : '—'} | ${esc(propertyText(locale, name, p))} |`)
  return `### ${name}\n\n| ${c.prop} | ${c.type} | ${c.default} | ${c.description} |\n|---|---|---|---|\n${lines.join('\n')}\n\n\\* ${c.required}`
}

export function usageNotes(doc: Pick<ComponentDoc, 'keyboard' | 'a11y' | 'dos' | 'donts'>, locale: DocLocale): string {
  const out: string[] = []
  const c = chromeOf(locale)
  if (doc.keyboard?.length) out.push('', `## ${c.keyboard}`, '', `| ${c.key} | ${c.action} |`, '|---|---|', ...doc.keyboard.map((k) => `| ${esc(k.keys)} | ${esc(k.action)} |`))
  if (doc.a11y?.length) out.push('', `## ${c.accessibility}`, '', ...doc.a11y.map((a) => `- ${a}`))
  out.push('', `## ${c.guidelines}`, '', `**${c.dos}**`, '', ...doc.dos.map((d) => `- ${d}`), '', `**${c.donts}**`, '', ...doc.donts.map((d) => `- ${d}`))
  return out.join('\n').trim()
}
