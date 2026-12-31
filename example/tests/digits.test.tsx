// covers: Digits
import { expect, open, test } from './app'
import { DIGITS_MS } from '../../src/motion'
import { steadyShot } from './png'
import { windowTest } from './window'

const start = async (reducedMotion = false) => {
  const app = await open('./fixtures/digits.tsx', { platform: 'macos', width: 760, height: 260, colorScheme: 'light', clock: {}, reducedMotion })
  await app.waitFor('id:count')
  app.clock!.pause()
  // 整段字以外，叠在上面滚的那几层
  const rolling = () => app.count('id:count-roll')
  /** 正在滚的几位：每位依次是旧的、新的，前面都带着透明的前几位 */
  const mixed = () => app.texts('id:mixed-roll')
  return { app, rolling, mixed }
}

test('Digits：读到的始终是整段字；只有变了的那几位在滚，滚完就撤，后面的字不动', async () => {
  const { app, rolling } = await start()
  expect(rolling()).toBe(0)
  const after = app.layout('id:after')
  await app.press('id:next')
  expect(app.texts('id:count')).toEqual(['1,287'])
  expect(rolling()).toBe(1)
  expect(app.layout('id:after')).toEqual(after)
  await app.clock!.runFor(400)
  expect(rolling()).toBe(0)
  await app.press('id:carry')
  expect(app.texts('id:count')).toEqual(['1,300'])
  expect(rolling()).toBe(3)
})

test('Digits：位数变了也按个位对齐，多出来的位只进不出；连着变时最后停在最新的数', async () => {
  const { app, rolling } = await start()
  await app.press('id:longer')
  expect(app.texts('id:count')).toEqual(['10,000'])
  await app.clock!.runFor(60)
  await app.press('id:back')
  expect(app.texts('id:count')).toEqual(['1,286'])
  await app.clock!.runFor(400)
  expect(rolling()).toBe(0)
  expect(app.texts('id:count')).toEqual(['1,286'])
})

test('Digits：数字外面的字和符号不动，只滚数字；对不上位的直接换', async () => {
  const { app, mixed } = await start()
  const go = async (text: string) => {
    await app.press(`id:to-${text}`)
    expect(app.texts('id:mixed')).toEqual([text])
    const now = mixed()
    await app.clock!.runFor(400)
    expect(mixed()).toEqual([])
    return now
  }
  // 「第」「页」不动；个位 9 换 0，十位是新来的
  expect(await go('第 10 页')).toEqual(['第 1', '第 19第 10'])
  // 数字外面的字变了，直接换
  expect(await go('3 / 9')).toEqual([])
  // 斜杠前面的 3 不动
  expect(await go('3 / 10')).toEqual(['3 / 1', '3 / 193 / 10'])
  await go('99')
  expect(await go('99+')).toEqual([])
  expect(await go('99')).toEqual([])
  await go('1.5')
  expect(await go('1.25')).toEqual([])
})

test('Digits：多出小数、少了小数，对不上位，直接换；千分位的逗号不算小数', async () => {
  const { app, mixed } = await start()
  const go = async (text: string) => {
    await app.press(`id:to-${text}`)
    const now = mixed()
    await app.clock!.runFor(400)
    return now
  }
  await go('1')
  expect(await go('1.2')).toEqual([])
  expect(await go('3')).toEqual([])
  await go('1,234')
  expect(await go('1,235')).toEqual(['1,2341,235'])
})

test('Digits：变到一半又变回去，原来那位掉头回来，不闪出没露过面的数；停下来以后是对的', async () => {
  const { app, mixed } = await start()
  await app.press('id:to-19')
  await app.clock!.runFor(400)
  await app.press('id:to-20')
  // 从 19 到 20 两位都在换
  expect(mixed()).toEqual(['12', '2920'])
  await app.press('id:to-19')
  // 掉头：每一位还是那两层，没有叠出第三层
  expect(mixed()).toEqual(['12', '1910'])
  expect(app.texts('id:mixed')).toEqual(['19'])
  await app.clock!.runFor(400)
  expect(mixed()).toEqual([])
})

