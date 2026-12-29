// covers: DonutChart, ChartLegend
import { expect, open, test } from './app'
import type { App } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'
import { readPng } from './png'

/** 手动时钟：可以停在换数据的途中 */
const start = async (params?: Record<string, string>) => {
  const app = await open('./fixtures/donut-chart.tsx', { platform: 'macos', width: 1180, height: 1400, clock: { time: 1000 }, ...(params ? { host: { params } } : {}) })
  await app.waitFor('id:linked-plot')
  await app.wait(900)
  return app
}
const says = (app: App, prefix: string) => app.texts().find((text) => text.startsWith(prefix))
const value = (app: App, id: string) => String(app.accessibility(`id:${id}-plot`)?.value ?? '')
const box = (app: App, id: string) => app.layout(`id:${id}`)!
const opacity = (app: App, id: string) => Math.round((app.viewStyle(`id:${id}`)?.effectiveOpacity ?? 1) * 10) / 10
const inside = (a: { x: number; y: number; width: number; height: number }, b: typeof a) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width + 0.5 && a.y + a.height <= b.y + b.height + 0.5

/** 圈上某一处（0–1 圈，从 12 点顺时针）的坐标，落在环带中间 */
const spot = (app: App, id: string, turn: number, band: number) => {
  const { width, height } = box(app, `${id}-plot`)
  return { x: width / 2 + Math.sin(turn * Math.PI * 2) * band, y: height / 2 - Math.cos(turn * Math.PI * 2) * band }
}

test('和旁边的清单联动：指着哪边两边都亮，圆心换成那一段的占比；点一下打开它', async () => {
  const app = await start()
  expect(app.texts()).toContain('合计（个）')
  await app.hover('id:linked-row-c1')
  await app.wait(300)
  expect(value(app, 'linked')).toBe('电话 246 个，占 21%，第 2 / 6 项')
  expect([opacity(app, 'linked-row-c1-dot'), opacity(app, 'linked-row-c0-dot')]).toEqual([1, 0.4])
  // 从图上指：清单那行跟着亮，并通知外面是哪一段
  await app.hover('id:linked-first')
  await app.wait(300)
  expect([says(app, '报过'), opacity(app, 'linked-row-c0-dot'), opacity(app, 'linked-row-c1-dot')]).toEqual(['报过 c0', 1, 0.4])
  await app.press('id:linked-plot', { position: spot(app, 'linked', 0.45, 70) })
  expect(says(app, '打开了')).toBe('打开了 c1')
  await app.press('id:linked-row-c3')
  expect(says(app, '打开了')).toBe('打开了 c3')
  // 从清单直接移到圆心：环心回到合计，读屏也是，清单不再压淡别的行
  for (const spot of ['row-c3', 'hole']) {
    await app.hover(`id:linked-${spot}`)
    await app.wait(300)
  }
  expect([value(app, 'linked'), opacity(app, 'linked-row-c0-dot')]).toEqual(['网页 400 个；电话 246 个；邮件 178 个；应用内 139 个；微信 114 个；门店 97 个', 1])
  expect(app.texts()).toContain('1,174')
  // 指着圆心不算
  for (const [spot, key] of [['first', 'c0'], ['hole', '空']] as const) {
    await app.hover(`id:linked-${spot}`)
    await app.wait(60)
    expect(says(app, '报过')).toBe(`报过 ${key}`)
  }
})

test('键盘：方向键逐段走，读出数值、占比和第几项，回车打开（真窗口；无头不派发按键）', async () => {
  const app = await open('./fixtures/donut-chart.tsx', { platform: 'macos', width: 1180, height: 1000 })
  if (!(await realPlatform(app))) return
  await app.waitFor('id:linked-plot')
  // 没选中时把每一段都读出来
  expect(value(app, 'linked')).toBe('网页 400 个；电话 246 个；邮件 178 个；应用内 139 个；微信 114 个；门店 97 个')
  for (let k = 0; k < 12 && says(app, '报过') !== '报过 c0'; k++) for (const key of ['tab', 'right']) await app.keyboard.press(key)
  expect(value(app, 'linked')).toContain('第 1 / 6 项')
  await app.keyboard.press('left')
  expect(value(app, 'linked')).toContain('第 6 / 6 项')
  for (const key of ['home', 'down']) await app.keyboard.press(key)
  expect(value(app, 'linked')).toBe('电话 246 个，占 21%，第 2 / 6 项')
  await app.keyboard.press('enter')
  expect(says(app, '打开了')).toBe('打开了 c1')
  await app.keyboard.press('escape')
  expect(says(app, '报过')).toBe('报过 空')
})

