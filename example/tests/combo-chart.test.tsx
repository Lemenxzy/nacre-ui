// covers: ComboChart, ChartFrame
import { expect, open, test } from './app'
import type { App } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const gallery = async () => {
  const app = await open('./fixtures/combo-chart.tsx', { platform: 'macos', width: 1180, height: 1500, clock: { time: 1000 } })
  await app.waitFor('id:dual-plot')
  await app.wait(900)
  return app
}
const spoken = (app: App, id: string) => String(app.accessibility(`id:${id}-plot`)?.value ?? '')
const box = (app: App, id: string) => app.layout(`id:${id}`)!
/** 按 Tab 走到这张图：按 Home 就读第一格，读出来才算走到 */
const focus = async (app: App, id: string) => {
  for (let k = 0; k < 20; k++) {
    await app.keyboard.press('tab')
    await app.keyboard.press('home')
    if (spoken(app, id)) return
  }
  throw new Error(`Tab 走不到 ${id}`)
}
const inside = (a: { x: number; y: number; width: number; height: number }, b: typeof a) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height

test('双轴：指着一格，读出两个系列的值、单位、对比和离目标差多少；图例写清单位和左右轴', async () => {
  const app = await gallery()
  expect(app.texts()).toContain('接通量（个，左轴）')
  expect(app.texts()).toContain('满意度（%，右轴）')
  expect(app.texts()).toContain('目标 ≥ 85%')
  await focus(app, 'dual')
  for (let k = 0; k < 12; k++) await app.keyboard.press('right')
  await app.wait(300)
  for (const text of ['12:00–13:00', '比上一小时', '128 个', '77%', '低于目标 8 个百分点']) expect(app.texts()).toContain(text)
  expect(spoken(app, 'dual')).toBe('12:00–13:00；接通量 128 个，比上一小时多 22 个；满意度 77%，比上一小时少 19 个百分点，低于目标 8 个百分点')
  // 09:00 没有满意度：写明暂无数据，不写 0
  for (let k = 0; k < 3; k++) await app.keyboard.press('left')
  expect(spoken(app, 'dual')).toContain('满意度 暂无数据')
})

test('方向键逐格读，移动时把当前格报给外面', async () => {
  const app = await open('./fixtures/combo-states.tsx', { platform: 'macos', width: 600, height: 520, clock: { time: 1000 } })
  await app.wait(900)
  await focus(app, 'c')
  expect(spoken(app, 'c')).toBe('一格；数量 10 个')
  await app.keyboard.press('right')
  expect(spoken(app, 'c')).toBe('二格；数量 11 个，和上一格持平')
  await app.keyboard.press('end')
  expect(spoken(app, 'c')).toBe('五格；数量 14 个，比上一格多 1 个')
  expect(app.texts()).toContain('正在看：4')
})

test('堆叠：读数第一行是合计，上下顺序和图上一致；没过线的合计写差多少', async () => {
  const app = await gallery()
  await app.hover('id:stacked-plot')
  await app.wait(300)
  const ys = ['total-name', 'name-mail', 'name-phone', 'name-web'].map((part) => box(app, `stacked-tooltip-${part}`).y)
  expect(ys).toEqual([...ys].sort((a, b) => a - b))
  expect(app.texts()).toContain('合计')
  // 指着正中间：框比半边图窄，不压住两侧的刻度和「下限 60」
  expect(box(app, 'stacked-tooltip').width + 10).toBeLessThan((box(app, 'stacked-plot').width - box(app, 'stacked-plot').width / 24) / 2)
  const other = await gallery()
  await other.press('id:stacked-legend-web')
  await focus(other, 'stacked')
  expect(spoken(other, 'stacked')).toBe('00:00–01:00；合计 27 个，低于下限 33 个；邮件 10 个；电话 17 个')
  expect(other.texts()).toContain('低于下限 33 个')
  // 第一格没有上一小时，不写和谁比
  expect(other.count('id:stacked-tooltip-aside')).toBe(0)
  await other.keyboard.press('right')
  expect(spoken(other, 'stacked')).toContain('合计 32 个，比上一小时多 5 个，低于下限 28 个')
})

