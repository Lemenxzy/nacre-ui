/**
 * 量出每个示例怎么摆，写进 src/rooms.json，组件页的预览按内容排：
 * room、reach 是点开以后要多高，只给会展开的留地方；whole 是舞台按 room 给足的；above 是内容上方给通知栈留的空间；hug 是按内容的宽居中。
 * 把示例里能点的都点一遍，记下弹出来的那一层有多高：居中的对话框、贴底的弹层记它自己的高，菜单这类贴着按钮往下开的记它伸到哪。
 * 加了示例，或改了弹层的大小，重跑：
 *   node scripts/build.mjs --runtime-only && node scripts/rooms.mjs [组件 …]
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pages } from '../src/catalog.mjs'
import { eachBench, site, TALL } from './bench-tab.mjs'

const target = join(site, 'src/rooms.json')
const only = process.argv.slice(2)
/** 一个示例最多点几处。列表、表格里一样的按钮很多，点前几个就够 */
const PRESSES = 6
const found = {}

/** 铺满窗口的（看图）给这么高；再长的菜单、对话框自己会滚，最多也给到这里 */
const fullOf = (device) => device === 'touch' ? MOST : 440
const MOST = 560
/** 菜单的上沿离点的位置这么近：按钮的半个高加空隙 */
const NEAR = 48

/** 点开就是为了一眼看全的：命令的列表、要裁的图。舞台按量到的给足；别的弹层比播放器的 SNUG 还高，就在里面滚 */
const WHOLE = /^(CommandPalette|AvatarCropper)/
/** 手机上整个裁剪框要 714，没点开时空得太多；给到 664，图和缩放条都看得全，下面的小预览滚一下 */
const WHOLE_MOST = 664
/** 通知和按钮之间至少空这么多 */
const CLEAR = 16
/** 四种语气里选一条短通知和两条常驻横幅。批量操作一次就会弹三条。 */
const STACKS = { ToastTones: [1, 2, 3], ToastStacked: [0] }

/** 320 宽的页面去掉两侧边距和边框还剩 286。按四种语言里最高的一组留位，下面不用空出同样的高度。 */
async function stackSpace({ open, frame, device }, fn) {
  let bottom = 0
  for (const lang of ['zh-CN', 'zh-HK', 'en', 'ja-JP']) {
    await open(286, { scene: 'bench', mode: device, component: 'toast', example: fn, lang, floor: TALL })
    const buttons = frame.getByTestId('site-bench-content').getByRole('button')
    for (const index of STACKS[fn]) await buttons.nth(index).press('Enter')
    const last = frame.getByTestId('toast').nth(2)
    const edge = await last.evaluate(async node => {
      await document.fonts.ready
      let y = 0
      for (let i = 0, still = 0; i < 60; i++) {
        await new Promise(requestAnimationFrame)
        const next = node.getBoundingClientRect().bottom
        still = next > 0 && next === y ? still + 1 : 0
        if (still === 3) return next
        y = next
      }
      throw new Error('第三条通知没有停稳')
    })
    bottom = Math.max(bottom, edge)
  }
  return Math.ceil(bottom) + CLEAR
}

/** 第几个能点的按钮在哪。禁用的、被挡住的、在画面外的不点 */
const pressable = (frame, i) => frame.locator('body').evaluate((_, i) => {
  const press = document.querySelectorAll('[role=button], [role=combobox]')[i]
  if (!press || press.getAttribute('aria-disabled') === 'true') return null
  const { left, top, width, height } = press.getBoundingClientRect()
  const point = [left + width / 2, top + height / 2]
  const hit = document.elementFromPoint(...point)
  return hit && press.contains(hit) ? point : null
}, i)

/** 画出来的东西两边各空多少：字按字的边算，别的按有底色、有边的块和图算 */
const marginsOf = (frame) => frame.getByTestId('site-bench-content').evaluate((content) => {
  const room = content.getBoundingClientRect()
  const rects = []
  const walk = document.createTreeWalker(content, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    if (node.nodeType === 3) {
      if (!node.data.trim()) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      rects.push(...range.getClientRects())
      continue
    }
    const style = getComputedStyle(node)
    if (node.matches('img, svg, canvas') || !/^(transparent|rgba\(.*, 0\))$/.test(style.backgroundColor) || style.backgroundImage !== 'none' || style.boxShadow !== 'none' || parseFloat(style.borderTopWidth) || parseFloat(style.borderBottomWidth)) rects.push(node.getBoundingClientRect())
  }
  if (!rects.length) return { left: 0, right: 0, width: 0 }
  const left = Math.min(...rects.map((rect) => rect.left)), right = Math.max(...rects.map((rect) => rect.right))
  return { left: Math.max(0, left - room.left), right: room.right - right, width: right - left }
})
/** 右边比左边多空一截的才按内容的宽居中：两边空得一样多的是示例自己的内边距，照旧铺满；按内容收窄会把里面按比例画的压扁的，也照旧 */
async function hugs(frame, again) {
  const loose = await marginsOf(frame)
  if (loose.right <= loose.left + 8) return false
  await again()
  return (await marginsOf(frame)).width > loose.width - 8
}