test('名称写在环外：每个都在图里、互不重叠、不压环；点标签等于点那一段', async () => {
  const app = await start()
  for (const turn of [0, 1, 2]) {
    if (turn) {
      await app.press('id:shuffle')
      await app.wait(900)
    }
    const plot = box(app, 'outside-plot')
    const labels = Array.from({ length: 8 }, (_, i) => app.layout(`id:outside-label-c${i}`)).filter((l) => l !== null && l !== undefined)
    expect(labels.length).toBeGreaterThan(4)
    for (const [i, a] of labels.entries()) {
      expect(inside(a, plot)).toBe(true)
      for (const b of labels.slice(i + 1)) expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y).toBe(true)
      const corners = [a.x, a.x + a.width].map((x) => Math.abs(x - plot.x - plot.width / 2))
      expect(Math.min(...corners)).toBeGreaterThan(plot.height / 2 - 6)
    }
  }
  expect(app.count('id:outside-list')).toBe(0)
  await app.press('id:outside-label-c0')
})

test('太小的不出标签：占比不到 4% 的只在指到时说', async () => {
  const app = await start({ now: '1' })
  await app.press('id:to-speck')
  await app.wait(900)
  expect(app.texts()).toContain('乙  100%')
  expect(app.count('id:small-label-a')).toBe(0)
})

test('段多或放不下：改成清单，全都列着，亮着的那一行滚进来；数字两列上下对齐', async () => {
  const app = await start()
  for (const id of ['many', 'narrow']) {
    expect(app.count(`id:${id}-label-c0`)).toBe(0)
    expect(app.count(`id:${id}-item-c${id === 'many' ? 23 : 6}`)).toBe(1)
    expect(inside(box(app, `${id}-list`), { ...box(app, id), height: 9999 })).toBe(true)
  }
  // 窄的一张清单在环下面，不挤到旁边
  expect(box(app, 'narrow-item-c0').y).toBeGreaterThan(box(app, 'narrow-plot').y + box(app, 'narrow-plot').height)
  const visible = () => inside(box(app, 'many-item-c23'), box(app, 'many'))
  expect(visible()).toBe(false)
  await app.hover('id:many-last')
  await app.wait(600)
  expect(value(app, 'many')).toContain('第 24 / 24 项')
  expect(visible()).toBe(true)
})

test('颜色：自己指定的照用，其余自动取且不重复；只读的小环几段都没给颜色时也分得开', async () => {
  const app = await start()
  const dot = (id: string, i: number) => app.viewStyle(`id:${id}-item-c${i}-dot`)?.backgroundColor?.toLowerCase().slice(0, 7)
  expect(dot('chosen', 2)).toBe('#16a34a')
  expect(new Set([0, 1, 2, 3].map((i) => dot('chosen', i))).size).toBe(4)
  // 选的正好是默认色的第一个：没选的让开它
  expect(new Set([0, 1, 2, 3].map((i) => dot('clash', i))).size).toBe(4)
  expect(new Set(Array.from({ length: 24 }, (_, i) => dot('many', i))).size).toBe(24)
  expect(app.accessibility('id:still')?.label).toBe('只读：网页 400；电话 246；邮件 178')
  // 换数据不换色
  const before = Array.from({ length: 24 }, (_, i) => dot('many', i))
  await app.press('id:shuffle')
  await app.wait(700)
  expect(Array.from({ length: 24 }, (_, i) => dot('many', i))).toEqual(before)
})

test('全是 0：只剩一圈底轨，圆心写 0，指着也没有哪一段', async () => {
  const app = await start()
  await app.hover('id:zero-plot')
  expect(value(app, 'zero')).toBe('网页 0 个；电话 0 个；邮件 0 个')
})

