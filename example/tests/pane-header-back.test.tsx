// covers: PaneHeader
import { expect, open, test } from './app'
import { inkOf, readPng } from './png'
import { headlessTest, stride, windowTest } from './window'

// 组件标准 6.13：「返回」旁边的上一层名字不出省略号。放得下写全，放不下写「返回」，再放不下只留箭头
const page = (uiScale = 1) => open('./fixtures/pane-header-back.tsx', { platform: 'macos', width: 700 * uiScale, height: 420 * uiScale, host: {}, uiScale })
type Page = Awaited<ReturnType<typeof page>>
const LABEL = '上一次的会话记录'
/** `t` 的标题后面有编号，`e` 的次要信息是元素，`c` 的标题区是自定义的，`n` 只有标题 */
const ROWS = ['t', 'e', 'c', 'n'] as const
const said = (app: Page, id: string) => app.texts(`id:${id}-return`).join('')
const at = async (app: Page, width: number) => {
  await app.host.send('width', width)
  await app.wait(40)
}
/** 从宽往窄，第一个写成 `word` 的宽度，停在那里。真窗口和无头的字不一样宽，不写死 */
const until = async (app: Page, id: string, word: string) => {
  for (let w = 420; w >= 100; w -= stride(10)) {
    await at(app, w)
    if (said(app, id) === word) return w
  }
  throw new Error(`${id} 没有写成「${word}」的宽度`)
}

test('带字的返回：变窄时先写全名，再写「返回」，再只留箭头；变宽时照原样回来', async () => {
  const app = await page()
  await app.waitFor('id:t-return')
  const step = stride(8)
  const widths = Array.from({ length: Math.floor(320 / step) + 1 }, (_, i) => 420 - i * step)
  const seen = async (list: number[]) => {
    const out: string[][] = []
    for (const w of list) {
      await at(app, w)
      out.push(ROWS.map((id) => said(app, id)))
    }
    return out
  }
  const down = await seen(widths)
  const up = (await seen([...widths].reverse())).reverse()
  const steps = (list: string[]) => list.filter((word, i) => word !== list[i - 1])
  ROWS.forEach((id, row) => {
    expect([id, steps(down.map((line) => line[row]!))]).toEqual([id, [LABEL, '返回', '']])
    expect([id, steps(up.map((line) => line[row]!))]).toEqual([id, [LABEL, '返回', '']])
    // 同一个宽度，从宽往窄和从窄往宽写的一样；只有刚好卡在门槛上的那一格可以差
    expect(down.filter((line, i) => line[row] !== up[i]![row]).length).toBeLessThanOrEqual(2)
  })
})

headlessTest('带字的返回：写出来的都是完整的，差不到半点也换成短的', async () => {
  // 放大一倍来排，宽度才差得出半点，和两倍的屏幕一样
  const app = await page(2)
  await app.waitFor('id:n-return')
  // 标题长到把它挤着，先到头的是排得下多宽，不是 45% 的上限
  await app.host.send('title', '通话详情和这位客户近三十天的记录')
  /** 每种写法见过的宽：完整的只有一种宽，缺了一点就会多出一种 */
  const widths = new Map<string, Set<number>>()
  const look = async (w: number) => {
    await at(app, w)
    const word = said(app, 'n')
    widths.set(word, (widths.get(word) ?? new Set()).add(app.layout('id:n-return')!.width))
    return word
  }
  for (const [word, wide, narrow] of [[LABEL, 480, 160], ['返回', 480, 100]] as const) {
    // 对半找门槛：不窄于 fits 的写得下它（或更长的），窄到 cut 就换短的
    let fits: number = wide
    let cut: number = narrow
    while (fits - cut > 0.25) {
      const mid = Math.round((fits + cut) * 2) / 4
      const now = await look(mid)
      if (now === LABEL || now === word) fits = mid
      else cut = mid
    }
    // 四分之一点一格走过门槛，两个方向都走
    for (let d = 2; d >= -2; d -= 0.25) await look(fits + d)
    for (let d = -2; d <= 2; d += 0.25) await look(fits + d)
  }
  expect([widths.size, ...[LABEL, '返回', ''].map((word) => widths.get(word)?.size)]).toEqual([3, 1, 1, 1])
})

