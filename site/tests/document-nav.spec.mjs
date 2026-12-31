import { test, expect } from '@playwright/test'
import { NOTES } from '../../example/gallery/tiles/notes.ts'

test('窄屏页尾让两个链接分行以保留完整单词，前后翻页保持当前语言', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('/ja/guides/quick-start/')
  const pager = page.locator('footer .pagination-links')
  for (const direction of ['prev', 'next']) {
    const link = pager.locator(`a[rel=${direction}]`)
    await link.scrollIntoViewIfNeeded()
    await expect(link).toBeInViewport({ ratio: 1 })
    expect(await link.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    const lines = await link.locator('.link-title').evaluate(el => {
      const range = document.createRange()
      range.selectNodeContents(el)
      return range.getClientRects().length
    })
    expect(lines).toBe(1)
  }
  await pager.locator('a[rel=next]').click()
  await expect(page).toHaveURL(/\/ja\/guides\/changelog\/$/)
  await pager.locator('a[rel=prev]').click()
  await expect(page).toHaveURL(/\/ja\/guides\/quick-start\/$/)
})

test('切换语言后，文档指南和组件分组标题使用同一种语言', async ({ page }) => {
  await page.goto('/components/filter/')
  const sidebar = page.locator('nav.sidebar')
  for (const [lang, guides, group] of [
    ['en', 'Guides', 'Lists and queries'],
    ['zh-CN', '指南', '列表与查询'],
    ['zh-HK', '指南', '列表與查詢'],
    ['ja-JP', 'ガイド', 'リストと検索'],
  ]) {
    if (lang !== 'en') {
      await page.locator('.nacre-language').click()
      await page.locator(`.nav-languages a[hreflang="${lang}"]`).click()
    }
    await expect(sidebar.getByText(guides, { exact: true })).toBeVisible()
    await expect(sidebar.getByText(group, { exact: true })).toBeVisible()
  }
})

test('组件面包屑无需脚本即可返回当前语言的目录和分类', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  const page = await context.newPage()
  for (const prefix of ['/zh-cn', '/en']) {
    await page.goto(prefix + '/components/select/')
    const path = page.getByRole('navigation', { name: prefix === '/en' ? 'Breadcrumbs' : '面包屑' })
    await expect(path.getByRole('link').first()).toHaveAttribute('href', prefix + '/components/')
    const group = prefix === '/en' ? 'Inputs & selection' : '输入与选择'
    await path.getByRole('link', { name: group }).click()
    await expect(page.locator('.catalog-layout section:target h2')).toHaveText(group)
    await expect(page.locator('.catalog-layout section:target a[href="' + prefix + '/components/select/"]')).toBeVisible()
  }
  await context.close()
})

test('通过键盘切换文档分组，恢复折叠状态时仍可见当前页', async ({ page }) => {
  await page.goto('/zh-cn/guides/typography/')
  const sidebar = page.locator('nav.sidebar')
  const guides = sidebar.locator('summary').filter({ hasText: '指南' })
  await guides.press('Enter')
  await expect(sidebar.getByRole('link', { name: '多语言' })).toBeHidden()
  await sidebar.getByRole('link', { name: 'AI 与 MCP' }).press('Enter')
  await expect(page).toHaveURL(/\/guides\/ai\/$/)
  await expect(sidebar.locator('a[aria-current="page"]')).toHaveText('AI 与 MCP')
  await page.goto('/zh-cn/guides/i18n/')
  await expect(sidebar.locator('a[aria-current="page"]')).toBeVisible()
  await page.getByRole('navigation', { name: '面包屑' }).getByRole('link', { name: '指南' }).click()
  await expect(page).toHaveURL(/\/guides\/quick-start\/$/)
})

test('触屏文档导航可独立点按、连续切换配色并在横屏打开搜索', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  await page.goto('/en/components/select/')
  const header = page.locator('.nacre-nav')
  await expect(header.getByRole('link', { name: 'AI & MCP', exact: true })).toBeVisible()
  const brand = await header.getByRole('link', { name: 'Nacre UI' }).boundingBox()
  const search = header.locator('button[data-open-modal]')
  expect(brand.x + brand.width).toBeLessThanOrEqual((await search.boundingBox()).x)
  const menu = page.getByRole('button', { name: 'Menu', exact: true })
  await menu.tap()
  await expect(menu).toHaveAttribute('aria-expanded', 'true')
  await menu.press('Escape')
  await expect(menu).toHaveAttribute('aria-expanded', 'false')

  const cycle = header.getByRole('button', { name: 'Next color palette' })
  for (const palette of ['neutral', 'olo', 'amber']) {
    await cycle.tap()
    await expect(page.locator('html')).toHaveAttribute('data-palette', palette)
  }
  await cycle.press('Space')
  await expect(page.locator('html')).not.toHaveAttribute('data-palette', /.+/)
  await page.setViewportSize({ width: 1024, height: 560 })
  await expect(menu).toBeHidden()
  expect(await search.evaluate(button => button.scrollWidth <= button.clientWidth)).toBe(true)
  await search.tap()
  await expect(page.locator('site-search dialog')).toBeVisible()
  await context.close()
})

