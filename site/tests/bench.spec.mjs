import { existsSync, readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import { pageAliases, pages } from '../src/catalog.mjs'
import { oldLinks } from '../src/old-links.mjs'
import { KNOBS } from '../src/knobs.ts'
import { HK_TITLES } from '../src/tries.ts'

const knobs = JSON.parse(readFileSync('src/knobs.json', 'utf8'))
const components = pages.filter((page) => page.kind === 'component')
const example = (page, fn) => page.frameLocator('.bench iframe').locator(`[data-testid$="-bench-${fn}"]`)
const params = (page) => Object.fromEntries(new URL(page.url()).searchParams)

test('每个组件在四种语言里都有自己的一页：名字、试什么、去文档的链接', () => {
  for (const [path, docs] of [['zh-cn/', '/zh-cn/'], ['zh-hk/', '/zh-hk/'], ['en/', '/en/'], ['ja/', '/ja/'], ['', '/en/']]) for (const page of components) {
    const html = readFileSync(`dist/${path}playground/${page.key}/index.html`, 'utf8')
    expect(html).toMatch(/<h1 id="_top" tabindex="-1"[^>]*>[^<]/)
    expect(html).toMatch(/<\/h1> ?<p[^>]*>[^<]{4,}<\/p>/)
    expect(html).toContain(`href="${docs}components/${page.key}/"`)
  }
})

test('每个组件和示例都有繁体标题，标题改名后对照也要更新', async () => {
  const titles = components.flatMap((page) => [page.title, ...page.examples.map((example) => example.title)])
  // 状态总表只在文档的页首预览里有，目录不收。
  const { DOCS } = await import('../../docs/pages/index.ts')
  for (const page of components) {
    for (const example of DOCS[page.key].examples) if (example.states) titles.push(example.title)
  }
  expect(Object.keys(HK_TITLES).sort()).toEqual([...new Set(titles)].sort())
  for (const title of titles) expect(HK_TITLES[title].trim(), title).not.toBe('')
})

test('繁体组件名和示例名在画廊、读屏提示和文档预览里一致', async ({ page }) => {
  await page.goto('/zh-hk/playground/button/')
  await expect(page.locator('h1')).toHaveText('按鈕 Button')
  await expect(page.locator('.bench-current')).toHaveText('外觀')
  await page.goto('/zh-hk/playground/')
  await page.getByRole('searchbox', { name: '篩選元件' }).fill('下拉選單')
  await page.locator('li[data-key=dropdown-menu] a').click()
  await expect(page.locator('h1')).toHaveText('下拉選單 DropdownMenu')
  await expect(page.locator('h1')).toBeFocused()
  await page.getByRole('combobox', { name: '切換範例' }).selectOption({ label: '子選單' })
  await expect(page.locator('.bench [role=status]')).toContainText('範例：子選單')
  await expect(page.locator('.bench iframe')).toHaveAttribute('title', '下拉選單 DropdownMenu：子選單')
  await page.locator('.bench-docs').click()
  await expect(page.locator('h1')).toHaveText('下拉選單 DropdownMenu')
  await expect(page.locator('[data-preview-name]')).toHaveText('下拉選單 DropdownMenu')
  await expect(page.frameLocator('nacre-preview iframe').getByTestId('site-dropdown-menu-tile-DropdownMenuSubmenu')).toContainText('子選單')
  await expect(page.getByRole('heading', { name: '子選單', exact: true })).toBeAttached()
  await expect(page.locator('nacre-example[data-example=DropdownMenuSubmenu]')).toHaveAttribute('data-title', '子選單')
})

test('繁体文档保留示例旧锚点，切回简体仍在同一个示例', async ({ page }) => {
  await page.goto('/zh-hk/components/button/#外观')
  await expect(page.locator('h3:target')).toContainText('外觀')
  await page.locator('.nacre-language').click()
  await page.locator('.nav-languages a[hreflang="zh-CN"]').click()
  await expect(page.locator('h3:target')).toContainText('外观')
})

test('量滑条要等画面停稳，前两次不同就再量', async ({ page }) => {
  const { measureKnobs } = await import('../scripts/knobs.mjs')
  const example = { fn: 'ScrollAreaOnScroll' }
  let rounds = 0
  const result = await measureKnobs({
    page: { key: 'scroll-area' }, device: 'desktop', tab: page, examples: [example],
    async show() {
      rounds++
      await page.setContent(`
        <main style="height:40px;overflow:auto"><section style="height:100px"></section></main>
        <aside style="width:5px;height:68px;background:gray"></aside>
        <div style="width:100px;height:28px;background:black"></div>
      `)
      await page.evaluate(() => {
        // 恢复上次位置时，覆盖式滚动条会先停留一段时间才消失。
        document.querySelector('main').scrollTop = 50
        setTimeout(() => { document.querySelector('aside').style.visibility = 'hidden' }, 1200)
      })
    },
    async send({ theme }) {
      // 第一轮高度还没生效。圆角只引起短暂位移，停下来并没有变。
      await page.locator('div').evaluate((box, { theme, rounds }) => {
        if (rounds > 1) box.style.height = theme['control-h-sm']
        if (theme['r-control-sm'] === '0px') box.animate([{ transform: 'translateX(100px)' }, { transform: 'none' }], 400)
      }, { theme, rounds })
    },
  }, example)
  expect(result).toEqual(['control-h-sm'])
  expect(rounds).toBe(3)
})

test('滚动位置示例可以调按钮的圆角和高度，只有列表时不显示滑条', async ({ page }) => {
  for (const mode of ['desktop', 'touch']) {
    await page.goto(`/zh-cn/playground/scroll-area/?mode=${mode}&example=ScrollAreaEdges`)
    await expect(example(page, 'ScrollAreaEdges')).toBeVisible()
    await expect(page.locator('.bench-adjust')).toBeHidden()
    await page.locator('.bench-picker select').selectOption('ScrollAreaOnScroll')
    const back = example(page, 'ScrollAreaOnScroll').getByTestId('demo-scroll-top')
    await expect(back).toBeVisible()
    await expect(page.getByRole('slider')).toHaveCount(2)
    await page.getByRole('slider', { name: '控件圆角' }).press('Home')
    await expect(back).toHaveCSS('border-top-left-radius', '0px')
    await page.getByRole('slider', { name: '控件高度' }).press('End')
    await expect(back).toHaveCSS('height', '44px')
  }
})

test('每个示例都量过跟着哪几个滑条变，没有多出来的', () => {
  const tokens = KNOBS.map((knob) => knob.token)
  for (const page of components) for (const device of page.device ? [page.device] : ['desktop', 'touch']) {
    const wanted = page.examples.filter((item) => !item.device || item.device === device).map((item) => item.fn)
    expect(Object.keys(knobs[page.key]?.[device] ?? {}).sort(), page.key + ' ' + device + '：重跑 scripts/knobs.mjs').toEqual(wanted.sort())
    for (const list of Object.values(knobs[page.key][device])) expect(list.every((token) => tokens.includes(token))).toBe(true)
  }
  expect(Object.keys(knobs).sort()).toEqual(components.map((page) => page.key).sort())
})

/** 在卡片墙上挑好分类、搜索、排序，滚下去，点开一张卡 */
async function openFromWall(page) {
  await page.setViewportSize({ width: 1024, height: 500 })
  await page.goto('/zh-cn/guides/intro/')
  await page.goto('/zh-cn/playground/')
  await page.locator('[data-category=输入与选择]').click()
  await page.locator('.catalog-toolbar input').fill('选择')
  await page.locator('.catalog-toolbar select').selectOption('name')
  const card = page.locator('li[data-key=select] a')
  await card.scrollIntoViewIfNeeded()
  const before = await page.evaluate(() => ({ y: scrollY, length: history.length }))
  expect(before.y).toBeGreaterThan(50)
  const box = await card.boundingBox()
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(page).toHaveURL(/\/zh-cn\/playground\/select\//)
  return { card, ...before }
}

async function expectWall(page, { card, y }) {
  await expect(page).toHaveURL(/\/zh-cn\/playground\/#/)
  await expect(page.locator('h1')).toHaveText('输入与选择')
  await expect(page.locator('.catalog-toolbar input')).toHaveValue('选择')
  await expect(page.locator('.catalog-toolbar select')).toHaveValue('name')
  await expect(card).toBeFocused()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(y)
}

test('进组件只多一条历史，切示例和拖滑条就地更新链接；后退一次就回到原来的位置和那张卡', async ({ page }) => {
  const wall = await openFromWall(page)
  await expect(example(page, 'SelectUsage')).toBeVisible()
  await page.locator('.bench-picker select').selectOption('SelectSizes')
  await expect(example(page, 'SelectSizes')).toBeVisible()
  await expect.poll(() => params(page)).toEqual({ example: 'SelectSizes' })
  const radius = page.getByRole('slider', { name: '控件圆角' })
  await radius.focus()
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowLeft')
  await expect.poll(() => params(page)).toEqual({ example: 'SelectSizes', radius: '4' })
  await page.locator('[data-mode=touch]').click()
  await expect(page.locator('.bench .iphone')).toBeVisible()
  await expect.poll(() => params(page).mode).toBe('touch')
  expect(await page.evaluate(() => history.length)).toBe(wall.length + 1)
  await page.goBack()
  await expectWall(page, wall)
  await page.goForward()
  await expect(example(page, 'SelectSizes')).toBeVisible()
  await expect(page.locator('[data-mode=touch]')).toHaveAttribute('aria-pressed', 'true')
})

test('页头的返回和后退一样，不多出一条历史；换过语言再返回，也还原卡片墙', async ({ page }) => {
  const wall = await openFromWall(page)
  await page.locator('.bench-back').click()
  await expectWall(page, wall)
  expect(await page.evaluate(() => history.length)).toBe(wall.length + 1)

  await wall.card.click()
  await page.locator('.nacre-language').click()
  await page.locator('.nav-languages a[hreflang="en"]').click()
  await expect(page).toHaveURL(/\/en\/playground\/select\/$/)
  await page.locator('.bench-back').click()
  await expect(page).toHaveURL(/\/en\/playground\/#/)
  await expect(page.locator('h1')).toHaveText('Inputs & selection')
  await expect(page.locator('.catalog-toolbar input')).toHaveValue('选择')
  await expect(page.locator('li[data-key=select] a')).toBeFocused()
})

test('新标签里打开的卡片，看过文档再后退，页头的返回照样去卡片墙', async ({ page, context }) => {
  await page.goto('/zh-cn/playground/')
  const [tab] = await Promise.all([context.waitForEvent('page'), page.locator('li[data-key=select] a').first().click({ modifiers: ['ControlOrMeta'] })])
  await tab.waitForURL('**/zh-cn/playground/select/')
  await tab.locator('.bench-docs').click()
  await tab.waitForURL('**/zh-cn/components/select/')
  await tab.goBack()
  await tab.waitForURL('**/zh-cn/playground/select/**')
  await tab.locator('.bench-back').click()
  await expect(tab).toHaveURL(/\/zh-cn\/playground\/(#.*)?$/)
  await tab.close()
})

test('默认链接跟随打开的设备，切回默认设备就去掉 mode', async ({ page, browser, baseURL }) => {
  await page.goto('/en/playground/button/?example=ButtonTones#bench-adjust')
  await expect(example(page, 'ButtonTones')).toBeVisible()
  expect(params(page)).toEqual({ example: 'ButtonTones' })
  const shared = page.url()
  const phone = await browser.newPage({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  await phone.goto(shared)
  await expect(phone.locator('[data-mode=touch]')).toHaveAttribute('aria-pressed', 'true')
  await expect(example(phone, 'ButtonTones')).toBeVisible()
  for (const [tab, alternate, original] of [[page, 'touch', 'desktop'], [phone, 'desktop', 'touch']]) {
    await tab.locator('[data-mode=' + alternate + ']').click()
    expect(params(tab)).toEqual({ example: 'ButtonTones', mode: alternate })
    await tab.locator('[data-mode=' + original + ']').click()
    await expect(tab).toHaveURL(shared)
  }
  await phone.close()
  await page.goto('/en/playground/table/?mode=touch')
  await expect(page.locator('[data-mode=touch]')).toBeDisabled()
  await expect.poll(() => params(page)).toEqual({})
})

test('分享链接还原语言、组件、示例、设备和调过的参数；直接打开也能返回', async ({ page, browser, baseURL }) => {
  await page.goto('/ja/playground/button/?example=ButtonTones&mode=touch&radius=3&height=44')
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja-JP')
  await expect(example(page, 'ButtonTones')).toBeVisible()
  await expect(page.locator('.bench-picker select')).toHaveValue('ButtonTones')
  await expect(page.locator('[data-mode=touch]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('slider', { name: '角の丸み' })).toHaveValue('3')
  await expect(page.getByRole('slider', { name: 'コントロールの高さ' })).toHaveValue('44')
  // 参数真的到了示例上
  const button = page.frameLocator('.bench iframe').getByRole('button').first()
  await expect.poll(() => button.evaluate((node) => {
    const box = [node, ...node.querySelectorAll('*')].find((item) => getComputedStyle(item).borderTopLeftRadius !== '0px')
    return box && getComputedStyle(box).borderTopLeftRadius
  })).toBe('3px')
  await page.locator('.bench-back').click()
  await expect(page).toHaveURL(/\/ja\/playground\/$/)
  await expect(page.locator('.catalog-layout li:visible')).toHaveCount(components.length)

  // 链接里写了桌面，手机打开也是桌面那版；没写就按打开的设备来
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const phone = await context.newPage()
  await phone.goto('/en/playground/button/?mode=desktop')
  await expect(phone.locator('[data-mode=desktop]')).toHaveAttribute('aria-pressed', 'true')
  await phone.goto('/en/playground/button/')
  await expect(phone.locator('[data-mode=touch]')).toHaveAttribute('aria-pressed', 'true')
  await expect(phone.locator('.iphone')).toHaveCount(0)
  // 写错的参数不理会
  await phone.goto('/en/playground/button/?example=Nope&mode=tv&radius=red')
  await expect(example(phone, 'ButtonVariants')).toBeVisible()
  await expect.poll(() => params(phone)).toEqual({})
  await context.close()
})

test('旧的 ?component= 链接打开新的那一页，改过名的也认得，后退不会卡住', async ({ page }) => {
  await page.goto('/zh-cn/guides/intro/')
  await page.goto('/zh-cn/playground/?component=button&mode=touch')
  await expect(page).toHaveURL(/\/zh-cn\/playground\/button\/\?mode=touch$/)
  await expect(example(page, 'ButtonVariants')).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(/\/zh-cn\/guides\/intro\/$/)
  for (const [previous, current] of pageAliases) {
    await page.goto('/playground/?component=' + previous, { waitUntil: 'commit' })
    await expect(page).toHaveURL(new RegExp(`/playground/${current}/`))
  }
  // 手机示例单独成页时的名字，带着示例一起过去；搬进文档的几页和旧手机版的分类也有去处
  await page.goto('/zh-cn/playground/?component=touch-picker&mode=touch', { waitUntil: 'commit' })
  await expect(page).toHaveURL(/\/zh-cn\/playground\/combobox\/\?example=ComboboxTouchLabels&mode=touch$/)
  for (const [previous, current] of [['overview', 'components/'], ['tokens', 'guides/tokens/'], ['type', 'guides/typography/'], ['surface', 'guides/surface/'], ['sizes', 'guides/sizes/'], ['quick-start', 'guides/quick-start/']]) {
    await page.goto(`/ja/playground/?component=${previous}&mode=desktop`, { waitUntil: 'commit' })
    await page.waitForURL(`/ja/${current}`)
  }
  await page.goto('/playground/?component=tokens', { waitUntil: 'commit' })
  await page.waitForURL('/guides/tokens/')
  await page.goto('/en/playground/?component=category/charts&mode=touch')
  await expect(page.locator('.catalog h1')).toHaveText('Charts')
  await page.goto('/en/playground/?component=nope')
  await expect(page.locator('.catalog h1')).toHaveText('Playground')
})

test('旧链接指过去的地址都在，指名的示例也都有', () => {
  for (const [previous, path] of Object.entries(oldLinks)) {
    const url = new URL('https://nacre.test/' + path)
    for (const prefix of ['', 'zh-cn/', 'zh-hk/', 'en/', 'ja/']) expect(existsSync(`dist/${prefix}${url.pathname.slice(1)}index.html`), previous).toBe(true)
    const fn = url.searchParams.get('example')
    if (fn) expect(pages.find((page) => url.pathname === `/playground/${page.key}/`).examples.map((item) => item.fn), previous).toContain(fn)
    if (url.hash && url.hash !== '#favorites') expect(pages.some((page) => page.group === decodeURIComponent(url.hash.slice(1))), previous).toBe(true)
  }
})

test('进页焦点在标题上，往下是「跳到调整」；滑条用方向键，念得出数值', async ({ page }) => {
  await page.goto('/zh-cn/playground/form-pane/')
  await expect(page.locator('h1')).toBeFocused()
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: '跳到调整' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  const radius = page.getByRole('slider', { name: '控件圆角' })
  await expect(radius).toBeFocused()
  await expect(radius).toHaveAttribute('aria-valuetext', '10px')
  await page.keyboard.press('ArrowRight')
  await expect(radius).toHaveAttribute('aria-valuetext', '11px')
  const url = page.url()
  expect(url).not.toContain('#')
  const reset = page.getByRole('button', { name: '重置' })
  await page.keyboard.press('Shift+Tab')
  await expect(reset).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(radius).toHaveValue('10')
  // 按钮变灰以后焦点不掉到页面开头
  await expect(radius).toBeFocused()
  await expect(reset).toBeDisabled()
  await expect.poll(() => params(page)).toEqual({})
})

test('切示例会念出名字和第几个；平铺和下拉都能用方向键换', async ({ page }) => {
  await page.goto('/zh-cn/playground/form-pane/')
  const status = page.locator('.bench [role=status]')
  await page.getByRole('radio', { name: '整页表单' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: '抽屉表单' })).toBeChecked()
  await expect(status).toHaveText('示例：抽屉表单，第 2 个，共 3 个')
  await expect(page.locator('.bench iframe')).toHaveAttribute('title', '表单版面 FormPane：抽屉表单')
  await expect(example(page, 'FormDrawerUsage')).toBeVisible()
  await page.goto('/en/playground/filter/')
  await page.getByRole('combobox', { name: 'Switch example' }).selectOption({ index: 1 })
  await expect(status).toHaveText(/^Example: .+, 2 of 10$/)
  await expect(page.locator('.bench-count')).toHaveText('Switch example 2/10')
})

test('窄屏给示例名让位，读屏仍能听到切换提示和序号', async ({ page }) => {
  for (const [lang, label] of [['en', 'Switch example'], ['ja', '使用例を切り替え']]) {
    await page.goto('/' + lang + '/playground/chat-message/')
    const picker = page.locator('.bench-count')
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 })
      await expect(picker).toHaveText('1/7', { useInnerText: true })
      await expect(page.getByRole('combobox', { name: label + ' 1/7' })).toBeVisible()
      expect(await page.locator('.bench-current').evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true)
    }
    await page.getByRole('combobox', { name: label }).selectOption({ index: 1 })
    await expect(picker).toHaveText('2/7', { useInnerText: true })
    await expect(page.getByRole('combobox', { name: label + ' 2/7' })).toBeVisible()
    await page.setViewportSize({ width: 1280, height: 900 })
    await expect(picker).toHaveText(label + ' 2/7', { useInnerText: true })
  }
})

test('Esc 只关示例里最上面的那一层，焦点回到打开它的地方', async ({ page }) => {
  await page.goto('/zh-cn/playground/dialog/')
  const frame = page.frameLocator('.bench iframe')
  const opener = frame.getByTestId('demo-dialog-confirm-open')
  await opener.click()
  await expect(frame.getByRole('alertdialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(frame.getByRole('alertdialog')).toHaveCount(0)
  await expect(opener).toBeFocused()

  // 抽屉里再开对话框：一次 Esc 关一层，每次焦点都回到打开那一层的按钮
  await page.goto('/zh-cn/playground/drawer/?example=DrawerDismiss')
  const drawer = frame.getByTestId('demo-dismiss-drawer')
  await frame.getByTestId('demo-dismiss-open').click()
  await expect(drawer).toBeVisible()
  await frame.getByTestId('demo-dismiss-confirm').click()
  await expect(frame.getByTestId('demo-dismiss-cancel')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(frame.getByTestId('demo-dismiss-cancel')).toHaveCount(0)
  await expect(drawer).toBeVisible()
  await expect(frame.getByTestId('demo-dismiss-confirm')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)
  await expect(frame.getByTestId('demo-dismiss-open')).toBeFocused()
  // 站点这一层什么都不关
  await expect(page).toHaveURL(/drawer\/\?example=DrawerDismiss/)
})

test('没有看得出变化的滑条就不留右栏；宽示例可以收起右栏用满整行', async ({ page }) => {
  await page.goto('/zh-cn/playground/table/')
  await expect(page.locator('.bench-adjust')).toBeHidden()
  await expect(page.locator('.bench-skip')).toBeHidden()
  await page.goto('/zh-cn/playground/form-pane/')
  await expect(page.locator('.bench-adjust input:visible')).toHaveCount(knobs['form-pane'].desktop.FormPageUsage.length)
  const stage = page.locator('.bench-stage')
  const before = (await stage.boundingBox()).width
  const toggle = page.getByRole('button', { name: '调整', exact: true })
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  expect((await stage.boundingBox()).width).toBeGreaterThan(before + 250)
  // 收起以后「跳到调整」先展开再过去
  await page.locator('h1').focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('slider', { name: '控件圆角' })).toBeFocused()
})

test('手机上调整排在预览下面，可以收起；整页不横着滚', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  await page.goto('/en/playground/filter/')
  await expect(example(page, 'FilterBarCollapsed')).toBeVisible()
  const top = async (selector) => (await page.locator(selector).boundingBox()).y
  expect(await top('.bench-adjust')).toBeGreaterThan(await top('.bench-stage'))
  const fold = page.getByRole('button', { name: 'Adjust', exact: true })
  await fold.tap()
  await expect(page.locator('.bench-adjust input:visible')).toHaveCount(0)
  await fold.tap()
  await expect(page.locator('.bench-adjust input:visible')).not.toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await context.close()
})

test('舞台等得久才提示正在加载，示例就绪后不再提示', async ({ page }) => {
  await page.clock.install({ time: 0 })
  await page.clock.pauseAt(10000)
  await page.route((url) => url.pathname === '/runtime/', (route) => route.fulfill({ contentType: 'text/html', body: '<div id="nsh-fetch"></div>' }))
  const status = page.locator('.bench [role=status]')
  for (const slow of [false, true]) {
    await page.goto('/zh-cn/playground/button/')
    await page.clock.fastForward(900)
    await expect(status).toBeEmpty()
    if (slow) {
      await page.clock.fastForward(1000)
      await expect(status).toHaveText('正在加载…')
      await expect(page.locator('.bench-stage').getByText('正在加载…')).toBeVisible()
    }
    await page.frameLocator('.bench iframe').locator('body').evaluate(() => parent.postMessage({ type: 'nacre.ready' }, location.origin))
    await expect(page.locator('.bench .frame-slot')).not.toHaveAttribute('aria-busy', 'true')
    await page.clock.fastForward(1000)
    await expect(status).not.toContainText('正在加载')
  }
})

test('运行时起不来时说一声，能重试', async ({ page }) => {
  await page.route((url) => url.pathname === '/runtime/', (route) => route.fulfill({ status: 503, contentType: 'text/html', body: 'down' }))
  await page.goto('/zh-cn/playground/button/')
  await expect(page.getByText('示例加载失败。')).toBeVisible()
  await expect(page.locator('.bench [role=status]')).toHaveText('示例加载失败。')
  await page.unroute((url) => url.pathname === '/runtime/').catch(() => {})
  await page.unrouteAll()
  await page.getByRole('button', { name: '重试' }).click()
  await expect(example(page, 'ButtonVariants')).toBeVisible()
  await expect(page.getByText('示例加载失败。')).toBeHidden()
  await expect(page.locator('.bench [role=status]')).not.toContainText('失败')
})

test('预览按内容排：上下不留大块空白，点开的弹层放得下', async ({ page }) => {
  const stage = page.locator('.bench-stage')
  const frame = page.frameLocator('.bench iframe')
  const tall = async () => (await stage.boundingBox()).height
  await page.goto('/zh-cn/playground/avatar/')
  await expect(example(page, 'AvatarUsage')).toBeVisible()
  expect(await tall()).toBeLessThanOrEqual(160)

  // 对话框没打开时，舞台只比它自己高出一圈
  await page.goto('/zh-cn/playground/dialog/')
  await frame.getByTestId('demo-dialog-confirm-open').click()
  const dialog = frame.getByRole('alertdialog')
  await expect(dialog).toBeVisible()
  expect(await tall()).toBeLessThan(260)
  await expect.poll(async () => frame.locator('body').evaluate(() => {
    const card = [...document.querySelectorAll('[role=alertdialog] *')].find((node) => getComputedStyle(node).boxShadow !== 'none')
    const { top, bottom } = card.getBoundingClientRect()
    return top >= 0 && bottom <= innerHeight
  })).toBe(true)

  // 菜单往下展开，不伸出舞台，也不用翻到按钮上面去
  await page.goto('/zh-cn/playground/dropdown-menu/')
  const opener = frame.getByRole('button').first()
  await opener.click()
  const menu = frame.getByRole('menu').first()
  await expect(menu).toBeVisible()
  await expect.poll(async () => {
    const [button, list, room] = [await opener.boundingBox(), await menu.boundingBox(), await stage.boundingBox()]
    return list.y >= button.y + button.height && list.y + list.height <= room.y + room.height
  }).toBe(true)
})

test('命令面板点开后，搜索框、分组名和每条命令都看得全', async ({ page }) => {
  const frame = page.frameLocator('.bench iframe')
  for (const width of [1280, 900, 390, 360]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/zh-cn/playground/command-palette/')
    await frame.getByTestId('demo-cmdp-trigger').click()
    await expect(frame.getByRole('option')).toHaveCount(5)
    await expect.poll(() => frame.getByRole('dialog').evaluate((dialog) => {
      const names = ['跳页', '会话', '工作看板', '命令', '切换在线状态', '刷新会话列表', '导出记录（无权限）']
      const walk = document.createTreeWalker(dialog, NodeFilter.SHOW_TEXT)
      const cut = new Set(names)
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        if (!cut.has(node.data)) continue
        const at = node.parentElement.getBoundingClientRect()
        // 四个角都点得到这几个字自己，才算没被切掉、没被挡住
        const inside = at.top >= 0 && at.bottom <= innerHeight && [at.top + 2, at.bottom - 2].every((y) => { const hit = document.elementFromPoint(at.left + 2, y); return hit && (hit.contains(node.parentElement) || node.parentElement.contains(hit)) && dialog.contains(hit) })
        if (inside) cut.delete(node.data)
      }
      const search = dialog.querySelector('input').getBoundingClientRect()
      return [...cut, ...search.top >= 0 && search.bottom <= innerHeight ? [] : ['搜索框']]
    }), `${width} 宽，看不全的`).toEqual([])
  }
})

test('通知盖不住刚点的按钮，鼠标不动也会自己收走', async ({ page, browser, baseURL }) => {
  const frame = page.frameLocator('.bench iframe')
  await page.goto('/zh-cn/playground/toast/')
  const save = frame.getByRole('button', { name: '保存', exact: true })
  await save.click()
  const note = frame.getByText('已保存', { exact: true })
  await expect(note).toBeVisible()
  await expect(note).toBeHidden({ timeout: 10000 })

  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const phone = await context.newPage()
  await phone.goto('/zh-cn/playground/toast/')
  const touch = phone.frameLocator('.bench iframe')
  await touch.getByRole('button', { name: '保存', exact: true }).tap()
  const shown = touch.getByText('已保存', { exact: true })
  await expect(shown).toBeVisible()
  await expect.poll(async () => {
    const [top, bottom] = [await shown.boundingBox(), await touch.getByRole('button', { name: '保存', exact: true }).boundingBox()]
    return bottom.y - (top.y + top.height)
  }).toBeGreaterThan(8)
  await context.close()
})

test('连按三种通知或一次弹出三条，都留得下按钮', async ({ browser, baseURL }) => {
  for (const [width, lang] of [[1280, 'zh-cn'], [390, 'zh-cn'], [320, 'en']]) {
    const mobile = width < 500
    const page = await browser.newPage({ baseURL, viewport: { width, height: 900 }, hasTouch: mobile, isMobile: mobile, reducedMotion: 'reduce' })
    for (const fn of ['ToastTones', 'ToastStacked']) {
      await page.goto('/' + lang + '/playground/toast/?example=' + fn)
      const frame = page.frameLocator('.bench iframe')
      const buttons = frame.getByTestId('site-bench-content').getByRole('button')
      await expect(buttons.first()).toBeVisible()
      await page.locator('.bench iframe').scrollIntoViewIfNeeded()
      const top = (await buttons.first().boundingBox()).y
      // 键盘能在旧版按钮已经被挡住时继续触发下一条。
      for (const i of fn === 'ToastTones' ? [1, 2, 3] : [0]) await buttons.nth(i).press('Enter')
      const notes = frame.getByTestId('toast')
      await expect(notes).toHaveCount(3)
      const last = await notes.last().boundingBox()
      expect.soft(top - last.y - last.height, width + ' ' + fn).toBeGreaterThanOrEqual(16)
      expect((await buttons.first().boundingBox()).y).toBe(top)
      await buttons.first().click({ trial: true })
    }
    // 切回只有一颗按钮的用法，不能带着上一组通知过来。
    await page.locator('.bench-picker select').selectOption('ToastUsage')
    await expect(example(page, 'ToastUsage')).toBeVisible()
    expect(await page.frameLocator('.bench iframe').getByTestId('toast').count()).toBe(0)
    await page.close()
  }
})

test('裁剪头像点开后，要裁的图和缩放条都看得全', async ({ browser, baseURL }) => {
  for (const [width, hasTouch] of [[1280, false], [390, true]]) {
    const context = await browser.newContext({ baseURL, viewport: { width, height: 900 }, hasTouch, isMobile: hasTouch })
    const page = await context.newPage()
    await page.goto('/zh-cn/playground/avatar/?example=AvatarCropperExample')
    const frame = page.frameLocator('.bench iframe')
    await frame.getByTestId('avatar-crop-open').click()
    for (const part of ['avatar-crop-area', 'avatar-crop-zoom']) {
      await expect(frame.getByTestId(part)).toBeVisible()
      // 上下两头都点得到它自己，才算没被切掉、没被按钮挡住
      await expect.poll(() => frame.getByTestId(part).evaluate((node) => {
        const { left, top, width, height } = node.getBoundingClientRect()
        return [top + 4, top + height - 4].map((y) => node.contains(document.elementFromPoint(left + width / 2, y)))
      }), `${width} 宽，${part}`).toEqual([true, true])
    }
    await context.close()
  }
})

test('筛选条下面是能筛的数据', async ({ page }) => {
  await page.goto('/zh-cn/playground/filter/')
  const frame = page.frameLocator('.bench iframe')
  await expect(frame.getByText('T1042', { exact: true }).first()).toBeVisible()
  await expect(frame.getByText('T1039', { exact: true })).toHaveCount(0)
  await frame.getByText('清空筛选', { exact: true }).first().click()
  await expect(frame.getByText('T1039', { exact: true }).first()).toBeVisible()

  // 平铺和放不下的两种也一样：在搜索框里填编号、回车，只剩那一行
  for (const [fn, wanted, gone] of [['FilterBarUsage', 'T1041', 'T1042'], ['FilterBarOverflow', 'C2040', 'C2042']]) {
    await page.goto('/zh-cn/playground/filter/?example=' + fn)
    await expect(frame.getByText(gone, { exact: true }).first()).toBeVisible()
    await frame.getByRole('textbox').first().fill(wanted)
    await page.keyboard.press('Enter')
    await expect(frame.getByText(gone, { exact: true })).toHaveCount(0)
    await expect(frame.getByText(wanted, { exact: true }).first()).toBeVisible()
  }
})

test('手机上撑满一行的示例照样撑满，不缩成内容的宽', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  const frame = page.frameLocator('.bench iframe')
  for (const [key, id] of [['touch-navigation', 'touch-example-title'], ['tabs', 'tabs-usage-bar'], ['stat-card', 'stat-card-usage']]) {
    await page.goto(`/zh-cn/playground/${key}/`)
    await expect(frame.getByTestId(id)).toBeVisible()
    expect((await frame.getByTestId(id).boundingBox()).width, key).toBeGreaterThan(260)
  }
  // 整条都能点，不是只有字那么高
  await page.goto('/zh-cn/playground/tabs/')
  await expect(frame.getByTestId('tabs-usage-profile')).toBeVisible()
  const height = async (id) => (await frame.getByTestId(id).boundingBox()).height
  expect(await height('tabs-usage-profile')).toBe(await height('tabs-usage-bar'))
  await context.close()
})

test('给了初始值的输入框，网页里也看得到那个值', async ({ page }) => {
  await page.goto('/zh-cn/playground/field/?example=FieldNarrow')
  await expect(example(page, 'FieldNarrow').locator('input').first()).toHaveValue('Jiayi')
})

test('页尾是同类的其他组件，从自己后面那个排起；点开是那一页，返回还是回到卡片墙', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/en/playground/filter/')
  const more = page.getByRole('region', { name: 'More in Lists and queries' })
  const family = components.filter((item) => item.group === '列表与查询').map((item) => item.key)
  const at = family.indexOf('filter')
  const keys = () => more.locator('li:visible').evaluateAll((items) => items.map((item) => item.dataset.key))
  expect(await keys()).toEqual([...family.slice(at + 1), ...family.slice(0, at)].slice(0, 4))
  // 首屏留给试用，这一排在预览下面
  expect((await more.boundingBox()).y).toBeGreaterThan((await page.locator('.bench').boundingBox()).y + (await page.locator('.bench').boundingBox()).height)
  for (const width of [390, 768, 1024, 1152, 1280, 1366, 1440, 1728, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 })
    const cards = await more.locator('li:visible .tile-stage').evaluateAll((all) => all.map((stage) => { const { width, top } = stage.getBoundingClientRect(); return { width, top: Math.round(top) } }))
    if (width > 390) {
      expect(new Set(cards.map((card) => card.top)).size, width + ' 宽排成一行').toBe(1)
      expect(Math.min(...cards.map((card) => card.width)), width + ' 宽时一格的宽').toBeGreaterThanOrEqual(320)
    }
  }
  await more.locator('li a').first().click()
  await expect(page).toHaveURL(new RegExp(`/en/playground/${family[(at + 1) % family.length]}/`))
  await expect(page.locator('h1')).toBeFocused()
  await page.locator('.bench-back').click()
  await expect(page.locator('.catalog h1')).toHaveText('Playground')
  await page.goto('/en/playground/filter/')
  await page.setViewportSize({ width: 1024, height: 900 })
  await more.getByRole('link', { name: 'See all 4' }).click()
  await expect(page.locator('.catalog h1')).toHaveText('Lists and queries')
})

test('同类的已经全列出来时，不放「看全部」；没列全的都有', async ({ page }) => {
  await page.route((url) => url.pathname === '/runtime/', (route) => route.fulfill({ contentType: 'text/html', body: '' }))
  const groups = Map.groupBy(components, (item) => item.group)
  for (const [group, [first, ...rest]] of groups) {
    if (!rest.length) continue
    await page.goto(`/zh-cn/playground/${first.key}/`, { waitUntil: 'domcontentloaded' })
    for (const width of [390, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 })
      const shown = await page.locator('.bench-more li:visible').count()
      await expect(page.locator('.bench-more-head a'), `${group}，${width} 宽，露出 ${shown} 个，其余共 ${rest.length} 个`).toBeVisible({ visible: shown < rest.length })
      const gap = await page.locator('.bench-more').evaluate((more) => more.querySelector('ul').getBoundingClientRect().top - more.querySelector('h2').getBoundingClientRect().bottom)
      expect(gap, `${group}，${width} 宽，标题和卡片之间`).toBeGreaterThanOrEqual(8)
    }
  }
})

// 一种语言一条：四种串在一起要开三百多个页面，机器忙时会顶到时限
for (const [path, lang] of [['zh-cn/', '简体'], ['zh-hk/', '繁体'], ['', '英文'], ['ja/', '日文']]) {
  test(`${lang}：手机上平铺的示例名留着正常的内边距，放不下就是下拉`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
    const page = await context.newPage()
    await page.route((url) => url.pathname === '/runtime/', (route) => route.fulfill({ contentType: 'text/html', body: '' }))
    const flat = []
    for (const { key } of components) {
      await page.goto(`/${path}playground/${key}/`, { waitUntil: 'domcontentloaded' })
      await page.locator('h1:focus').waitFor()
      const gaps = await page.locator('.bench-flat label:visible').evaluateAll((labels) => labels.map((label) => {
        const range = document.createRange()
        range.selectNode([...label.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.data.trim()))
        const text = [...range.getClientRects()].filter((rect) => rect.width > 1)
        const box = label.getBoundingClientRect()
        return Math.min(Math.min(...text.map((rect) => rect.left)) - box.left, box.right - Math.max(...text.map((rect) => rect.right)))
      }))
      if (!gaps.length) continue
      flat.push(key)
      expect(Math.min(...gaps), `${path}${key} 示例名离边`).toBeGreaterThanOrEqual(10)
    }
    expect(flat.length).toBeGreaterThan(0)
    if (path === 'zh-cn/') expect(flat).not.toContain('chat-timeline')
    await context.close()
  })
}

for (const [path, lang] of [['zh-cn', '简体'], ['zh-hk', '繁体'], ['en', '英文'], ['ja', '日文']]) {
  test(`${lang}：每个组件页从手机到 2560 宽都没有内容伸出去，也不横着滚`, async ({ page }) => {
    test.setTimeout(180_000)
    // 只看页面自己的字和控件，示例由 scripts/clipped.mjs 查
    await page.route((url) => url.pathname === '/runtime/', (route) => route.fulfill({ contentType: 'text/html', body: '' }))
    for (const { key } of components) {
      await page.goto(`/${path}/playground/${key}/`, { waitUntil: 'domcontentloaded' })
      await page.locator('h1:focus').waitFor()
      for (const width of [360, 390, 768, 1024, 1440, 2560]) {
        await page.setViewportSize({ width, height: 900 })
        const wrong = await page.evaluate(async () => {
          await new Promise(requestAnimationFrame)
          await new Promise(requestAnimationFrame)
          const out = []
          if (document.documentElement.scrollWidth > innerWidth) out.push('整页能横着滚')
          const parts = '.bench-page :is(a, button, h1, h2, p, label, .token-sliders span)'
          const aside = '.sr-only, .bench-skip, .tile-stage, .bench-stage, select'
          for (const node of document.querySelectorAll(parts)) {
            const box = node.getBoundingClientRect()
            if (!node.closest(aside) && box.width && (box.right > innerWidth + 1 || box.left < -1)) out.push(node.textContent.trim().slice(0, 24) + ' 在窗口外')
          }
          const texts = document.createTreeWalker(document.querySelector('.bench-page'), NodeFilter.SHOW_TEXT)
          for (let text = texts.nextNode(); text; text = texts.nextNode()) {
            const holder = text.parentElement.closest(parts)
            if (!text.data.trim() || !holder?.offsetWidth || text.parentElement.closest(aside) || getComputedStyle(text.parentElement).textOverflow === 'ellipsis') continue
            const range = document.createRange()
            range.selectNodeContents(text)
            // 窄屏藏起来的字没有画，坐标全是 0，不能拿来比
            if (!range.getClientRects().length) continue
            const { left, right } = range.getBoundingClientRect()
            const box = holder.getBoundingClientRect()
            const cut = Math.max(right - box.right, box.left - left)
            if (cut > 1.5) out.push(text.data.trim().slice(0, 24) + ' ' + Math.round(cut))
          }
          return out
        })
        expect(wrong, `${key} ${width}`).toEqual([])
      }
    }
  })
}
