// covers: ComboChart
import { expect, open, test } from 'nsh/test'

test('文字淡到一半又换回原样：要淡回来，不能一直看不见', async () => {
  const app = await open('./fixtures/chart-swap.tsx', { platform: 'macos', width: 400, height: 300 })
  const shows = async (want: string) => {
    await app.wait(700)
    await app.press('id:read')
    await app.waitFor(`text:${want}`, { timeout: 500 })
  }
  await shows('甲 1.00')
  await app.press('id:flip')
  await shows('甲 1.00')
  await app.press('id:change')
  await shows('丙 1.00')
})

test('连续刷新：淡出只计一次时，刷新还没停就已经换成新字', async () => {
  const app = await open('./fixtures/chart-swap.tsx', { platform: 'macos', width: 400, height: 340, clock: { time: 1000 } })
  await app.wait(700)
  await app.press('id:burst')
  // 第一份在 25ms 到，淡出 90ms；第 24 份要到 600ms
  await app.wait(200)
  expect(app.texts()).toContain('丁')
  expect(app.texts()).not.toContain('甲')
})

test('连续换不同的内容：刷新途中字一直看得见，而且是新的', async () => {
  const app = await open('./fixtures/chart-swap.tsx', { platform: 'macos', width: 400, height: 380, clock: { time: 1000 } })
  await app.wait(700)
  await app.press('id:stream')
  // 模拟时钟：慢的机器上 25ms 一份的刷新也不会挤到一起
  await app.wait(700)
  const samples = () => app.texts().find((t) => t.startsWith('途中'))!.split(' ').slice(1).map((s) => s.split('=').map(Number))
  await app.waitUntil(() => samples().length === 3)
  const seen = samples().map(([k, opacity]) => ({ k, opacity }))
  expect(seen.every((s) => s.opacity > 0.95)).toBe(true)
  // 25ms 一份：420ms 时应是第 16 份左右
  expect(seen[0].k >= 15 && seen[1].k >= 21 && seen[2].k === 24).toBe(true)
})

test('减弱动效：当场换字，中间没有看不见的一段', async () => {
  const app = await open('./fixtures/chart-swap.tsx', { platform: 'macos', width: 400, height: 340, reducedMotion: true, clock: { time: 1000 } })
  await app.wait(700)
  await app.press('id:change')
  expect(app.texts()).toContain('丙')
  await app.press('id:read')
  await app.wait(1)
  expect(app.texts()).toContain('丙 1.00')
})
