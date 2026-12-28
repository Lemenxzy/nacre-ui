// covers: LineChart, Sparkline, DonutChart, ProgressRing, ChartLegend
import { expect, open, test } from 'nsh/test'
import { axisTop, monotoneControls, niceMax, segments } from '../../src/chartKit'
import { openPage } from './gallery'
import { shotOf } from './shotOf'
import { separatedTextContent } from 'nacre-ui/testing'

test('纵轴上限取 1 / 2 / 2.5 / 5 × 10ⁿ；全 0 时给 1，不除以 0', () => {
  expect(niceMax(31)).toBe(50)
  expect(niceMax(18)).toBe(20)
  expect(niceMax(220)).toBe(250)
  expect(niceMax(0)).toBe(1)
})

test('整数序列的中间刻度也是整数（没有 0.5 个会话）；带小数的序列照 niceMax', () => {
  expect(axisTop([0, 1, 0])).toBe(2)
  expect(axisTop([0, 0])).toBe(2)
  expect(axisTop([2, 1])).toBe(2)
  expect(axisTop([3, 4])).toBe(6)
  expect(axisTop([5])).toBe(6)
  expect(axisTop([31])).toBe(50)
  expect(axisTop([25])).toBe(50)
  expect(axisTop([21])).toBe(50)
  expect(axisTop([250])).toBe(250)
  expect(axisTop([0.4, 0.8])).toBe(1)
})

test('缺数据处断开成几段，不连成 0', () => {
  expect(segments([1, 2, null, 4]).map((run) => run.map((p) => p.index))).toEqual([[0, 1], [3]])
  expect(segments([null, null])).toEqual([])
})

test('平滑曲线不越过数据点：峰值处的控制点不高于峰', () => {
  const points = [{ x: 0, y: 50 }, { x: 10, y: 10 }, { x: 20, y: 50 }]
  for (const c of monotoneControls(points)) {
    expect(c.c1.y).toBeGreaterThanOrEqual(10)
    expect(c.c2.y).toBeGreaterThanOrEqual(10)
  }
})

test('折线图：整张图读出每一格；指向中间那一格时读数换成它，移开回到今日合计', async () => {
  const app = await openPage('line-chart')
  await app.waitFor('id:line-usage')
  const node = app.accessibility('id:line-usage')!
  expect(node.label).toContain('今日会话量：08:00 4 个会话；09:00 9 个会话')
  expect(app.texts()).toContain('今日 125 个会话')
  // 当前格（14:00）的标签总显示
  expect(app.texts()).toContain('14:00')
  // 13 格的正中是第 7 格（14:00）
  await app.hover('id:line-usage-plot')
  await app.waitFor(`text:${separatedTextContent(['14:00', '31 个会话'])}`)
  await app.hover('id:line-readout')
  await app.waitFor('text:今日 125 个会话')
  // 现在是 14:00，后面还没到：读屏和读数都说没有，不念出还没发生的数
  expect(node.label).toContain('15:00 还没有数据')
})

test('两条线对比：多于一条线时出图例；读屏和读数说的就是画出来的数', async () => {
  const app = await openPage('line-chart')
  await app.waitFor('id:line-compare')
  expect(app.texts()).toContain('上周同日')
  const label = app.accessibility('id:line-compare')!.label
  expect(label).toContain('16:00 今日 19，上周同日 17')
  expect(label).toContain('20:00 今日 还没有数据，上周同日 4')
  expect(label).toContain('13:00 今日 25，上周同日 没有数据')
})

test('迷你趋势线、环形图、进度环：读屏名带上数值', async () => {
  const spark = await openPage('sparkline')
  await spark.waitFor('id:spark-chats')
  expect(spark.accessibility('id:spark-wait')!.label).toBe('平均等待 42s')
  const donut = await openPage('donut-chart')
  await donut.waitFor('id:donut-usage-plot')
  const plot = donut.accessibility('id:donut-usage-plot')!
  expect([plot.label, plot.value]).toEqual(['渠道分布：3 段，用方向键逐段读', 'App 62；网页 23；WhatsApp 15'])
  expect(donut.texts()).toContain('62%')
  const ring = await openPage('progress-ring')
  await ring.waitFor('id:ring-usage')
  expect(ring.accessibility('id:ring-usage')!.label).toBe('解决率 82%')
})

test('图表页截图（浅色、深色）', async () => {
  for (const scheme of ['light', 'dark'] as const) {
    for (const [page, id, name] of [['line-chart', 'line-usage', 'line-charts'], ['donut-chart', 'donut-usage', 'donut']] as const) {
      const app = await openPage(page, { colorScheme: scheme })
      await app.waitFor(`id:${id}`)
      await app.wait(900)
      await shotOf(app, `.nsh/shots/${name}-${scheme}.png`)
    }
  }
}, 120000)

test('ChartLegend: one row per category, share and count line up in columns', async () => {
  const app = await openPage('donut-chart')
  await app.waitFor('id:donut-legend')
  expect(app.accessibility('id:donut-legend-app')?.label).toBe('App 62% 62')
  const rows = ['app', 'web', 'wa'].map((key) => app.layout(`id:donut-legend-${key}`)!)
  // 三行同宽、上下排，图例在环的右边
  expect(new Set(rows.map((r) => r.width)).size).toBe(1)
  expect(rows[1].y).toBeGreaterThan(rows[0].y)
  const donut = app.layout('id:donut-usage')!
  expect(rows[0].x).toBeGreaterThan(donut.x + donut.width)
})

test('环形图：指着哪一段就报哪一段，圆心和环外不算', async () => {
  const app = await open('./fixtures/chart-hover.tsx', { platform: 'macos', width: 480, height: 420 })
  await app.waitFor('id:donut')
  for (const [spot, read] of [['app', 'App'], ['web', '网页'], ['wa', 'WhatsApp'], ['middle', '没指着'], ['app', 'App']]) {
    await app.hover(`id:spot-${spot}`)
    await app.waitFor(`text:${read}`)
  }
  await app.hover('id:read')
  await app.waitFor('text:没指着')
})
