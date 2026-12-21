// covers: ColumnChart, BarList, StatStrip
import { expect, test } from 'nsh/test'
import { columnLabelStep } from 'nacre-ui'
import { openPage } from './gallery'
import { shotOf } from './shotOf'
import { separatedTextContent } from 'nacre-ui/testing'

test('标签隔格：放得下全标，放不下按 2 / 3 / 4 / 6 / 8 / 12 隔格', () => {
  expect(columnLabelStep(10, 440)).toBe(1)
  expect(columnLabelStep(24, 440)).toBe(3)
  expect(columnLabelStep(30, 300)).toBe(4)
  expect(columnLabelStep(1, 0)).toBe(1)
})

test('柱图：整张图读出每一格；当前格的标签总显示；指向一格时读数换成那一格、移开回到最忙', async () => {
  const app = await openPage('charts')
  await app.waitFor('id:column-usage')
  const node = app.accessibility('id:column-usage')!
  expect(node.role).toBe('text')
  expect(node.label).toContain('会话趋势：09:00 6个会话；10:00 14个会话')
  expect(node.label).toContain('14:00 27个会话')
  expect(app.texts()).toContain(separatedTextContent(['最忙 14:00', '27个会话']))
  // 当前格（16:00）的标签总显示
  expect(app.texts()).toContain('16:00')
  await app.hover('id:column-usage-column-2')
  await app.waitFor(`text:${separatedTextContent(['11:00', '22个会话'])}`)
  expect(app.texts()).not.toContain(separatedTextContent(['最忙 14:00', '27个会话']))
})

test('柱图换数据：同一格不重建，柱子换高度', async () => {
  const app = await openPage('charts')
  await app.waitFor('id:column-usage')
  const before = app.accessibility('id:column-usage')!.label
  await app.press('id:column-shuffle')
  await app.wait(400)
  expect(app.accessibility('id:column-usage')!.label).not.toBe(before)
  expect(app.layout('id:column-usage-column-0')).not.toBeNull()
})

test('横条：每行一个读屏元素，名称、数值、尾列都读出来', async () => {
  const app = await openPage('charts')
  await app.waitFor('id:bar-5')
  expect(app.accessibility('id:bar-5')?.label).toBe('非常满意 61.5% 8')
  expect(app.accessibility('id:bar-2')?.label).toBe('不满意 7.7% 1')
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

test('行内统计横条：默认按小号控件留行高，size="small" 行高随字、放得进卡片标题行', async () => {
  const app = await openPage('stat-card')
  await app.waitFor('id:strip-inline-small')
  expect(app.accessibility('id:strip-small-first')?.label).toBe('首次上线 08:12')
  const body = app.layout('id:strip-inline-body')!
  const small = app.layout('id:strip-inline-small')!
  // 默认档留足小号控件的 28；small 不撑这一档，否则放进标题行会把整行撑高
  expect(body.height).toBeGreaterThanOrEqual(28)
  expect(small.height).toBeLessThan(body.height)
  expect(small.height).toBeLessThanOrEqual(18)
})

test('图表截图：浅色与深色', async () => {
  for (const scheme of ['light', 'dark'] as const) {
    const app = await openPage('charts', { colorScheme: scheme })
    await app.waitFor('id:bar-1')
    await app.wait(500)
    await shotOf(app, `.nsh/shots/charts-${scheme}.png`)
    const strip = await openPage('stat-card', { colorScheme: scheme })
    await strip.waitFor('id:strip-usage')
    await shotOf(strip, `.nsh/shots/stat-strip-${scheme}.png`)
  }
}, 120000)
