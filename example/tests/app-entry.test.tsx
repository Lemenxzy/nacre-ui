import { expect, open, test } from './app'

const ENTRY = './fixtures/late-arrivals.tsx'
const desktop = { platform: 'macos', width: 480, height: 320 } as const

test('一步做完时，要好几帧才排好的内容已经排好', async () => {
  const app = await open(ENTRY, desktop)
  await app.press('id:fill')
  expect(app.shows('已铺 12 行')).toBe(true)
})

test('画面空闲以后才到点的东西，做完一步就看得见：「应该不出现」的断言不会漏掉它', async () => {
  const pressed = await open(ENTRY, desktop)
  expect(pressed.shows('迟到的提示')).toBe(false)
  await pressed.press('id:later')
  expect(pressed.shows('迟到的提示')).toBe(true)
  const keyed = await open(ENTRY, desktop)
  await keyed.keyboard.press('tab')
  await keyed.keyboard.press('enter')
  expect(keyed.shows('迟到的提示')).toBe(true)
})

test('停住时钟以后一步不再多走，只有 runFor 才走；放开后照旧', async () => {
  const app = await open(ENTRY, desktop)
  app.clock!.pause()
  await app.press('id:later')
  expect(app.shows('迟到的提示')).toBe(false)
  await app.clock!.runFor(100)
  expect(app.shows('迟到的提示')).toBe(true)
  app.clock!.resume()
  await app.press('id:fill')
  expect(app.shows('已铺 12 行')).toBe(true)
})

test('自己写 clock 的，时间全由用例掌握', async () => {
  const app = await open(ENTRY, { ...desktop, clock: {} })
  await app.press('id:later')
  expect(app.shows('迟到的提示')).toBe(false)
  await app.wait(60)
  expect(app.shows('迟到的提示')).toBe(true)
})

test('用真实时间要写原因：不写就报错，怎么写出来的 null 都一样', async () => {
  const fake = false
  const options = { ...desktop, clock: fake ? {} : null }
  await expect(open(ENTRY, options)).rejects.toThrow('realTime')
  await expect(open(ENTRY, { ...options, realTime: ' ' })).rejects.toThrow('realTime')
  expect((await open(ENTRY, { ...options, realTime: '验的就是这个写法' })).clock).toBe(null)
})