test('从视觉画廊筛选并运行组件，返回后保留搜索、排序和焦点', async ({ page }) => {
  await page.goto('/en/playground/')
  const grid = page.locator('.catalog-layout')
  await expect(grid.getByRole('heading', { name: 'Playground' })).toBeVisible()
  await expect(page.locator('iframe')).toHaveCount(0)
  const search = grid.getByRole('searchbox')
  const sort = grid.getByRole('combobox')
  await search.fill('select')
  await sort.selectOption('name')
  const card = grid.locator('a[href="/en/playground/select/"]')
  await card.press('Enter')
  await expect(page.frameLocator('iframe').getByTestId('site-select-bench-SelectUsage')).toBeVisible()
  await page.goBack()
  await expect(search).toHaveValue('select')
  await expect(sort).toHaveValue('name')
  await expect(card).toBeFocused()
  await search.clear()
  await grid.getByRole('link', { name: /Messaging/ }).first().click()
  await expect(grid.getByRole('heading', { name: 'Messaging' })).toBeVisible()
  await expect(grid.locator('li:visible a').first()).toHaveAttribute('href', /playground\/chat-/)
})

test('收藏在双语文档和交互画廊中共用，取消收藏会立即清空列表', async ({ page }) => {
  await page.goto('/zh-cn/playground/')
  const grid = page.locator('.catalog-layout')
  const card = grid.locator('li[data-key=charts]')
  const [zh, en] = NOTES.charts
  await expect(card.getByRole('link')).toContainText(zh)
  const star = card.getByRole('button')
  await star.press('Space')
  await expect(star).toHaveAttribute('aria-pressed', 'true')
  await expect(page).toHaveURL(/\/playground\/$/)
  await page.goto('/en/components/#favorites')
  await expect(grid.locator('li:visible')).toHaveCount(1)
  await expect(grid.locator('li:visible a')).toHaveAttribute('href', '/en/components/charts/')
  await expect(card.getByRole('link')).toContainText(en)
  await expect(star).toHaveAttribute('aria-pressed', 'true')
  await grid.getByRole('button', { name: 'Favorite Charts overview' }).click()
  await expect(grid.locator('li:visible')).toHaveCount(0)
  await expect(grid.locator('.catalog-unstarred')).toBeVisible()
})

test('触屏点星标保留画廊，点卡片打开对应的触控示例', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await ctx.newPage()
  await page.goto('/en/playground/')
  const card = page.locator('.catalog-layout li[data-key=touch-sheet]')
  await card.getByRole('button').tap()
  await expect(card.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.locator('[data-category=favorites]').tap()
  const link = card.getByRole('link')
  await expect(link).toContainText(NOTES['touch-sheet'][1])
  await link.tap()
  await expect(page).toHaveURL(/playground\/touch-sheet\/$/)
  await expect(page.locator('[data-mode=touch]')).toHaveAttribute('aria-pressed', 'true')
  await ctx.close()
})

test('首页、画廊、文档与二级页切换时导航和工具位置一致', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 840 })
    let initial
    for (const route of ['/', '/playground/', '/components/', '/components/select/', '/guides/ai/']) {
      await page.goto(route)
      const positions = await page.evaluate(async () => {
        await document.fonts.ready
        return ['.nacre-brand', '.nacre-sections', 'button[data-open-modal]', '.nacre-language'].map(selector => {
          const { left, top, width, height } = document.querySelector(selector).getBoundingClientRect()
          return [left, top, width, height].map(Math.round)
        })
      })
      initial ??= positions
      expect(positions, route).toEqual(initial)
    }
  }
})

