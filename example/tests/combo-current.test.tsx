// covers: ComboChart
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'

const start = async () => {
  const app = await open('./fixtures/combo-current.tsx', { platform: 'macos', width: 900, height: 700, clock: { time: 1000 } })
  await app.waitFor('id:top-plot')
  await app.wait(1200)
  return app
}
const spoken = (app: App, id = 'top') => String(app.accessibility(`id:${id}-plot`)?.value ?? '')
const text = (app: App, id: string) => app.texts(`id:${id}`)[0] ?? null
/** 图上写着的数：每条线一个，堆叠写合计 */
const numbers = (app: App) => [text(app, 'top-label-now:total'), text(app, 'top-label-now score')]

test('current：没指着时图上只写这一格的合计和满意度，读屏念它；换到别的格跟着换，越界就当没给', async () => {
  const app = await start()
  expect(numbers(app)).toEqual(['60', '80%'])
  expect(spoken(app)).toBe('11:00；合计 60；电话 20；网页 40；满意度 80%，低于目标 5 个百分点')
  // 没指着图，不算在看，读数框也不出来
  expect(app.texts()).toContain('指着：无')
  expect(app.shows('id:top-tooltip')).toBe(false)
  expect(app.shows('id:bottom-label-now:total')).toBe(false)
  await app.press('id:now-5')
  await app.wait(600)
  expect(numbers(app)).toEqual(['30', '95%'])
  // 越界：不停在哪一格，图上照旧标最高、最低和最新，和没给的那张一样
  const usual = () => ['top', 'bottom'].map((id) => ['score 3', 'score 5'].map((k) => text(app, `${id}-label-${k}`)))
  expect(usual()[0]).toEqual([null, null])
  await app.press('id:now-9')
  await app.wait(600)
  expect([numbers(app), spoken(app)]).toEqual([[null, null], ''])
  expect(usual()).toEqual([['80%', '95%'], ['80%', '95%']])
})

test('current：指着别的格先看那一格，移开后回来；方向键从当前那一格往两边走', async () => {
  const app = await start()
  await app.hover('id:top-plot')
  await app.wait(300)
  const pointed = spoken(app).slice(0, 5)
  expect(['10:00', '11:00']).toContain(pointed)
  expect(app.shows('id:top-tooltip')).toBe(true)
  // press 不挪指针，先把指针移到按钮上才算离开图
  await app.hover('id:now-0')
  await app.wait(300)
  expect(spoken(app).slice(0, 5)).toBe('11:00')
  expect(app.texts()).toContain('指着：无')
  await app.press('id:now-0')
  await app.wait(300)
  expect(spoken(app).slice(0, 5)).toBe('08:00')
  // 按 Tab 走到图上，往右一步是第二格，不是从头开始
  for (let k = 0; k < 20 && !spoken(app).startsWith('09:00'); k++) {
    await app.keyboard.press('tab')
    await app.keyboard.press('right')
  }
  expect(spoken(app).slice(0, 5)).toBe('09:00')
  expect(app.texts()).toContain('指着：1')
  await app.keyboard.press('escape')
  await app.wait(200)
  expect(spoken(app).slice(0, 5)).toBe('08:00')
})

test('readout：dock 总在图下方、没指着时写当前那一格；none 不写，指着时图上的数还在', async () => {
  const app = await start()
  const high = app.layout('id:top-plot')!.height
  await app.press('id:readout-dock')
  await app.wait(300)
  expect(text(app, 'top-readout-title')).toBe('11:00')
  expect(app.layout('id:top-readout')!.y).toBeGreaterThan(app.layout('id:top-plot')!.y + app.layout('id:top-plot')!.height)
  await app.hover('id:top-plot')
  await app.wait(300)
  expect(app.shows('id:top-tooltip')).toBe(false)
  await app.press('id:readout-none')
  await app.wait(300)
  expect([app.shows('id:top-readout'), app.layout('id:top-plot')!.height]).toEqual([false, high])
  await app.hover('id:top-plot')
  await app.wait(300)
  expect(app.shows('id:top-tooltip')).toBe(false)
  // 数字由页面写：指着哪一格照常报出去，读屏照常念
  expect(app.texts().some((t) => /^指着：[23]$/.test(t))).toBe(true)
  expect(spoken(app)).toContain('合计')
})

test('tickCount 定几个刻度；tick 只改刻度，图上的数和读数不变；tag 是牌子上的字，给空的等于没给', async () => {
  const app = await start()
  // 没给 tickCount 的那张还是 0、0.4、0.8 百
  const all = app.texts()
  for (const tick of ['0.5百', '1.5百', '25%', '75%', '0.4百', '20%']) expect(all.filter((t) => t === tick).length).toBe(1)
  expect(numbers(app)).toEqual(['60', '80%'])
  expect(spoken(app)).toContain('合计 60；')
  expect([app.texts('id:top-tag-target'), app.texts('id:bottom-tag-target')]).toEqual([['底线 85%'], ['85%']])
})