test('图例：点一下关掉一个系列，刻度按剩下的重算；最后一个关不掉', async () => {
  const app = await gallery()
  expect(app.texts()).toContain('80')
  await app.press('id:grouped-legend-web')
  await app.wait(700)
  expect(app.accessibility('id:grouped-legend-web')?.checked).toBe('false')
  // 剩下的最高 44：刻度从 80 降到 48
  expect(app.texts()).toContain('48')
  await app.press('id:grouped-legend-phone')
  await app.press('id:grouped-legend-mail')
  expect(app.accessibility('id:grouped-legend-mail')?.checked).toBe('true')
})

test('系列很多：12 个分两栏浮在图里；24 个和图例合成图下方一张表，名称、数值和开关都在卡片里', async () => {
  const app = await gallery()
  await app.scroll('id:page', 1000)
  await app.hover('id:many-plot')
  await app.wait(400)
  const tip = box(app, 'many-tooltip')
  expect(inside(tip, box(app, 'many'))).toBe(true)
  for (let k = 0; k < 12; k++) for (const part of ['name', 'value']) expect(inside(box(app, `many-tooltip-${part}-s${k}`), tip)).toBe(true)

  const total = () => {
    const texts = app.texts().slice(app.texts().indexOf('24 个系列'))
    return texts.find((text) => text.startsWith('合计 '))
  }
  const latest = total()
  expect(latest).toMatch(/^合计 [\d,]+ 个$/)
  await app.hover('id:most-plot')
  await app.wait(400)
  expect(app.count('id:most-tooltip')).toBe(0)
  expect(total()).not.toBe(latest)
  const table = box(app, 'most-readout')
  expect(inside(table, box(app, 'most'))).toBe(true)
  expect(table.y >= box(app, 'most-plot').y + box(app, 'most-plot').height).toBe(true)
  for (let k = 0; k < 24; k++) expect([app.count(`id:most-legend-s${k}`), inside(box(app, `most-readout-value-s${k}`), table)]).toEqual([1, true])
  // 在表里关掉一个：行还在，合计少了它，表和图都不动
  const before = total()
  await app.press('id:most-legend-s3')
  await app.hover('id:most-plot')
  await app.wait(400)
  expect(app.accessibility('id:most-legend-s3')?.checked).toBe('false')
  expect(app.count('id:most-readout-value-s3')).toBe(1)
  expect(total()).not.toBe(before)
  expect(box(app, 'most-readout')).toEqual(table)
})

test('关掉系列后，它的参考线和没达标标记在图例里跟着变淡，位置不动', async () => {
  const app = await gallery()
  const opacity = (key: string) => app.viewStyle(`id:${key}`)?.effectiveOpacity
  const page = box(app, 'page').y - box(app, 'dual').y
  /** 图例的位置。页面滚动量、卡片原点和图例在卡片里的位置分开记：没过时看得出是整页滚了，还是卡片里重排了 */
  const where = (chart: string, ids: string[]) => {
    const card = box(app, chart)
    return {
      scrolled: box(app, 'page').y - box(app, 'dual').y - page,
      card: { x: card.x, y: card.y },
      legend: ids.map((id) => box(app, id)).map((b) => ({ ...b, x: b.x - card.x, y: b.y - card.y })),
    }
  }
  for (const [chart, series, marks] of [
    ['dual', 'score', ['reference-target', 'missed-ring-target']],
    ['grouped', 'web', ['reference-plan', 'missed-bar-plan']],
  ] as const) {
    const ids = marks.map((key) => `${chart}-legend-${key}`)
    const places = where(chart, ids)
    expect(ids.map(opacity)).toEqual([1, 1])
    await app.press(`id:${chart}-legend-${series}`)
    await app.wait(700)
    expect(ids.map((id) => Math.round((opacity(id) ?? 1) * 10) / 10)).toEqual([0.4, 0.4])
    expect(where(chart, ids)).toEqual(places)
    await app.press(`id:${chart}-legend-${series}`)
    await app.wait(700)
    expect(ids.map(opacity)).toEqual([1, 1])
  }
})

