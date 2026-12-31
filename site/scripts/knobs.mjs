/**
 * 量出每个示例跟着哪几个调整项变，写进 src/knobs.json：组件页只放看得出变化的滑条。
 * 每个滑条推到最小和最大各截一张，和默认的那张逐像素比。加了组件、示例，或改了控件用的尺寸变量，重跑：
 *   node scripts/build.mjs --runtime-only && node scripts/knobs.mjs [组件 …]
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { controlCompanions, structureTokens, touchStructureTokens } from '../../src/style.ts'
import { pages } from '../src/catalog.mjs'
import { KNOBS } from '../src/knobs.ts'
import { TALL, eachBench, site, widthOf } from './bench-tab.mjs'

const target = join(site, 'src/knobs.json')
const only = process.argv.slice(2)
/** 每个颜色分量差这么多以内的不算：浅灰按钮和它的底只差几级 */
const FAINT = 2
/** 至少这么多个像素变了才算看得出来：一个小按钮的四个角大约变这么多 */
const VISIBLE = 24

const themeOf = (device, changes = {}) => {
  const defaults = device === 'touch' ? touchStructureTokens() : structureTokens()
  const theme = Object.fromEntries(KNOBS.map(({ token }) => [token, changes[token] ?? parseInt(defaults[token])]))
  return { ...Object.fromEntries(Object.entries(theme).map(([token, value]) => [token, value + 'px'])),
    ...controlCompanions('sm', device === 'touch', theme['r-control-sm'], theme['field-px-sm']) }
}

const differ = (a, b, noise) => {
  let count = 0
  for (let i = 0; i < Math.min(a.length, b.length); i += 3) {
    if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) <= FAINT) continue
    if (noise?.mark) noise.mark.add(i)
    else if (!noise?.has(i)) count++
  }
  return count
}

async function measureOnce({ page, device, tab, send, show }, example, fresh) {
  await show(example, fresh)
  await send({ type: 'nacre.tokens', theme: themeOf(device) })
  const scrolled = await tab.evaluate(async () => {
    const doc = document.querySelector('iframe')?.contentDocument ?? document
    await doc.fonts.ready
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    return Array.from(doc.querySelectorAll('*')).some((node) => node.scrollTop || node.scrollLeft)
  })
  // 刚恢复滚动位置时，画面看似静止，滑块却还在。等 scrollbar.ts 的停留和淡出结束再比。
  if (scrolled) await tab.waitForTimeout(1200 + 300)
  let tall = 0
  const noise = new Set()
  // 同一轮只截有内容的那一截。滑条让画面变矮时，底下空出来的地方也要比。
  const shot = async () => {
    const height = await tab.evaluate(async () => {
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
      return window['nacre.size'] ?? 0
    })
    tall = Math.max(tall, Math.min(TALL, Math.max(320, height)))
    const png = await tab.screenshot({ clip: { x: 0, y: 0, width: widthOf(device), height: tall } })
    return sharp(png).removeAlpha().raw().toBuffer()
  }
  // 连续三张画面一致再取样。默认画面里一直在动的部分（转圈、呼吸）
  // 只用最后三张来标记。控件变大后，动的范围也可能变大。
  const settled = async (baseline = false) => {
    let first = await shot()
    let second = await shot()
    for (let left = 9; left >= 0; left--) {
      const last = await shot()
      if (first.length === last.length) {
        if (differ(first, last, noise) < VISIBLE && differ(second, last, noise) < VISIBLE) return last
        if (left === 0 && (baseline || noise.size > 0)) {
          differ(first, last, { mark: noise })
          differ(second, last, { mark: noise })
          return last
        }
      }
      first = second
      second = last
    }
  }
  const base = await settled(true)
  if (!base) return
  const effective = []
  for (const { token, min, max, touchMin } of KNOBS) {
    let most = 0
    for (const value of [device === 'touch' ? touchMin ?? min : min, max]) {
      await send({ type: 'nacre.tokens', theme: themeOf(device, { [token]: value }) })
      const current = await settled()
      if (!current) return
      most = Math.max(most, differ(base, current, noise))
      if (most >= VISIBLE) break
    }
    if (process.env.VERBOSE) console.log(page.key, device, example.fn, token, most, 'noise', noise.size)
    if (most >= VISIBLE) effective.push(token)
  }
  return effective
}

/** 每轮从默认值开始，连续两轮量出相同的滑条才写入。 */
export async function measureKnobs(bench, example) {
  let previous
  for (let round = 0; round < 4; round++) {
    const result = await measureOnce(bench, example, round > 0 || example === bench.examples[0])
    if (result && result.join() === previous?.join()) return result
    previous = result
  }
  throw new Error(`${bench.page.key}/${example.fn} (${bench.device}) 量了四次仍不稳定，未更新 knobs.json`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const found = {}
  await eachBench({ only, jobs: 3, lang: 'en', async each(bench) {
    const { page, device, examples } = bench
    const results = {}
    for (const example of examples) results[example.fn] = await measureKnobs(bench, example)
    ;(found[page.key] ??= {})[device] = results
  } })

  const previous = only.length && existsSync(target) ? JSON.parse(readFileSync(target, 'utf8')) : {}
  const merged = { ...previous, ...found }
  const ordered = Object.fromEntries(pages.filter((page) => merged[page.key]).map((page) => [page.key, merged[page.key]]))
  writeFileSync(target, JSON.stringify(ordered, null, 1) + '\n')
  console.log(`量了 ${Object.keys(found).length} 个组件，写进 src/knobs.json`)
}
