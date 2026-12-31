/**
 * 组件目录的小画面：用播放器跑真组件，逐步录下网页元素的变化，生成 src/tiles/。
 * 页面上只放这些片段，不下载运行时。组件或画面改了，重新构建就跟着变。
 */
import { createHash } from 'node:crypto'
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { Films, lookOf } from './tile-film.mjs'

const site = fileURLToPath(new URL('..', import.meta.url))
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp' }
const palettes = ['whale', 'neutral', 'olo', 'amber']
// 配色的选择器和 tokens.generated.css 同一套写法：没有 data-theme 是深色，默认配色挂在裸 :root 上
export const themes = palettes.flatMap((palette) => ['light', 'dark'].map((scheme) => {
  const own = `:root[data-palette='${palette}']`
  const side = scheme === 'light' ? "[data-theme='light']" : ":not([data-theme='light'])"
  return { palette, scheme, selector: own + side + (palette === 'whale' ? scheme === 'light' ? `,:root:not([data-palette])[data-theme='light']` : `,:root:not([data-palette])` + side : '') }
}))

/**
 * 有意伸出底下那一块的画法，如气泡的小三角、头像的角标、写在按钮里往下展开的弹层。按格子一处一处列：
 * at 是最近的 testID，side 是 左 / 右 / 上 / 下 / 两边 / 裁掉，都照报错里写的抄；max 是最多多出几个像素；why 写为什么这样是对的。
 * @type {Record<string, { at: string, side: string, max: number, why: string }[]>}
 */
export const ALLOWED = {}

/** 放行的每一处都要写全。返回写得不对的 */
export function badAllowances(allowed, keys) {
  return Object.entries(allowed).flatMap(([key, list]) => [
    ...keys.includes(key) ? [] : [`${key}：没有这一格`],
    ...list.flatMap((rule, i) => {
      const lacks = [!rule.at && 'at', !['左', '右', '上', '下', '两边', '裁掉'].includes(rule.side) && 'side', !(rule.max > 0) && 'max', !rule.why?.trim() && '原因 why'].filter(Boolean)
      return lacks.length ? [`${key} 第 ${i + 1} 处：没有写 ${lacks.join('、')}`] : []
    }),
  ])
}

function stampOf(langs) {
  const hash = createHash('sha256').update(langs.join())
  const add = (dir) => { for (const entry of readdirSync(dir, { withFileTypes: true })) { const path = join(dir, entry.name); if (entry.isDirectory()) add(path); else hash.update(entry.name).update(readFileSync(path)) } }
  add(join(site, 'public/runtime'))
  for (const name of ['scripts/tiles.mjs', 'scripts/tile-film.mjs', 'scripts/tile-probe.js', 'src/tile-path.ts']) hash.update(readFileSync(join(site, name)))
  return hash.digest('hex')
}

