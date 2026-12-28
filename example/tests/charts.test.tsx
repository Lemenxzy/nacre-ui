// covers: ColumnChart, BarList, StatStrip
import { expect, open, test } from 'nsh/test'
import { axisLabels } from '../../src/chartKit'
import { openPage } from './gallery'
import { shotOf } from './shotOf'
import { separatedTextContent } from 'nacre-ui/testing'

/** 按格子均分排标签，返回写出来的那几格和各自的左右边 */
const place = (count: number, width: number, size: number, current?: number) => {
  const axis = axisLabels({ count, width, center: (i) => ((i + 0.5) * width) / count, size: () => size, current })
  return [...axis.shown].map((i) => ({ i, left: axis.left(i), right: axis.left(i) + size }))
}

test('标签隔格：放得下全标，放不下按 2 / 3 / 4 / 6 / 8 / 12 隔格', () => {
  expect(place(10, 440, 32).length).toBe(10)
  expect(place(24, 440, 32).map((l) => l.i)).toEqual([0, 3, 6, 9, 12, 15, 18, 21])
  expect(place(1, 440, 32)).toEqual([{ i: 0, left: 204, right: 236 }])
  expect(place(0, 440, 32)).toEqual([])
})

test('多宽、多少格都一样：写出来的标签两两至少隔 4，头尾不出图，当前格总写', () => {
  let checked = 0
  for (let count = 2; count <= 60; count++) {
    for (const width of [120, 240, 297, 440, 800]) {
      for (const current of [undefined, 0, 1, Math.floor(count / 2), count - 2, count - 1]) {
        const shown = place(count, width, 33, current)
        for (const [k, label] of shown.entries()) {
          expect(label.left).toBeGreaterThanOrEqual(0)
          expect(label.right).toBeLessThanOrEqual(width)
          if (k > 0) expect(label.left - shown[k - 1].right).toBeGreaterThanOrEqual(4)
        }
        if (current !== undefined) expect(shown.some((l) => l.i === current)).toBe(true)
        checked += shown.length
      }
    }
  }
  expect(checked).toBeGreaterThan(5000)
})

test('柱图：整张图读出每一格；当前格的标签总显示；指向一格时读数换成那一格、移开回到最忙', async () => {
  const app = await openPage('column-chart')
  await app.waitFor('id:column-usage')
  const node = app.accessibility('id:column-usage')!
  expect(node.role).toBe('text')
  expect(node.label).toContain('会话趋势：09:00 6 个会话；10:00 14 个会话')
  expect(node.label).toContain('14:00 27 个会话')
  expect(app.texts()).toContain(separatedTextContent(['最忙 14:00', '27 个会话']))
  // 当前格（16:00）的标签总显示
  expect(app.texts()).toContain('16:00')
  await app.hover('id:column-usage-column-2')
  await app.waitFor(`text:${separatedTextContent(['11:00', '22 个会话'])}`)
  expect(app.texts()).not.toContain(separatedTextContent(['最忙 14:00', '27 个会话']))
})

test('柱图换数据：同一格不重建，柱子换高度', async () => {
  const app = await openPage('column-chart')
  await app.waitFor('id:column-usage')
  const before = app.accessibility('id:column-usage')!.label
  await app.press('id:column-shuffle')
  await app.wait(400)
  expect(app.accessibility('id:column-usage')!.label).not.toBe(before)
  expect(app.layout('id:column-usage-column-0')).not.toBeNull()
})

test('30 天的柱图：画出来的日期两两至少隔 4，指着一天时读数换成那一天', async () => {
  const app = await openPage('column-chart')
  await app.waitFor('id:column-daily')
  const shown = Array.from({ length: 30 }, (_, i) => i).filter((i) => app.viewStyle(`id:column-daily-label-${i}`)!.effectiveOpacity > 0)
  expect(shown.length).toBeGreaterThan(5)
  const boxes = shown.map((i) => app.layout(`id:column-daily-label-${i}`)!)
  boxes.slice(1).forEach((box, k) => expect(box.x - boxes[k].x - boxes[k].width).toBeGreaterThanOrEqual(4))
  await app.hover('id:column-daily-column-4')
  await app.waitFor(`text:${separatedTextContent(['11-05', '46 个会话'])}`)
})

test('指着一格、一行时只淡图形：标签、名称和数值不变淡', async () => {
  const columns = await openPage('column-chart')
  await columns.waitFor('id:column-usage')
  const bars = await openPage('bar-list')
  await bars.waitFor('id:bar-5')
  const opacity = (app: typeof bars, id: string) => Math.round(app.viewStyle(`id:${id}`)!.effectiveOpacity * 100) / 100
  await columns.hover('id:column-usage-column-2')
  await columns.wait(300)
  expect(opacity(columns, 'column-usage-column-3')).toBe(0.4)
  expect(opacity(columns, 'column-usage-column-2')).toBe(1)
  expect(opacity(columns, 'column-usage-label-3')).toBe(1)
  await bars.hover('id:bar-4')
  await bars.wait(300)
  // 两个图淡到同一档
  expect(opacity(bars, 'bar-5-bar')).toBe(0.4)
  expect(opacity(bars, 'bar-4-bar')).toBe(1)
  expect(opacity(bars, 'bar-5')).toBe(1)
  expect(bars.texts()).toContain(separatedTextContent(['满意', '7 条评价']))
})

