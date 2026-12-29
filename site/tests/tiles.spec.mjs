import { fileURLToPath } from 'node:url'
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

test('a ring that fills up keeps its centre: only the arc moves', async ({ page }) => {
  await page.goto('/en/components/')
  for (const key of ['charts', 'progress-ring']) {
    await page.locator(`li[data-key=${key}] .tile-link`).focus()
    await expect(page.locator(`li[data-key=${key}] .film`)).toHaveClass(/\bon\b/)
    // 逐帧取弧线上的三个点反推圆心；两帧之间靠补间画出来的样子也算在内
    const rings = await page.evaluate(async (key) => {
      const film = document.querySelector(`li[data-key=${key}] .film`)
      const centre = (path) => {
        const length = path.getTotalLength()
        if (length < 8) return
        const [a, b, c] = [0, .4, .8].map((at) => path.getPointAtLength(length * at))
        const square = (p) => p.x * p.x + p.y * p.y
        const double = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y))
        return [(square(a) * (b.y - c.y) + square(b) * (c.y - a.y) + square(c) * (a.y - b.y)) / double, (square(a) * (c.x - b.x) + square(b) * (a.x - c.x) + square(c) * (b.x - a.x)) / double]
      }
      const seen = {}
      for (const end = performance.now() + 5000; performance.now() < end;) {
        await new Promise(requestAnimationFrame)
        // 只看一笔画成的弧（进度环）：占比环的一段由内外两条弧围成，按长度取的点不在同一个圆上
        ;[...film.querySelectorAll('path[stroke]')].filter((path) => /^M[^MLCZ]*A[^MLCZ]*$/.test(path.getAttribute('d'))).forEach((path, at) => {
          const found = centre(path)
          if (!found) return
          const ring = seen[at] ??= { shapes: new Set(), x: [], y: [] }
          ring.shapes.add(path.getAttribute('d'))
          ring.x.push(found[0])
          ring.y.push(found[1])
        })
      }
      const spread = (list) => Math.max(...list) - Math.min(...list)
      return Object.values(seen).map(({ shapes, x, y }) => ({ shapes: shapes.size, drift: Math.max(spread(x), spread(y)) }))
    }, key)
    expect(Math.max(...rings.map((ring) => ring.shapes)), `${key} 的弧线在走`).toBeGreaterThan(10)
    expect(Math.max(...rings.map((ring) => ring.drift)), `${key} 的圆心`).toBeLessThan(.2)
  }
})

test('no window width squeezes a tile below what the recorder checks against', async ({ page }) => {
  for (const lang of ['zh-cn', 'en']) {
    await page.goto(`/${lang}/playground/`)
    for (const width of [1024, 1152, 1280, 1366, 1440, 1512, 1728, 1920, 2560]) {
      await page.setViewportSize({ width, height: 900 })
      const narrowest = await page.locator('.catalog-layout li:visible .tile-stage').evaluateAll((all) => Math.min(...all.map((stage) => stage.getBoundingClientRect().width)))
      expect(narrowest, `${lang} ${width}`).toBeGreaterThanOrEqual(320)
    }
  }
})

test('the recorder reports what sticks out of a card, and nothing else', async ({ page }) => {
  await page.setViewportSize({ width: 480, height: 240 })
  await page.addInitScript({ path: fileURLToPath(new URL('../scripts/tile-probe.js', import.meta.url)) })
  // 录制脚本只在播放器那一层 iframe 里起作用
  await page.route('**/probe*', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><body style="margin:0">' + (route.request().url().endsWith('scene=tile')
    ? '<div class="nsh-root" style="position:relative;width:480px;height:240px"></div>' : '<iframe src="/probe?scene=tile" style="display:block;border:0;width:480px;height:240px"></iframe>') }))
  await page.goto('/probe')
  const frame = page.frame({ url: /scene=tile$/ })
  const card = (style, inside) => `<div style="position:absolute;left:100px;top:40px;width:280px;height:160px;background:#fff;${style}">${inside}</div>`
  const box = (left, top, width, height, more = '') => `<div style="position:absolute;left:${left}px;top:${top}px;width:${width}px;height:${height}px;background:#eee;${more}"></div>`
  const stray = (html) => frame.evaluate(async (html) => {
    document.querySelector('.nsh-root').innerHTML = html
    return (await window.__tile.rest()).stray
  }, html)
  expect(await stray(card('', box(12, 12, 250, 24)))).toEqual([])
  expect(await stray(card('', box(210, 12, 80, 24)))).toEqual([expect.stringContaining('右边多出 10 像素')])
  expect(await stray(card('', '<div style="position:absolute;right:-10px;top:12px;white-space:nowrap">Priority Priority</div>'))).toEqual([expect.stringMatching(/Priority.*右边多出/)])
  // 卡片自己裁掉的、套在外面一圈的，都不算伸出去
  expect(await stray(card('overflow:hidden', box(210, 12, 80, 24)))).toEqual([])
  expect(await stray(card('', box(-3, -3, 286, 166, 'background:none;border:2px solid blue')))).toEqual([])
  expect(await stray('<div style="position:absolute;left:70px;top:40px;width:340px;height:160px;background:#fff"></div>')).toEqual([expect.stringContaining('太宽')])
})
