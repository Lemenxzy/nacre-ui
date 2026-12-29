import { test, expect } from '@playwright/test'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'parse5'
import { pages, pagePath } from '../src/catalog.mjs'
import { render as renderTokens } from '../scripts/site-tokens.mjs'
import { settled } from './settled.mjs'

test('all canonical pages ship in all four languages with all component API tables', async () => {
  for (const language of ['', 'en/', 'zh-cn/', 'zh-hk/', 'ja/']) for (const page of pages) {
    const html = readFileSync(join('dist', language, pagePath(page), 'index.html'), 'utf8')
    expect(html).toContain('data-pagefind-body')
    for (const component of page.components) expect(html).toContain('>' + component + '</h3>')
    if (page.kind === 'component') expect(html).toContain('/playground/?component=' + page.key)
  }
})

test('unprefixed pages use English without relying on JavaScript or the browser language', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, locale: 'zh-CN', javaScriptEnabled: false })
  const page = await context.newPage()
  for (const path of ['/', '/playground/', '/components/', '/components/select/', '/guides/quick-start/']) {
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('.nav-languages a[aria-current=true]')).toHaveText('English')
    await expect(page.locator('.nacre-sections a').first()).toHaveText('Playground')
  }
  await context.close()
})

test('unprefixed playground passes English to desktop and touch, preserving the page on language change', async ({ page }) => {
  for (const mode of ['desktop', 'touch']) {
    await page.goto('/playground/?component=button&mode=' + mode)
    const save = page.frameLocator('iframe').getByTestId('example-ButtonUsage')
    await expect(save.getByText('Save', { exact: true })).toBeVisible()
    await page.locator('.nacre-language').click()
    await page.locator('.nav-languages a[hreflang="zh-CN"]').click()
    await expect(page).toHaveURL(new RegExp('/zh-cn/playground/\\?component=button&mode=' + mode))
    await expect(save.getByText('保存', { exact: true })).toBeVisible()
  }
})

test('all internal links, anchors and assets resolve in the production output', () => {
  const origin = new URL(process.env.NACRE_SITE_ORIGIN || 'https://nacre.test').origin
  const documents = new Map()
  for (const name of readdirSync('dist', { recursive: true }).filter((name) => name.endsWith('.html'))) {
    const url = new URL(name.replace(/index\.html$/, ''), origin)
    const links = new Set()
    const ids = new Set()
    function visit(node) {
      for (const attr of node.attrs ?? []) {
        if (attr.name === 'href' || attr.name === 'src') links.add(attr.value)
        if (attr.name === 'id') ids.add(attr.value)
      }
      for (const child of node.childNodes ?? []) visit(child)
    }
    visit(parse(readFileSync(join('dist', name), 'utf8')))
    documents.set(url.pathname, { links, ids })
  }
  const broken = []
  for (const [path, page] of documents) for (const href of page.links) {
    const url = new URL(href, origin + path)
    if (url.origin !== origin) continue
    const next = documents.get(url.pathname)
    const file = join('dist', decodeURIComponent(url.pathname))
    if (next ? url.hash && !next.ids.has(decodeURIComponent(url.hash.slice(1))) : !existsSync(file) || !statSync(file).isFile())
      broken.push(path + ' → ' + href)
  }
  expect(broken).toEqual([])
})

test('documentation and the component catalog are readable without JavaScript', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  const page = await ctx.newPage()
  await page.goto('/en/components/')
  await page.locator('.catalog-layout a[href="/en/components/select/"]').click()
  await expect(page.getByRole('heading', { name: 'API', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'SelectMenu', exact: true })).toBeVisible()
  expect(await page.locator('main').textContent()).toContain("from 'nacre-ui'")
  await page.locator('.nacre-language').click()
  await page.locator('.nav-languages a[hreflang="zh-CN"]').click()
  await expect(page).toHaveURL(/\/components\/select\/$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await ctx.close()
})

test('the component catalog keeps its layout on direct entry, navigation and reload', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  const catalog = page.locator('.catalog-layout')
  const list = catalog.locator('section ul').first()
  async function expectCatalogLayout() {
    await expect(catalog).toHaveCSS('display', 'grid')
    await expect(list).toHaveCSS('list-style-type', 'none')
    const sidebar = await catalog.locator('nav').boundingBox()
    const items = await list.boundingBox()
    expect(items.x).toBeGreaterThan(sidebar.x + sidebar.width)
  }
  await page.goto('/components/')
  await expectCatalogLayout()
  await page.goto('/en/')
  await page.getByRole('link', { name: 'Component docs' }).click()
  await expect(page).toHaveURL(/\/en\/components\/$/)
  await expectCatalogLayout()
  await page.reload()
  await expectCatalogLayout()
})