test('只有一格：柱子不铺满整张图，标签在它正下方', async () => {
  const app = await open('./fixtures/chart-single.tsx', { platform: 'macos', width: 760, height: 400 })
  await app.waitFor('id:one')
  const chart = app.layout('id:one')!
  const bar = app.layout('id:one-column-0-bar')!
  const label = app.layout('id:one-label-0')!
  expect(bar.width).toBe(64)
  const middle = chart.x + chart.width / 2
  expect(Math.abs(bar.x + bar.width / 2 - middle)).toBeLessThan(0.6)
  expect(Math.abs(label.x + label.width / 2 - middle)).toBeLessThan(0.6)
  // 折线图只有一个点，标签也在正中
  const line = app.layout('id:one-line-label-0')!
  const plot = app.layout('id:one-line-plot')!
  expect(Math.abs(line.x + line.width / 2 - plot.x - plot.width / 2)).toBeLessThan(0.6)
  // 一格都没有时读屏说没有数据，不是只剩一个冒号
  expect(app.accessibility('id:none')!.label).toBe('会话量：没有数据')
})

test('横条：每行一个读屏元素，名称、数值、尾列都读出来', async () => {
  const app = await openPage('bar-list')
  await app.waitFor('id:bar-5')
  expect(app.accessibility('id:bar-5')?.label).toBe('非常满意 53.8% 14')
  expect(app.accessibility('id:bar-2')?.label).toBe('不满意 7.7% 2')
})

test('统计横条：每项读出标签与值，行尾放动作', async () => {
  const app = await openPage('stat-card')
  await app.waitFor('id:strip-usage')
  expect(app.accessibility('id:strip-first')?.label).toBe('首次在线 09:02')
  await app.waitFor('text:去回复')
})

test('可点的统计横条：格子是按钮、平分整行，按下去处理那个数', async () => {
  const app = await openPage('stat-card')
  await app.waitFor('id:strip-press')
  expect(app.accessibility('id:strip-press-pending')?.role).toBe('button')
  const strip = app.layout('id:strip-press')!
  const first = app.layout('id:strip-press-chatting')!
  const last = app.layout('id:strip-press-comments')!
  // 三格平分：最后一格的右缘接近横条右缘，不全挤在左边
  expect(last.x + last.width).toBeGreaterThan(strip.x + strip.width - 40)
  expect(Math.abs(first.width - last.width)).toBeLessThan(2)
  await app.press('id:strip-press-pending')
  await app.waitFor('text:打开了：待办会话')
})

test('行内统计横条：默认按小号控件留行高，size="xs" 行高随字、放得进卡片标题行', async () => {
  const app = await openPage('stat-card')
  await app.waitFor('id:strip-inline-small')
  expect(app.accessibility('id:strip-small-first')?.label).toBe('首次上线 08:12')
  const body = app.layout('id:strip-inline-body')!
  const small = app.layout('id:strip-inline-small')!
  // 默认档留足小号控件的 28；xs 不撑这一档，否则放进标题行会把整行撑高
  expect(body.height).toBeGreaterThanOrEqual(28)
  expect(small.height).toBeLessThan(body.height)
  expect(small.height).toBeLessThanOrEqual(18)
})

test('图表总览：去掉一类，剩下几类的颜色不变', async () => {
  const app = await openPage('charts')
  await app.waitFor('id:charts-shared-toggle')
  expect(app.accessibility('id:charts-shared-ring')!.label).toBe('渠道占比：App 278；网页 165；电话 103；邮件 61')
  await app.press('id:charts-shared-toggle')
  await app.waitFor('text:加回网页')
  expect(app.accessibility('id:charts-shared-ring')!.label).toBe('渠道占比：App 278；电话 103；邮件 61')
})

test('图表截图：浅色与深色', async () => {
  for (const scheme of ['light', 'dark'] as const) {
    const app = await openPage('charts', { colorScheme: scheme })
    await app.waitFor('id:charts-kinds')
    await app.wait(500)
    await shotOf(app, `.nsh/shots/charts-${scheme}.png`)
    const strip = await openPage('stat-card', { colorScheme: scheme })
    await strip.waitFor('id:strip-usage')
    await shotOf(strip, `.nsh/shots/stat-strip-${scheme}.png`)
  }
}, 120000)