/** 点之前记下看得见的元素；点之后才看得见、带投影或本身是弹层角色的就是弹层：有的弹层关着也留在页面里，只是藏着（命令面板）。通知不算 */
const remember = (frame) => frame.locator('body').evaluate(() => {
  window.__seen = (node) => node.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  window.__old = new WeakSet([...document.querySelectorAll('*')].filter(window.__seen))
})
const layers = (frame) => frame.locator('body').evaluate(() => {
  const whole = document.documentElement.clientHeight
  const boxes = []
  let full = false
  for (const node of document.querySelectorAll('*')) {
    if (window.__old.has(node) || !window.__seen(node) || node.closest('[role=status], [role=alert], [aria-live]')) continue
    const style = getComputedStyle(node)
    const { top, bottom, width, height } = node.getBoundingClientRect()
    if (width < 40 || height < 40) continue
    if (height >= whole - 1) full ||= node.matches('[role=dialog]')
    else if (style.boxShadow !== 'none' || node.matches('[role=dialog], [role=alertdialog], [role=menu], [role=listbox]')) boxes.push([top, bottom])
  }
  if (!boxes.length) return full ? 'full' : null
  return { full, top: Math.min(...boxes.map(([top]) => top)), bottom: Math.max(...boxes.map(([, bottom]) => bottom)) }
})

/** 点了以后出来的通知，下沿在哪。写在示例自己里面的提示不算 */
const notice = (frame) => frame.locator('body').evaluate(() => {
  const content = document.querySelector('[data-testid=site-bench-content]')
  const boxes = [...document.querySelectorAll('[role=status], [role=alert], [aria-live]')]
    .filter((node) => !window.__old.has(node) && window.__seen(node) && !content.contains(node)).map((node) => node.getBoundingClientRect())
    .filter(({ width, height }) => width >= 40 && height >= 24)
  return boxes.length ? Math.max(...boxes.map(({ bottom }) => bottom)) : 0
})

await eachBench({ only, jobs: 3, lang: 'zh-CN', async each({ page, device, examples, tab, show, frame, open }) {
  let fresh = true
  for (const example of examples) {
    await show(example, fresh)
    fresh = false
    await tab.waitForTimeout(120)
    const hug = await hugs(frame, () => show(example, true, { hug: true }))
    if (page.key === 'toast' && STACKS[example.fn]) {
      const above = await stackSpace({ open, frame, device }, example.fn)
      ;((found[page.key] ??= {})[device] ??= {})[example.fn] = { above, ...hug && { hug } }
      fresh = true
      continue
    }
    let room = 0
    let reach = 0
    for (let i = 0; i < PRESSES; i++) {
      await remember(frame)
      const point = await pressable(frame, i)
      if (!point) continue
      await tab.mouse.click(...point)
      // 机器忙的时候弹层出得慢，多看几眼；停下来再量
      for (let look = 0; look < 4 && !await layers(frame); look++) await tab.waitForTimeout(80)
      await tab.waitForTimeout(150)
      const layer = await layers(frame)
      // 通知从上面下来，不能盖住刚点的按钮：鼠标停在通知上它就不收
      const note = layer ? 0 : await notice(frame)
      if (note) {
        const { height } = await frame.getByTestId('site-bench-content').boundingBox()
        room = Math.max(room, Math.ceil(2 * (note + CLEAR) + height))
        if (process.env.VERBOSE) console.log(page.key, device, example.fn, i, '通知', note)
        await show(example, true)
        await tab.waitForTimeout(120)
      }
      if (!layer) continue
      let how = '铺满'
      const box = layer === 'full' ? null : layer
      const content = await frame.getByTestId('site-bench-content').evaluate((node) => { const { top, height } = node.getBoundingClientRect(); return { top, height } })
      if (box && !box.full && box.top > point[1] && box.top < point[1] + NEAR) {
        // 菜单紧挨着点的那一处往下开：从内容的上沿算起，上下各留 24
        how = '往下'
        reach = Math.max(reach, Math.min(Math.ceil(box.bottom - content.top), MOST - 48))
        room = Math.max(room, reach + 48)
      } else if (box && !box.full && box.top < point[1] && box.bottom < point[1] + NEAR) {
        // 往上开的：内容居中，上面要放得下它伸出去的那一截，下面空得一样多
        how = '往上'
        room = Math.max(room, Math.ceil(2 * (Math.max(0, content.top - box.top) + 24) + content.height))
      } else if (box) {
        // 居中的、贴着边停靠的，只看自己多高
        how = '居中或停靠'
        room = Math.max(room, Math.ceil(box.bottom - box.top) + 80)
      }
      if (layer === 'full' || box.full) room = Math.max(room, fullOf(device))
      if (process.env.VERBOSE) console.log(page.key, device, example.fn, i, how, JSON.stringify(layer))
      await tab.keyboard.press('Escape')
      await tab.waitForTimeout(200)
      if (await layers(frame)) { await show(example, true); await tab.waitForTimeout(120) }
    }
    if (room || hug) ((found[page.key] ??= {})[device] ??= {})[example.fn] = { ...room && { room: Math.min(room, WHOLE.test(example.fn) ? WHOLE_MOST : MOST) }, ...room && WHOLE.test(example.fn) && { whole: true }, ...reach && { reach }, ...hug && { hug } }
  }
} })

const previous = only.length && existsSync(target) ? JSON.parse(readFileSync(target, 'utf8')) : {}
for (const key of only) delete previous[key]
const merged = { ...previous, ...found }
writeFileSync(target, JSON.stringify(Object.fromEntries(pages.filter((page) => merged[page.key]).map((page) => [page.key, merged[page.key]])), null, 1) + '\n')
console.log(`量了 ${Object.keys(found).length} 个组件，写进 src/rooms.json`)
