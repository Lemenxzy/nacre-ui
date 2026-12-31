// covers: SkinnedCalendar
import { expect, open } from './app'
import { realTest } from './real'
import { headlessTest } from './window'

// NSH 网页模拟平台可停表。浏览器实际画出的位移和中间帧另见改动说明。
headlessTest('网页翻月：第一帧仍是起点，第二帧交给浏览器过渡，连点直接到位', async () => {
  const app = await open('./fixtures/calendar-turn.tsx', { platform: 'web', width: 420, height: 480, clock: {}, reducedMotion: false })
  await app.waitFor('id:show')
  app.clock!.pause()
  await app.press('id:show')
  const day = (month: number) => app.viewStyle(`label:2026-0${month}-15`)!.effectiveOpacity
  const next = 'label:下一页日历'
  const back = 'label:上一页日历'
  expect(day(3)).toBe(1)
  for (const [month, action] of [[4, next], [5, next], [4, back]] as const) {
    await app.press(action)
    expect(day(month)).toBeCloseTo(0.4)
    await app.clock!.fastForward(17)
    expect(day(month)).toBeCloseTo(0.4)
    expect(app.viewStyle(action)!.effectiveOpacity).toBe(1)
    await app.clock!.fastForward(17)
    expect(day(month)).toBe(1)
    await app.clock!.runFor(366)
  }
  await app.press(next)
  await app.clock!.fastForward(17)
  await app.press(back)
  expect(day(4)).toBe(1)
  expect(app.texts('id:frames')).toEqual(['0'])
  await app.clock!.runFor(400)
  await app.press(next)
  await app.clock!.runFor(65)
  await app.press(back)
  expect(day(4)).toBe(1)
  expect(app.texts('id:frames')).toEqual(['0'])
  await app.clock!.runFor(400)
  // 从第一次按键已过 200 毫秒，浏览器的 200 毫秒位移还没播完。
  await app.press(next)
  await app.clock!.runFor(217)
  await app.press(back)
  expect(day(4)).toBe(1)
  expect(app.texts('id:frames')).toEqual(['0'])
  await app.clock!.runFor(400)
  await app.press(next)
  expect(day(5)).toBeCloseTo(0.4)
  await app.clock!.runFor(65)
  await app.press('id:close')
  expect(app.texts('id:frames')).toEqual(['0'])
  await app.press('id:show')
  await app.press(next)
  await app.clock!.fastForward(17)
  await app.press('id:close')
  expect(app.texts('id:frames')).toEqual(['0'])
})

const webTest = await realTest('./fixtures/calendar-web-turn.tsx', 'web')
for (const reducedMotion of [false, true]) {
  webTest(`网页翻月真窗：首帧、途中和终态，减动 ${reducedMotion}`, async () => {
    const app = await open('./fixtures/calendar-web-turn.tsx', { width: 420, height: 480, reducedMotion, clock: null, realTime: '逐帧量浏览器绘制的日期行，网页不能停表' })
    const turn = async (month: number, sign: number) => {
      await app.press(sign === 1 ? 'label:下一页日历' : 'label:上一页日历')
      const data = () => app.texts('id:trace').join('')
      await app.waitUntil(() => data().includes(`"month":"${month}"`))
      const { samples } = JSON.parse(data()) as { samples: [number, number][] }
      console.log(month, samples)
      expect(samples.at(-1)).toEqual([0, 1])
      if (reducedMotion) expect(samples).toEqual([[0, 1], [0, 1], [0, 1]])
      else {
        expect(samples[0]).toEqual([8 * sign, 0.4])
        expect(samples.some(([x, alpha]) => x * sign > 0 && x * sign < 8 && alpha > 0.4 && alpha < 1)).toBe(true)
      }
    }
    await app.waitFor('label:2026-03-15')
    await turn(4, 1)
    await turn(5, 1)
    await app.press('label:2026-05-17')
    await turn(4, -1)
    await turn(5, 1)
    if (!reducedMotion) {
      await app.press('id:reverse')
      await app.press('label:下一页日历')
      const trace = () => app.texts('id:trace').join('')
      await app.waitUntil(() => trace().includes('"month":"5"'))
      expect(JSON.parse(trace()).samples).toEqual([[0, 1], [0, 1], [0, 1]])
      expect(app.count('label:2026-05-17')).toBe(1)
    }
    expect(app.texts('id:selection')).toEqual(['2026-05-17 1'])
  })
}

for (const action of ['next', 'back']) {
  webTest(`网页翻月真窗：旧过渡仍在尾段，${action === 'next' ? '继续' : '折返'}从首帧就到位`, async () => {
    const app = await open('./fixtures/calendar-web-turn.tsx', { width: 420, height: 480, reducedMotion: false, clock: null, realTime: '用浏览器正在播放的位移过渡触发连翻' })
    await app.waitFor('label:2026-03-15')
    await app.press(`id:${action}`)
    await app.press('label:下一页日历')
    const month = action === 'next' ? 5 : 3
    const trace = () => app.texts('id:trace').join('')
    await app.waitUntil(() => trace().includes(`"month":"${month}"`))
    const { samples, interruptedAt } = JSON.parse(trace())
    console.log(action, interruptedAt, samples)
    expect(interruptedAt).toBeGreaterThanOrEqual(165)
    expect(interruptedAt).toBeLessThan(200)
    expect(samples).toEqual([[0, 1], [0, 1], [0, 1]])
    expect(app.texts('id:selection')).toEqual(['2026-03-15 0'])
  })
}
