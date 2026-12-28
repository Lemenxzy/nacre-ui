import { expect, open, test } from 'nsh/test'
import { EXAMPLE_CODE } from '../../docs/generated/examples'
import { PAGE_MARKDOWN } from '../../docs/generated/markdown'
import { examplesForDevice } from '../../docs/types'
import { pageAt } from '../gallery/touchCategories'
import { shotOf } from './shotOf'

for (const platform of ['ios', 'android', 'macos'] as const) {
  test(`手机画廊 ${platform} 默认英文，手动选择简体中文后首页与组件同步切换`, async () => {
    const entry = platform === 'macos' ? '../MobilePreview.tsx' : '../App.tsx'
    const app = await open(entry, { platform, width: 390, height: 844 })
    await app.waitFor('id:touch-home >> text:Write UI in TSX')
    await app.press('id:touch-open-appearance')
    await app.waitFor('id:appearance-language >> text:English')
    await app.press('id:appearance-language')
    await app.press('id:language-zh-CN')
    await app.waitFor('id:appearance-language >> text:简体中文')
    await app.press('id:appearance-close')
    await app.waitFor('id:touch-home >> text:用 TSX 写组件')
  })
}

test('手机首页看板切到昨天整块换数，块标题进对应的例子，返回后还是昨天', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'ios', width: 390, height: 1600 })
  await app.waitFor('id:home-kpi-volume >> text:776')
  await app.press('id:home-day-1')
  await app.waitFor('id:home-kpi-volume >> text:686')
  expect(app.shows('id:home-kpi-wait >> text:39 秒')).toBe(true)
  for (const [block, id] of [['trend', 'ComboDualUsage'], ['mix', 'DonutUsage'], ['ranking', 'BarTargetUsage']]) {
    await app.press('id:home-open-' + block)
    await app.waitFor('id:example-' + id)
    await app.back()
    await app.waitFor('id:home-kpi-volume >> text:686')
  }
}, 30000)

test('小屏手机首屏看得到看板的四个指标，不被底栏盖住', async () => {
  const app = await open('../App.tsx', { platform: 'ios', width: 375, height: 667, safeArea: { top: 20 }, clock: {} })
  await app.waitFor('id:touch-dashboard')
  const tab = app.layout('id:touch-tab-home')!
  for (const key of ['volume', 'wait', 'score', 'solved']) {
    const kpi = app.layout('id:home-kpi-' + key)!
    expect(kpi.y + kpi.height).toBeLessThan(tab.y)
  }
})

test('手机主题实验室在示例和源码间切换保留草稿，退出时清除', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'ios', width: 390, height: 844, clock: {} })
  await app.press('id:touch-lab')
  await app.waitFor('id:lab-preview')
  const top = () => app.layout('id:lab-preview')!.y
  const start = top()
  await app.scroll('id:lab-scroll', 120)
  const scrolled = top()
  expect(scrolled).toBeLessThan(start)
  await app.type('text:alex@example.com', 'draft@example.com')
  await app.press('id:lab-sample-segmented')
  await app.waitFor('id:report-chart')
  expect(app.shows('text:邀请成员')).toBe(false)
  await app.keyboard.press('a')
  await app.press('id:lab-sample-button')
  await app.waitFor('text:自动欢迎语')
  await app.press('id:lab-source')
  await app.press('id:lab-sample-select')
  await app.press('id:lab-source')
  expect(top()).toBe(scrolled)
  expect(app.value('id:lab-preview')).toBe('draft@example.com')
  await app.back()
  await app.press('id:touch-lab')
  await app.waitFor('text:alex@example.com')
  expect(app.value('id:lab-preview')).toBe('')
})

