// covers: ComboChart, ChartFrame, DonutChart
// 图表和浮层一起用：Esc、方向键和焦点各归各的
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'

const fixture = async () => {
  const app = await open('./fixtures/chart-overlay.tsx', { platform: 'macos', width: 760, height: 720 })
  await app.waitFor('id:card-plot')
  await app.wait(900)
  return app
}
const spoken = (app: App, id: string) => String(app.accessibility(`id:${id}`)?.value ?? '')
/** 按 Tab 走到这张图，再按 Home 读第一格；first 是只读第一格时的样子 */
const focus = async (app: App, id: string, first: RegExp) => {
  for (let k = 0; k < 20; k++) {
    await app.keyboard.press('tab')
    await app.keyboard.press('home')
    if (first.test(spoken(app, id))) return
  }
  throw new Error(`Tab 走不到 ${id}`)
}

test('图表卡片：从菜单移除，确认气泡弹在图上面；方向键和 Esc 只管气泡，等接口时关不掉，回来后图还能用', async () => {
  const app = await fixture()
  await focus(app, 'card-plot', /一/)
  const first = spoken(app, 'card-plot')
  await app.press('id:more-trigger')
  await app.press('text:移除')
  await app.waitFor('id:ask-confirm')
  const idle = spoken(app, 'card-plot')
  await app.keyboard.press('right')
  expect(spoken(app, 'card-plot')).toBe(idle)
  await app.keyboard.press('escape')
  await app.waitFor('id:ask-confirm', { state: 'gone' })
  await app.waitFor('text:结果 false，重试 0 次')
  await app.press('id:more-trigger')
  await app.press('text:移除')
  await app.press('id:ask-confirm')
  await app.keyboard.press('escape')
  expect(app.shows('id:ask-confirm')).toBe(true)
  await app.waitFor('text:结果 true，重试 0 次')
  await app.waitFor('id:ask-confirm', { state: 'gone' })
  await focus(app, 'card-plot', /一/)
  expect(spoken(app, 'card-plot')).toBe(first)
})

test('图表卡片：取数失败后用键盘走到重试，按下只重试一次，图回来', async () => {
  const app = await fixture()
  await app.press('id:more-trigger')
  await app.press('text:取数失败')
  await app.waitFor('id:frame-error')
  for (let k = 0; k < 6 && !app.shows('text:焦点在图里'); k++) await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(app.shows('text:结果 -，重试 1 次')).toBe(true)
  await app.waitFor('id:card-plot')
})

test('页面上的图：Esc 先收起读数，再按归页面自己的快捷键；读着时走开，也归页面', async () => {
  const app = await fixture()
  await focus(app, 'card-plot', /一/)
  await app.keyboard.press('escape')
  expect([spoken(app, 'card-plot'), app.shows('text:页面收到 Esc 0 次')]).toEqual(['', true])
  await app.keyboard.press('escape')
  expect(app.shows('text:页面收到 Esc 1 次')).toBe(true)
  await app.keyboard.press('end')
  await app.keyboard.press('tab')
  await app.keyboard.press('escape')
  expect(app.shows('text:页面收到 Esc 2 次')).toBe(true)
})
