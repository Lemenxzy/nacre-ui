// covers: LineChart, ColumnChart, BarList, DonutChart, Sparkline
import { expect, open, test } from 'nsh/test'
import { chartFill, chartFillClass, chartHue, chartLine, chartLineClass } from '../../src/chartKit'
import { LINE_STRIDE, curveHeights, curveStops, lineCoords, lineShape, refitLines } from '../../src/chartMotion'

const start = async (hover: string) => {
  const app = await open('./fixtures/chart-changes.tsx', { platform: 'macos', width: 760, height: 760, clock: { time: 1000 } })
  await app.wait(900)
  await app.press('id:shorter')
  await app.hover(hover)
  const read = (id: string) => app.texts().find((t) => t.startsWith(id))
  return { app, read }
}

test('折线、柱图：格数变少后，读数换成指针下面的那一格', async () => {
  for (const [name, target, before, after] of [['折线', 'id:line-plot', '丁', '乙'], ['柱图', 'id:column-column-6', '庚', '丙']]) {
    const { app, read } = await start(target)
    expect(read(name)).toBe(`${name}：${before}`)
    await app.wait(1200)
    expect(read(name)).toBe(`${name}：${after}`)
  }
})

test('柱图：指着的那一格换了，淡下去的是其余的格；移出后全部恢复', async () => {
  const { app, read } = await start('id:column-column-6')
  await app.wait(1500)
  const opacity = () => [0, 1, 2].map((i) => Math.round(app.viewStyle(`id:column-column-${i}`)!.effectiveOpacity * 10) / 10)
  expect(opacity()).toEqual([0.4, 0.4, 1])
  await app.hover('id:shorter')
  await app.wait(300)
  expect(read('柱图')).toBe('柱图：没有指着')
  expect(opacity()).toEqual([1, 1, 1])
})

test('横条：指针下面没有行了就取消指向，不会整列都淡着', async () => {
  const { app, read } = await start('id:bar-6')
  expect(read('横条')).toBe('横条：庚')
  await app.wait(300)
  expect(app.viewStyle('id:bar-0-bar')!.effectiveOpacity).toBeLessThan(0.5)
  await app.wait(1200)
  expect(read('横条')).toBe('横条：没有指着')
  expect(app.viewStyle('id:bar-0-bar')!.effectiveOpacity).toBe(1)
})

const heights = (coords: number[]) => coords.filter((_, i) => i % LINE_STRIDE === 0)

test('缺数据的格坐标在两侧的连线上，补上数据时线不从 0 升上来；实测的 0 照旧', () => {
  expect(heights(lineCoords([1, null, 0.5, 0], true))).toEqual([1, 0.75, 0.5, 0])
  expect(heights(lineCoords([null, 0.4, null], true))).toEqual([0.4, 0.4, 0.4])
})

const line = (key: string, values: (number | null)[], labels = values.map((_, i) => String(i))) => lineShape([{ key, heights: values }], labels, false)

test('换数据时从旧线的形状出发：格数变了按横向位置取旧高度，新加的线直接到位', () => {
  const old = line('a', [0, 0.5, 1])
  const next = lineShape([{ key: 'a', heights: [1, 1, 1, 1, 1] }, { key: 'b', heights: [0.2, 0.2, 0.2, 0.2, 0.2] }], ['0', '1', '2', '3', '4'], false)
  expect(heights(refitLines(old.to, old.meta, next).from)).toEqual([0, 0.25, 0.5, 0.75, 1, 0.2, 0.2, 0.2, 0.2, 0.2])
  // 原来一个数都没有的线：没有旧形状，补上数据时不从 0 升上来
  const empty = line('a', [null, null])
  const filled = line('a', [1, 1])
  expect(refitLines(empty.to, empty.meta, filled).from).toEqual(filled.to)
})

test('缩成一格：从同一个标签原来的高度出发；原来没有这一格就直接到位', () => {
  const old = line('a', [0, 0.95, 0], ['甲', '乙', '丙'])
  const start = (label: string, value: number, from = old) => heights(refitLines(from.to, from.meta, line('a', [value], [label])).from)
  expect(start('乙', 0.95)).toEqual([0.95])
  expect(start('乙', 0.5)).toEqual([0.95])
  expect(start('丁', 0.5)).toEqual([0.5])
  // 那一格原来缺数据：连线上的高度不是它的数
  expect(start('乙', 0.5, line('a', [0, null, 0.2], ['甲', '乙', '丙']))).toEqual([0.5])
})

test('换成另一条线、补上缺的格：数恰好一样也要重新对位，不接着别人没走完的路', () => {
  const a = line('a', [0.95, 0.95, 0.95])
  const b = line('b', [0.95, 0.95, 0.95])
  expect(b.to).toEqual(a.to)
  expect(b.id).not.toBe(a.id)
  expect(line('a', [0.95, null, 0.95]).id).not.toBe(a.id)
  // 甲刚走到一半就换成乙：乙直接画在自己的位置
  expect(refitLines(a.to.map(() => 0.3), a.meta, b).from).toEqual(b.to)
})

test('悬停点沿着画出来的曲线走：停靠点落在同一条贝塞尔曲线上', () => {
  const values = [0.1, 0.9, 0.4, 0.4, 0]
  const coords = lineCoords(values, true)
  const stops = curveStops(values.length)
  const path = curveHeights(coords, 0, values.length)
  expect(path.length).toBe(stops.length)
  values.forEach((v, i) => expect(path[i * 4]).toBe(v))
  expect(stops[4]).toBe(250)
  // 单调的一段里不会超出两端
  for (const y of path.slice(0, 5)) expect(y >= 0.1 && y <= 0.9).toBe(true)
  expect(curveHeights(lineCoords([0.7], true), 0, 1)).toEqual([0.7])
})

test('淡一档在画布上是半透明的，和图例的点同一档', () => {
  expect(chartFill({ tone: 'brand', soft: true })).toMatch(/^rgba\(.*,0\.4\)$/)
  expect(chartFill({ tone: 'brand', soft: true })).not.toBe(chartFill({ tone: 'brand' }))
  expect(chartFillClass({ tone: 'brand', soft: true })).toBe('bg-chart-brand/40')
})

test('陪衬的灰：单独的一条线用深的，旁边写着数值的面用浅的，图例跟着各自的图', () => {
  expect(chartLine({ tone: 'neutral' })).not.toBe(chartFill({ tone: 'neutral' }))
  expect(chartLineClass({ tone: 'neutral' })).toBe('bg-control-border')
  expect(chartFillClass({ tone: 'neutral' })).toBe('bg-chart-neutral')
})

test('颜色：给了系列色就不看语义色；旧写法和新写法是同一个颜色', () => {
  expect(chartHue({ tone: 'warning', series: 3 })).toEqual({ hue: 3, soft: false })
  expect(chartHue({ tone: 'brand-soft' })).toEqual(chartHue({ tone: 'brand', soft: true }))
  expect(chartHue({ tone: 'soft' })).toEqual(chartHue({ tone: 'brand', soft: true }))
  expect(chartHue({ tone: 'chart-4' })).toEqual(chartHue({ series: 4 }))
  expect(chartHue({ tone: 'muted' })).toEqual(chartHue({ tone: 'neutral', soft: true }))
  expect(chartHue({}, 'neutral').hue).toBe('neutral')
})
