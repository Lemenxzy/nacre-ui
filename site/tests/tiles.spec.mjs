import { expect, test } from '@playwright/test'
import { pages } from '../src/catalog.mjs'

const components = pages.filter((page) => page.kind === 'component').map((page) => page.key)
/** 从现在起记下哪几格在播：每次变化记一笔 [时刻, 在播的格子] */
const watch = (page) => page.addInitScript(() => {
  window.__playing = []
  document.addEventListener('DOMContentLoaded', () => {
    const list = document.querySelector('.catalog-layout')
    if (!list) return
    new MutationObserver(() => {
      const keys = [...list.querySelectorAll('.film.on')].map((film) => film.closest('li').dataset.key)
      const last = window.__playing.at(-1)
      if (last?.[1].join() !== keys.join()) window.__playing.push([Math.round(performance.now()), keys])
    }).observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] })
  })
})
const playing = (page) => page.evaluate(() => window.__playing)
/** 画面里正在走的动画，写成「格子 动画名」 */
const moving = (page, films = '.film') => page.evaluate((films) => document.getAnimations()
  .filter((animation) => animation.playState === 'running' && animation.effect?.target?.closest(films))
  .map((animation) => `${animation.effect.target.closest('li').dataset.key} ${animation.animationName ?? animation.transitionProperty ?? animation.id}`), films)

test('every catalog card shows a recorded picture and stays a single link', async ({ page }) => {
  for (const lang of ['zh-cn', 'zh-hk', 'en', 'ja']) {
    await page.goto(`/${lang}/components/`)
    const cards = await page.locator('.catalog-layout li').evaluateAll((items) => items.map((item) => ({
      key: item.dataset.key,
      drawn: item.querySelector('.film').childElementCount > 0,
      hidden: !!item.querySelector('.tile-link > [aria-hidden=true] .film'),
      stops: item.querySelectorAll('.film :is(a, button, input, textarea, select, [tabindex], [contenteditable])').length,
    })))
    expect(cards.map((card) => card.key).sort()).toEqual([...components].sort())
    expect(cards.filter((card) => !card.drawn || !card.hidden || card.stops)).toEqual([])
  }
})

test('tiles take turns: two at a time, and a finished one makes way for another', async ({ page }) => {
  await watch(page)
  await page.goto('/en/components/')
  await expect.poll(async () => new Set((await playing(page)).flatMap(([, keys]) => keys)).size, { timeout: 30_000 }).toBeGreaterThan(3)
  expect(Math.max(...(await playing(page)).map(([, keys]) => keys.length))).toBeLessThanOrEqual(2)
})

test('pointing at a tile or tabbing to it plays it right away', async ({ page }) => {
  await page.goto('/en/components/')
  await expect(page.locator('.film.on')).toHaveCount(2)
  const waiting = page.locator('.catalog-layout li:visible:not(:has(.film.on))')
  const [pointed, focused] = await Promise.all([0, 1].map((at) => waiting.nth(at).getAttribute('data-key')))
  await page.locator(`li[data-key=${pointed}] .tile-link`).hover()
  await expect(page.locator(`li[data-key=${pointed}] .film`)).toHaveClass(/\bon\b/, { timeout: 1500 })
  await page.locator(`li[data-key=${focused}] .tile-link`).focus()
  await expect(page.locator(`li[data-key=${focused}] .film`)).toHaveClass(/\bon\b/, { timeout: 1500 })
})

test('tabbing through the catalog stops at every link and star, never inside a picture', async ({ page }) => {
  // 停着不播，走的是全部静止帧；能滚动的层在静止帧里也在
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/en/components/')
  await page.locator('.catalog-layout .tile-link').first().focus()
  const stops = []
  for (let at = 0; at <= components.length * 2 + 20; at++) {
    const stop = await page.evaluate(() => {
      const focused = document.activeElement
      const card = focused?.closest('.catalog-layout li')
      return card && [card.dataset.key, focused.closest('.film') ? 'picture' : 'control']
    })
    if (!stop) break
    stops.push(stop)
    await page.keyboard.press('Tab')
  }
  expect(stops.filter(([, where]) => where === 'picture')).toEqual([])
  expect(stops).toHaveLength(components.length * 2)
  expect(new Set(stops.map(([key]) => key)).size).toBe(components.length)
})

