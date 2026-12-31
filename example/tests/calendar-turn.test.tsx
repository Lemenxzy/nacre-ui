// covers: SkinnedCalendar
import { expect, open, test } from './app'
import { steadyShot } from './png'
import { windowTest } from './window'

const next = 'label:下一页日历'
const previous = 'label:上一页日历'
const start = async (reducedMotion = false, multi = false) => {
  const app = await open('./fixtures/calendar-turn.tsx', { platform: 'macos', width: multi ? 640 : 420, height: 480, colorScheme: 'light', host: { params: { multi } }, clock: {}, reducedMotion })
  await app.waitFor('id:show')
  app.clock!.pause()
  await app.press('id:show')
  const opacity = (selector: string) => app.viewStyle(selector)!.effectiveOpacity
  const days = (month: number, turning = false) => {
    expect(app.texts('id:month-month')).toEqual([`${month}月`])
    for (const part of ['id:month-month', 'id:month-year', previous, next, ...[...'日一二三四五六'].map((day) => 'text:' + day)]) expect(opacity(part)).toBe(1)
    const last = new Date(2026, month, 0).getDate()
    for (let day = 1; day <= last; day++) {
      const value = opacity(`label:2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`)
      if (turning) expect(value).toBeLessThan(1)
      else expect(value).toBe(1)
    }
  }
  return { app, days }
}

test('日历：初次打开不播，换月只淡入日子，标题和星期不动', async () => {
  const { app, days } = await start()
  days(3)
  await app.press(next)
  days(4, true)
  await app.clock!.runFor(17)
  days(4)
})

test('日历：连着翻三页再退一页，停在五月', async () => {
  const { app, days } = await start()
  for (const month of [4, 5, 6]) {
    await app.press(next)
    days(month, true)
  }
  await app.press(previous)
  days(5, true)
  await app.clock!.runFor(17)
  days(5)
  await app.clock!.runFor(400)
  days(5)
})

test('日历：上一次还没滑完又翻，直接换；停下来以后再翻，照常滑', async () => {
  const { app, days } = await start()
  await app.press(next)
  await app.clock!.runFor(17)
  for (const month of [5, 6, 7]) {
    await app.clock!.runFor(100)
    await app.press(next)
    days(month)
    expect(app.texts('id:frames')).toEqual(['0'])
  }
  await app.clock!.runFor(220)
  await app.press(previous)
  days(6, true)
  await app.clock!.runFor(17)
  days(6)
})

test('日历：同一帧里连翻再折返，只留最后一帧，关闭全撤', async () => {
  const { app } = await start()
  expect(app.texts('id:frames')).toEqual(['0'])
  for (const action of [next, next, previous]) {
    await app.press(action)
    expect(app.texts('id:frames')).toEqual(['1'])
  }
  await app.press('id:close')
  expect(app.texts('id:frames')).toEqual(['0'])
})

test('日历：汇总标题前先退再进回到原月，不从上月滑进来', async () => {
  const { app, days } = await start()
  await app.press('id:hold')
  await app.press(previous)
  await app.press(next)
  await app.press('id:release')
  days(3)
  expect(app.texts('id:frames')).toEqual(['0'])
})

test('日历：并排两个月连翻再折返，两边都能停稳', async () => {
  const { app } = await start(false, true)
  await app.clock!.runFor(17)
  for (const action of [next, next, previous]) await app.press(action)
  const opacity = () => ['04', '05'].map((month) => app.viewStyle(`label:2026-${month}-15`)?.effectiveOpacity)
  for (const value of opacity()) expect(value!).toBeLessThan(1)
  await app.clock!.runFor(17)
  expect(opacity()).toEqual([1, 1])
  expect(app.texts('id:frames')).toEqual(['0'])
})

test('日历：换月的微任务排队时关掉，不能再申请帧', async () => {
  const { app, days } = await start()
  await app.press('id:hold')
  await app.press(next)
  days(4)
  await app.press('id:close')
  expect(app.count('id:month')).toBe(0)
  expect(app.texts('id:frames')).toEqual(['0'])
})

test('日历：减少动态效果时直接换成下个月，不先淡一帧', async () => {
  const { app, days } = await start(true)
  days(3)
  await app.press(next)
  days(4)
  expect(app.texts('id:frames')).toEqual(['0'])
  await app.clock!.runFor(17)
  days(4)
})

windowTest('日历：连翻时下月从右边来，折返从左边来，减少动态效果时不挪', async () => {
  for (const reduced of [false, true]) {
    const { app } = await start(reduced)
    // layout 不含位移。比同一个「15」刚出现和停稳时墨迹的横坐标
    const inkOfDay = async (month: string) => {
      const { width, at } = await steadyShot(app)
      const scale = width / 420
      const box = app.layout(`label:2026-${month}-15`)!
      const cx = box.x + box.width / 2
      const cy = box.y + box.height / 2
      let total = 0, weight = 0
      for (let x = -16 * scale; x < 16 * scale; x++) {
        for (let y = -9 * scale; y < 9 * scale; y++) {
          const ink = Math.max(0, 230 - at(cx * scale + x, cy * scale + y)[0]!)
          total += x * ink
          weight += ink
        }
      }
      expect(weight).toBeGreaterThan(0)
      return { center: total / weight / scale, weight }
    }
    // 翻页前先拍同样未选中的 15 日。不看位移来选终帧。原生绘制偶尔比逻辑时钟晚一拍，
    // 两张一样也可能还停在中间帧，墨量必须与初始静止的字相等。仍未画完就限次报错。
    const reference = await inkOfDay('03')
    for (const [month, action, sign] of [['05', next, 1], ['04', previous, -1]] as const) {
      if (month === '05') await app.press(next)
      await app.press(action)
      const from = await inkOfDay(month)
      // 下一帧才开始滑：先走这一帧，再走完
      await app.clock!.runFor(17)
      // 给平台一次绘制机会再推动下一段，否则起点和终点可能在同一次绘制才提交。
      await app.window('main').screenshot()
      await app.clock!.runFor(200)
      await app.window('main').screenshot()
      await app.clock!.runFor(200)
      let end = await inkOfDay(month)
      for (let i = 0; i < 2 && end.weight !== reference.weight; i++) {
        await app.clock!.runFor(200)
        end = await inkOfDay(month)
      }
      expect(end.weight).toBe(reference.weight)
      const shift = from.center - end.center
      if (reduced) expect(Math.abs(shift)).toBeLessThan(1)
      else expect(shift * sign).toBeGreaterThan(5)
    }
  }
})
