/**
 * 查示例里有没有内容被切掉、伸出去，四种语言各过一遍：
 *   node scripts/clipped.mjs [--docs] [--lang en] [--width 680] [组件 …]
 * 不带 --docs 查组件页的示例；带上查文档页顶上那块预览，再报出比单独放着时窄了一大截的示例。
 * 先 node scripts/build.mjs --runtime-only
 */
import { parseArgs } from 'node:util'
import { cuts } from './cuts.mjs'
import { eachBench, eachVisit, visits } from './bench-tab.mjs'

const { values, positionals: only } = parseArgs({ allowPositionals: true, options: { docs: { type: 'boolean' }, lang: { type: 'string' }, width: { type: 'string' }, jobs: { type: 'string', default: '4' } } })
const jobs = Number(values.jobs)
const langs = values.lang ? [values.lang] : ['zh-CN', 'en', 'ja-JP', 'zh-HK']
/** 1024 宽的窗口里带右栏的舞台、390 宽的手机：各自最窄的一种 */
const width = (device) => device === 'touch' ? 356 : Number(values.width ?? 680)
const found = []
const add = (page, device, lang, fn, list) => { for (const item of list) found.push(`${page.key}/${fn}  ${device} ${lang}  ${item.side} ${item.by}  「${item.text}」  ${item.at}`) }

for (const lang of langs) {
  if (!values.docs) await eachBench({ only, jobs, lang, width, async each({ page, device, examples, tab, show, frame }) {
    let fresh = true
    for (const example of examples) {
      await show(example, fresh)
      fresh = false
      await tab.waitForTimeout(80)
      add(page, device, lang, example.fn, await frame.locator('body').evaluate(cuts))
    }
  } })
  else await eachVisit({ queue: visits(only), jobs, lang, async each({ page, device, tab, open, send, frame }) {
    const room = device === 'touch' ? 402 : Number(values.width ?? 720)
    const examples = page.examples.filter((example) => !example.device || example.device === device)
    await open(room, { scene: 'doc', mode: device, component: page.key })
    await tab.waitForTimeout(150)
    const widths = {}
    for (const example of examples) {
      const tile = frame.getByTestId(`site-${page.key}-tile-${example.fn}`)
      add(page, device, lang, example.fn, await tile.evaluate(cuts))
      widths[example.fn] = await tile.evaluate((node) => Math.round(node.lastElementChild.getBoundingClientRect().width))
    }
    // 单独放着时多宽：组件页的内容撑满整行，写了 w-full 的就是这一行的宽
    await open(room, { scene: 'bench', mode: device, component: page.key })
    for (const example of examples) {
      await send({ type: 'nacre.example', example: { fn: example.fn, floor: 0, room: 0, reach: 0, hug: false } })
      const alone = await frame.getByTestId(`site-${page.key}-bench-${example.fn}`).getByTestId('site-bench-content').evaluate((node) => Math.round(node.firstElementChild?.getBoundingClientRect().width ?? 0))
      if (widths[example.fn] < alone * .92) found.push(`${page.key}/${example.fn}  ${device} ${lang}  预览里宽 ${widths[example.fn]}，单独放着宽 ${alone}`)
    }
  } })
}
console.log(found.sort().join('\n') || '没有')
