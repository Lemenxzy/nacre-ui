// covers: StatCard, StatCardGroup
import { expect, open, test } from './app'
import { inkOf, readPng } from './png'
import { headlessTest, stride, windowTest } from './window'

// 组件标准 6.12：指标卡的大数字放不下先降一档，同一组一起降，不一上来就出省略号
const page = (uiScale = 1) => open('./fixtures/stat-card-fit.tsx', { platform: 'macos', width: 1000 * uiScale, height: 620 * uiScale, host: {}, uiScale })
type Page = Awaited<ReturnType<typeof page>>
const LARGE = 30
const SMALL = 20
/** 大数用的字号 */
const size = (app: Page, id: string) => app.spanStyle(`id:${id} >> text:${app.texts(`id:${id}`)[0]}`).fontSize
const at = async (app: Page, width: number) => {
  await app.host.send('width', width)
  await app.wait(40)
}

test('大数字：放得下是 30 号，放不下降到 20；同一组里有一张要降，整组一起降。卡不变高，数字的中线不动', async () => {
  const app = await page()
  await app.waitFor('id:one-value')
  const sizes = () => ['one-value', 'a-value', 'b-value'].map((id) => size(app, id))
  const boxes = () => ['one', 'a', 'b', 'c', 'one-value', 'a-value', 'b-value', 'c-skeleton'].map((id) => {
    const box = app.layout(`id:${id}`)!
    return [id, box.y, box.height]
  })
  const before = boxes()
  expect(sizes()).toEqual([LARGE, LARGE, LARGE])
  // 环比原来就在数字下面一行时再比，免得把它折行也算进来
  await at(app, 560)
  const wide = boxes()
  await at(app, 480)
  expect(sizes()).toEqual([SMALL, SMALL, SMALL])
  expect(boxes()).toEqual(wide)
  // 换成短的数，整组回到 30
  await at(app, 900)
  expect(boxes()).toEqual(before)
  await at(app, 480)
  await app.host.send('value', '1,284')
  await app.wait(40)
  expect(sizes()).toEqual([LARGE, LARGE, LARGE])
})

test('大数字：一点点变窄再变宽，同一个宽度用的是同一档，不来回跳', async () => {
  const app = await page()
  await app.waitFor('id:one-value')
  const step = stride(22)
  const widths = Array.from({ length: Math.floor(640 / step) + 1 }, (_, i) => 900 - i * step)
  const seen = async (list: number[]) => {
    const out: string[] = []
    for (const w of list) {
      await at(app, w)
      out.push([w, size(app, 'one-value'), size(app, 'a-value'), size(app, 'ta-value'), app.shows('id:spark'), app.shows('id:spark-b')].join())
    }
    return out
  }
  const down = await seen(widths)
  const up = (await seen([...widths].reverse())).reverse()
  expect(up).toEqual(down)
  // 只降一次，不会窄一点反而又变大
  for (const column of [1, 2, 3]) {
    const steps = down.map((line) => line.split(',')[column]!).filter((h, i, all) => h !== all[i - 1])
    expect([column, steps]).toEqual([column, [String(LARGE), String(SMALL)]])
  }
})

headlessTest('大数字：差不到半点也算放不下，不拿省略号凑合', async () => {
  // 放大一倍来排，宽度才差得出半点，和两倍的屏幕一样
  const app = await page(2)
  await app.waitFor('id:one-value')
  // 单放的那张宽是 width / 3，上下两截的那张是一半：`step` 是卡变窄四分之一点
  for (const [id, step] of [['one-value', 0.75], ['ta-value', 0.5]] as const) {
    /** 每一档见过的宽：完整的只有一种宽，缺了一点就会多出一种 */
    const widths = new Map<number, Set<number>>()
    const look = async (w: number) => {
      await at(app, w)
      const now = size(app, id)
      widths.set(now, (widths.get(now) ?? new Set()).add(app.layout(`id:${id}`)!.width))
      return now === LARGE * 2
    }
    // 对半找刚好放得下的那一格（真窗口和无头的字不一样宽，不写死），再一格一格走过去
    let fits = 900
    let cut = 400
    while (fits - cut > step) {
      const mid = (fits + cut) / 2
      if (await look(mid)) fits = mid
      else cut = mid
    }
    for (let i = -8; i <= 8; i++) await look(fits - i * step)
    expect([id, widths.size, widths.get(LARGE * 2)?.size, widths.get(SMALL * 2)?.size]).toEqual([id, 2, 1, 1])
  }
})