/** 按下按钮，1 秒后数据变；停在刚变的那一刻 */
const change = async (app: App, id: string, data: string) => {
  await app.press(`id:to-${id}`)
  for (let k = 0; k < 60 && !app.texts().includes(data); k++) await app.wait(20)
  expect(app.texts()).toContain(data)
}

// 甲一直盖着正下方；乙在 12 点左边收掉、在 12 点右边长出来，途中两边都是乙。按一下时间就往前走，所以每一处各开一次
for (const [where, turn, key] of [['正下方', 0.5, 'a'], ['12 点左边', 0.95, 'b'], ['12 点右边', 0.02, 'b']] as const)
  test(`对调顺序的途中：点${where}，打开的就是画在那里的那一段`, async () => {
    const app = await start()
    await change(app, 'seventy', '数据 a70 b30')
    await app.wait(700)
    await change(app, 'swap', '数据 b30 a70')
    await app.wait(100)
    await app.press('id:small-plot', { position: spot(app, 'small', turn, 44) })
    expect(says(app, '打开了')).toBe(`打开了 ${key}`)
  })

test('指针停着不动时换了数据：图形停下后，亮着的、读出来的换成指针下面现在的那一段', async () => {
  const app = await start()
  await change(app, 'seventy', '数据 a70 b30')
  await app.wait(700)
  await app.press('id:to-swap')
  await app.hover('id:small-spot')
  expect([value(app, 'small'), says(app, '报过')]).toEqual(['甲 70，占 70%，第 1 / 2 项', '报过 a'])
  await app.wait(1600)
  expect(app.texts()).toContain('数据 b30 a70')
  expect([value(app, 'small'), says(app, '报过')]).toEqual(['乙 30，占 30%，第 1 / 2 项', '报过 b'])
  expect(app.texts()).toContain('30%')
})

test('删掉的一段在原处收掉：途中点它什么也不打开，收完点同一处是补上来的那段', async () => {
  const app = await start()
  await change(app, 'seventy', '数据 a70 b30')
  await app.wait(700)
  await change(app, 'drop', '数据 b30')
  await app.press('id:small-plot', { position: spot(app, 'small', 0.2, 44) })
  expect(says(app, '打开了')).toBe('打开了 无')
  await app.wait(600)
  await app.press('id:small-plot', { position: spot(app, 'small', 0.2, 44) })
  expect(says(app, '打开了')).toBe('打开了 b')
})

for (const [name, live] of [['只看的环', false], ['能指向的环', true]] as const) {
  test(`${name}：段都收掉以后只剩底轨，和一开始就是空的一个颜色（真窗口；无头没有画面）`, async () => {
    /** 环带中线上 8 处的颜色 */
    const drawn = async (from: number[], to: number[]) => {
      const app = await open('./fixtures/ring-empty.tsx', { platform: 'macos', width: 240, height: 200, colorScheme: 'light', host: { params: { from: JSON.stringify(from), to: JSON.stringify(to), ...(live ? { live: '1' } : {}) } } })
      if (!(await realPlatform(app))) return null
      await app.wait(900)
      await app.press('id:go')
      await app.wait(900)
      const { width, at } = readPng(await app.screenshot())
      const ring = box(app, 'ring')
      const scale = width / 240
      return Array.from({ length: 8 }, (_, i) => at((ring.x + 48 + 40 * Math.sin((i * Math.PI) / 4)) * scale, (ring.y + 48 - 40 * Math.cos((i * Math.PI) / 4)) * scale))
    }
    const track = await drawn([], [])
    if (!track) return
    for (const [from, to] of [[[75, 25], [0, 0]], [[50, 50], []], [[100], []]]) {
      const left = await drawn(from, to)
      const off = Math.max(...left!.flatMap((rgb, i) => rgb.map((v, k) => Math.abs(v - track[i][k]))))
      expect({ from, to, 差得多: off > 3 }).toEqual({ from, to, 差得多: false })
    }
  })
}

test('键和普通对象自带的成员同名：照样画、照样点得开', async () => {
  const app = await start({ now: '1' })
  await app.press('id:to-odd')
  await app.wait(900)
  for (const [key, turn] of [['constructor', 0.2], ['toString', 0.6], ['__proto__', 0.9]] as const) {
    await app.press('id:small-plot', { position: spot(app, 'small', turn, 44) })
    expect(says(app, '打开了')).toBe(`打开了 ${key}`)
  }
})

