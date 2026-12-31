// covers: IconSwap
import { expect, open, test } from './app'
import { steadyShot } from './png'
import { windowTest } from './window'

const start = async (reducedMotion = false) => {
  const app = await open('./fixtures/icon-swap.tsx', { platform: 'macos', width: 720, height: 160, colorScheme: 'light', clock: {}, reducedMotion })
  await app.waitFor('id:after')
  app.clock!.pause()
  const shown = () => (['copy', 'check', 'star', 'star-filled'] as const).filter((name) => app.shows(`id:swap-${name}`))
  return { app, shown }
}

test('IconSwap：打开时就在的那一枚不播；换的时候新旧叠着，走完只剩新的，占位和后面的字不动', async () => {
  const { app, shown } = await start()
  // 没换过只有一个图标，不多占视图
  expect(app.shows('id:swap')).toBe(false)
  const after = app.layout('id:after')
  await app.press('id:check')
  expect(shown()).toEqual(['copy', 'check'])
  expect(app.layout('id:after')).toEqual(after)
  await app.clock!.runFor(400)
  expect(shown()).toEqual(['check'])
  expect(app.layout('id:after')).toEqual(after)
})

test('IconSwap：只换颜色不算换图标，不播', async () => {
  const { app } = await start()
  await app.press('id:tint')
  expect(app.shows('id:swap')).toBe(false)
})

test('IconSwap：换到一半又换，最后停在最新的一枚；换回来也一样', async () => {
  const { app, shown } = await start()
  await app.press('id:check')
  await app.clock!.runFor(50)
  await app.press('id:star')
  await app.clock!.runFor(50)
  await app.press('id:copy')
  expect(shown().at(-1)).toBeTruthy()
  await app.clock!.runFor(400)
  expect(shown()).toEqual(['copy'])
})

test('IconSwap：换到一半又换回来，原来那一枚掉头，不叠出第二枚一样的', async () => {
  const { app, shown } = await start()
  await app.press('id:check')
  await app.clock!.runFor(50)
  await app.press('id:copy')
  expect(app.count('id:swap-copy')).toBe(1)
  await app.clock!.runFor(50)
  await app.press('id:check')
  expect([app.count('id:swap-copy'), app.count('id:swap-check')]).toEqual([1, 1])
  await app.clock!.runFor(400)
  expect(shown()).toEqual(['check'])
  expect(app.count('id:swap-check')).toBe(1)
})

test('IconSwap：延迟内和交接中切走，再回来只剩静止的新图标', async () => {
  for (const ms of [15, 50, 100, 150]) {
    const { app } = await start()
    await app.press('id:check')
    await app.clock!.runFor(ms)
    await app.press('id:hide')
    await app.press('id:hide')
    expect(app.count('id:paged-copy')).toBe(0)
    expect(app.count('id:paged-check')).toBe(1)
    expect(app.viewStyle('id:paged-check')!.effectiveOpacity).toBe(1)
    expect(app.accessibility('id:paged')?.name).toBe('状态')
  }
})

test('IconSwap：页面切走以后换的，直接换；空着的时候没有读屏名', async () => {
  const { app } = await start()
  await app.press('id:hide')
  await app.press('id:check')
  expect(app.count('id:paged-copy')).toBe(0)
  await app.press('id:hide')
  expect(app.count('id:paged-copy')).toBe(0)
  await app.press('id:star')
  await app.clock!.runFor(400)
  expect(app.accessibility('id:paged')?.name).toBe('状态')
  await app.press('id:none')
  await app.clock!.runFor(400)
  expect(app.accessibility('id:paged')?.name ?? '').toBe('')
})

test('IconSwap：空心换实心，空心的一直在下面，走完才撤', async () => {
  const { app, shown } = await start()
  await app.press('id:star')
  await app.clock!.runFor(400)
  await app.press('id:star-filled')
  expect(shown()).toEqual(['star', 'star-filled'])
  await app.clock!.runFor(400)
  expect(shown()).toEqual(['star-filled'])
})

test('IconSwap：换成空的，旧的退完就空着、位置不变；紧接着又换上新的，旧的走、新的来，不是硬切', async () => {
  const { app, shown } = await start()
  const after = app.layout('id:after')
  await app.press('id:none')
  expect(shown()).toEqual(['copy'])
  await app.clock!.runFor(400)
  expect(shown()).toEqual([])
  expect(app.layout('id:after')).toEqual(after)
  await app.press('id:copy')
  await app.clock!.runFor(400)
  expect(shown()).toEqual(['copy'])
  await app.press('id:blink')
  expect(shown()).toEqual(['copy', 'check'])
  await app.clock!.runFor(400)
  expect(shown()).toEqual(['check'])
})

test('IconSwap：给了 appear，挂上来的第一枚也有进场的那一层', async () => {
  const { app } = await start()
  await app.press('id:late')
  expect(app.shows('id:late-swap-loader')).toBe(true)
})

test('IconSwap：减少动态效果时也换得到新的一枚，只淡', async () => {
  const { app, shown } = await start(true)
  await app.press('id:check')
  await app.clock!.runFor(120)
  expect(shown()).toEqual(['check'])
})

windowTest('IconSwap：连着换三回，回来的那一枚停稳后和原来一样大', async () => {
  const { app, shown } = await start()
  const ink = async () => {
    const { width, at } = await steadyShot(app)
    const box = app.layout('id:swap-star')!, scale = width / 720
    let total = 0
    for (let y = -2; y < (box.height + 2) * scale; y++) for (let x = -2; x < (box.width + 2) * scale; x++) total += 255 - at(box.x * scale + x, box.y * scale + y)[0]!
    return total
  }
  await app.press('id:star')
  await app.clock!.runFor(17)
  await app.clock!.runFor(400)
  const full = await ink()
  // 空心的让给转圈：边缩边淡。没退完又换实心、再换回空心
  await app.press('id:loader')
  await app.clock!.runFor(17)
  await app.clock!.runFor(20)
  await app.press('id:star-filled')
  await app.clock!.runFor(20)
  await app.press('id:star')
  await app.clock!.runFor(17)
  await app.clock!.runFor(500)
  expect(shown()).toEqual(['star'])
  expect(Math.abs((await ink()) - full) / full).toBeLessThan(0.01)
})
