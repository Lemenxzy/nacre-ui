// 内部设施（Activity、useClock，未公开）的行为测试
import { expect, open, test } from './app'

// 失活的页面仍在排版里：useClock 在后台停住（不触发后台整页重排），切回前台立刻追上当前时间
test('useClock：所在 Activity 失活时停住，激活后追上', async () => {
  const app = await open('./fixtures/activity-clock.tsx', { platform: 'macos', width: 400, height: 200, clock: {} })
  await app.waitFor('id:tick')
  const read = () => Number(app.texts().find((t) => /^\d+$/.test(t)))
  const start = read()
  await app.clock!.runFor(3000)
  expect(read()).toBe(start + 3)
  await app.press('id:toggle')
  const frozen = read()
  await app.clock!.runFor(5000)
  expect(read()).toBe(frozen)
  await app.press('id:toggle')
  await app.clock!.runFor(1000)
  expect(read()).toBe(frozen + 6)
})