test('keyboard search finds SelectMenu, the clipboard contains the actual runnable snippet', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const runtime = []
  page.on('request', r => { if (r.url().includes('/runtime/')) runtime.push(r.url()) })
  await page.goto('/en/')
  await expect(page.locator('site-search button[data-open-modal]')).toBeEnabled()
  // macOS 上 Starlight 的搜索快捷键是 ⌘K，其余平台是 Ctrl+K
  await page.keyboard.press('ControlOrMeta+k')
  const search = page.locator('site-search input')
  await expect(search).toBeVisible()
  await search.fill('SelectMenu')
  await page.locator('site-search dialog a[href*="/components/select/"]').first().click()
  await expect(page).toHaveURL(/\/en\/components\/select\//)
  // 示例源码默认折叠在「View code」里，展开才能复制
  await page.locator('details.code-fold > summary').first().click()
  const copy = page.locator('.copy button[data-code*="export function SelectUsage"]')
  await expect(copy).toHaveAttribute('title', 'Copy to clipboard')
  await copy.click()
  // 写剪贴板是异步的：等内容真的进去再读
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("import { SelectMenu, SelectTrigger } from 'nacre-ui'")
  const text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text).toContain('export function SelectUsage()')
  mkdirSync('test-results', { recursive: true })
  writeFileSync('test-results/select-consumer.tsx', text)
  // 组件页滚到预览就自动运行，但只跑这个组件的用法示例（scene=doc），不加载整个画廊
  await expect(page.frameLocator('nacre-preview iframe').getByTestId('site-select-doc-sample')).toBeVisible()
  expect(await page.locator('nacre-preview iframe').getAttribute('src')).toContain('scene=doc')
  expect(runtime.length).toBeGreaterThan(0)
  await page.locator('a.try-component').click()
  await expect(page.frameLocator('iframe').getByTestId('example-SelectUsage')).toBeVisible()
})

test('a component page runs only its own examples, wide components stretch, and the gallery is not loaded', async ({ page }) => {
  await page.goto('/zh-cn/components/table/')
  const frame = page.frameLocator('nacre-preview iframe')
  await expect(frame.getByTestId('site-table-doc-sample')).toBeVisible()
  await expect(frame.getByTestId('ui-gallery')).toHaveCount(0)
  const title = await page.locator('h1').innerText()
  await expect(page.locator('nacre-preview .preview-status')).toHaveText(title + '，桌面')
  // 表格撑满预览区宽度，不被居中压窄
  const stage = await page.locator('nacre-preview .preview-stage').boundingBox()
  const table = await frame.getByTestId('site-table-tile-TableUsage').getByText('工单号', { exact: true }).boundingBox()
  expect(table.x - stage.x).toBeLessThan(80)
})

test('a component page preview lays out all its examples, and each example renders live above its folded code', async ({ page }) => {
  await page.goto('/zh-cn/components/icon-button/')
  const titles = ['用法', '外观', '状态', '尺寸', '表面', '自带图标', '带快捷键的提示']
  // 页首预览是这一页的画廊：全部示例同时铺开，没有示例下拉
  await expect(page.locator('nacre-preview [data-example]')).toHaveCount(0)
  const frame = page.frameLocator('nacre-preview iframe')
  await expect(frame.getByText('点图标复制消息')).toBeVisible()
  for (const title of titles) await expect(frame.getByText(title, { exact: true }).first()).toBeVisible()
  // 正文：每个示例一份现场渲染，源码收起
  const live = page.locator('nacre-example')
  await expect(live).toHaveCount(titles.length)
  await expect(page.locator('details.code-fold')).toHaveCount(titles.length)
  await expect(page.locator('details.code-fold[open]')).toHaveCount(0)
  const states = page.locator('nacre-example[data-example="IconButtonStates"]')
  await states.scrollIntoViewIfNeeded()
  await expect(states.locator('iframe')).toHaveAttribute('src', /inline=1.*example=IconButtonStates|example=IconButtonStates.*inline=1/)
  await expect(page.frameLocator('nacre-example[data-example="IconButtonStates"] iframe').getByTestId('site-icon-button-inline-IconButtonStates')).toBeVisible()
  // 量到的内容高度撑开 iframe，不是固定一格
  await expect.poll(async () => (await states.locator('iframe').boundingBox())?.height ?? 0).toBeGreaterThan(64)
})

test('a state table wider than the preview pans to its last column', async ({ page }) => {
  await page.goto('/zh-cn/components/select/')
  const stage = page.locator('nacre-preview iframe')
  const table = page.frameLocator('nacre-preview iframe').getByTestId('site-select-pan-SelectTable')
  const last = table.getByText('禁用', { exact: true }).first()
  await table.scrollIntoViewIfNeeded()
  const edge = async () => { const box = await stage.boundingBox(); return box.x + box.width }
  expect((await last.boundingBox()).x).toBeGreaterThan(await edge())
  const box = await table.boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + 60)
  await page.mouse.wheel(600, 0)
  await expect.poll(async () => { const end = await last.boundingBox(); return end.x + end.width }).toBeLessThan(await edge())
})