test('手机主题实验室实时调整触控尺寸，复制主题与三个 TSX，退出还原', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'ios', width: 390, height: 844, clock: {} })
  await app.press('id:touch-lab')
  await app.waitFor('label:语言：简体中文 >> nth=1')
  const height = () => app.layout('label:语言：简体中文 >> nth=1')!.height
  const before = height()
  await app.drag('label:控件高度', { x: 80, y: 0 })
  await app.waitUntil(() => height() > before)
  await app.press('id:lab-copy-theme')
  await app.waitUntil(() => app.clipboard()?.includes('cssVars') === true)
  await app.clock!.runFor(4000)
  const tokens = JSON.parse(app.clipboard()!).cssVars.theme
  expect(tokens['control-h-sm']).toBe(height() + 'px')
  expect(tokens['r-pill']).toBe('9999px')
  expect(tokens['r-control-inner-sm']).toBe(parseInt(tokens['r-control-sm']) - 3 + 'px')
  for (const [key, fn] of [['select', 'InviteCard'], ['segmented', 'TrafficReport'], ['button', 'ReplyEditor']]) {
    await app.press('id:lab-sample-' + key)
    await app.press('id:lab-source')
    await app.press('id:lab-source-code-copy')
    await app.waitUntil(() => app.clipboard() === EXAMPLE_CODE[key + '/' + fn]!.trimEnd())
    await app.clock!.runFor(4000)
    await app.press('id:lab-source')
  }
  await app.press('id:lab-sample-select')
  expect(height()).toBeGreaterThan(before)
  await app.press('id:lab-reset')
  await app.waitUntil(() => height() === before)
  await app.drag('label:控件高度', { x: 80, y: 0 })
  await app.waitUntil(() => height() > before)
  await app.back()
  await app.press('id:touch-lab')
  await app.waitFor('label:语言：简体中文 >> nth=1')
  expect(height()).toBe(before)
}, 30000)

test('手机排版仅在启用数据页主题后调整行高和投影，分组与内容保持对齐', async () => {
  const app = await open('./fixtures/touch-page.tsx', { platform: 'ios', width: 390, height: 680, colorScheme: 'light' })
  const rowHeight = () => app.layout('id:volume')!.height
  const labelX = () => app.layout('text:接待量')!.x
  const shadows = () => app.viewStyle('id:tile')?.boxShadow ?? []
  const originalHeight = rowHeight()
  const labelHeight = () => app.layout('text:接待量')!.height
  const originalLabelHeight = labelHeight()
  const originalX = labelX()
  expect(originalX).toBe(32)
  const originalShadows = shadows().length
  expect(originalShadows).toBeGreaterThan(1)
  await app.press('id:page')
  expect(labelHeight()).toBe(22)
  expect(app.layout('text:今日')!.height).toBe(18)
  expect(shadows().length).toBe(1)
  expect(shadows()[0]!.blur).toBe(10)
  const pageHeight = rowHeight()
  const inset = app.layout('text:指标')!.x
  await app.press('id:adjust')
  expect(shadows().length).toBe(0)
  expect(rowHeight()).toBe(pageHeight + 8)
  expect(labelX()).toBe(36)
  expect(labelX()).toBe(app.layout('text:概览')!.x)
  expect(app.layout('text:指标')!.x).toBe(inset - 4)
  await app.press('id:restore')
  expect(shadows().length).toBe(originalShadows)
  expect(labelX()).toBe(originalX)
  expect(rowHeight()).toBe(originalHeight)
  expect(labelHeight()).toBe(originalLabelHeight)
})