test('能点开的环一段都没有时，读屏不报成按钮；有了数据又是按钮', async () => {
  const ring = async (from: number[], to: number[]) => {
    const app = await open('./fixtures/ring-empty.tsx', { platform: 'macos', width: 240, height: 200, host: { params: { from: JSON.stringify(from), to: JSON.stringify(to), live: '1' } } })
    await app.wait(900)
    const read = () => app.accessibility('id:ring-plot')
    const before = read()
    await app.press('id:go')
    await app.wait(900)
    return [before, read()].map((e) => [e?.role, e?.name])
  }
  const [full, empty] = [['button', '环：2 段，用方向键逐段读'], ['image', '环，暂无数据']]
  expect(await ring([75, 25], [])).toEqual([full, empty])
  expect(await ring([], [75, 25])).toEqual([empty, full])
})

test('受控的环：指着的那段连同数据一起没了，告诉外面一次；数据回来后不自己亮，也不会按回车打开它', async () => {
  const app = await open('./fixtures/ring-controlled.tsx', { platform: 'macos', width: 500, height: 420 })
  const state = () => app.accessibility('id:away')?.name
  await app.wait(700)
  await app.press('id:cycle')
  await app.hover('id:spot')
  expect(state()).toBe('选中 a，报过 a，打开 无')
  await app.wait(1500)
  await app.hover('id:away')
  expect(state()).toBe('选中 空，报过 a、空，打开 无')
  await app.wait(2200)
  expect(app.accessibility('id:ring-plot')?.value).toBe('甲 70；乙 30')
  if (await realPlatform(app)) {
    await app.keyboard.press('tab')
    await app.keyboard.press('enter')
    expect(state()).toBe('选中 空，报过 a、空，打开 无')
  }
  // 外面自己选的不动：数据没了又回来，还是它
  const other = await open('./fixtures/ring-controlled.tsx', { platform: 'macos', width: 500, height: 420 })
  await other.wait(700)
  await other.press('id:outer')
  await other.wait(3700)
  expect(other.accessibility('id:away')?.name).toBe('选中 b，报过 无，打开 无')
  expect(other.accessibility('id:ring-plot')?.value).toBe('乙 30，占 30%，第 2 / 2 项')
})

test('方向键选了一段，指针路过别的段再移开，回到选的那一段；焦点离开才取消（真窗口；无头不发按键）', async () => {
  const app = await open('./fixtures/ring-controlled.tsx', { platform: 'macos', width: 500, height: 420 })
  if (!(await realPlatform(app))) return
  const state = () => String(app.accessibility('id:away')?.name).split('，')[0]
  await app.wait(700)
  for (const key of ['tab', 'right']) await app.keyboard.press(key)
  expect(state()).toBe('选中 a')
  await app.hover('id:spot-b')
  expect(state()).toBe('选中 b')
  await app.hover('id:away')
  expect(state()).toBe('选中 a')
  await app.keyboard.press('shift+tab')
  expect(app.accessibility('id:away')?.name).toBe('选中 空，报过 a、b、a、空，打开 无')
})

test('受控的图例：有焦点的那一行连同数据一起没了，也告诉外面；数据回来不自己亮（真窗口；无头不移焦点）', async () => {
  const app = await open('./fixtures/ring-controlled.tsx', { platform: 'macos', width: 500, height: 420 })
  if (!(await realPlatform(app))) return
  const state = () => String(app.accessibility('id:away')?.name).split('，')[0]
  await app.wait(700)
  await app.press('id:cycle')
  // 环、甲、乙
  for (const key of ['tab', 'tab', 'down']) await app.keyboard.press(key)
  expect(state()).toBe('选中 b')
  await app.wait(1200)
  expect(state()).toBe('选中 空')
  await app.wait(2400)
  expect(app.count('id:row-b')).toBe(1)
  expect(state()).toBe('选中 空')
})