test('Dialog opens its confirmation example on desktop; the searchable sheet belongs to the touch preview', async ({ page }, testInfo) => {
  await page.goto('/zh-cn/components/dialog/')
  const preview = page.locator('nacre-preview')
  const frame = page.frameLocator('nacre-preview iframe')
  await frame.getByTestId('demo-dialog-confirm-open').click()
  const dialog = frame.getByTestId('demo-dialog-confirm')
  // 对话框的角色报在模态层上，卡片只有名字
  await expect(frame.getByTestId('demo-dialog-confirm-layer')).toHaveAttribute('role', 'alertdialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button', { name: '取消' })).toBeVisible()
  const stage = await preview.locator('iframe').boundingBox()
  const card = await dialog.boundingBox()
  expect(Math.abs(card.x + card.width / 2 - stage.x - stage.width / 2)).toBeLessThan(3)
  expect(Math.abs(card.y + card.height / 2 - stage.y - stage.height / 2)).toBeLessThan(3)
  await preview.screenshot({ path: testInfo.outputPath('dialog-desktop-light.png') })
  const lightBackground = await dialog.evaluate((el) => getComputedStyle(el).backgroundColor)
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(lightBackground)
  await preview.screenshot({ path: testInfo.outputPath('dialog-desktop-dark.png') })
  await dialog.getByRole('button', { name: '取消' }).click()
  await frame.getByTestId('demo-dialog-form-open').click()
  await expect(frame.getByTestId('demo-dialog-form')).toBeVisible()

  await page.goto('/en/components/touch-sheet/?mode=desktop')
  await expect(preview.getByRole('button', { name: 'Desktop', exact: true })).toBeDisabled()
  await expect(preview.getByRole('button', { name: 'Touch', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(preview.locator('.iphone iframe')).toBeVisible()
  await preview.scrollIntoViewIfNeeded()
  await frame.getByRole('button', { name: 'Language', exact: true }).click()
  await expect(frame.getByRole('dialog', { name: 'Language' })).toBeVisible()
  await frame.getByRole('radio', { name: '简体中文', exact: true }).click()
  await expect(frame.getByRole('button', { name: /简体中文/ })).toBeVisible()
})

test('scrolling the touch doc preview keeps examples clear of both phone safe areas', async ({ page }) => {
  await page.goto('/components/stat-card/?mode=touch')
  const frame = page.frameLocator('nacre-preview .frame-slot iframe')
  const list = frame.getByTestId('site-stat-card-doc-sample')
  await list.hover()
  await page.mouse.wheel(0, 360)
  await expect.poll(() => list.evaluate(el => el.scrollTop)).toBeGreaterThan(100)
  const bounds = await list.evaluate(el => {
    const { top, bottom } = el.getBoundingClientRect()
    return [top, window.innerHeight - bottom]
  })
  expect(bounds).toEqual([62, 34])
  await list.evaluate(el => { el.scrollTop = el.scrollHeight })
  await expect(list.locator('[data-testid^="site-stat-card-tile-"]').last()).toBeInViewport()
  await page.locator('nacre-preview [data-mode="desktop"]').click()
  await expect(list).toBeVisible()
  expect(await list.evaluate(el => el.getBoundingClientRect().top)).toBe(0)
})

test('touch-only examples join the preview only in touch mode', async ({ page }) => {
  await page.goto('/en/components/combobox/')
  const preview = page.locator('nacre-preview')
  const frame = page.frameLocator('nacre-preview iframe')
  await expect(frame.getByTestId('site-combobox-tile-ComboboxUsage')).toBeVisible()
  await expect(frame.getByTestId('site-combobox-tile-ComboboxTouchLabels')).toHaveCount(0)
  await preview.getByRole('button', { name: 'Touch', exact: true }).click()
  await expect(frame.getByTestId('site-combobox-tile-ComboboxTouchLabels')).toBeAttached()
})

test('one real InviteCard opens a desktop listbox and a touch sheet on demand', async ({ page }) => {
  const requests = []
  page.on('request', r => { if (r.url().includes('/runtime/')) requests.push(r.url()) })
  await page.goto('/zh-cn/')
  const poster = page.locator('.poster-img')
  await expect(poster).toBeVisible()
  await expect.poll(() => poster.evaluate(img => img.complete && img.naturalWidth)).toBeGreaterThan(0)
  await page.getByRole('button', { name: '触控', exact: true }).click()
  await expect(poster).toHaveAttribute('src', /touch-light/)
  // 桌面浏览器的触控海报是 iPhone 外框里的整屏截图，与运行后同一台手机
  await expect(page.locator('.poster .poster-iphone')).toBeVisible()
  await expect(page.locator('.poster-phone-img')).toHaveAttribute('src', /zh-iphone-light/)
  await expect.poll(() => page.locator('.poster-phone-img').evaluate(img => img.complete && img.naturalWidth)).toBeGreaterThan(0)
  await page.getByRole('button', { name: '桌面', exact: true }).click()
  expect(requests).toEqual([])
  await page.getByRole('button', { name: '运行示例' }).click()
  const preview = page.frameLocator('iframe')
  // 桌面是 nsh/base 的 Select：触发器读作组合框，名称是字段名（ADR 0026）
  await preview.getByRole('combobox', { name: '语言' }).first().click()
  await expect(preview.getByRole('option', { name: '日本語', exact: true })).toBeVisible()
  await preview.getByRole('option', { name: 'English', exact: true }).click()
  await expect(preview.getByRole('combobox', { name: '语言' }).first()).toHaveAttribute('aria-expanded','false')
  await page.getByRole('button', { name: '触控', exact: true }).click()
  // 桌面浏览器里触控预览在 iPhone 外框里：先把整台手机滚进视口
  await page.locator('nacre-preview').scrollIntoViewIfNeeded()
  await expect(page.locator('nacre-preview .frame-slot .iphone')).toBeVisible()
  await preview.getByRole('button', { name: /简体中文/ }).first().click()
  await expect(preview.getByRole('dialog', { name: '语言' })).toBeVisible()
  await expect(preview.getByRole('radio', { name: '日本語', exact: true })).toBeVisible()
  await preview.getByRole('radio', { name: 'English', exact: true }).click()
  await expect(preview.getByRole('button', { name: /English/ }).first()).toBeVisible()
})

test('on a desktop browser the touch preview is an iPhone 17 Pro: 402×874 screen and its safe area; a real phone gets no frame', async ({ page, browser, baseURL }) => {
  await page.goto('/playground/?component=catalog&mode=touch')
  const iframe = page.locator('.frame-slot .iphone iframe')
  await expect(iframe).toHaveAttribute('width', '402')
  await expect(iframe).toHaveAttribute('height', '874')
  expect(await iframe.getAttribute('src')).toContain('device=iphone')
  const frame = page.frameLocator('.frame-slot .iphone iframe')
  // 运行时拿到状态栏 62 的安全区：目录的大标题排在状态栏下面，不顶到屏幕最上缘
  await expect(frame.getByTestId('touch-gallery')).toBeVisible()
  const top = await frame.locator('body').evaluate(() => {
    const probe = document.querySelector('.nsh-probe')
    return probe ? parseFloat(getComputedStyle(probe).paddingTop) : -1
  })
  expect(top).toBe(62)
  const ctx = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const phone = await ctx.newPage()
  await phone.goto('/playground/?component=catalog&mode=touch')
  await expect(phone.frameLocator('iframe').getByTestId('touch-gallery')).toBeVisible()
  await expect(phone.locator('.iphone')).toHaveCount(0)
  await ctx.close()
})

test('the embedded gallery keeps only examples on a component page and links to the component docs for the rest', async ({ page }) => {
  await page.goto('/zh-cn/playground/?component=icon-button&mode=desktop')
  const frame = page.frameLocator('iframe')
  await expect(frame.getByTestId('example-IconButtonUsage')).toBeVisible()
  // 引入、键盘与无障碍、该用 / 不该用、API 只在组件文档页
  await expect(frame.getByTestId('doc-import')).toHaveCount(0)
  await expect(frame.getByTestId('doc-keyboard')).toHaveCount(0)
  await expect(frame.getByTestId('doc-copy-ai')).toHaveCount(0)
  await frame.getByTestId('doc-open-docs').click()
  await expect(page).toHaveURL(/\/components\/icon-button\/$/)
  await page.goto('/en/playground/?component=icon-button&mode=desktop')
  await page.frameLocator('iframe').getByTestId('doc-open-docs').click()
  await expect(page).toHaveURL(/\/en\/components\/icon-button\/$/)
})

test('the full gallery restores component, device and language through history and refresh', async ({ page }) => {
  await page.goto('/zh-cn/playground/?component=select&mode=desktop')
  const frame = page.frameLocator('iframe')
  await expect(frame.getByTestId('example-SelectUsage')).toBeVisible()
  const preset = frame.getByTestId('gallery-preset')
  await preset.getByRole('radio', { name: '琥珀' }).click()
  await expect(preset.getByRole('radio', { name: '琥珀' })).toHaveAttribute('aria-checked', 'true')
  await frame.getByTestId('gallery-go-button').click()
  await expect(page).toHaveURL(/component=button/)
  await page.goBack()
  await expect(frame.getByTestId('example-SelectUsage')).toBeVisible()
  await page.goForward()
  await expect(frame.getByTestId('example-ButtonUsage')).toBeVisible()
  await page.reload()
  await expect(frame.getByTestId('example-ButtonUsage')).toBeVisible()
  await page.getByRole('button', { name: '触控', exact: true }).click()
  await expect(frame.getByTestId('touch-gallery')).toBeVisible()
  await page.locator('.nacre-language').click()
  await page.locator('.nav-languages a[hreflang="en"]').click()
  await expect(page).toHaveURL(/\/en\/playground\/\?component=button&mode=touch/)
  await expect(frame.getByTestId('touch-gallery')).toBeVisible()
  await expect(page.locator('.preview-status')).toHaveText('Gallery ready')
})

test('the touch player keeps old picker links and exposes the new home, catalog and guides', async ({ page }) => {
  await page.goto('/zh-cn/playground/?component=touch-picker&mode=touch')
  const frame = page.frameLocator('.frame-slot iframe')
  await expect(frame.getByTestId('demo-touch-tags')).toBeVisible()
  await expect(page.locator('.preview-status')).not.toContainText('此设备没有该页面')
  await frame.getByTestId('touch-catalog-back').click()
  await expect(frame.getByTestId('touch-catalog-search')).toBeVisible()
  // 返回的转场播放期间点按不生效（同 iOS）；CI 的无头 Chromium 帧慢，转场没完就点到底栏，所以点到切过去为止
  const tapTab = (tab, shown) => expect(async () => {
    await frame.getByTestId(tab).click()
    await expect(frame.getByTestId(shown)).toBeVisible({ timeout: 2000 })
  }).toPass()
  await tapTab('touch-tab-home', 'touch-home')
  await frame.getByTestId('touch-lab').click()
  await expect(frame.getByTestId('lab-sample')).toBeVisible()
  await settled(frame)
  await frame.getByTestId('touch-catalog-back').click()
  await tapTab('touch-tab-docs', 'touch-guide-quick-start')
  await frame.getByTestId('touch-guide-quick-start').click()
  await expect(frame.getByTestId('touch-guide-body')).toBeVisible()
})

test('a phone can enter the gallery, use the touch catalog and recover a desktop-only link', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, colorScheme: 'dark' })
  const page = await ctx.newPage()
  await page.goto('/en/')
  await expect(page.locator('.poster-img')).toHaveAttribute('src', /dark.webp/)
  await page.getByRole('link', { name: 'Playground', exact: true }).click()
  const catalog = page.locator('.catalog-layout')
  await expect(catalog).toBeVisible()
  await expect(page.locator('iframe')).toHaveCount(0)
  await catalog.getByRole('searchbox').fill('SelectMenu')
  await catalog.locator('a[href="/en/playground/?component=select"]').tap()
  const frame = page.frameLocator('iframe')
  await expect(frame.getByTestId('touch-gallery')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.goto('/en/playground/?component=select&mode=touch')
  await expect(frame.getByRole('heading', { name: 'Select', exact: true })).toBeVisible()
  await frame.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page).toHaveURL(/component=catalog/)
  await page.goBack()
  await expect(frame.getByRole('heading', { name: 'Select', exact: true })).toBeVisible()
  await page.goto('/en/playground/?component=table&mode=touch')
  await expect(page.locator('.preview-status')).toContainText('unavailable')
  await page.getByRole('button', { name: 'Desktop', exact: true }).click()
  await expect(frame.getByTestId('ui-gallery')).toBeVisible()
  await expect(page.locator('.preview-status')).toHaveText('Gallery ready')
  await ctx.close()
})