export async function recordTiles({ langs, out = join(site, 'src/tiles'), only, jobs = 6 }) {
  const root = join(site, 'public')
  // 录一遍要半分钟以上：运行时和录制脚本都没变就不重录
  const stamp = stampOf(langs)
  const mark = join(out, 'stamp.txt')
  if (!only && existsSync(mark) && readFileSync(mark, 'utf8') === stamp) return { keys: [], langs }
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://x').pathname
    if (url === '/desktop' || url === '/touch') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(`<!doctype html><body style="margin:0"><iframe style="border:0;width:${url === '/touch' ? 320 : 480}px;height:${url === '/touch' ? 224 : 240}px;display:block" src="/runtime/?nacre=1&scene=tile&mode=${url.slice(1)}&component=button&lang=zh-CN&scheme=light&palette=whale"></iframe>`) }
    const file = join(root, url.endsWith('/') ? url + 'index.html' : url)
    if (!existsSync(file) || !statSync(file).isFile()) { res.writeHead(404); return res.end() }
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' })
    createReadStream(file).pipe(res)
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  const origin = `http://127.0.0.1:${server.address().port}`
  const browser = await chromium.launch()
  try {
    const start = async (mode) => {
      // 各开一个上下文：同一个上下文里的页面共用一个进程，会互相抢主线程
      const context = await browser.newContext({ viewport: { width: 480, height: 240 }, colorScheme: 'light', deviceScaleFactor: 1 })
      await context.addInitScript(readFileSync(join(site, 'scripts/tile-probe.js'), 'utf8'))
      const page = await context.newPage()
      await page.goto(origin + '/' + mode)
      const frame = await (await page.waitForSelector('iframe')).contentFrame()
      await frame.waitForFunction(() => window.__tiles && document.querySelector('[data-testid=tile-0]'), null, { timeout: 30000 })
        .catch(async () => { throw new Error('播放器没有起来：' + await frame.evaluate(() => document.querySelector('#status')?.textContent.slice(0, 300))) })
      // 先点一下：没碰过鼠标时引擎当成键盘操作，弹层一开就画焦点环
      await page.mouse.click(1, 1)
      return { page, frame }
    }
    const raw = new Map()
    let scenes
    const queues = {}
    // 手机组件在电脑的窗口里画不对，单独留一个窗口按手机录
    await Promise.all(Array.from({ length: jobs }, async (_, i) => {
      const mode = i ? 'desktop' : 'touch'
      const { page, frame } = await start(mode)
      // 只有手势才能做出来的样子（左滑一行），用真的拖动
      const drag = async ([from, to, y]) => {
        await page.mouse.move(from, y)
        await page.mouse.down()
        for (let i = 1; i <= 14; i++) { await page.mouse.move(from + (to - from) * (1 - (1 - i / 14) ** 2), y); await page.waitForTimeout(16) }
        await page.mouse.up()
      }
      scenes ??= await frame.evaluate(() => window.__tiles)
      const bad = badAllowances(ALLOWED, Object.keys(scenes))
      if (bad.length) throw new Error('tiles.mjs 的 ALLOWED 写得不对：\n' + bad.join('\n'))
      const queue = queues[mode] ??= Object.keys(scenes).filter((key) => (!only || only.includes(key)) && scenes[key].touch === (mode === 'touch'))
      const colors = async () => {
        const list = []
        for (const { palette, scheme } of themes.slice(1)) list.push(await frame.evaluate(([p, s]) => window.__tile.theme(p, s), [palette, scheme]))
        await frame.evaluate(() => window.__tile.theme('whale', 'light'))
        return list
      }
      let turn = 0
      for (let key = queue.shift(); key; key = queue.shift()) {
        const { steps, poster: from, drags = [] } = scenes[key]
        const count = steps.length
        // 换八套配色最费时间，长相录过的步骤和语言不再录
        const seen = new Set()
        const themesOf = async (snapshot) => {
          const look = lookOf(snapshot)
          return seen.size === seen.add(look).size ? [] : colors()
        }
        const record = async (lang) => {
          let poster = await frame.evaluate((args) => window.__tile.open(...args), [key, lang, from, ++turn])
          if (drags[from]) { await drag(drags[from]); poster = await frame.evaluate(() => window.__tile.rest()) }
          // 这些场景的图标首次切换后才挂载动效容器。先演完一圈，再从同一实例录制完整循环。
          if (['choice-chip', 'description-list', 'icon-button', 'table'].includes(key)) {
            for (let i = 1; i <= count; i++) {
              const step = (from + i) % count
              const take = await frame.evaluate(([step, ms]) => window.__tile.step(step, ms, false), [step, steps[step]])
              if (step === from) poster = take.settled
            }
          }
          const posterThemes = await themesOf(poster)
          const takes = []
          for (let i = 1; i <= count && count > 1; i++) {
            const step = (from + i) % count
            const [take] = await Promise.all([
              frame.evaluate((args) => window.__tile.step(...args), [step, steps[step], !!drags[step]]),
              drags[step] && drag(drags[step]).then(() => frame.evaluate(() => window.__tile.release())),
            ])
            takes.push({ step, ...take, themes: await themesOf(take.settled) })
          }
          return { poster, posterThemes, steps: takes, css: await frame.evaluate(() => window.__tile.css()) }
        }
        let trial = new Films(themes, ALLOWED)
        for (const lang of langs) for (let tries = 1; tries <= 3; tries++) {
          const film = await record(lang)
          raw.set(lang + '/' + key, film)
          // 机器忙的时候偶尔漏掉一段过渡，放完一圈回不到开头。这种马上重录，三次都不行才算真有问题
          const known = trial.problems.length
          trial.add(lang, key, film, scenes[key])
          if (trial.problems.length === known) break
          // 全部录完才报错要等好几分钟，先说一声
          if (tries === 3) console.error('录不对：' + trial.problems.at(-1))
          if (lang === langs[0]) { trial = new Films(themes, ALLOWED); seen.clear() }
        }
      }
    }))
    const keys = Object.keys(scenes).filter((key) => !only || only.includes(key))
    const films = new Films(themes, ALLOWED)
    for (const lang of langs) for (const key of keys) films.add(lang, key, raw.get(lang + '/' + key), scenes[key])
    rmSync(out, { recursive: true, force: true })
    mkdirSync(out, { recursive: true })
    writeFileSync(join(out, 'tiles.css'), films.css())
    // 静止帧在构建时写进页面，动作一格一个文件，露出来了再取
    for (const lang of langs) {
      const all = Object.entries(films.films[lang])
      writeFileSync(join(out, lang + '.still.json'), JSON.stringify(Object.fromEntries(all.map(([key, { html }]) => [key, html]))))
      mkdirSync(join(out, lang))
      for (const [key, { html, ...film }] of all) if (film.patches.length) writeFileSync(join(out, lang, key + '.json'), JSON.stringify(film))
    }
    // 有问题也先写出来，方便看是哪一帧；不留 stamp，下次照样重录
    if (films.problems.length) throw new Error('格子录制有问题：\n' + [...new Set(films.problems)].join('\n'))
    if (!only) writeFileSync(mark, stamp)
    return { keys, langs }
  } finally {
    await browser.close()
    server.close()
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : undefined
  const from = Date.now()
  const { keys, langs } = await recordTiles({ langs: (process.argv[3] ?? 'zh-CN,en,ja-JP,zh-HK').split(','), only })
  console.log(`录制 ${keys.length} 格 × ${langs.length} 种语言，用时 ${Math.round((Date.now() - from) / 1000)} 秒`)
}
