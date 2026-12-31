// covers: ChoiceList, Combobox, StatStrip, ChartFrame
import { expect, open, test } from './app'

const cases = [
  { kind: 'list', name: '选择列表', content: 'id:list-item-lin', skeleton: 'id:list-loading', beside: ['id:list-search', 'id:list-frame'] },
  { kind: 'combo', name: '组合框', content: 'id:combo >> text:林嘉怡', skeleton: 'id:combo-skeleton', beside: ['id:combo'] },
  { kind: 'tile', name: '统计格', content: 'id:tile >> text:12', skeleton: 'id:tile-skeleton', beside: ['id:tile >> text:接待量', 'id:tile >> text:人', 'id:other >> text:8'] },
  { kind: 'inline', name: '行内统计', content: 'id:inline >> text:12', skeleton: undefined, beside: ['id:inline >> text:排队', 'id:inline >> text:人'] },
  { kind: 'chart', name: '图表', content: 'id:chart', skeleton: 'id:frame-loading', beside: ['id:frame'] },
] as const

const start = async (kind: string, reducedMotion = false) => {
  const app = await open('./fixtures/loaded-fade.tsx', { host: { params: { kind } }, platform: 'macos', width: 640, height: 460, colorScheme: 'light', clock: {}, reducedMotion })
  await app.waitFor('id:plays')
  app.clock!.pause()
  const plays = () => Number(app.texts('id:plays')[0])
  const load = async (ms = 360) => {
    await app.press('id:load')
    await app.clock!.runFor(ms)
  }
  return { app, plays, load }
}