test('the lab switches between the real samples and keeps each API link with its control', async ({ page }) => {
  await page.goto('/en/')
  const lab = page.locator('.home-lab')
  const frame = page.frameLocator('iframe')
  const run = lab.getByRole('button', { name: 'Run example' })
  await run.focus()
  await page.keyboard.press('Enter')
  await expect(frame.getByRole('combobox', { name: 'Language' }).first()).toBeFocused()
  const segmented = lab.getByRole('radio', { name: /Segmented/ })
  await segmented.check()
  await expect(lab.getByRole('link', { name: /Read API/ })).toHaveAttribute('href', /components\/segmented\/$/)
  const today = frame.getByRole('radio', { name: 'Today', exact: true })
  await today.focus()
  await page.keyboard.press('ArrowRight')
  await expect(frame.getByRole('radio', { name: 'This week', exact: true })).toHaveAttribute('aria-checked', 'true')
  await lab.getByRole('radio', { name: /Button/ }).check()
  await lab.getByRole('button', { name: 'Touch', exact: true }).click()
  await frame.getByRole('button', { name: 'Save' }).click()
  await expect(frame.getByTestId('demo-reply-hint')).toHaveText('No new changes')
  await lab.getByRole('link', { name: /Read API/ }).click()
  await expect(page).toHaveURL(/\/en\/components\/button\/$/)
  await expect(page.locator('.copy button').first()).toHaveAttribute('title', 'Copy to clipboard')
  await page.goBack()
  await expect(lab.getByRole('radio', { name: /Button/ })).toBeChecked()
  await expect(lab.getByRole('link', { name: /Read API/ })).toBeFocused()
  await expect(lab.getByRole('button', { name: 'Touch', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(frame.getByRole('button', { name: 'Save' })).toBeVisible()
})

test('navigation links to the public GitHub repository in every language', async ({ page }) => {
  for (const [route, name] of [['/zh-cn/', 'GitHub 仓库'], ['/en/', 'GitHub repository'], ['/ja/', 'GitHub リポジトリ'], ['/zh-hk/', 'GitHub 儲存庫']]) {
    await page.goto(route)
    const link = page.locator('.nacre-nav').getByRole('link', { name, exact: true })
    await expect(link).toHaveAttribute('href', 'https://github.com/Lemenxzy/nacre-ui')
    await expect(link).toBeVisible()
  }
})

test('narrow pages with a sidebar move the GitHub link into the menu', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, isMobile: true, hasTouch: true })
  const page = await ctx.newPage()
  await page.goto('/en/components/select/')
  await expect(page.locator('.nacre-github')).toBeHidden()
  await page.locator('starlight-menu-button button').tap()
  await expect(page.locator('.mobile-preferences').getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/Lemenxzy/nacre-ui')
  await ctx.close()
})

test('320px navigation targets are on screen, independently hittable, and language switching retains the section', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, isMobile: true, hasTouch: true })
  const page = await ctx.newPage()
  for (const route of ['/en/', '/en/components/', '/en/components/select/']) {
    await page.goto(route)
    const targets = page.locator('.nacre-brand, .nacre-sections a, .nacre-language, .nacre-github:visible, .nacre-tools button[data-open-modal], .nacre-tools select, starlight-menu-button button')
    for (const target of await targets.all()) {
      await expect(target).toBeVisible()
      expect(await target.evaluate(el => {
        const r = el.getBoundingClientRect()
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
        return r.x >= 0 && r.right <= innerWidth && r.height >= 43 && el.contains(hit)
      })).toBe(true)
    }
    const swatch = page.locator('.nacre-palette label:visible')
    await expect(swatch).toHaveCount(1)
    expect(await swatch.evaluate(el => {
      const r = el.getBoundingClientRect()
      return r.width >= 43 && r.right <= innerWidth && el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
    })).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  }
  await page.locator('.nacre-palette label:visible').tap()
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'neutral')
  await page.goto('/en/components/select/#usage')
  await page.locator('.nacre-language').click()
  await page.locator('.nav-languages a[hreflang="zh-CN"]').click()
  await expect(page).toHaveURL(/\/components\/select\/#(%E7%94%A8%E6%B3%95|用法)$/)
  await page.locator('.nacre-language').click()
  await page.locator('.nav-languages a[hreflang="en"]').click()
  await expect(page).toHaveURL(/\/en\/components\/select\/#usage$/)
  const table = page.locator('.nacre-api-table').first()
  await expect(table.getByText('Text for the selected value.', { exact: false })).toBeVisible()
  expect(await table.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  await ctx.close()
})

test('the touch sample exposes one actionable trigger and returns focus after selection', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true })
  const page = await ctx.newPage()
  await page.goto('/en/')
  await page.getByRole('button', { name: 'Run example' }).click()
  const frame = page.frameLocator('iframe')
  const trigger = frame.getByRole('button', { name: /Language/ })
  await expect(trigger).toHaveCount(1)
  await trigger.click()
  await frame.getByRole('radio', { name: '简体中文', exact: true }).click()
  await expect(trigger).toHaveAttribute('aria-expanded','false')
  await expect(trigger).toBeFocused()
  await ctx.close()
})

