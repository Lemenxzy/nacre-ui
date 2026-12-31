/** 量组件的示例时共用：把运行时放进一个空白页，按组件、设备和示例切换 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { pages } from '../src/catalog.mjs'

export const site = fileURLToPath(new URL('..', import.meta.url))
const root = process.env.RUNTIME_ROOT ?? join(site, 'public')
export const TALL = 900
/** 内容比这矮就居中，比较前后两张图时位置不变 */
const FLOOR = 320
export const widthOf = (device) => device === 'touch' ? 402 : 1000

/** 要过一遍的组件和设备 */
export const visits = (only) => pages.filter((page) => page.kind === 'component' && (!only.length || only.includes(page.key)))
  .flatMap((page) => (page.device ? [page.device] : ['desktop', 'touch']).map((device) => ({ page, device })))

/** 各开几个页面，把队列里的过一遍。`open` 按参数重开运行时，等它说好了再回来 */
export async function eachVisit({ queue, jobs, lang, each }) {
  const rest = [...queue]
  const browser = await chromium.launch()
  try {
    await Promise.all(Array.from({ length: jobs }, async () => {
      const context = await browser.newContext({ viewport: { width: 1000, height: TALL }, reducedMotion: 'reduce', colorScheme: 'light' })
      await context.route('**/*', (route) => {
        const { pathname } = new URL(route.request().url())
        if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: `<!doctype html><body style="margin:0"><iframe style="display:block;border:0;height:${TALL}px"></iframe><script>addEventListener("message", (event) => { window[event.data.type] = event.data.key })</script>` })
        const file = join(root, pathname.endsWith('/') ? pathname + 'index.html' : pathname)
        return existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404 })
      })
      const tab = await context.newPage()
      await tab.goto('http://nacre.test/')
      const open = async (width, params) => {
        await tab.evaluate(([width, params]) => {
          window['nacre.ready'] = undefined
          const frame = document.querySelector('iframe')
          frame.style.width = width + 'px'
          frame.src = '/runtime/?' + new URLSearchParams({ nacre: '1', scheme: 'light', palette: 'whale', ...params })
        }, [width, { lang, ...params }])
        await tab.waitForFunction(() => window['nacre.ready'], null, { timeout: 30000 })
      }
      const send = (message) => tab.evaluate((data) => document.querySelector('iframe').contentWindow.postMessage(data, location.origin), message)
      for (let visit = rest.shift(); visit; visit = rest.shift()) await each({ ...visit, tab, open, send, frame: tab.frameLocator('iframe') })
      await context.close()
    }))
  } finally { await browser.close() }
}

/** 把每个组件、每种设备的组件页过一遍，`show` 换到一个示例 */
export function eachBench({ only, jobs, lang, width = widthOf, each }) {
  return eachVisit({ queue: visits(only), jobs, lang, each: async ({ page, device, tab, open, send, frame }) => {
    const examples = page.examples.filter((example) => !example.device || example.device === device)
    /** fresh：重开运行时，前一个示例留下的弹层都不在了。hug 只在示例挂上时读，要改就得重开 */
    const show = async (example, fresh = false, { hug = false } = {}) => {
      await tab.evaluate(() => { window['nacre.size'] = undefined })
      if (fresh) await open(width(device), { scene: 'bench', mode: device, component: page.key, example: example.fn, floor: FLOOR, hug: hug ? '1' : '' })
      else await send({ type: 'nacre.example', example: { fn: example.fn, floor: FLOOR, room: 0, reach: 0, hug } })
      await tab.waitForFunction(() => window['nacre.size'], null, { timeout: 10000 }).catch(() => { throw new Error(page.key + '/' + example.fn + ' 没有画出来') })
    }
    await each({ page, device, examples, tab, send, show, frame, open })
  } })
}
