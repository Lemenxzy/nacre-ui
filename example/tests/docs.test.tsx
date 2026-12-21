import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { doc as tableDoc } from '../../docs/pages/table'
import { EXAMPLE_CODE } from '../../docs/generated/examples'
import { PAGE_MARKDOWN } from '../../docs/generated/markdown'

test('文档页：标题区、状态、预览 / 代码切换、引入代码块', async () => {
  const app = await openPage('button')
  await app.waitFor('id:gallery-page-button')
  expect(app.texts()).toContain('按钮 Button')
  expect(app.shows('id:doc-status')).toBe(true)
  expect(app.shows('id:example-ButtonVariants-code')).toBe(false)
  await app.press('id:example-ButtonVariants-tab-code')
  await app.waitFor('id:example-ButtonVariants-code')
  expect(app.shows('id:doc-import')).toBe(true)
})

test('复制给 AI：剪贴板里是本页的 Markdown', async () => {
  const app = await openPage('dialog')
  await app.waitFor('id:doc-copy-ai')
  await app.press('id:doc-copy-ai')
  await app.waitUntil(() => app.clipboard() === PAGE_MARKDOWN.dialog)
  expect(app.clipboard()).toContain('## API')
  expect(app.clipboard()).toContain("from 'nacre-ui'")
})

test('本页目录跳转并高亮；上一页 / 下一页按导航顺序', async () => {
  const app = await openPage('checkbox')
  await app.waitFor('id:doc-toc')
  await app.press('id:doc-toc-api')
  // API 表比一屏高，断言节标题滚进可视区
  await app.waitUntil(() => app.layout('id:doc-section-api')?.clipped === false)
  await app.press('id:doc-next')
  await app.waitFor('id:gallery-page-choice-chip')
})

test('指南页：介绍与快速开始，正文渲染 Markdown 与代码块', async () => {
  const app = await openPage('quick-start')
  await app.waitFor('id:gallery-page-quick-start')
  expect(app.shows('id:doc-guide')).toBe(true)
  await app.press('id:doc-prev')
  await app.waitFor('id:gallery-page-intro')
})

test('生成的示例代码自给自足：带 import，使用 nacre-ui 公开入口，用到的顶层常量一起带上', () => {
  const usage = EXAMPLE_CODE['select/SelectUsage']!
  expect(usage).toContain("import { SelectMenu, SelectTrigger } from 'nacre-ui'")
  expect(usage).toContain('const LANGS')
  expect(usage).not.toContain('../../index')
  for (const code of Object.values(EXAMPLE_CODE)) expect(code).toMatch(/^import /)
})

test('多语言：顶栏切到 English，文档正文、示例数据、展示代码、库内文案一起换；表格页也有英文；切回简中复原', async () => {
  const app = await openPage('button')
  await app.waitFor('id:gallery-page-button')
  await app.press('id:gallery-locale-list')
  await app.press('text:English')
  await app.waitFor('text:Triggers an action. One or two primary buttons per screen, for the view’s main submission; everything else is secondary, outline or ghost.')
  expect(app.texts()).toContain('Save')
  expect(app.texts()).toContain('Getting started')
  await app.press('id:example-ButtonVariants-tab-code')
  await app.waitFor('id:example-ButtonVariants-code')
  expect(app.texts().some((t) => t.includes('>Primary</Button>'))).toBe(true)
  // 表格页：正文与库内文案（每页条数）都是英文，没有「未翻译」提示
  await app.press('id:gallery-go-table')
  await app.waitFor('text:' + tableDoc.en!.summary)
  await app.waitUntil(() => app.texts().some((t) => t.endsWith('/ page')))
  expect(app.shows('id:doc-untranslated')).toBe(false)
  // 切回简中
  await app.press('id:gallery-locale-list')
  await app.press('id:gallery-locale-list-option-zh-CN')
  await app.waitUntil(() => app.texts().some((t) => t.endsWith('条/页')))
  expect(app.shows('id:doc-untranslated')).toBe(false)
})