test('a broken runtime can be retried without changing the selected sample', async ({ page }) => {
  await page.clock.install()
  await page.route('**/runtime/?**', route => route.fulfill({ status: 503, contentType: 'text/html', body: '<p>Unavailable</p>' }))
  await page.goto('/en/')
  await page.getByRole('radio', { name: /Segmented/ }).check()
  // 错误页会触发 load：不用等超时就该进失败态
  await expect(page.getByRole('status').filter({ hasText: 'Could not load' })).toBeVisible()
  await page.unroute('**/runtime/?**')
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.frameLocator('iframe').getByRole('radio', { name: 'Today', exact: true })).toBeVisible()
})

test('reduced motion keeps the artwork still and Chinese search reports an empty result', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/zh-cn/')
  const hero = page.locator('.nacre-hero')
  await page.locator('.hero-word').hover()
  await expect(hero).toHaveAttribute('data-shader', /^(still|none)$/)
  await expect(page.locator('.hero-word')).toHaveCSS('animation-name', 'none')
  await expect(page.locator('.marquee-track').first()).toHaveCSS('animation-name', 'none')
  await page.locator('site-search button[data-open-modal]').click()
  await page.locator('site-search input').fill('"zzzzxq43791"')
  await expect(page.locator('site-search [role=status]')).toContainText('没有找到')
  const longQuery = 'z'.repeat(240)
  await page.locator('site-search input').fill('"' + longQuery + '"')
  await expect(page.locator('site-search [role=status]')).toContainText(longQuery)
  expect(await page.locator('.pagefind-ui__message').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(page.locator('site-search button[data-open-modal]')).toBeFocused()
})