test('手机排版和投影调节反映到预览与复制的主题，收起调节区保留样例和设置', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'ios', width: 390, height: 844, clock: {} })
  await app.waitFor('id:home-kpi-volume')
  expect(app.spanStyle('text:776 >> nth=0').fontSize).toBeGreaterThan(app.spanStyle('text:Nacre UI >> nth=0').fontSize)
  expect(app.layout('id:touch-hero-title')!.x).toBe(app.layout('text:776 >> nth=0')!.x)
  await app.press('id:touch-lab')
  const title = () => app.spanStyle('text:邀请成员').fontSize
  const original = title()
  const field = () => app.layout('label:语言：简体中文 >> nth=1')!
  const origin = field().x
  const previewHeight = app.layout('id:lab-scroll')!.height
  const blur = () => app.viewStyle('id:lab-actions')?.boxShadow?.[0]?.blur ?? 0
  const originalBlur = blur()
  await app.press('id:lab-mode-layout')
  await app.clock!.runFor(300)
  await app.drag('label:内容字号', { x: 90, y: 0 })
  expect(title()).toBeGreaterThan(original)
  await app.drag('label:卡片内边距', { x: 80, y: 0 })
  expect(field().x).toBeGreaterThan(origin)
  await app.press('id:lab-mode-shadow')
  await app.clock!.runFor(300)
  await app.drag('label:卡片投影', { x: -140, y: 0 })
  await app.drag('label:浮层投影', { x: 100, y: 0 })
  expect(blur()).toBeGreaterThan(originalBlur)
  await app.press('id:lab-toggle')
  expect(app.layout('id:lab-scroll')!.height).toBeGreaterThan(previewHeight)
  expect(app.shows('id:lab-m-tile-shadow')).toBe(false)
  await app.press('id:lab-copy-theme')
  await app.waitUntil(() => app.clipboard()?.includes('m-tile-shadow') === true)
  const tokens = JSON.parse(app.clipboard()!).cssVars.theme
  expect(tokens['m-text-size']).toBe(16 + title() - original + 'px')
  expect(tokens['m-card-inset']).toBe(16 + field().x - origin + 'px')
  expect(tokens['m-tile-shadow']).toBe('0px')
  expect(tokens['m-press-overlay']).toBe('1')
  expect(tokens['m-float-shadow']).toBe(blur() + 'px')
  await app.press('id:lab-toggle')
  await app.press('id:lab-reset')
  await app.waitUntil(() => title() === original && blur() === originalBlur && field().x === origin)
  await app.drag('label:浮层投影', { x: -140, y: 0 })
  await app.waitUntil(() => blur() === 0)
  await app.back()
  await app.press('id:touch-lab')
  expect(blur()).toBe(originalBlur)
}, 20000)

test('手机文档按示例名检索、切页保留操作结果，收藏后可从目录进入并取消', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'ios', width: 390, height: 844 })
  await app.press('id:touch-home-gallery')
  await app.type('id:touch-catalog-search', 'ButtonUsage')
  await app.press('id:touch-go-button')
  await app.press('id:example-ButtonUsage >> text:保存')
  await app.press('id:touch-save')
  await app.waitFor('label:取消收藏')
  await app.press('id:touch-doc-tab-usage')
  await app.waitFor('id:touch-import')
  await app.press('id:touch-doc-tab-api')
  await app.type('id:touch-api-search', 'onPress')
  await app.waitFor('id:prop-Button-onPress')
  expect(app.shows('id:prop-Button-variant')).toBe(false)
  await app.press('id:touch-doc-tab-examples')
  expect(app.shows('id:example-ButtonUsage >> text:已保存次数 1')).toBe(true)
  await app.press('id:touch-more')
  await app.press('id:touch-copy-ai')
  await app.waitUntil(() => app.clipboard() === PAGE_MARKDOWN.button)
  await app.back()
  expect(app.value('id:touch-catalog-search')).toBe('ButtonUsage')
  await app.press('id:touch-catalog-search-clear')
  await app.press('id:touch-favorites')
  await app.press('id:touch-go-button')
  await app.press('id:touch-save')
  await app.waitFor('label:收藏')
  await app.back()
  expect(app.shows('id:touch-go-button')).toBe(false)
})