test('sweeping the pointer across tiles never plays more than three', async ({ page }) => {
  await watch(page)
  // 高一点，一屏里有两排以上可以扫
  await page.setViewportSize({ width: 1280, height: 1200 })
  await page.goto('/en/components/')
  await expect(page.locator('.film.on')).toHaveCount(2)
  const spots = await page.locator('.catalog-layout li:visible .tile-link').evaluateAll((links) => links.map((link) => link.getBoundingClientRect())
    .filter((box) => box.top >= 0 && box.top + 40 < innerHeight).map((box) => [box.left + box.width / 2, box.top + 20]))
  expect(spots.length).toBeGreaterThan(3)
  for (const [x, y] of spots) {
    await page.mouse.move(x, y)
    await page.waitForTimeout(300)
  }
  expect(Math.max(...(await playing(page)).map(([, keys]) => keys.length))).toBe(3)
})

test('a tile stops once it scrolls out of view, even with the keyboard still on it', async ({ page }) => {
  await page.goto('/en/components/')
  const first = page.locator('.catalog-layout li:visible').first()
  const film = page.locator(`li[data-key=${await first.getAttribute('data-key')}] .film`)
  await first.locator('.tile-link').focus()
  await expect(film).toHaveClass(/\bon\b/)
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  // 键盘停着的那格会一圈接一圈地放，停了就是因为滚出去了
  await expect(film).not.toHaveClass(/\bon\b/)
  expect(await moving(page, '.film:not(.on)')).toEqual([])
})

test('tiles pause while the tab is in the background and go on afterwards', async ({ page }) => {
  await page.goto('/en/components/')
  await expect(page.locator('.film.on')).toHaveCount(2)
  const show = (state) => page.evaluate((state) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state })
    document.dispatchEvent(new Event('visibilitychange'))
  }, state)
  await show('hidden')
  await expect(page.locator('.film.on')).toHaveCount(0)
  // 两格先后放完时也会空一下，多等一会儿确认没有下一格补上来
  await page.waitForTimeout(1500)
  await expect(page.locator('.film.on')).toHaveCount(0)
  await show('visible')
  await expect(page.locator('.film.on')).toHaveCount(2)
})

test('a tile that swaps its picture swaps the image, not only the file name', async ({ page }) => {
  await page.goto('/en/components/')
  const card = page.locator('li[data-key=media-viewer]')
  const image = card.locator('.film img').first()
  const first = await image.getAttribute('src')
  await card.locator('.tile-link').focus()
  await expect.poll(() => image.getAttribute('src'), { intervals: [100] }).not.toBe(first)
})

for (const [name, options, prepare] of [
  ['reduced motion', { reducedMotion: 'reduce' }, () => {}],
  ['data saver', {}, () => Object.defineProperty(Navigator.prototype, 'connection', { configurable: true, get: () => ({ saveData: true }) })],
]) test(`${name} keeps every tile still and downloads no motion`, async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, ...options })
  await context.addInitScript(prepare)
  const page = await context.newPage()
  const requested = []
  page.on('request', (request) => requested.push(new URL(request.url()).pathname))
  await watch(page)
  await page.goto('/en/components/')
  const films = new Set(await page.locator('.film').evaluateAll((all) => all.map((film) => film.dataset.film)))
  await page.locator('.catalog-layout li:visible .tile-link').first().hover()
  await page.waitForTimeout(1500)
  expect(films.size).toBeGreaterThan(0)
  expect(requested.filter((path) => films.has(path))).toEqual([])
  expect(await playing(page)).toEqual([])
  // 骨架这类一直在走的动画也要停住，不只是不轮播
  expect(await moving(page)).toEqual([])
  await context.close()
})

test('a tile whose motion fails to download stays still, and plays once it can be fetched', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const motion = /\/media-viewer\.[^/]+\.json$/
  let refused = 0
  await page.route(motion, (route) => { refused++; return route.abort() })
  await page.goto('/en/components/')
  const link = page.locator('li[data-key=media-viewer] .tile-link')
  const film = page.locator('li[data-key=media-viewer] .film')
  await link.focus()
  await expect.poll(() => refused).toBeGreaterThan(0)
  await expect(film).not.toHaveClass(/\bon\b/)
  await page.unroute(motion)
  // 上一次失败可能还没落定，离开再停上去，直到播起来
  await expect(async () => {
    await link.blur()
    await link.focus()
    await expect(film).toHaveClass(/\bon\b/, { timeout: 1000 })
  }).toPass()
  expect(errors).toEqual([])
})

test('on a phone the tiles take turns without a pointer and never widen the page', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  await page.goto('/ja/components/')
  await expect(page.locator('.film.on').first()).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  await context.close()
})
