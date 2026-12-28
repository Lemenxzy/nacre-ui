// covers: StatCardGroup
import { expect, open, test } from 'nsh/test'

test('StatCardGroup：整排放得下时副指标横排；有一张放不下就整排竖排。两种排法下两项的卡底下都不空一行', async () => {
  const app = await open('./fixtures/stat-card-group.tsx', { platform: 'macos', colorScheme: 'light', width: 1000, height: 700 })
  await app.waitFor('id:wide-b3')
  await app.waitUntil(() => app.layout('id:wide-a1')!.y === app.layout('id:wide-a2')!.y)
  const bottom = (id: string) => {
    const box = app.layout(`id:${id}`)!
    return box.y + box.height
  }
  // 宽的一排：横排，两张卡的副指标在同一行，底边对齐，卡等高
  expect(app.layout('id:wide-b1')!.y).toBe(app.layout('id:wide-b3')!.y)
  expect(app.layout('id:wide-a1')!.y).toBe(app.layout('id:wide-b1')!.y)
  expect(bottom('wide-a2')).toBe(bottom('wide-b3'))
  // 窄的一排：三项的卡放不下，两张卡都竖排（两项的那张不单独横排）
  expect(app.layout('id:narrow-b2')!.y).toBeGreaterThan(app.layout('id:narrow-b1')!.y)
  expect(app.layout('id:narrow-a2')!.y).toBeGreaterThan(app.layout('id:narrow-a1')!.y)
  // 竖排时两项的卡把两行分到上下两端：首行对着旁边的第一行，末行对着旁边的第三行，底下不空
  expect(app.layout('id:narrow-a1')!.y).toBe(app.layout('id:narrow-b1')!.y)
  expect(app.layout('id:narrow-a2')!.y).toBe(app.layout('id:narrow-b3')!.y)
})

test('StatCardGroup variant="joined"：一个面板分格，两格等高，副指标的横线在同一高度', async () => {
  const app = await open('./fixtures/stat-card-group.tsx', { platform: 'macos', width: 1000, height: 900 })
  await app.waitFor('id:joined-a')
  const a = app.layout('id:joined-a')!
  const b = app.layout('id:joined-b')!
  const group = app.layout('id:joined')!
  expect(a.height).toBe(b.height)
  // 格子裁在面板描边里面那层；第一格的左边线在这层外面，不会和面板的描边叠成两遍
  const cells = app.layout('id:joined-cells')!
  expect([cells.x, cells.width]).toEqual([group.x + 1, group.width - 2])
  expect(a.x).toBe(cells.x - 1)
  // 两格紧挨（共用一根竖线），合起来铺满面板（左右各 1pt 边）
  expect(Math.abs(b.x - (a.x + a.width) + 1)).toBeLessThan(1)
  expect(Math.abs(a.width + b.width - 1 - (group.width - 2))).toBeLessThan(1.5)
  // 副指标第一项的顶在同一高度（横线连成一条）
  expect(app.layout('id:joined-a1')!.y).toBe(app.layout('id:joined-b1')!.y)
})

test('StatCard tray：迷你图在数字和环比右边、贴着格的右内边，底边和环比一起落在横线上方同一处', async () => {
  const app = await open('./fixtures/stat-card-group.tsx', { platform: 'macos', width: 1000, height: 900 })
  await app.waitFor('id:joined-spark')
  const card = app.layout('id:joined-a')!
  const spark = app.layout('id:joined-spark')!
  const value = app.layout('id:joined-a >> text:128')!
  expect(spark.x).toBeGreaterThan(value.x + value.width)
  // 右缘对着副指标的值（同一条内边线）
  const extra = app.layout('id:joined-a2')!
  expect(spark.x + spark.width).toBe(extra.x + extra.width)
  // 环比固定在数字下面一行，迷你图不压在「较昨日」上
  const caption = app.layout('id:joined-a >> text:较昨日')!
  expect(caption.y).toBeGreaterThan(value.y + value.height - 1)
  expect(spark.x).toBeGreaterThan(caption.x + caption.width)
  expect(spark.y + spark.height).toBeLessThanOrEqual(caption.y + caption.height + 4)
  expect(spark.y).toBeGreaterThan(card.y)
})

test('StatCard tray：格太窄放不下数字、环比和迷你图时不画迷你图，环比整行不被截', async () => {
  const app = await open('./fixtures/stat-card-group.tsx', { platform: 'macos', width: 1000, height: 1200 })
  await app.waitFor('id:tight-a')
  expect(app.shows('id:joined-spark')).toBe(true)
  expect(app.shows('id:tight-spark')).toBe(false)
  const cell = app.layout('id:tight-a')!
  const caption = app.layout('id:tight-a >> text:较昨日')!
  expect(caption.x + caption.width).toBeLessThanOrEqual(cell.x + cell.width)
})