test('窄卡：读数固定在图下方，整张图不变高，内容写得全；关掉系列也不换地方', async () => {
  const app = await gallery()
  await app.scroll('id:page', 1500)
  for (const id of ['narrow-dual', 'narrow-stacked']) {
    const before = box(app, id)
    const readout = box(app, `${id}-readout`)
    await app.hover(`id:${id}-plot`)
    await app.wait(300)
    expect(app.count(`id:${id}-tooltip`)).toBe(0)
    expect(box(app, id)).toEqual(before)
    expect(box(app, `${id}-readout`)).toEqual(readout)
    expect(inside(readout, before)).toBe(true)
  }
  expect(app.texts()).toContain('比上一小时')
  for (const [a, b] of [['name-web', 'value-web'], ['name-phone', 'value-phone'], ['name-mail', 'value-mail'], ['total-name', 'total-value']]) {
    const name = box(app, `narrow-stacked-readout-${a}`)
    const value = box(app, `narrow-stacked-readout-${b}`)
    expect(name.width >= 24 && name.x + name.width <= value.x).toBe(true)
  }
  const readout = box(app, 'narrow-stacked-readout')
  await app.press('id:narrow-stacked-legend-web')
  await app.wait(700)
  expect(box(app, 'narrow-stacked-readout')).toEqual(readout)
})

test('全部没有数据时写暂无数据，不画一张只有轴的空图', async () => {
  const app = await gallery()
  expect(app.count('id:empty-empty')).toBe(1)
  expect(app.count('id:empty-plot')).toBe(0)
})

const states = async (params?: Record<string, string>) => {
  const app = await open('./fixtures/combo-states.tsx', { platform: 'macos', width: 600, height: 600, ...(params ? { host: { params } } : { clock: { time: 1000 } }) })
  await app.wait(900)
  return app
}

test('系列换顺序、增减后：悬停点一条线一个，颜色还是自己的', async () => {
  const app = await states()
  const dots = () => ['a', 'b'].map((key) => {
    const style = app.viewStyle(`id:r-dot-${key}`)
    return style && [style.backgroundColor?.slice(0, 7), style.effectiveOpacity]
  })
  const [red, blue] = [['#d92d20', 1], ['#175cd3', 1]]
  for (const [press, order, expected] of [['', '甲、乙', [red, blue]], ['swap', '乙、甲', [red, blue]], ['alone', '乙', [null, blue]], ['both', '甲、乙', [red, blue]]] as const) {
    if (press) await app.press(`id:${press}`)
    await app.waitFor(`text:顺序：${order}`)
    await app.hover('id:r-plot')
    await app.wait(720)
    expect([order, ...dots()]).toEqual([order, ...expected])
  }
})

test('关掉一条后，另一条从数据里撤走：剩下的那条显示出来；换回来时还是关着的', async () => {
  const app = await states()
  const shown = async () => {
    await app.hover('id:order')
    await app.hover('id:r-plot')
    await app.wait(720)
    return ['a', 'b'].filter((key) => app.count(`id:r-tooltip-name-${key}`) === 1).join()
  }
  await app.press('id:r-legend-b')
  expect(await shown()).toBe('a')
  await app.press('id:alone')
  expect(await shown()).toBe('b')
  await app.press('id:both')
  expect(await shown()).toBe('a')
})

test('焦点停在图例上时只剩这一条：按空格不改「它是关着的」（真窗口；无头不移焦点）', async () => {
  const app = await states({ drop: '4500' })
  if (!(await realPlatform(app))) return
  const checked = () => app.accessibility('id:r-legend-b')?.checked
  for (const key of ['tab', 'right', 'space']) await app.keyboard.press(key)
  expect(checked()).toBe('false')
  await app.waitFor('text:顺序：乙')
  await app.keyboard.press('space')
  await app.press('id:both')
  await app.waitFor('text:顺序：甲、乙')
  expect(checked()).toBe('false')
})

test('指着的那格没了：读屏、读数框和回调一起落到剩下的最后一格', async () => {
  const app = await states()
  await app.press('id:cut')
  await app.hover('id:c-plot')
  expect(spoken(app, 'c')).toBe('三格；数量 12 个，比上一格多 1 个')
  expect(app.texts()).toContain('正在看：2')
  await app.wait(1200)
  expect(spoken(app, 'c')).toBe('一格；数量 10 个')
  expect(app.texts()).toContain('正在看：0')
})