// 报上来的宽是对齐到像素的：真正能画的还差四分之一点，报的已经是「放得下」。量宽看不出来，比画出来的墨。
// 要从窄往宽走：换成大的那一刻才按眼下的宽排字；从宽往窄走时框没变，画着的还是原来那个完整的
windowTest('大数字：差四分之一点放不下时已经换成小的，画出来的都是完整的（真窗口）', async () => {
  const app = await page()
  await app.waitFor('id:one-value')
  const box = (id: string) => app.layout(`id:${id}`)!
  const ink = async () => {
    const shot = readPng(await app.window('main').screenshot())
    return inkOf(shot, box('one-value'), shot.width / 1000)
  }
  for (const value of ['12,345,678', '99.97%', '1,234.6 万']) {
    await app.host.send('value', value)
    await at(app, 900)
    const whole = await ink()
    /** 刚好放得下大的那一档时卡多宽：左右内边距一样。单放的那张宽是 width / 3 */
    const full = box('one-value').width + 2 * (box('one-value').x - box('one').x)
    await at(app, (full - 8) * 3)
    expect([value, size(app, 'one-value')]).toEqual([value, SMALL])
    const small = await ink()
    for (const gap of [-0.24, 2]) {
      await at(app, (full + gap) * 3)
      const large = size(app, 'one-value') === LARGE
      expect([value, gap, large || gap < 0, (await ink()) / (large ? whole : small) > 0.97]).toEqual([value, gap, true, true])
    }
  }
})

test('大数字：带着整排一起降的那张卡撤走，剩下的回到 30', async () => {
  const app = await page()
  await app.waitFor('id:one-value')
  await at(app, 480)
  expect(size(app, 'b-value')).toBe(SMALL)
  await app.host.send('first', false)
  await app.wait(40)
  expect([app.shows('id:a'), size(app, 'b-value')]).toEqual([false, LARGE])
  await app.host.send('first', true)
  await app.wait(40)
  expect(size(app, 'b-value')).toBe(SMALL)
})

test('大数字：上下两截的卡先收起迷你图，数字还放不下才降；降了也不把迷你图放回来', async () => {
  const app = await page()
  await app.waitFor('id:ta-value')
  const seen: string[] = []
  for (let w = 900; w >= 250; w -= stride(10)) {
    await at(app, w)
    const now = `${app.shows('id:spark') ? '有图' : '没图'} ${size(app, 'ta-value')}`
    if (now !== seen.at(-1)) seen.push(now)
  }
  expect(seen).toEqual([`有图 ${LARGE}`, `没图 ${LARGE}`, `没图 ${SMALL}`])
})

test('大数字：读屏一直念全数；值写成缩写时念的、悬停看的是 fullValue', async () => {
  const app = await page()
  await app.waitFor('id:one-value')
  for (const w of [900, 480, 200]) {
    await at(app, w)
    expect(app.accessibility('id:one')?.label).toBe('接待量 12,345,678')
  }
  expect(app.accessibility('id:short')?.label).toBe('接待量 12,345,678')
  // 别的卡换成短的数，屏幕上的全数只可能来自提示
  await app.host.send('value', '1,284')
  await app.waitUntil(() => !app.shows('text:12,345,678'))
  await app.hover('id:short-value')
  await app.waitFor('text:12,345,678')
})