test('手机从文档打开移动端规范，复制的内容与 MCP 使用相同的页面', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'ios', width: 375, height: 667, clock: {} })
  await app.press('id:touch-tab-docs')
  await app.press('id:touch-guide-mobile')
  await app.waitFor('id:touch-detail-mobile')
  await app.press('id:touch-more')
  await app.press('id:touch-copy-ai')
  await app.waitUntil(() => app.clipboard() === PAGE_MARKDOWN.mobile)
  await app.clock!.runFor(4000)
  await app.press('id:touch-more')
  await app.press('id:touch-copy-uri')
  await app.waitUntil(() => app.clipboard() === 'nacre://docs/zh-CN/mobile')
})

test('手机布局 320pt 的分组、API 与主题样例在安全宽度内', async () => {
  const app = await open('../MobilePreview.tsx', { platform: 'macos', width: 320, height: 740, colorScheme: 'light' })
  await app.press('id:touch-lab')
  for (const key of ['select', 'segmented', 'button']) {
    await app.press('id:lab-sample-' + key)
    await shotOf(app, '.nsh/shots/touch-lab-320-' + key + '.png')
    const last = app.layout('id:lab-sample-button')!
    expect(last.x + last.width).toBeLessThanOrEqual(320)
    const bar = app.layout('id:lab-actions')!
    const copy = app.layout('id:lab-copy-theme')!
    expect(copy.x + copy.width).toBeLessThanOrEqual(bar.x + bar.width)
  }
  await app.back()
  await app.press('id:touch-tab-docs')
  await app.press('id:touch-guide-quick-start')
  await app.waitFor('id:touch-guide-body')
  await shotOf(app, '.nsh/shots/touch-guide-320.png')
  await app.press('id:touch-catalog-back')
  await app.press('id:touch-tab-catalog')
  await app.type('id:touch-catalog-search', 'stat-card')
  await app.press('id:touch-go-stat-card')
  await app.waitFor('id:example-StatCardUsage')
  await shotOf(app, '.nsh/shots/touch-stat-320.png')
  await app.press('id:touch-doc-tab-api')
  await app.waitFor('id:touch-api')
  await shotOf(app, '.nsh/shots/touch-api-320.png')
  expect(app.layout('id:touch-api')!.width).toBeLessThanOrEqual(320)
}, 45000)

for (const [link, target] of [
  ['touch-action', 'ListTouchActions'], ['touch-picker', 'ComboboxTouchLabels'],
  ['touch-cascader', 'CascaderTouchPicker'], ['touch-textarea', 'TextFieldTouchNote'],
] as const) test(`旧版手机画廊链接 ${link} 打开对应组件页，${target} 排在第一个示例`, async () => {
  const app = await open('./fixtures/touch-gallery-link.tsx', { platform: 'ios', width: 390, height: 844, host: { params: { page: link } } })
  await app.waitFor('id:example-' + target)
  const page = pageAt(link)!
  const others = examplesForDevice(page.doc as never, 'touch').map(ex => ex.fn).filter(fn => fn !== target)
  expect(others.length).toBeGreaterThan(0)
  for (const fn of others) expect(app.layout('id:example-' + target)!.y).toBeLessThan(app.layout('id:example-' + fn)!.y)
  await app.press('id:touch-catalog-back')
  await app.waitFor('id:touch-tab-catalog')
})

test('组内边距调成 24 时，外层画线的行与自画线的行文字对齐', async () => {
  const app = await open('./fixtures/touch-card-inset.tsx', { platform: 'macos', width: 390, height: 600 })
  await app.waitFor('id:row-outer')
  const x = (sel: string) => app.layout(sel)!.x
  const self = x('id:row-self >> text:自画线的行')
  expect(x('id:row-outer >> text:外层画线的行')).toBe(self)
  expect(x('id:cell-text')).toBe(self)
  // 行底仍铺满整宽：外层吃掉的左边距由里层伸回
  expect(x('id:row-outer')).toBe(x('id:row-self'))
  expect(x('id:cell')).toBe(x('id:row-self'))
})
