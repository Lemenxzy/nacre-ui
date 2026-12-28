// covers: BarList
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'

const start = async () => {
  const app = await open('./fixtures/bar-target.tsx', { platform: 'macos', width: 1100, height: 640, clock: { time: 1000 } })
  await app.waitFor('id:score-target')
  await app.wait(1000)
  return app
}
const label = (app: App, id: string) => String(app.accessibility(`id:${id}`)?.label ?? '')

test('目标线：没达标的读屏说明、数值前有记号，图例写清目标；刚好在线上算达标', async () => {
  const app = await start()
  expect(label(app, 'row-n1')).toBe('电话 89%，达标')
  expect(label(app, 'row-n2')).toBe('邮件 82%，低于目标')
  for (const text of ['达标', '低于目标', '目标 ≥ 85%', '目标 85%', '▼']) expect(app.texts()).toContain(text)
  // 越低越好的：超过上限才算没达标
  expect([label(app, 'wait-b'), label(app, 'wait-c')]).toEqual(['电话 58 秒，174 个，达标', '邮件 90 秒，270 个，超过上限'])
  await app.press('id:shuffle')
  await app.wait(900)
  expect(label(app, 'row-n0')).toBe('网页 85%，达标')
})

test('英文：图例写 Met，读屏单独念一行时说清是目标达到了', async () => {
  const app = await start()
  await app.press('id:english')
  await app.wait(300)
  expect(app.texts('id:score-legend-met')).toEqual(['Met'])
  expect([label(app, 'row-n1'), label(app, 'row-n2')]).toEqual(['电话 89%, Target met', '邮件 82%, Below 目标'])
})

test('算出来的比例正好压在线上，算达标；多一个百分点才算超过', async () => {
  const app = await start()
  expect([label(app, 'rate-a'), label(app, 'rate-b')]).toEqual(['网页 6%，超过上限', '电话 5%，达标'])
})

test('点一行打开它；没有目标线的横条给了 onOpen 也能点，不给还是只读', async () => {
  const app = await start()
  await app.press('id:row-n2')
  expect(app.texts()).toContain('打开了 n2')
  await app.press('id:plain-1')
  expect(app.texts()).toContain('打开了 p1')
  expect([app.accessibility('id:plain-1')?.role, app.accessibility('id:wait-a')?.role]).toEqual(['button', 'text'])
})

test('自选颜色：条用它；图例里不写「达标」，那个颜色说不清', async () => {
  const app = await start()
  expect(app.count('id:score-legend-met')).toBe(1)
  expect(app.count('id:colors-legend-met')).toBe(0)
})

test('missed: value 只标数值：记号和读屏说明照旧；legend 关掉后不留图例', async () => {
  const app = await start()
  expect(app.shows('id:quiet-legend')).toBe(false)
  expect(app.shows('id:score-legend')).toBe(true)
  expect(app.texts('id:quiet').join('')).toContain('▼40%')
  expect(label(app, 'quiet-y')).toBe('电话 40%，低于目标')
})

test('窄卡：名称不和条叠，数值写得全，整块不超出卡片', async () => {
  const app = await start()
  const list = app.layout('id:narrow')!
  const legend = app.layout('id:narrow-legend')!
  expect(legend.width <= list.width).toBe(true)
  expect(app.layout('id:narrow-target')!.width).toBeLessThan(list.width / 2)
})