test('点击切页时导航和搜索框从首个可见帧起就不移位', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.route('**/*.woff2*', async route => {
    await new Promise(resolve => setTimeout(resolve, 200))
    await route.continue()
  })
  await page.addInitScript(() => {
    if (window !== window.top) return
    window.navPositions = {}
    const sample = () => {
      for (const item of document.querySelectorAll('.nacre-sections a, .nacre-tools button[data-open-modal]')) {
        const { x, y, width } = item.getBoundingClientRect()
        if (!width) continue
        const key = item.getAttribute('href') || 'search'
        const positions = window.navPositions[key] ??= []
        const position = [x, y, width].map(Math.round).join(',')
        if (!positions.includes(position)) positions.push(position)
      }
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await page.goto('/')
  let initial
  for (const route of ['/', '/en/playground/', '/en/guides/quick-start/', '/en/guides/ai/']) {
    if (route !== '/') await page.locator(`.nacre-sections a[href="${route}"]`).click()
    await page.waitForURL(url => url.pathname === route)
    const positions = await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise(requestAnimationFrame)
      return window.navPositions
    })
    expect(Object.keys(positions)).toHaveLength(4)
    for (const values of Object.values(positions)) expect(values, route).toHaveLength(1)
    initial ??= positions
    expect(positions, route).toEqual(initial)
  }
})

test('搜索打开后能直接输入，也能通过方向键和回车打开快捷入口', async ({ page }) => {
  await page.goto('/zh-cn/')
  await page.keyboard.press('ControlOrMeta+k')
  const input = page.locator('site-search input')
  await expect(input).toBeFocused()
  const links = page.getByRole('navigation', { name: '快速访问' })
  await expect(links).toBeVisible()
  await input.fill('SelectMenu')
  await expect(links).toBeHidden()
  await expect(page.locator('site-search a[href*="/components/select/"]').first()).toBeVisible()
  await input.clear()
  await expect(links).toBeVisible()
  await input.press('ArrowDown')
  await expect(links.getByRole('link', { name: '快速开始' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/playground\/$/)
})

test('三段外观选择和紧凑菜单共用系统偏好', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/zh-cn/')
  const theme = page.locator('.nav-theme')
  await theme.getByRole('radio', { name: '深色' }).check()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(theme.getByRole('radio', { name: '深色' })).toBeChecked()
  await page.setViewportSize({ width: 390, height: 844 })
  const picker = page.locator('starlight-theme-select select')
  await expect(picker).toHaveValue('dark')
  await picker.selectOption('auto')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.setViewportSize({ width: 1366, height: 900 })
  await expect(theme.getByRole('radio', { name: '跟随系统' })).toBeChecked()
})

for (const [locale, prefix, label, title, field] of [
  ['zh-HK', '/zh-hk', '繁體中文', '邀請成員', '電郵地址'],
  ['ja-JP', '/ja', '日本語', 'メンバーを招待', 'メールアドレス'],
]) {
  test(`${label}的预览、示例源码和详情页保持同一语言`, async ({ page }) => {
    await page.goto('/#workbench')
    await page.locator('.nacre-language').click()
    const choices = page.locator('.nav-languages a')
    await expect(choices).toHaveCount(4)
    await choices.getByText(label).click()
    await expect(page.locator('html')).toHaveAttribute('lang', locale)
    await page.getByRole('radio', { name: 'TSX' }).check()
    await expect(page.locator('.lab-code:visible pre:visible')).toContainText(title)
    await expect(page.frameLocator('.home-lab iframe').getByRole('textbox', { name: field })).toBeVisible()
    await page.locator('.lab-code .specimen-doc:visible').click()
    expect(new URL(page.url()).pathname).toBe(prefix + '/components/select/')
    await expect(page.locator('nacre-example[data-example="InviteCard"]')).toHaveAttribute('data-lang', locale)
    const code = page.locator('details.code-fold').filter({ hasText: 'export function InviteCard' })
    await code.locator('summary').click()
    await expect(code.locator('pre')).toBeVisible()
    await expect(code.locator('pre')).toContainText(title)
  })
}

test('侧栏中英文名称组成同一个可导航的条目，切换页面后仍能识别当前项', async ({ page }) => {
  await page.goto('/zh-cn/components/icon-button/')
  const sidebar = page.locator('nav.sidebar')
  const icon = sidebar.getByRole('link', { name: '图标钮 IconButton', exact: true })
  await expect(icon).toHaveAttribute('aria-current', 'page')
  const palette = sidebar.getByRole('link', { name: '命令面板 CommandPalette', exact: true })
  await palette.press('Enter')
  await expect(page).toHaveURL(/\/components\/command-palette\/$/)
  await expect(palette).toHaveAttribute('aria-current', 'page')
  await expect(icon).not.toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('命令面板 CommandPalette')
})
