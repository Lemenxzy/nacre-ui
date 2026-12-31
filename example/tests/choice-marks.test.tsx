// covers: CheckMark, RadioMark
import type { App } from 'nsh/test'
import { expect, open } from './app'
import { steadyShot } from './png'
import { windowTest } from './window'

const WIDTH = 300
const start = async (reducedMotion = false) => {
  const app = await open('./fixtures/choice-marks.tsx', { platform: 'macos', width: WIDTH, height: 120, colorScheme: 'light', clock: {}, reducedMotion })
  await app.waitFor('id:toggle')
  app.clock!.pause()
  return app
}
// 原生真窗会补偿迟到的首帧。先让过渡起步，取样仍在点击后原定的毫秒数。
const advance = async (app: App, ms: number) => {
  await app.clock!.runFor(17)
  await app.clock!.runFor(ms - 17)
}

/** 框里画了什么：左半、右半各有多少个和底色相反的像素。勾、横杠是深底上的浅色，单选点是浅底上的深色 */
const ink = async (app: App, id: string, dark = false) => {
  const { width, at } = await steadyShot(app)
  const scale = width / WIDTH
  const box = app.layout(`id:${id}`)!
  const half = [0, 0]
  // 让开 1pt 的边和圆角
  for (let y = 4 * scale; y < 12 * scale; y++) {
    for (let x = 3 * scale; x < 13 * scale; x++) {
      const light = at(box.x * scale + x, box.y * scale + y).reduce((a, b) => a + b) / 3
      if (dark ? light < 128 : light > 170) half[x < 8 * scale ? 0 : 1]! += 1
    }
  }
  return half as [number, number]
}

windowTest('CheckMark：勾从左往右画出来，取消时淡掉；一打开就勾着的直接是整个勾', async () => {
  const app = await start()
  const whole = await ink(app, 'check-early')
  expect(whole[0] > 0 && whole[1] > 0).toBe(true)
  await app.press('id:toggle')
  await advance(app, 75)
  const part = await ink(app, 'check')
  // 右边那一撇还没画完
  expect(part[1]).toBeLessThan(whole[1])
  await app.clock!.runFor(300)
  expect(await ink(app, 'check')).toEqual(whole)
  await app.press('id:toggle')
  await advance(app, 400)
  // 没勾时底是浅的：框里没有深色的东西
  expect(await ink(app, 'check', true)).toEqual([0, 0])
})

windowTest('CheckMark：画到一半又取消，最后和没勾过一样；再勾还是整个勾', async () => {
  const app = await start()
  const whole = await ink(app, 'check-early')
  await app.press('id:toggle')
  await advance(app, 75)
  await app.press('id:toggle')
  await advance(app, 400)
  expect(await ink(app, 'check', true)).toEqual([0, 0])
  await app.press('id:toggle')
  await advance(app, 400)
  expect(await ink(app, 'check')).toEqual(whole)
})

windowTest('CheckMark：取消到一半马上又勾上，从眼下的深浅接着变亮，不跳回整个勾', async () => {
  const app = await start()
  /** 勾有几成实：框自己也在变色，拿最亮的一点（勾）和最暗的一点（框的底）比 */
  const solid = async () => {
    const { width, at } = await steadyShot(app)
    const scale = width / WIDTH, box = app.layout('id:check')!
    let [low, high] = [255, 0]
    for (let y = 4 * scale; y < 12 * scale; y++) {
      for (let x = 3 * scale; x < 13 * scale; x++) {
        const light = at(box.x * scale + x, box.y * scale + y).reduce((a, b) => a + b) / 3
        low = Math.min(low, light)
        high = Math.max(high, light)
      }
    }
    return (high - low) / (255 - low)
  }
  await app.press('id:toggle')
  await app.clock!.runFor(17)
  await advance(app, 400)
  const full = await solid()
  await app.press('id:toggle')
  await app.clock!.runFor(17)
  await app.clock!.runFor(50)
  const fading = await solid()
  expect(fading).toBeLessThan(full * 0.8)
  await app.press('id:toggle')
  await app.clock!.runFor(9)
  expect(await solid()).toBeLessThan((full + fading) / 2)
  await advance(app, 400)
  expect(await solid()).toBe(full)
})

windowTest('CheckMark 半选：横杠和勾不会一起留在框里', async () => {
  const app = await start()
  await app.press('id:half')
  await advance(app, 400)
  const bar = await ink(app, 'mixed')
  expect(bar[0]).toBe(bar[1])
  // 又勾上、又半选：还是横杠
  await app.press('id:toggle')
  await advance(app, 400)
  expect(await ink(app, 'mixed')).toEqual(bar)
  await app.press('id:half')
  await advance(app, 400)
  expect(await ink(app, 'mixed')).toEqual(await ink(app, 'check'))
})

windowTest('RadioMark：点从中间长出来，换走时缩回去；一打开就选着的直接是整个点', async () => {
  const app = await start()
  const whole = await ink(app, 'radio-early', true)
  expect(await ink(app, 'radio', true)).toEqual([0, 0])
  await app.press('id:toggle')
  await advance(app, 30)
  const part = await ink(app, 'radio', true)
  expect(part[0]).toBeLessThan(whole[0])
  await app.clock!.runFor(300)
  expect(await ink(app, 'radio', true)).toEqual(whole)
  await app.press('id:toggle')
  await advance(app, 300)
  expect(await ink(app, 'radio', true)).toEqual([0, 0])
})

windowTest('勾和点：减少动态效果时不画、不长，直接淡出来', async () => {
  const app = await start(true)
  await app.press('id:toggle')
  await app.clock!.runFor(17)
  // §7.4 保留淡入。用同帧的明暗范围找笔迹两端，不能按终态亮度判断首帧是否完整。
  const { width, at } = await steadyShot(app)
  const scale = width / WIDTH
  const span = (id: string, dark = false) => {
    const box = app.layout(`id:${id}`)!
    const columns: number[] = []
    for (let x = 3 * scale; x < 13 * scale; x++) {
      let peak = 0
      for (let y = 4 * scale; y < 12 * scale; y++) {
        const [r, g, b] = at(box.x * scale + x, box.y * scale + y)
        const light = (r + g + b) / 3
        peak = Math.max(peak, dark ? 255 - light : light)
      }
      columns.push(peak)
    }
    const low = Math.min(...columns), high = Math.max(...columns)
    expect(high - low).toBeGreaterThan(1)
    const visible = columns.map(value => value > (high + low) / 2)
    return [visible.indexOf(true), visible.lastIndexOf(true)]
  }
  expect(span('check')).toEqual(span('check-early'))
  expect(span('radio', true)).toEqual(span('radio-early', true))
  await app.clock!.runFor(200 - 17)
  expect(await ink(app, 'check')).toEqual(await ink(app, 'check-early'))
  expect(await ink(app, 'radio', true)).toEqual(await ink(app, 'radio-early', true))
})
