import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

// 站点把 docs 下的文件放在根目录。保留包内源码说明，文档链接指向随站点打包的文件。
function siteSkill(markdown) {
  return markdown
    .replace(/^(\d+\. [^\r\n]*?先读 `docs\/component-standard\.md` 第 18)、20 节。在维护组件库的仓库里改，[^\r\n]*$/gm, '$1 节。')
    .replaceAll('](../../docs/md/mobile.md)', '](../../md/mobile.md)')
    .replaceAll('](../../docs/tokens.md#手机数据页)', '](../../tokens.md#手机数据页)')
    .replaceAll('](../../docs/mobile.md)', '](../../mobile.md)')
}

// 验收说明引用的源码和测试只在组件包里，站点列出包内位置。
function siteMobile(markdown) {
  return markdown.replace(/\[([^\]]+)\]\(((?:pages\/|\.\.\/(?:src|example)\/)[^)]+)\)/g, (_, label, path) =>
    `${label}（包内 \`${path.startsWith('../') ? path.slice(3) : 'docs/' + path}\`）`)
}

function writeDocument(dist, name, text) {
  if (/第\s*(?:\d+、)*20\s*节|§20\b|packages\/ui\/changes\/|\bui-(?:accept|gate)\b|整套判定|(?<![#\w])[0-9a-fA-F]{8,}\b/.test(text)) {
    throw new Error(`${name} 仍含未公开的流程或引用`)
  }
  const target = join(dist, name)
  for (const [, link] of text.matchAll(/\]\((?!\w+:|#)([^)]+)\)/g)) {
    const [path, anchor] = link.split('#')
    const file = resolve(dirname(target), path)
    if (relative(dist, file).startsWith('..') || !existsSync(file)) throw new Error(`${name} 链接没有随站点打包：${link}`)
    if (anchor && !readFileSync(file, 'utf8').split(/\r?\n/).some(line => /^#+\s+/.test(line) && line.replace(/^#+\s+/, '') === anchor)) {
      throw new Error(`${name} 链接找不到标题：${link}`)
    }
  }
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, text)
}

export function copyPublicDocs(ui, dist) {
  for (const file of ['llms.txt', 'llms.en.txt', 'llms-full.txt', 'llms-full.en.txt', 'md', 'generated/catalog.json', 'tokens.md']) {
    cpSync(join(ui, 'docs', file), join(dist, file), { recursive: true })
  }
  writeDocument(dist, 'mobile.md', siteMobile(readFileSync(join(ui, 'docs/mobile.md'), 'utf8')))
  const skill = 'skills/csp-ui/SKILL.md'
  writeDocument(dist, skill, siteSkill(readFileSync(join(ui, skill), 'utf8')))
}