test('both languages explain every prop in the three lab examples', async ({ page }) => {
  for (const prefix of ['/zh-cn', '/en']) for (const key of ['select', 'segmented', 'button']) {
    await page.goto(prefix + '/components/' + key + '/')
    const descriptions = await page.locator('.nacre-api-table tbody tr td:last-child').allTextContents()
    expect(descriptions.length).toBeGreaterThan(0)
    expect(descriptions.every(value => value.trim())).toBe(true)
    if (prefix === '/en') expect(descriptions.join(' ')).not.toMatch(/[\u3400-\u9fff]/)
    await expect(page.locator('.copy button').first()).toHaveAttribute('title', prefix === '/en' ? 'Copy to clipboard' : '复制代码')
  }
})


test('site colors come only from the component library tokens', () => {
  expect(readFileSync('src/styles/tokens.generated.css', 'utf8')).toBe(renderTokens())
  const hex = /#[0-9a-f]{3,8}\b/gi
  expect(readFileSync('src/styles/site.css', 'utf8').match(hex)).toBeNull()
  // 例外只有 iPhone 外框（iphone.css）：机身、灵动岛、屏幕底是硬件颜色，不随主题变；只许中性灰与黑白
  const device = readFileSync('src/styles/iphone.css', 'utf8').match(hex) ?? []
  expect(device.filter((c) => !/^#(?:000|fff|1c1c1e|48484a|0b0b0c)$/i.test(c))).toEqual([])
  // 首页只允许两个中性基准（--shade / --hi）与遮罩里的纯黑
  const home = readFileSync('src/styles/home.css', 'utf8').replace(/--shade: #000; --hi: #fff;/, '').replace(/#000(?= |\)|,)/g, '')
  expect(home.match(hex)).toBeNull()
  // 其余样式与组件全部扫描，新加文件自动纳入。命名色（white / black）同样只走 token
  const named = /(?<![\w-])(?:white|black)(?![\w-])/g
  // 例外：页头标志里的珠光渐变是标志本身的颜色（Header.astro）；首页看板的渠道色只写在 docs/dashboard.ts，不在扫描范围
  const allowed = { 'src/components/Header.astro': ['#000', '#fff', '#9fe3ff', '#ffc2ea'] }
  const styles = readdirSync('src/styles').filter((f) => f.endsWith('.css') && !['tokens.generated.css', 'iphone.css', 'home.css', 'site.css'].includes(f)).map((f) => `src/styles/${f}`)
  const components = readdirSync('src/components', { recursive: true }).filter((f) => String(f).endsWith('.astro')).map((f) => `src/components/${f}`)
  for (const file of [...styles, ...components]) {
    const text = readFileSync(file, 'utf8').replace(/white-space/g, '')
    const found = [...(text.match(hex) ?? []), ...(text.match(named) ?? [])].map((c) => c.toLowerCase())
    expect(found.filter((c) => !(allowed[file] ?? []).includes(c)), file).toEqual([])
  }
})

test('the header palette recolors the shell, persists, and stays in sync with the gallery both ways', async ({ page }) => {
  await page.goto('/zh-cn/playground/?component=button&mode=desktop')
  const frame = page.frameLocator('iframe')
  const preset = frame.getByTestId('gallery-preset')
  await expect(preset.getByRole('radio', { name: '紫' })).toHaveAttribute('aria-checked', 'true')
  const brand = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--n-brand').trim())
  expect(await brand()).toBe('#7245f2')
  await page.locator('.nav-colors summary').click()
  await page.locator('.nacre-palette label', { hasText: '青' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'olo')
  await expect(preset.getByRole('radio', { name: '青' })).toHaveAttribute('aria-checked', 'true')
  await preset.getByRole('radio', { name: '琥珀' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'amber')
  await expect(page.locator('.nacre-palette input[value=amber]')).toBeChecked()
  await page.waitForTimeout(1500)
  await expect(preset.getByRole('radio', { name: '琥珀' })).toHaveAttribute('aria-checked', 'true')
  await page.goto('/zh-cn/components/')
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'amber')
  await page.locator('.nav-colors summary').click()
  await page.locator('.nacre-palette label', { hasText: '紫' }).click()
  await expect(page.locator('html')).not.toHaveAttribute('data-palette', /.+/)
})

test('the catalog filters by component name and says when nothing matches', async ({ page }) => {
  await page.goto('/en/components/')
  const filter = page.getByRole('searchbox', { name: 'Filter components' })
  await filter.fill('SelectTrigger')
  const matches = pages.filter((item) => item.kind === 'component' && [item.title, item.en, ...item.components].join(' ').toLowerCase().includes('selecttrigger'))
  await expect(page.locator('.catalog-layout li:visible')).toHaveCount(matches.length)
  await expect(page.locator('.catalog-layout li:visible a[href="/en/components/select/"]')).toBeVisible()
  await expect(page.locator('.catalog-layout nav a:visible')).toHaveCount(new Set(matches.map((item) => item.group)).size)
  await filter.fill('zzzz')
  await expect(page.getByText('No component matches that name.')).toBeVisible()
  await filter.press('Escape')
  await expect(page.locator('.catalog-layout li:visible')).toHaveCount(pages.filter((item) => item.kind === 'component').length)
})

test('a component page runs its usage example when the preview scrolls into view; with Save-Data only on request', async ({ page }) => {
  await page.goto('/zh-cn/components/button/')
  await expect(page.locator('.doc-status')).toHaveText('stable')
  await expect(page.frameLocator('.doc-preview iframe').getByTestId('site-button-tile-ButtonUsage').getByText('保存', { exact: true })).toBeVisible()
  await expect(page).toHaveURL(/\/components\/button\/$/)

  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }))
  await page.reload()
  const preview = page.locator('.doc-preview')
  await expect(page.locator('.doc-status')).toHaveText('stable')
  await expect(preview.locator('iframe')).toHaveCount(0)
  // 正文里的示例同样不自动跑，点了才起运行时
  const example = page.locator('nacre-example').first()
  await example.scrollIntoViewIfNeeded()
  await expect(page.locator('nacre-example iframe')).toHaveCount(0)
  await example.getByRole('button', { name: '运行示例' }).click()
  await expect(example.locator('iframe')).toHaveCount(1)
  await preview.scrollIntoViewIfNeeded()
  await preview.getByRole('button', { name: '运行示例' }).click()
  await expect(page.frameLocator('.doc-preview iframe').getByTestId('site-button-doc-sample')).toBeVisible()
})

test('after a fresh load the full gallery takes keyboard input without a click', async ({ page }) => {
  await page.goto('/playground/?component=button&mode=desktop')
  await expect(page.frameLocator('iframe').getByTestId('example-ButtonUsage')).toBeVisible()
  await expect(page.locator('.preview-status')).toHaveText('Gallery ready')
  await page.keyboard.press('ArrowDown')
  await expect(page).toHaveURL(/component=icon-button/)
  await page.reload()
  await expect(page.locator('.preview-status')).toHaveText('Gallery ready')
  await page.keyboard.press('ArrowUp')
  await expect(page).toHaveURL(/component=button/)
})

test('lazy loading a menu preview does not move the View code target under the pointer', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 320 })
  await page.goto('/en/components/select/')
  await page.evaluate(() => document.fonts.ready)
  const example = page.locator('nacre-example').first()
  const summary = page.locator('details.code-fold > summary').first()
  const top = () => summary.evaluate((element) => element.getBoundingClientRect().top + scrollY)
  await expect(example.locator('iframe')).toHaveCount(0)
  const before = await top()
  await summary.scrollIntoViewIfNeeded()
  await expect(example.frameLocator('iframe').getByRole('combobox', { name: 'Language' }).first()).toBeVisible()
  expect(Math.abs(await top() - before)).toBeLessThan(2)
  await summary.click()
  await expect(page.locator('details.code-fold').first().getByTitle('Copy to clipboard')).toBeVisible()
})