for (const { kind, name, content, skeleton, beside } of cases) {
  test(`${name}：骨架当场撤，只有新内容淡入，位置和大小跟直接显示一样`, async () => {
    const { app, plays, load } = await start(kind)
    const place = () => [content, ...beside, 'id:picked'].map((sel) => app.layout(sel))
    const before = place()
    expect(before.every(Boolean)).toBe(true)
    await load()
    expect(app.count(content)).toBe(0)
    if (skeleton) expect(app.count(skeleton)).toBe(1)
    if (kind === 'list') expect(app.viewStyle(skeleton)!.effectiveOpacity).toBe(1)
    expect(plays()).toBe(0)
    await app.press('id:done')
    if (skeleton) expect(app.count(skeleton)).toBe(0)
    // 行内统计的灰条没有标识，值和注的位置也能看出有没有多占一格
    expect(place()).toEqual(before)
    await app.clock!.runFor(48)
    expect(plays()).toBe(1)
    expect(place()).toEqual(before)
    for (const sel of beside) expect(app.viewStyle(sel)!.effectiveOpacity).toBe(1)
    await app.clock!.runFor(200)
    expect(plays()).toBe(1)
    expect(place()).toEqual(before)
  })

  test(`${name}：一打开就有数据，后台刷新、换数字都不淡`, async () => {
    const { app, plays } = await start(kind)
    expect(app.shows(content)).toBe(true)
    expect(plays()).toBe(0)
    await app.press('id:refresh')
    await app.clock!.runFor(360)
    if (skeleton) expect(app.count(skeleton)).toBe(0)
    expect(app.shows(content)).toBe(true)
    expect(plays()).toBe(0)
    await app.press('id:update')
    await app.clock!.runFor(48)
    if (kind === 'tile' || kind === 'inline') expect(app.shows(`id:${kind} >> text:23`)).toBe(true)
    expect(plays()).toBe(0)
  })

  test(`${name}：一帧都没画就取到了，或骨架一直在隐藏的页里，内容直接显示`, async () => {
    const { app, plays, load } = await start(kind)
    await app.press('id:load')
    await app.press('id:done')
    await app.clock!.runFor(48)
    expect(app.shows(content)).toBe(true)
    expect(plays()).toBe(0)
    await app.press('id:toggle')
    await load()
    await app.press('id:done')
    expect(app.shows(content)).toBe(false)
    await app.press('id:toggle')
    await app.clock!.runFor(48)
    expect(app.shows(content)).toBe(true)
    expect(plays()).toBe(0)
  })

  test(`${name}：淡入中重新加载再淡一次，换成空态不留到下次播`, async () => {
    const { app, plays, load } = await start(kind)
    for (let i = 1; i <= 2; i++) {
      await load()
      await app.press('id:done')
      await app.clock!.runFor(48)
      expect(plays()).toBe(i)
    }
    await load()
    await app.press('id:empty')
    await app.clock!.runFor(48)
    expect(plays()).toBe(2)
    if (kind === 'chart') expect(app.shows('id:frame-empty')).toBe(true)
    if (kind === 'list') expect(app.shows('id:list-empty')).toBe(true)
    await app.press('id:done')
    await app.clock!.runFor(48)
    expect(app.shows(content)).toBe(true)
    // 统计格没有空态，缺值时骨架一直在
    expect(plays()).toBe(kind === 'tile' || kind === 'inline' ? 3 : 2)
  })

  test(`${name}：减少动态效果时只淡 80 毫秒`, async () => {
    const { app, plays, load } = await start(kind, true)
    await load()
    await app.press('id:done')
    expect(plays()).toBe(1)
    const spec = JSON.parse(app.texts('id:recipe')[0]!)
    expect(spec.keyframes).toEqual({ opacity: [0, 1] })
    expect(spec.duration).toBe(80)
    expect(spec.ignoreReduceMotion).toBe(true)
  })

  test(`${name}：淡入时能读到新值，能选的也能点`, async () => {
    const { app, plays, load } = await start(kind)
    await load()
    await app.press('id:done')
    await app.clock!.runFor(48)
    expect(plays()).toBe(1)
    if (kind === 'tile') expect(app.accessibility('id:tile')?.name).toBe('接待量 12，人')
    if (kind === 'inline') expect(app.accessibility('id:inline')?.name).toBe('排队 12，人')
    if (kind === 'chart') expect(app.accessibility(content)?.name).toBe('接待量 12')
    if (kind === 'list') expect(app.accessibility(skeleton)).toBe(null)
    if (kind === 'list' || kind === 'combo') {
      expect(app.accessibility(content)?.name).toBe('林嘉怡')
      await app.press(content)
      expect(app.texts('id:picked')).toEqual(['lin'])
    }
  })
}

test('选择列表：立刻报忙，满 300 毫秒才挂脉动灰条，框不跳', async () => {
  const { app, load, plays } = await start('list')
  const frame = app.layout('id:list-frame')
  await load(299)
  const reserved = app.layout('id:list-loading')
  expect(app.accessibility('id:list-loading')?.busy).toBe(true)
  expect(app.texts('id:loop')).toEqual(['false'])
  expect(app.layout('id:list-frame')).toEqual(frame)
  await app.clock!.runFor(1)
  expect(app.texts('id:loop')).toEqual(['true'])
  expect(app.layout('id:list-loading')).toEqual(reserved)
  expect(app.viewStyle('id:list-loading')!.effectiveOpacity).toBe(1)
  expect(app.layout('id:list-frame')).toEqual(frame)
  await app.clock!.runFor(17)
  await app.press('id:done')
  expect(app.shows('id:list-item-lin')).toBe(true)
  expect(plays()).toBe(1)
})

test('299 毫秒就取到了，选择列表直接显示，画过灰条的组合框淡入', async () => {
  for (const kind of ['list', 'combo']) {
    const { app, plays, load } = await start(kind)
    await load(299)
    if (kind === 'list') expect(app.viewStyle('id:list-loading')!.effectiveOpacity).toBe(0)
    await app.press('id:done')
    await app.clock!.runFor(48)
    expect(app.shows('text:林嘉怡')).toBe(true)
    expect(plays()).toBe(kind === 'list' ? 0 : 1)
  }
})