test('指针停着不动，格数从 5 变成 3：读的是指针下面现在的那一格；用方向键选的留在原来那一格', async () => {
  const app = await states()
  await app.press('id:trim')
  await app.hover('id:c-plot')
  expect(app.texts()).toContain('正在看：2')
  await app.wait(1200)
  expect(spoken(app, 'c')).toContain('二格；数量 11 个')
  expect(app.texts()).toContain('正在看：1')

  const other = await states()
  await other.press('id:trim')
  await focus(other, 'c')
  await other.keyboard.press('right')
  await other.keyboard.press('right')
  expect(other.texts()).toContain('正在看：2')
  await other.wait(1200)
  expect(spoken(other, 'c')).toContain('三格；数量 12 个')
})

test('后来有系列选了别人正用着的默认色：没选颜色的那个让开，两条线不同色', async () => {
  const app = await states()
  const colors = () => ['a', 'b'].map((key) => app.viewStyle(`id:r-dot-${key}`)?.backgroundColor)
  await app.press('id:plain')
  await app.wait(300)
  const [first, second] = colors()
  expect(first).not.toBe(second)
  await app.press('id:paint')
  await app.wait(300)
  expect(colors()[1]).toBe(first)
  expect(colors()[0]).not.toBe(first)
  // 让开以后就固定下来
  const moved = colors()[0]
  await app.press('id:plain')
  await app.wait(300)
  expect(colors()[0]).toBe(moved)
})

test('外框：各个状态和图占同一块地方；出错能重试；重新加载后不凭空弹出读数', async () => {
  const app = await states()
  const ready = box(app, 'frame')
  for (const [state, text] of [['loading', ''], ['empty', '暂无数据'], ['error', '加载失败'], ['pending', '数据还在统计']]) {
    await app.press(`id:to-${state}`)
    await app.wait(200)
    expect(box(app, 'frame')).toEqual(ready)
    expect(app.count(`id:frame-${state}`)).toBe(1)
    if (text) expect(app.texts()).toContain(text)
  }
  expect(app.texts()).toContain('每月 2 号可看')
  await app.press('id:to-error')
  await app.press('id:frame-error-retry')
  expect(app.texts()).toContain('重试 1 次')
  await app.press('id:to-ready')
  await app.press('id:reload')
  await app.hover('id:c-plot')
  await app.wait(1200)
  await app.press('id:to-ready')
  await app.wait(200)
  expect(spoken(app, 'c')).toBe('')
})

test('外框：没给 onRetry 时只写没取到，没有按了没反应的「重试」', async () => {
  const app = await states({ bare: '1' })
  await app.press('id:to-error')
  await app.wait(200)
  expect(app.texts()).toContain('加载失败')
  expect(app.count('id:frame-error-retry')).toBe(0)
  expect(app.texts()).not.toContain('重试')
})

test('系列的 key 正好叫 total：读数里它和「合计」各是各的一行', async () => {
  const app = await open('./fixtures/combo-total.tsx', { platform: 'macos', width: 600, height: 320 })
  await app.wait(900)
  await app.hover('id:c-plot')
  await app.wait(400)
  const rows = ['total-name', 'total-value', 'total-delta', 'name-total', 'value-total', 'delta-total'].map((part) => [app.count(`id:c-tooltip-${part}`), app.accessibility(`id:c-tooltip-${part}`)?.name])
  expect(rows).toEqual([[1, '合计'], [1, '32'], [1, '▲ 4'], [1, '甲'], [1, '27'], [1, '持平']])
})

test('堆叠有正有负：读屏和读数写相抵后的合计，图例说明合计那道线', async () => {
  const app = await open('./fixtures/combo-signed.tsx', { platform: 'macos', width: 520, height: 320 })
  await app.wait(1200)
  // 朝下的那一摞，数值写在柱底和横轴的字之间
  const low = box(app, 'c-label-total:2')
  expect(low.y + low.height).toBeLessThanOrEqual(app.layout('text:三')!.y)
  await app.hover('id:c-plot')
  await app.wait(300)
  expect(spoken(app, 'c')).toBe('三；合计 -13 万，比上月少 22 万，低于下限 13 万；其他 0 万，比上月少 4 万；流入 25 万，和上月持平；流出 -38 万，比上月少 18 万')
  // 读数的上下和图上一致：往下叠的排在最后
  const ys = ['其他', '流入', '流出'].map((name) => box(app, `c-tooltip-name-${{ 其他: 'other', 流入: 'in', 流出: 'out' }[name]}`).y)
  expect(ys).toEqual([...ys].sort((a, b) => a - b))
  expect([app.accessibility('id:c-tooltip-total-value')?.name, app.accessibility('id:c-tooltip-value-out')?.name]).toEqual(['-13 万', '-38 万'])
  expect(app.count('id:c-legend-net-total')).toBe(1)
})

