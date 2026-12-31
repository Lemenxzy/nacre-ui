// covers: Button, IconButton
import { expect, open, test } from './app'
import { steadyShot } from './png'
import { windowTest } from './window'

const start = async (reducedMotion = false) => {
  const app = await open('./fixtures/drawn-icons.tsx', { platform: 'macos', colorScheme: 'light', width: 460, height: 240, clock: {}, reducedMotion })
  await app.waitFor('id:toggle')
  app.clock!.pause()
  /** 自己画的那几枚各有几份：a 自己的、b 转圈、c 自己的、c 转圈、d 自己的 */
  const drawn = () => ['a-own', 'b-busy', 'c-own', 'c-busy', 'd-own'].map((id) => app.count(`id:${id}`))
  const place = () => ['a', 'b', 'c', 'd', 'end'].map((id) => app.layout(`id:${id}`))
  return { app, drawn, place }
}

test('自己画的图标换成转圈、再换回来：退完才撤，按钮不挪', async () => {
  const { app, drawn, place } = await start()
  const idle = place()
  expect(drawn()).toEqual([1, 0, 1, 0, 1])
  await app.press('id:toggle')
  await app.clock!.runFor(40)
  expect(drawn()).toEqual([1, 1, 1, 1, 1])
  await app.clock!.runFor(300)
  expect(drawn()).toEqual([0, 1, 0, 1, 0])
  expect(place()).toEqual(idle)
  await app.press('id:toggle')
  await app.clock!.runFor(40)
  expect(drawn()).toEqual([1, 1, 1, 1, 1])
  await app.clock!.runFor(300)
  expect(drawn()).toEqual([1, 0, 1, 0, 1])
  expect(place()).toEqual(idle)
})

test('自己画的图标停稳时在按钮里的位置、大小，和没有加载态的按钮一样', async () => {
  const { app } = await start()
  /** 图标左上角离按钮左上角多远，多大 */
  const inside = (button: string, icon: string) => {
    const box = app.layout(`id:${button}`)!, at = app.layout(`id:${icon}`)!
    return [at.x - box.x, at.y - box.y, at.width, at.height]
  }
  expect(inside('a', 'a-own')).toEqual(inside('plain', 'plain-own'))
  expect(inside('c', 'c-own')).toEqual(inside('plain', 'plain-own'))
  expect(inside('d', 'd-own')).toEqual(inside('plain-lead', 'plain-lead-own'))
  await app.press('id:toggle')
  await app.clock!.runFor(17)
  await app.clock!.runFor(300)
  expect(inside('b', 'b-busy')).toEqual(inside('plain', 'plain-own'))
  expect(inside('c', 'c-busy')).toEqual(inside('plain', 'plain-own'))
})

test('平常是自己画的、按下换成库里的图标：一次只画一枚，换回来也是', async () => {
  const { app } = await start()
  const own = () => ['star', 'star-busy', 'tool'].map((id) => app.count(`id:${id}-own`))
  expect(own()).toEqual([1, 1, 1])
  await app.press('id:press')
  await app.clock!.runFor(400)
  expect(own()).toEqual([0, 0, 0])
  await app.press('id:press')
  await app.clock!.runFor(400)
  expect(own()).toEqual([1, 1, 1])
})

test('自己画的图标：按下、变灰只换颜色，不重画；转圈换走再换回来才画新的一份', async () => {
  const { app } = await start()
  const drawn = () => [1, 2, 3].map((n) => app.count(`id:counted-${n}`))
  await app.press('id:press')
  await app.press('id:more')
  await app.clock!.runFor(400)
  expect(drawn()).toEqual([1, 0, 0])
  await app.press('id:toggle')
  await app.clock!.runFor(17)
  await app.clock!.runFor(400)
  expect(drawn()).toEqual([0, 0, 0])
  await app.press('id:toggle')
  await app.clock!.runFor(17)
  await app.clock!.runFor(400)
  expect(drawn()).toEqual([0, 1, 0])
})

test('图标里带字的按钮：转圈那枚、正在退的那枚不进读屏名', async () => {
  const { app } = await start()
  const name = () => app.accessibility('id:named')?.name
  const idle = name()
  expect(idle).toContain('换汇')
  await app.press('id:toggle')
  await app.clock!.runFor(20)
  expect(name()).toBe('换汇')
  await app.clock!.runFor(400)
  expect(name()).toBe('换汇')
  await app.press('id:toggle')
  await app.clock!.runFor(400)
  expect(name()).toBe(idle)
})

test('自己画的图标换到一半又换回来：还是那一枚掉头，不叠第二枚', async () => {
  const { app, drawn } = await start()
  for (const ms of [10, 40, 70]) {
    await app.press('id:toggle')
    await app.clock!.runFor(ms)
    await app.press('id:toggle')
    await app.clock!.runFor(20)
    expect(drawn()[0]).toBe(1)
    expect(drawn()[4]).toBe(1)
    await app.clock!.runFor(300)
    expect(drawn()).toEqual([1, 0, 1, 0, 1])
  }
})

windowTest('自己画的图标：换上来的淡入，按钮刚出现时直接画好', async () => {
  const { app } = await start()
  /** 图标正中间有多黑：0 看不见，1 画满 */
  const ink = async (id: string) => {
    const { width, at } = await steadyShot(app)
    const box = app.layout(`id:${id}`)!, scale = width / 460
    return 1 - at((box.x + box.width / 2) * scale, (box.y + box.height / 2) * scale)[0]! / 255
  }
  const full = await ink('a-own')
  expect(full).toBeGreaterThan(0.8)
  await app.press('id:more')
  expect(await ink('late-own')).toBeCloseTo(full, 1)
  await app.press('id:toggle')
  await app.clock!.runFor(17)
  await app.clock!.runFor(33)
  expect(await ink('b-busy')).toBeLessThan(full * 0.8)
  await app.clock!.runFor(300)
  expect(await ink('b-busy')).toBeCloseTo(full, 1)
})

windowTest('图标不换、只弹一下的：没弹完又按，接着弹完，不从小的重来', async () => {
  const { app } = await start()
  /** 方块中间那一行有多宽 */
  const wide = async () => {
    const { width, at } = await steadyShot(app)
    const box = app.layout('id:bold-own')!, scale = width / 460
    const y = (box.y + box.height / 2) * scale
    let dark = 0
    for (let x = Math.floor((box.x - 4) * scale); x < (box.x + box.width + 4) * scale; x++) if (at(x, y)[0]! < 128) dark++
    return dark / scale
  }
  const full = await wide()
  await app.press('id:press')
  await app.clock!.runFor(17)
  expect(await wide()).toBeLessThan(full - 1)
  await app.clock!.runFor(50)
  const half = await wide()
  await app.press('id:press')
  await app.clock!.runFor(17)
  expect(await wide()).toBeGreaterThan(half - 0.6)
  await app.clock!.runFor(400)
  expect(await wide()).toBe(full)
  // 停稳以后再按，照常弹
  await app.press('id:press')
  await app.clock!.runFor(17)
  expect(await wide()).toBeLessThan(full - 1)
})
