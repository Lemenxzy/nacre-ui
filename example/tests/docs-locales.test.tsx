// 长文案：英文与日文下逐页打开，每页都有译文（不出「未翻译」提示），示例框不比正文列宽（长文案不把示例撑出列）
import { expect, open, test } from './app'
import { DOCS } from '../../docs/pages/index'
import { examplesForDevice } from '../../docs/types'
import type { ComponentDoc, DocExample } from '../../docs/types'
import { openPage } from './gallery'
import type { GalleryApp } from './gallery'

const pages = Object.values(DOCS).filter((doc): doc is ComponentDoc => doc.kind === 'component')

function expectInsideColumn(app: GalleryApp, columnID: string, examples: DocExample[]) {
  const column = app.layout(`id:${columnID}`)!
  for (const example of examples) {
    const box = app.layout(`id:example-${example.fn}`)!
    expect(box.x).toBeGreaterThanOrEqual(column.x - 1)
    expect(box.x + box.width).toBeLessThanOrEqual(column.x + column.width + 1)
  }
}

test('组件基线切换语言后，基础按钮与刷新结果使用当前语言', async () => {
  const app = await openPage('baseline')
  await app.press('id:gallery-locale-list')
  await app.press('text:English')
  await app.waitFor('text:Appearance')
  expect(app.shows('id:btn-primary >> text:Primary')).toBe(true)
  await app.press('id:overview-refresh')
  await app.waitFor('text:Up to date. No new chats.')
})

for (const [lang, label] of [['en', 'English'], ['ja-JP', '日本語']] as const) {
  test(`多语言长文案（${lang}）：每页有译文，示例不横向溢出`, async () => {
    const app = await openPage('button', { width: 1100 })
    await app.press('id:gallery-locale-list')
    await app.press(`text:${label}`)
    await app.waitFor('text:Triggers an action. One or two primary buttons per screen, for the view’s main submission; everything else is secondary, outline or ghost.')
    for (const doc of pages.filter((doc) => doc.device !== 'touch')) {
      await app.press(`id:gallery-go-${doc.key}`)
      await app.waitFor(`id:gallery-page-${doc.key}`)
      expect(app.shows('id:doc-untranslated')).toBe(false)
      expectInsideColumn(app, `gallery-page-${doc.key}`, examplesForDevice(doc, 'desktop'))
    }
  }, 240000)

  test(`多语言长文案（${lang}）：触控专属页和示例有译文，在手机列宽内`, async () => {
    const app = await open('../App.tsx', { platform: 'ios', width: 390, height: 844 })
    await app.press('id:touch-open-appearance')
    await app.press('id:appearance-language')
    await app.press(`id:language-${lang}`)
    await app.press('id:appearance-close')
    await app.waitFor('id:touch-appearance', { state: 'gone' })
    await app.press('id:touch-tab-catalog')
    for (const doc of pages) {
      const examples = examplesForDevice(doc, 'touch').filter((ex) => doc.device === 'touch' || ex.device === 'touch')
      if (!examples.length) continue
      await app.type('id:touch-catalog-search', doc.key)
      await app.press(`id:touch-go-${doc.key}`)
      await app.waitFor(`id:touch-detail-${doc.key}`)
      for (const ex of examples) {
        const title = doc.en?.examples[ex.fn]?.title
        expect(title).toBeTruthy()
        expect(app.shows(`id:example-${ex.fn} >> text:${title}`)).toBe(true)
      }
      expectInsideColumn(app, `touch-detail-${doc.key}`, examples)
      await app.press('id:touch-catalog-back')
      await app.press('id:touch-catalog-search-clear')
    }
  })
}