test('Digits：尚未滚完就切走，撤下叠层，切回来只显示最新整段', async () => {
  const { app, mixed } = await start()
  await app.press('id:to-19')
  await app.clock!.runFor(400)
  await app.press('id:to-20')
  await app.clock!.runFor(55)
  expect(mixed().length).toBeGreaterThan(0)
  await app.press('id:hide')
  await app.press('id:hide')
  expect(mixed()).toEqual([])
  expect(app.texts('id:mixed')).toEqual(['20'])
})

test('Digits：页面切走以后变的，直接换；切回来不补播', async () => {
  const { app, mixed } = await start()
  await app.press('id:to-19')
  await app.clock!.runFor(400)
  await app.press('id:hide')
  await app.press('id:to-20')
  expect(mixed()).toEqual([])
  await app.press('id:hide')
  expect(mixed()).toEqual([])
  expect(app.texts('id:mixed')).toEqual(['20'])
})

test('Digits：减少动态效果时直接换，不滚', async () => {
  const { app, rolling } = await start(true)
  await app.press('id:next')
  expect(app.texts('id:count')).toEqual(['1,287'])
  expect(rolling()).toBe(0)
})

windowTest('Digits：滚完撤掉的那一下，一个像素都不挪；没变的位从头到尾没动过', async () => {
  const { app, rolling } = await start()
  const box = app.layout('id:count')!
  /** 每一列最深的地方有多深：一列对一列比，左右挪了半个像素也看得出 */
  const columns = async () => {
    const { width, at } = await steadyShot(app)
    const scale = width / 760
    return Array.from({ length: Math.ceil(box.width * scale) }, (_, x) => Math.min(...Array.from({ length: Math.ceil(box.height * scale) }, (_, y) => at(box.x * scale + x, box.y * scale + y)[0]!)))
  }
  const same = (a: number[], b: number[]) => a.every((v, i) => Math.abs(v - b[i]!) <= 3)
  const first = await columns()
  await app.press('id:next')
  // 「1,28」这一段的右边缘：最后一位从这里开始
  const still = Math.floor(first.length * 0.75)
  await app.clock!.runFor(40)
  expect(same((await columns()).slice(0, still), first.slice(0, still))).toBe(true)
  await app.clock!.runFor(DIGITS_MS - 60)
  expect(rolling()).toBe(1)
  const landed = await columns()
  await app.clock!.runFor(100)
  expect(rolling()).toBe(0)
  expect(same(await columns(), landed)).toBe(true)
})

windowTest('Digits：变大从下面来，变小从上面来；负数反过来看', async () => {
  const { app } = await start()
  /** 最后一位的墨迹在多高 */
  const height = async () => {
    const { width, at } = await steadyShot(app)
    const box = app.layout('id:mixed')!, scale = width / 760
    let total = 0, weight = 0
    for (let y = -6 * scale; y < (box.height + 6) * scale; y++) {
      for (let x = (box.width - 8) * scale; x < box.width * scale; x++) {
        const dark = Math.max(0, 230 - at(box.x * scale + x, box.y * scale + y)[0]!)
        total += y * dark
        weight += dark
      }
    }
    expect(weight).toBeGreaterThan(0)
    return total / weight / scale
  }
  for (const [from, to, sign] of [['1,234', '1,235', 1], ['1,235', '1,234', -1], ['-2', '-3', -1], ['-3', '-2', 1], ['3-12', '3-13', 1]] as const) {
    await app.press(`id:to-${from}`)
    await app.clock!.runFor(17)
    await app.clock!.runFor(400)
    await app.press(`id:to-${to}`)
    // 旧的走完了、新的还差一点到位
    await app.clock!.runFor(17)
    await app.clock!.runFor(90)
    const coming = await height()
    await app.clock!.runFor(400)
    expect((coming - (await height())) * sign).toBeGreaterThan(0.3)
  }
})