// 报上来的宽是对齐到像素的：真正能写的还差四分之一点，报的已经是「写得下」。量宽看不出来，比画出来的墨。
// 名字要在那个宽度上现换一次：一直写着没动的不会重排，画着的还是原来那个完整的
windowTest('带字的返回：差四分之一点写不下时已经换成短的，画出来的都是完整的（真窗口）', async () => {
  const app = await page()
  await app.waitFor('id:n-return')
  const box = (id: string) => app.layout(`id:${id}`)!
  const ink = async () => {
    const shot = readPng(await app.window('main').screenshot())
    return inkOf(shot, box('n-return'), shot.width / 700)
  }
  // 标题长到把它挤着，先到头的是排得下多宽，不是 45% 的上限
  const TITLE = '通话详情和这位客户近三十天的记录'
  const titled = async (title: string) => {
    await app.host.send('title', title)
    await app.wait(40)
    return box('n-title').x + box('n-title').width
  }
  await at(app, 420)
  /** 标题后面空着多宽：标题长到顶头时，到哪里为止 */
  const spare = (await titled(TITLE.repeat(3))) - (await titled(TITLE))
  /** 写着这几个字、地方足够时有多少墨 */
  const whole = new Map([[LABEL, await ink()]])
  await until(app, 'n', '返回')
  whole.set('返回', await ink())
  const named = async (label: string) => {
    await app.host.send('label', label)
    await app.wait(40)
  }
  for (const gap of [2, -0.1, -0.24, -0.4]) {
    await at(app, 420 - spare + gap)
    await named('会话')
    await named(LABEL)
    const word = said(app, 'n')
    expect([gap, word === LABEL || gap < 0, (await ink()) / (whole.get(word) ?? Infinity) > 0.97]).toEqual([gap, true, true])
  }
})

test('带字的返回：切换语言后按新的字重新挑', async () => {
  const app = await page()
  await app.waitFor('id:t-return')
  await until(app, 't', '返回')
  await app.host.send('english')
  await app.wait(40)
  expect(said(app, 't')).toBe('Back')
  expect(app.accessibility('id:t-return')?.label).toBe(LABEL)
})

test('带字的返回：换成短的写法以后标题不截断，右边的关闭钮不动', async () => {
  const app = await page()
  await app.waitFor('id:t-return')
  const box = (id: string) => app.layout(`id:${id}`)!
  const natural = box('t-title').width
  for (const w of [420, 260, 215, 190]) {
    await at(app, w)
    expect([w, box('t-title').width]).toEqual([w, natural])
    // 左缘一直离栏边 8，标题离返回钮 8，关闭钮离右缘 8
    expect([w, box('t-return').x - box('t-bar').x]).toEqual([w, 8])
    expect([w, Math.round(box('t-title').x - box('t-return').x - box('t-return').width)]).toEqual([w, 8])
    expect([w, Math.round(box('t-bar').x + box('t-bar').width - box('t-close').x - box('t-close').width)]).toEqual([w, 8])
  }
})

test('带字的返回：读屏名一直是全名；没写全时悬停给全名，写全了不弹一样的', async () => {
  const app = await page()
  await app.waitFor('id:t-return')
  const tips = () => app.texts().filter((word) => word === LABEL).length
  for (const word of [LABEL, '返回', '']) {
    await until(app, 't', word)
    expect(app.accessibility('id:t-return')?.label).toBe(LABEL)
    const before = tips()
    await app.hover('id:t-return')
    await app.wait(1200)
    expect([word, tips() - before]).toEqual([word, word === LABEL ? 0 : 1])
    await app.hover('id:pressed')
    await app.wait(400)
  }
})

test('带字的返回：换写法的那一下键盘焦点还在上面，回车照样返回', async () => {
  const app = await page()
  await app.waitFor('id:t-return')
  await app.keyboard.press('tab')
  for (const [w, times] of [[200, '1'], [130, '2'], [420, '3']] as const) {
    await at(app, w)
    await app.keyboard.press('enter')
    expect(app.texts('id:pressed')).toEqual([times])
  }
})

test('带字的返回：名字短的在同样的宽度写得全；换了名字重新量', async () => {
  const app = await page()
  await app.waitFor('id:t-return')
  await until(app, 't', '返回')
  await app.host.send('label', '通话')
  await app.wait(40)
  expect(said(app, 't')).toBe('通话')
  await app.host.send('label', LABEL)
  await app.wait(40)
  expect(said(app, 't')).toBe('返回')
})