test('小数正负相抵正好是 0：读数、同期对比和目标判断都当 0，不写「-0」，也不说低于下限', async () => {
  for (const decimal of ['1.2,-1,-0.2', '0.3,-0.1,-0.2']) {
    const app = await open('./fixtures/combo-signed.tsx', { platform: 'macos', width: 520, height: 320, host: { params: { decimal } } })
    await app.wait(900)
    await app.hover('id:c-plot')
    await app.wait(300)
    expect(spoken(app, 'c')).toContain('一；合计 0 万，和上月持平；')
    expect(app.accessibility('id:c-tooltip-total-value')?.name).toBe('0 万')
    expect(app.count('id:c-legend-missed-bar-floor')).toBe(0)
  }
})

/** 一格里几个数的读数，和图例里有没有解释「没达标」 */
const readCell = async (params: Record<string, string>) => {
  const app = await open('./fixtures/combo-signed.tsx', { platform: 'macos', width: 520, height: 320, host: { params } })
  await app.wait(900)
  await app.hover('id:c-plot')
  await app.wait(300)
  return { said: spoken(app, 'c'), missed: ['bar', 'ring'].flatMap((mark) => ['floor', 'cap'].map((key) => app.count(`id:c-legend-missed-${mark}-${key}`))).some((n) => n > 0) }
}

test('算出来的金额相抵只剩几分：合计、同期和目标说的一致，不写「少 0 万」；真差一分照常报', async () => {
  const paid = 19.99 * 100
  for (const [decimal, before, floor, sum] of [[[paid, -1998.99], [1999, -1998.99], 0.01, '0.01'], [[-1998.99, paid], [-1998.99, 1999], 0.01, '0.01'], [[paid, -1998.985], [1999, -1998.985], 0.015, '0.02']] as const) {
    const { said, missed } = await readCell({ decimal: decimal.join(), before: before.join(), floor: String(floor) })
    expect(said).toContain(`合计 ${sum} 万，和上月持平；`)
    expect([said.includes('下限'), missed]).toEqual([false, false])
  }
  const most = await readCell({ decimal: '1000000000000,-999999999999.99', before: '1000000000000,-1000000000000', floor: '0.02' })
  expect(most.said).toContain('合计 0.01 万，比上月多 0.01 万，低于下限 0.01 万；')
  expect(most.missed).toBe(true)
})

test('一笔钱分成几份再扣：合计、同期、上限和下限跟一笔扣完说的一样', async () => {
  const year = 120000000000.75
  const months = Array<number>(12).fill(year / 12)
  const zeros = Array<number>(13).fill(0)
  const flat = await readCell({ decimal: [...months, -year].join(), before: zeros.join(), limit: '0' })
  expect(flat.said).toContain('合计 0 万，和上月持平；')
  expect(flat.missed).toBe(false)
  const short = await readCell({ decimal: [-(year + 0.01), ...months].join(), before: zeros.join(), floor: '0' })
  expect(short.said).toContain('合计 -0.01 万，比上月少 0.01 万，低于下限 0.01 万；')
  expect(short.missed).toBe(true)
  const split = { decimal: '-0.125,1000000000000,-0.125', before: '1000000000000,-0.25,0' }
  const most = await readCell({ ...split, limit: '999999999999.75' })
  expect(most.said).toContain('999,999,999,999.75 万，和上月持平；')
  expect(most.missed).toBe(false)
  const least = await readCell({ ...split, floor: '999999999999.76' })
  expect(least.said).toContain('和上月持平，低于下限 0.01 万；')
  expect(least.missed).toBe(true)
})

test('算出来的比例正好达标：说持平、刚好在线上，不画警示圈；真超了照常报', async () => {
  for (const [left, all, limit] of [[5, 100, 5], [8, 100, 8], [6, 10000, 0.06]]) {
    const at = (1 - (all - left) / all) * 100
    for (const line of ['limit', 'floor']) {
      const { said, missed } = await readCell({ decimal: String(at), before: String(limit), [line]: String(limit), line: '1' })
      expect(said).toContain(`和上月持平，刚好在${line === 'limit' ? '上限' : '下限'}`)
      expect(missed).toBe(false)
    }
  }
  const over = await readCell({ decimal: String((1 - 9993 / 10000) * 100), before: '0.06', limit: '0.06', line: '1' })
  expect(over.said).toContain('比上月多 0.01 万，高于上限 0.01 万')
  expect(over.missed).toBe(true)
})