test('starting the page preview keeps its footer height, so the text below does not jump', async ({ page }) => {
  await page.goto('/en/components/select/')
  const preview = page.locator('nacre-preview.doc-preview')
  const run = preview.locator('.run')
  await expect(preview).toHaveAttribute('data-running', 'true')
  await expect(run).toBeHidden()
  const foot = () => preview.locator('.preview-foot').evaluate((element) => element.getBoundingClientRect().height)
  const running = await foot()
  await run.evaluate((element) => { element.hidden = false })
  expect(await foot()).toBe(running)
})

test('the introduction embeds the tour and the film on the site only, in every language', async ({ page, request }) => {
  for (const [path, titles] of [['/guides/intro/', ['Nacre UI 30-second tour', 'Nacre UI film']], ['/zh-cn/guides/intro/', ['Nacre UI 30 秒介绍视频', 'Nacre UI 宣传片']]]) {
    await page.goto(path)
    const videos = page.locator('.sl-markdown-content .promo-embed iframe')
    await expect(videos).toHaveCount(2)
    for (const [index, id] of ['PMmUAB5CSRU', 'D2VXMJIqcu4'].entries()) {
      const video = videos.nth(index)
      await expect(video).toHaveAttribute('title', titles[index])
      await expect(video).toHaveAttribute('src', new RegExp('^https://www\\.youtube\\.com/embed/' + id + '$'))
      const box = await video.boundingBox()
      expect(Math.abs(box.width / box.height - 16 / 9)).toBeLessThan(0.02)
    }
    await expect(page.locator('.sl-markdown-content .promo-embed figcaption')).toHaveCount(2)
  }
  for (const file of ['/llms-full.txt', '/md/intro.md', '/md/en/intro.md']) {
    const body = await (await request.get(file)).text()
    expect(body).not.toContain('iframe')
  }
})