/** 受控的环和图例：outer 从外面改选（a、b、n 是都不选）、清空（e）、恢复（f），指针和焦点不动；said 是现在选中哪段、报过什么、打开了哪段 */
const controlled = async (lag = 0) => {
  const app = await open('./fixtures/ring-controlled.tsx', { platform: 'macos', width: 500, height: 420, host: { params: { lag } } })
  await app.wait(700)
  return {
    app,
    said: () => app.accessibility('id:away')?.name,
    outer: async (key: string) => {
      await app.keyboard.press(key)
      await app.wait(80)
    },
  }
}

for (const [part, spot, tabs] of [['环', 'spot', ['tab', 'home']], ['图例', 'row-a', ['tab', 'tab']]] as const)
  for (const by of ['指针', '键盘'] as const)
    for (const order of ['走开', '清空、走开', '走开、清空'] as const)
      test(`受控的${part}：${by}选了甲，再${order}、恢复：自己选的只清一次，外面改选过的不动${by === '键盘' ? '（真窗口；无头不发按键）' : ''}`, async () => {
        let chart = await controlled()
        if (by === '键盘' && !(await realPlatform(chart.app))) return
        for (const chosen of [[], ['b'], ['b', 'a'], ['n']] as const) {
          // 用键盘的每次重新开：失焦后焦点停在哪，各平台不一样
          if (by === '键盘' && chosen.length) chart = await controlled()
          const { app, said, outer } = chart
          await outer('r')
          if (by === '指针') await app.hover(`id:${spot}`)
          else for (const key of tabs) await app.keyboard.press(key)
          expect(said()).toBe('选中 a，报过 a，打开 无')
          for (const key of chosen) await outer(key)
          for (const act of order.split('、')) {
            if (act === '清空') await outer('e')
            else if (by === '指针') await app.hover('id:away')
            else await app.keyboard.press('shift+tab')
          }
          await outer('f')
          await app.wait(400)
          const last = chosen[chosen.length - 1] ?? 'n'
          expect([chosen, said()]).toEqual([chosen, `选中 ${last === 'n' ? '空' : last}，报过 ${chosen.length ? 'a' : 'a、空'}，打开 无`])
        }
      })

for (const [part, row] of [['环', 'spot'], ['图例', 'row']] as const)
  test(`外面晚一步才照做的${part}：都在下一次之前跟上，和当场照做一样；攒着几次才跟上，移开后停在最后那一项，再指一下别的、移开就灭`, async () => {
    const { app, said, outer } = await controlled(2)
    // 焦点在环上，没按方向键：回车只开亮着的那一段
    const real = await realPlatform(app)
    if (real) await app.keyboard.press('tab')
    const [a, b] = part === '环' ? ['id:spot', 'id:spot-b'] : ['id:row-a', 'id:row-b']
    for (const at of [a, b, a, 'id:away']) {
      await app.hover(at)
      await outer('w')
    }
    if (real) await app.keyboard.press('enter')
    expect(said()).toBe('选中 空，报过 a、b、a、空，打开 无')
    await outer('r')
    for (const at of [a, b, a]) await app.hover(at)
    for (const _ of [1, 2]) await outer('w')
    await app.hover('id:away')
    expect(said()).toBe('选中 a，报过 a、b、a，打开 无')
    for (const at of [b, 'id:away']) {
      await app.hover(at)
      await outer('w')
    }
    expect(said()).toBe('选中 空，报过 a、b、a、b、空，打开 无')
  })

test('受控的环：外面改选、图例借走之后，按 Home 照样选回第一段，回车打开的是它（真窗口；无头不发按键）', async () => {
  const { app, said, outer } = await controlled()
  if (!(await realPlatform(app))) return
  for (const key of ['tab', 'home']) await app.keyboard.press(key)
  await app.hover('id:spot-b')
  await app.hover('id:away')
  expect(said()).toBe('选中 a，报过 a、b、a，打开 无')
  await outer('b')
  for (const key of ['home', 'enter']) await app.keyboard.press(key)
  expect(said()).toBe('选中 a，报过 a、b、a、a，打开 a')
  // 指到图例的另一行再移开，回环上指着甲
  await app.hover('id:row-b')
  await app.hover('id:away')
  expect(String(said()).split('，')[0]).toBe('选中 空')
  await app.hover('id:spot')
  for (const key of ['home', 'enter']) await app.keyboard.press(key)
  expect(String(said()).split('，')[0]).toBe('选中 a')
})