const table = async () => {
  const app = await open('./fixtures/combo-table.tsx', { platform: 'macos', width: 420, height: 320 })
  await app.wait(900)
  return { app, title: () => app.accessibility('id:t-readout-title')?.name }
}

// 原来指着的那格字加粗变宽，挤到的邻居让开，指针一路划过去，横轴的字跟着一个个消失
test('指着哪一格，横轴上的字都在原地，一个也不少', async () => {
  const { app } = await table()
  const axis = () => ['N1', 'N2', 'N4'].map((name) => app.layout(`text:${name}`)).map((box) => box && [box.x, box.width])
  await app.hover('id:outside')
  const still = axis()
  // 指着正中的 N3
  await app.hover('id:t-plot')
  expect(axis()).toEqual(still)
})

test('滚动的读数表：指针从图移进表里，还是刚才那一格；离开整块才回到最后一格', async () => {
  const { app, title } = await table()
  expect(title()).toBe('N5')
  await app.hover('id:t-plot')
  expect(title()).toBe('N3')
  await app.hover('id:t-readout-rows')
  expect(title()).toBe('N3')
  await app.scroll('id:t-readout-rows', 500)
  await app.wait(300)
  expect(title()).toBe('N3')
  await app.hover('id:outside')
  expect(title()).toBe('N5')
})

test('滚动的读数表：按 Home 选中第一格再按 Tab 进表，还是第一格；表里也能用方向键换格，Esc 回到最后一格', async () => {
  const { app, title } = await table()
  await app.keyboard.press('tab')
  await app.keyboard.press('home')
  expect(title()).toBe('N1')
  for (const key of ['tab', 'down', 'down']) {
    await app.keyboard.press(key)
    expect(title()).toBe('N1')
  }
  await app.keyboard.press('right')
  expect(title()).toBe('N2')
  await app.keyboard.press('escape')
  expect(title()).toBe('N5')
})

for (const [key, name, to] of [['left', '左', '一格'], ['right', '右', '三格'], ['home', 'Home', '一格'], ['end', 'End', '三格']] as const)
  test(`指针停着时格数从 5 变成 3，正在看二格：按一下${name}就到${to}`, async () => {
    const app = await states({ trim: '1' })
    await focus(app, 'c')
    await app.hover('id:c-plot')
    expect(spoken(app, 'c')).toContain('三格')
    await app.wait(1300)
    expect(spoken(app, 'c')).toContain('二格')
    await app.keyboard.press(key)
    expect(spoken(app, 'c').slice(0, 2)).toBe(to)
  })

test('关掉唯一有数的系列：写暂无数据，不剩一张只有轴的空图；图例还在，点回来图就回来', async () => {
  for (const [params, row] of [[{}, 'h-legend-s0'], [{ many: '1' }, 'h-legend-s0']] as const) {
    const app = await open('./fixtures/combo-hidden.tsx', { platform: 'macos', width: 420, height: 320, host: { params } })
    await app.wait(900)
    expect([app.count('id:h-empty'), app.count('id:h-plot')]).toEqual([0, 1])
    await app.press(`id:${row}`)
    await app.wait(400)
    expect([app.count('id:h-empty'), app.count('id:h-plot')]).toEqual([1, 0])
    await app.press(`id:${row}`)
    await app.wait(400)
    expect([app.count('id:h-empty'), app.count('id:h-plot')]).toEqual([0, 1])
  }
})

test('指针路过再移开，回到方向键选的那一格；焦点离开才取消', async () => {
  const app = await states()
  await focus(app, 'c')
  await app.keyboard.press('right')
  expect(app.texts()).toContain('正在看：1')
  await app.hover('id:c-plot')
  expect(app.texts()).toContain('正在看：2')
  await app.hover('id:cut')
  expect(app.texts()).toContain('正在看：1')
  await app.keyboard.press('shift+tab')
  expect(app.texts()).toContain('正在看：无')
})
