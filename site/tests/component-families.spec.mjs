import { test, expect } from '@playwright/test'
import { pageAliases, pages } from '../src/catalog.mjs'
import { movedAnchors } from '../src/moved-anchors'

test('old component links open their family document in the same language', async ({ page }) => {
  for (const [previous, current] of pageAliases) {
    expect(pages.some((entry) => entry.key === previous)).toBe(false)
    expect(pages.filter((entry) => entry.key === current)).toHaveLength(1)
    for (const prefix of ['/zh-cn', '/en']) {
      await page.goto(prefix + '/components/' + previous + '/')
      await expect(page).toHaveURL(new RegExp(prefix + '/components/' + current + '/$'))
      await expect(page.locator('h1')).toBeVisible()
    }
  }
})

test('旧图表页的每个锚点在新页上都有', async ({ request }) => {
  const moved = Object.entries(movedAnchors('charts'))
  for (const key of new Set(moved.map(([, page]) => page))) {
    // 锚点来自标题：中文标题只在中文页上，英文标题只在英文页上，组件名两边都有
    const html = (await Promise.all(['/zh-cn', '/en'].map(async (prefix) =>
      (await request.get(prefix + '/components/' + key + '/')).text()))).join('')
    for (const [anchor, page] of moved) if (page === key) expect(html, key + '#' + anchor).toContain('id="' + anchor + '"')
  }
})

test('旧图表页的锚点跳到新页的同一处，后退不会卡在旧页，不认识的锚点留在总览', async ({ page }) => {
  // 只看地址和标题，不等页里的示例加载完
  const visit = (path) => page.goto(path, { waitUntil: 'domcontentloaded' })
  await visit('/zh-cn/')
  await visit('/zh-cn/components/charts/#' + encodeURIComponent('参考线与达标'))
  await expect(page).toHaveURL(/\/zh-cn\/components\/combo-chart\/#/)
  await expect(page.locator('[id="参考线与达标"]')).toBeInViewport()
  await page.goBack({ waitUntil: 'domcontentloaded' })
  await expect(page).toHaveURL(/\/zh-cn\/$/)
  await visit('/ja/components/charts/#stacked-bars')
  await expect(page).toHaveURL(/\/ja\/components\/combo-chart\/#stacked-bars$/)
  // 没有语言前缀的旧地址也一样
  await visit('/components/charts/#donut-chart')
  await expect(page).toHaveURL(/\/components\/donut-chart\/#donut-chart$/)
  await visit('/en/components/charts/#nothing-here')
  await expect(page).toHaveURL(/\/en\/components\/charts\/#nothing-here$/)
  await expect(page.locator('h1')).toHaveText('Charts overview')
})

test('old rail playground link opens the Tabs gallery and can switch panels', async ({ page }) => {
  await page.goto('/zh-cn/playground/?mode=desktop&component=rail-tabs')
  const gallery = page.frameLocator('nacre-preview iframe')
  await expect(gallery.getByTestId('example-TabsRail')).toBeVisible()
  await expect(gallery.getByTestId('gallery-go-rail-tabs')).toHaveCount(0)
  await gallery.getByTestId('rail-tabs-usage-copilot').click()
  await expect(gallery.getByTestId('rail-tabs-usage-current')).toHaveText('智能回答')
})

test('the query and chat indexes lead to the current workbench examples', async ({ page }) => {
  await page.goto('/zh-cn/components/filter/')
  const sidebar = page.locator('nav.sidebar')
  const links = (group) => sidebar.locator('details').filter({ has: page.getByText(group, { exact: true }) }).locator('a')
  const paths = (group) => links(group).evaluateAll((items) => items.map((item) => new URL(item.href).pathname).sort())
  expect(await paths('列表与查询')).toEqual(['/zh-cn/components/filter/', '/zh-cn/components/list/', '/zh-cn/components/table/', '/zh-cn/components/touch-swipe-row/'])
  expect(await paths('聊天')).toEqual(['/zh-cn/components/chat-message/', '/zh-cn/components/chat-reply/', '/zh-cn/components/chat-system-line/', '/zh-cn/components/chat-timeline/', '/zh-cn/components/composer/'])

  const sample = page.frameLocator('nacre-preview iframe')
  await expect(sample.getByTestId('filter-collapsed')).toBeVisible()
  await page.goto('/zh-cn/components/composer/')
  await expect(sample.getByTestId('demo-composer')).toBeVisible()
  await expect(page.getByRole('heading', { level: 3, name: 'ComposerFrame', exact: true })).toBeAttached()

  for (const prefix of ['/zh-cn', '/en']) {
    await page.goto(prefix + '/components/chat-timeline/')
    const title = await page.locator('h1').innerText()
    expect(title).not.toContain('ChatDatePill')
    await expect(page.locator('[data-preview-name]')).toHaveText(title)
    await expect(page.getByRole('heading', { level: 3, name: 'ChatDatePill', exact: true })).toBeAttached()
    await expect(sample.getByTestId('demo-timeline')).toBeVisible()
  }
})

for (const mode of ['desktop', 'touch']) {
  test(`chat usage previews use the full reading width and the ${mode} date pill`, async ({ page }) => {
    const preview = page.frameLocator('nacre-preview iframe')
    const threads = [
      ['chat-message', 'demo-chat', 'demo-chat-date'],
      ['chat-reply', 'demo-reply-thread', 'demo-reply-date'],
      ['chat-timeline', 'demo-timeline', 'demo-date'],
    ]
    for (const [key, thread, date] of threads) {
      await page.goto(`/components/${key}/?mode=${mode}`)
      const sample = preview.getByTestId(thread)
      await expect(sample).toBeVisible()
      const box = await sample.evaluate((el) => {
        const { x, y, width } = el.getBoundingClientRect()
        return { x, y, width, viewport: document.documentElement.clientWidth }
      })
      expect(box.x).toBe(0)
      expect(box.width).toBe(box.viewport)
      // 预览把这一页的示例全部铺开，每块上方一行示例名；消息流仍从安全区以下开始
      expect(box.y).toBeGreaterThanOrEqual(mode === 'touch' ? 62 : 0)
      // 气泡版式两端都用日期胶囊分天，手机不再另插时间分隔（ChatTimeDivider 已删，ADR 0043）
      await expect(preview.getByTestId(date)).toHaveCount(1)
    }
  })
}
