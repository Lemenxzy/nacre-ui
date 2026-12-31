// covers: ComboChart
import { expect, test } from 'nsh/test'
import { DOCK_GAP, TIP_FRAME, dockHeight, planTip, tipPlace, tipRoom } from '../../src/chartTip'
import type { TipCell } from '../../src/chartTip'
import { diffOf, sumOf } from '../../src/chartLayout'
import type { Rect } from '../../src/chartLayout'
import { bridge } from '../../src/chartMotion'
import { misses, planCombo, planSlotLabels, planValueLabels, refitCombo } from '../../src/comboGeometry'
import type { ComboInput, ReferenceInput } from '../../src/comboGeometry'

type Series = ComboInput['series'][number]
const plain = { text: String }
const percent = { max: 100, text: (v: number) => `${v}%` }
const series = (key: string, mark: Series['mark'], values: (number | null)[], axis: Series['axis'] = 'left'): Series => ({ key, mark, axis, values, visible: true })
const reference = (key: string, value: number, goal: ReferenceInput['goal'], over: Partial<ReferenceInput> = {}): ReferenceInput => ({ key, value, goal, axis: 'left', tag: `${key} ${value}`, ...over })
const input = (over: Partial<ComboInput>): ComboInput => ({ count: 3, series: [], stacked: false, left: plain, references: [], valueLabels: 'key', gapText: '无数据', box: { w: 400, h: 220 }, ...over })
const hit = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

test('刻度变宽不算拖窗口：换数据时照样变形', () => {
  const a = planCombo(input({ series: [series('a', 'bar', [10, 20, 30])] }))
  const b = planCombo(input({ series: [series('a', 'bar', [10_000, 20_000, 30_000])] }))
  expect(a.w === b.w).toBe(false)
  expect(a.shape!.frame).toBe(b.shape!.frame)
})

test('双轴：两侧刻度一样多、落在同一批网格线上，百分比固定 0–100', () => {
  for (const h of [150, 160, 180, 220, 300]) {
    const p = planCombo(input({ series: [series('a', 'bar', [37, 128, 90]), series('b', 'line', [77, 98, 60], 'right')], right: percent, box: { w: 400, h } }))
    expect(p.leftTicks.map((t) => t.y)).toEqual(p.rightTicks.map((t) => t.y))
    expect(p.rightTicks[0].text).toBe('0%')
    expect(p.rightTicks[p.rightTicks.length - 1].text).toBe('100%')
    expect(p.rightTicks.every((t) => /^\d+%$/.test(t.text))).toBe(true)
  }
})

test('数据都在参考线下面时刻度也要够到参考线；挨着的两块牌子不叠，都在图里', () => {
  const p = planCombo(input({ series: [series('a', 'line', [1, 2, 3])], references: [reference('甲', 60, 'below'), reference('乙', 61, 'below')] }))
  expect(p.left.top >= 61).toBe(true)
  const [a, b] = p.tags
  expect(Math.abs(a.y - b.y) >= 18).toBe(true)
  for (const t of p.tags) expect(t.y >= -9 && t.y <= p.h).toBe(true)
})

test('没达标的柱换色：参考线只管一个系列时才换；堆叠比的是合计', () => {
  const two = [series('a', 'bar', [10, 50, null]), series('b', 'bar', [10, 50, 10])]
  const bad = (over: Partial<ComboInput>) => planCombo(input({ series: two, ...over }))
  expect([...bad({ references: [reference('目标', 40, 'above', { series: 'a' })] }).badBars]).toEqual(['a 0'])
  expect([...bad({ references: [reference('目标', 40, 'above')] }).badBars]).toEqual([])
  expect([...bad({ series: [two[1]], references: [reference('目标', 40, 'above')] }).badBars]).toEqual(['b 0', 'b 2'])
  expect(bad({ stacked: true, references: [reference('下限', 30, 'above')] }).badTotals).toEqual([0, 2])
})

test('关掉一个系列，坐标个数不变，关掉的收成零宽，另一根补上它的位置', () => {
  const both = input({ series: [series('a', 'bar', [10, 20, 30]), series('b', 'bar', [5, 5, 5])], box: { w: 200, h: 220 } })
  const one = planCombo({ ...both, series: [{ ...both.series[0], visible: false }, both.series[1]] })
  expect(one.shape!.to.length).toBe(planCombo(both).shape!.to.length)
  expect(one.shape!.to[2]).toBe(0)
  expect(one.barW > planCombo(both).barW).toBe(true)
})

test('并排的柱再多也画得出来：缝跟着变细，柱至少是缝的两倍宽，不出自己那一格；不挤时缝还是 2', () => {
  for (const [bars, count, w] of [[2, 8, 560], [9, 24, 496], [6, 24, 320], [20, 8, 400], [24, 24, 300]]) {
    const all = Array.from({ length: bars }, (_, k) => series(`s${k}`, 'bar', Array.from({ length: count }, () => 35)))
    const p = planCombo(input({ count, series: all, box: { w, h: 240 } }))
    const first = p.barRects.filter((b) => b.i === 0).map((b) => b.rect)
    expect(first.length).toBe(bars)
    const gap = first[1].x - first[0].x - first[0].w
    expect([bars, count, p.barW > 0, p.barW >= gap * 2 - 1e-9, gap > 0]).toEqual([bars, count, true, true, true])
    if (bars === 2) expect(Math.abs(gap - 2)).toBeLessThan(1e-9)
    const last = first[bars - 1]
    expect(last.x + last.w - first[0].x <= p.step).toBe(true)
  }
})

test('参考线管的系列关掉后，刻度不再为它留高；管整根轴的参考线照样留', () => {
  const top = (hide: string[], over: Partial<ReferenceInput>) =>
    planCombo(input({ series: [series('大', 'bar', [800, 900, 700]), series('小', 'bar', [1, 5, 3])].map((s) => ({ ...s, visible: !hide.includes(s.key) })), references: [reference('上限', 1000, 'below', over)] })).left.top
  expect(top([], { series: '大' }) >= 1000).toBe(true)
  expect(top(['大'], { series: '大' }) <= 10).toBe(true)
  expect(top(['大'], {}) >= 1000).toBe(true)
})

test('常驻数值不压柱、不互相叠；key 最多 4 个，相同的值只标一次，all 挤不下的不写', () => {
  const data = input({ count: 6, series: [series('bar', 'bar', [90, 120, 80, 128, 110, 60]), series('line', 'line', [60, 60, 60, 98, 70, 60], 'right')], right: percent })
  for (const valueLabels of ['key', 'all'] as const) {
    const p = planCombo({ ...data, valueLabels })
    const labels = planValueLabels({ ...data, valueLabels }, p)
    if (valueLabels === 'key') {
      expect(labels.length > 1 && labels.length <= 4).toBe(true)
      expect(labels.filter((l) => l.text === '60%').length <= 1).toBe(true)
    }
    labels.forEach((l, i) => {
      for (const b of p.barRects) if (l.key !== `${b.key} ${b.i}`) expect(hit(l, b.rect)).toBe(false)
      for (const o of labels.slice(i + 1)) expect(hit(l, o)).toBe(false)
    })
  }
  expect(planValueLabels({ ...data, valueLabels: 'none' }, planCombo(data))).toEqual([])
})

test('双轴窄图里断口的说明避开 160 的网格线，和 85% 的参考线至少隔 8', () => {
  const data = input({
    count: 12, left: { ...plain, max: 160 }, right: percent, tickCount: 5, box: { w: 342, h: 142 },
    series: [
      series('answered', 'bar', [32, 48, 66, 81, 74, 58, 63, 88, 96, 79, 54, 37]),
      series('score', 'line', [82, 88, 91, 86, 79, null, 84, 93, 95, 90, 87, 81], 'right'),
    ],
    references: [reference('目标', 85, 'above', { axis: 'right', tag: '85%' })],
  })
  const p = planCombo(data)
  const gap = planValueLabels(data, p).find((l) => l.muted)!
  expect(gap.text).toBe('无数据')
  expect(gap.y + gap.h <= p.y('left')(160) - 2).toBe(true)
  expect(p.y('right')(85) - gap.y - gap.h >= 8).toBe(true)
  expect(!!gap.backdrop).toBe(false)
})

test('常驻数值和当前格先挪开网格，网格密得放不下时才垫底；有参考线的地方不能压上去', () => {
  for (const tickCount of [5, 11]) {
    const data = input({ count: 1, left: percent, tickCount, box: { w: 300, h: 206 }, series: [series('bar', 'bar', [71])] })
    const p = planCombo(data)
    for (const labels of [planValueLabels(data, p), planSlotLabels(data, p, 0)]) {
      expect(labels.length).toBe(1)
      const [l] = labels
      const overlaps = p.left.ticks.some((t) => hit(l, { x: 0, y: Math.round(p.y('left')(t)), w: p.w, h: 1 }))
      expect([overlaps, !!l.backdrop]).toEqual([tickCount === 11, tickCount === 11])
    }
  }
  const target = input({ count: 1, left: percent, box: { w: 300, h: 206 }, series: [series('bar', 'bar', [66])], references: [reference('目标', 69, 'above')] })
  const p = planCombo(target)
  const [label] = planValueLabels(target, p)
  expect(label.y - p.y('left')(69) >= 8 || p.y('left')(69) - label.y - label.h >= 8).toBe(true)
})

test('没达标的点，数值不挪到参考线的另一边；常驻的、当前格的都一样', () => {
  for (const w of [260, 342, 480, 700]) for (const h of [110, 142, 206, 280]) for (const max of [160, 200]) {
    const values = [82, 88, 91, 86, 79, null, 84, 93, 95, 90, 87, 81]
    const data = input({
      count: 12, left: { ...plain, max }, right: percent, box: { w, h },
      series: [series('answered', 'bar', [32, 48, 66, 81, 74, 58, 63, 88, 96, 79, 54, 37]), series('score', 'line', values, 'right')],
      references: [reference('目标', 85, 'above', { axis: 'right', tag: '85%' })],
    })
    const p = planCombo(data)
    const line = p.y('right')(85)
    const all = [...planValueLabels(data, p), ...values.flatMap((v, i) => (v === null ? [] : planSlotLabels(data, p, i)))]
    const wrong = all.filter((l) => l.text.endsWith('%') && (l.y + l.h / 2 < line) !== (Number.parseInt(l.text) > 85)).map((l) => `${w}x${h} ${l.text}`)
    expect(wrong).toEqual([])
  }
})

test('缺值点的坐标落在两侧的连线上，不按 0 放；实测的 0 照旧', () => {
  expect(bridge([100, null, null, 40, null])).toEqual([100, 80, 60, 40, 40])
  expect(bridge([null, 5, 0])).toEqual([5, 5, 0])
  const at = (values: (number | null)[]) => planCombo(input({ series: [series('a', 'line', values)], left: percent }))
  expect(at([100, null, 100]).shape!.to).toEqual(at([100, 100, 100]).shape!.to)
  // 断口两端各一个点，读得出是缺数据
  expect(at([100, null, 100]).dots.map((d) => d.i)).toEqual([0, 2])
})

test('换数据：从此刻的位置接着走；整条从全缺变成有数时直接到位；格数变了从头长', () => {
  const at = (values: (number | null)[]) => planCombo(input({ series: [series('a', 'line', values), series('b', 'line', [40, 40, 40])], left: percent })).shape!
  const [empty, partial, full] = [at([null, null, null]), at([100, null, 100]), at([60, 60, 60])]
  expect(refitCombo(empty.to, empty.meta, full)!.from).toEqual(full.to)
  expect(refitCombo(partial.to, partial.meta, full)!.from).toEqual(partial.to)
  const four = planCombo(input({ count: 4, series: [series('a', 'line', [1, 2, 3, 4])] })).shape!
  expect(refitCombo(partial.to, partial.meta, four)).toBe(null)
})

test('系列换顺序、增减：每条线从自己此刻的位置出发，不接到别人的线上', () => {
  const shape = (...list: [key: string, mark: Series['mark'], value: number][]) =>
    planCombo(input({ series: list.map(([key, mark, v]) => series(key, mark, [v, v, v])), left: percent, references: [reference('目标', 50, 'above')] })).shape!
  const at = (s: ReturnType<typeof shape>, id: string, coords = s.to) => {
    const part = s.meta.parts.find((x) => x.id === id)!
    return coords.slice(part.at, part.at + part.size)
  }
  const old = shape(['甲', 'line', 10], ['乙', 'line', 85])
  const swapped = shape(['乙', 'line', 85], ['甲', 'line', 10])
  expect(swapped.id).not.toBe(old.id)
  expect(refitCombo(old.to, old.meta, swapped)!.from).toEqual(swapped.to)
  // 加一根柱：柱从底部长，线和参考线不动
  const added = shape(['丙', 'bar', 40], ['甲', 'line', 10], ['乙', 'line', 85])
  const from = refitCombo(old.to, old.meta, added)!.from
  expect(at(added, 'line 甲', from)).toEqual(at(old, 'line 甲'))
  expect(at(added, 'ref 目标', from)).toEqual(at(old, 'ref 目标'))
  expect(at(added, 'bar 丙', from).filter((_, i) => i % 4 === 3)).toEqual([0, 0, 0])
})

const cell = (rows: number, name = '分类'): TipCell => ({
  title: '12:00–13:00',
  aside: '比上一小时',
  rows: Array.from({ length: rows }, (_, k) => ({ key: `r${k}`, name: `${name} ${k}`, color: '#000000', shape: 'bar', value: '128 个', delta: { text: '12 个', to: 'up', tone: 'neutral' } })),
})

test('读数框：各种卡宽、格数和系列数下都不出卡片、不盖住当前格，选盖住刻度少的一侧；来回扫最多换一次边', () => {
  for (const w of [180, 240, 268, 328, 528, 900])
    for (const count of [1, 2, 8, 24])
      for (const rows of [1, 3, 8, 24]) {
        const h = 240
        const p = planCombo(input({ count, series: [series('a', 'bar', Array.from({ length: count }, (_, i) => i + 1)), series('b', 'line', Array.from({ length: count }, () => 50), 'right')], right: { max: 100, text: (v) => `${v}%` }, box: { w, h } }))
        const anchors = Array.from({ length: count }, (_, i) => ({ left: p.gutterL + p.cx(i) - p.groupW / 2, right: p.gutterL + p.cx(i) + p.groupW / 2 }))
        const bounds = { w, left: p.gutterL, right: p.gutterR }
        const plan = planTip([cell(rows)], tipRoom(anchors, bounds), { w, h }, h + 40)
        expect(plan.delta > 0).toBe(true)
        if (plan.mode !== 'float') {
          expect((plan.mode === 'dock' ? h : h + 40) - dockHeight(plan) - DOCK_GAP >= 120).toBe(true)
          expect(plan.w <= w - 20).toBe(true)
          continue
        }
        expect(plan.h + TIP_FRAME.h <= h).toBe(true)
        const width = plan.w + TIP_FRAME.w
        const fits = (x: number) => x >= -12 && x + width <= w + 12
        const covers = (x: number) => (fits(x) ? Math.max(0, bounds.left - x) + Math.max(0, x + width - (w - bounds.right)) : Infinity)
        let turns = 0
        for (const order of [anchors, [...anchors].reverse()]) {
          let side: 'left' | 'right' | null = null
          turns = 0
          for (const a of order) {
            const at = tipPlace(a, width, bounds, side)
            expect(fits(at.x)).toBe(true)
            expect(at.x >= a.right || at.x + width <= a.left).toBe(true)
            const other = at.side === 'right' ? a.left - 10 - width : a.right + 10
            expect(covers(at.x) < covers(other) + 16).toBe(true)
            if (side && at.side !== side) turns++
            side = at.side
          }
          expect(turns <= 1).toBe(true)
        }
      }
})

test('读数放哪：放得下就浮在图里，窄了放到图下方，系列太多和图例合成一张表；再矮就在表里滚动', () => {
  const at = (rows: number, w: number, h: number, tall = h + 60) => planTip([cell(rows)], { max: w * 0.6, clear: w * 0.5 }, { w, h }, tall)
  expect([at(2, 528, 260).mode, at(12, 900, 260).mode, at(12, 900, 260).cols]).toEqual(['float', 'float', 2])
  expect([at(2, 268, 260).mode, at(12, 700, 140, 260).mode]).toEqual(['dock', 'table'])
  // 24 个系列：4 栏，每行 44 够手指点（逻辑用例按手机的尺寸算），图还占一半以上
  const many = at(24, 900, 540, 620)
  expect([many.mode, 620 - dockHeight(many) - DOCK_GAP >= 310, many.h <= many.max]).toEqual(['table', true, true])
  const tiny = at(24, 268, 200, 300)
  expect([tiny.mode, tiny.h > tiny.max, 300 - dockHeight(tiny) - DOCK_GAP]).toEqual(['table', true, 120])
})

test('图例里的参考线和没达标标记：管着的系列都关掉时标成不在图上，还留着位置', () => {
  const marks = (hide: string[], stacked = false) => {
    const all = [series('a', 'bar', [10, 90]), series('b', 'bar', [70, 80]), series('c', 'line', [50, 95], 'right')].map((s) => ({ ...s, visible: !hide.includes(s.key) }))
    const references = [
      { key: 'plan', value: stacked ? 100 : 40, axis: 'left' as const, goal: 'above' as const, series: stacked ? undefined : 'a', tag: '预期' },
      { key: 'target', value: 85, axis: 'right' as const, goal: 'above' as const, tag: '目标' },
    ]
    const p = planCombo(input({ count: 2, series: all, stacked, right: { max: 100, text: String }, references, box: { w: 400, h: 240 } }))
    return [p.tags.map((t) => t.on), p.missed.map((m) => `${m.mark} ${m.key} ${m.on}`)]
  }
  expect(marks([])).toEqual([[true, true], ['bar plan true', 'ring target true']])
  expect(marks(['a'])).toEqual([[false, true], ['bar plan false', 'ring target true']])
  expect(marks(['c'])).toEqual([[true, false], ['bar plan true', 'ring target false']])
  expect(marks(['c'], true)).toEqual([[true, false], ['bar plan true', 'ring target false']])
  expect(marks(['a', 'b'], true)).toEqual([[false, true], ['bar plan false', 'ring target true']])
})

test('折线的 key 正好叫 total：图上它的数值和堆叠合计的数值不同名', () => {
  const data = input({ stacked: true, valueLabels: 'all', box: { w: 600, h: 260 }, series: [series('a', 'bar', [10, 20, 30]), series('b', 'bar', [5, 5, 5]), series('total', 'line', [40, 45, 48])] })
  const labels = planValueLabels(data, planCombo(data))
  expect(labels.map((l) => l.text).sort()).toEqual(['15', '25', '35', '40', '45', '48'])
  expect(new Set(labels.map((l) => l.key)).size).toBe(labels.length)
})

/** 某一格从下到上每段占的范围，量成轴上的值 */
const spans = (p: ReturnType<typeof planCombo>, i: number) => {
  const value = (y: number) => p.left.min + (1 - y / p.h) * (p.left.top - p.left.min)
  return Object.fromEntries(p.barRects.filter((b) => b.i === i).map((b) => [b.key, [value(b.rect.y + b.rect.h), value(b.rect.y)]]))
}
const near = (a: number, b: number, off = 0.2) => Math.abs(a - b) <= off

test('堆叠有负数：正的从 0 往上叠、负的从 0 往下叠，互不覆盖；合计是相抵后的数，和图上量得的一致', () => {
  const at = (list: number[]) => planCombo(input({ count: 1, stacked: true, box: { w: 300, h: 300 }, series: list.map((v, k) => series(`s${k}`, 'bar', [v])) }))
  const p = at([10, -4, 4])
  const s = spans(p, 0)
  expect([near(s.s0[0], 0), near(s.s0[1], 10), near(s.s2[0], 10), near(s.s2[1], 14), near(s.s1[0], -4), near(s.s1[1], 0)]).toEqual([true, true, true, true, true, true])
  expect([p.totals[0], p.left.min <= -4, p.left.top >= 14, p.mixed]).toEqual([10, true, true, [0]])
  const two = spans(at([10, -4]), 0)
  expect(near(two.s0[1] + two.s1[0], 6)).toBe(true)
  // 各种正负混着、关掉几个：每一摞的段都不重叠、不出界，两头正好是正的和、负的和
  let seed = 11
  const next = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)
  for (let round = 0; round < 60; round++) {
    const list = Array.from({ length: 1 + Math.floor(next() * 6) }, (_, k) => ({ ...series(`s${k}`, 'bar', Array.from({ length: 5 }, () => (next() < 0.1 ? null : Math.round((next() - 0.45) * 200)))), visible: next() > 0.2 }))
    const plan = planCombo(input({ count: 5, stacked: true, box: { w: 420, h: 320 }, series: list }))
    for (let i = 0; i < 5; i++) {
      const rects = plan.barRects.filter((b) => b.i === i && b.rect.h > 0).map((b) => b.rect).sort((a, b) => a.y - b.y)
      rects.forEach((r, k) => expect(r.y >= -1e-6 && r.y + r.h <= plan.h + 1e-6 && (k === 0 || r.y >= rects[k - 1].y + rects[k - 1].h - 1e-6)).toBe(true))
      const values = list.filter((x) => x.visible).map((x) => x.values[i] ?? 0)
      const [up, down] = [values.filter((v) => v > 0).reduce((a, v) => a + v, 0), values.filter((v) => v < 0).reduce((a, v) => a + v, 0)]
      const y = plan.y('left')
      expect(plan.totals[i]).toBe(up + down)
      if (up) expect(near(rects[0].y, y(up), 1e-6)).toBe(true)
      if (down) expect(near(rects[rects.length - 1].y + rects[rects.length - 1].h, y(down), 1e-6)).toBe(true)
    }
  }
})

test('小数相加不留浮点误差，真的很小的数还在', () => {
  expect([[1.2, -1, -0.2], [0.3, -0.1, -0.2], [0.1 + 0.2, -0.3], [-0.1, -0.2, 0.3], [], [0, -0]].map((list) => sumOf(list))).toEqual([0, 0, 0, 0, 0, 0])
  expect(Object.is(sumOf([-0.3, 0.1, 0.2]), 0)).toBe(true)
  expect([sumOf([0.1, 0.2]), sumOf([1 / 3, 1 / 3, 1 / 3]), sumOf([4, -4, 1e-9]), sumOf([1e12, -1e12, 0.01])]).toEqual([0.3, 1, 1e-9, 0.01])
  expect([diffOf(0.1 + 0.2, 0.3), diffOf(85.001, 85), diffOf(84.999, 85)]).toEqual([0, 0.001, -0.001])
})

/** 所有的先后 */
const orders = (list: number[]): number[][] => (list.length < 2 ? [list] : list.flatMap((v, i) => orders(list.filter((_, k) => k !== i)).map((rest) => [v, ...rest])))
/** 一格里的几个数，图上算不算没达标：一个数画成 mark，几个数堆叠 */
const missed = (list: number[], goal: ReferenceInput['goal'], value: number, mark: Series['mark'] = 'bar') => {
  const p = planCombo(input({ count: 1, stacked: list.length > 1, series: list.map((v, k) => series(`s${k}`, mark, [v])), references: [reference('线', value, goal)] }))
  return p.badTotals.length + p.badBars.size + p.dots.filter((d) => d.kind === 'ring').length > 0
}

test('算出来的金额相抵：剩几分就是几分，正好在线上的不算没达标，差一分的才算', () => {
  const cases: [number[], number][] = [
    [[19.99 * 100, -1998.99], 0.01],
    [[-19.99 * 100, 1999.01], 0.01],
    [[19.99 * 100, -1998.985], 0.015],
    [[2.01 * 100, -200.99], 0.01],
    [[1000 / 3, 1000 / 3, 1000 / 3, -999.99], 0.01],
    [[1000000000000, -999999999999.99], 0.01],
    [[9999999999999.99, -9999999999999.98], 0.01],
  ]
  for (const [list, sum] of cases)
    for (const order of orders(list)) {
      expect([order, sumOf(order), sumOf(order.map((v) => -v))]).toEqual([order, sum, -sum])
      for (const goal of ['above', 'below'] as const) expect([order, goal, missed(order, goal, sum)]).toEqual([order, goal, false])
      expect([missed(order, 'above', sum + 0.01), missed(order, 'below', sum - 0.01)]).toEqual([true, true])
    }
})

test('算出来的比例：正好达标的不算，真超了的照常算；百分数和 0 到 1 都对', () => {
  // [没回复的, 总数, 上限百分之几]
  for (const [left, all, limit] of [[5, 100, 5], [8, 100, 8], [6, 10000, 0.06], [1, 10000, 0.01], [7, 100, 7]])
    for (const mark of ['line', 'bar'] as const)
      for (const scale of [100, 1]) {
        const [at, more, less] = [left, left + 1, left - 1].map((n) => (1 - (all - n) / all) * scale)
        const line = (limit * scale) / 100
        expect([at, diffOf(at, line), missed([at], 'below', line, mark), missed([at], 'above', line, mark)]).toEqual([at, 0, false, false])
        expect([more, missed([more], 'below', line, mark), missed([less], 'above', line, mark)]).toEqual([more, true, true])
      }
  for (const mark of ['line', 'bar'] as const) expect([missed([5.01], 'below', 5, mark), missed([7.99], 'above', 8, mark)]).toEqual([true, true])
  // 等分成很多份再加回去
  for (const whole of [1, 100, 1000, 99999.99, 1e8, 1e11]) for (let n = 2; n <= 24; n++) expect([whole, n, diffOf(sumOf(Array(n).fill(whole / n)), whole)]).toEqual([whole, n, 0])
})

test('保证的范围是金额到万亿、精确到分，比例精确到 0.01%：双精度本身的误差不算差，再大的整数一个也不少', () => {
  expect([diffOf(85 + 2 ** -45, 85), diffOf(85 - 2 ** -45, 85), missed([85 + 2 ** -45], 'below', 85, 'line')]).toEqual([0, 0, false])
  expect([sumOf([9007199254740000, 991]), sumOf([1e30, -1e30, 3]), sumOf([1, NaN]), sumOf([1, Infinity])]).toEqual([9007199254740991, 3, NaN, Infinity])
})

test('一笔钱分成几份：零头加完再取整，合计、同期、上限和下限都不多一分、不少一分', () => {
  const year = 120000000000.75
  const months = Array<number>(12).fill(year / 12)
  /** 大额那笔放在第几个都要对 */
  const places = (rest: number[], big: number) => Array.from({ length: rest.length + 1 }, (_, k) => [...rest.slice(0, k), big, ...rest.slice(k)])
  // [分开的几份, 大额那笔, 合计, 同期那几笔]
  const cases: [number[], number, number, number[]][] = [
    [months, -year, 0, [year, -year]],
    [months, -(year + 0.01), -0.01, [year, -(year + 0.01)]],
    [months, -(year - 0.01), 0.01, [year, -(year - 0.01)]],
    [[-0.125, -0.125], 1e12, 999999999999.75, [1e12, -0.25, 0]],
  ]
  for (const [parts, big, sum, whole] of cases)
    for (const sign of [1, -1])
      for (const order of places(parts, big).map((list) => list.map((v) => v * sign))) {
        const want = sum * sign + 0
        expect([order, sumOf(order), diffOf(sumOf(order), sumOf(whole.map((v) => v * sign)))]).toEqual([order, want, 0])
        for (const goal of ['above', 'below'] as const) expect([order, goal, missed(order, goal, want)]).toEqual([order, goal, false])
        expect([order, missed(order, 'above', want + 0.01), missed(order, 'below', want - 0.01)]).toEqual([order, true, true])
      }
})

/** 造数用的随机数，每次一样。用整数乘法（mulberry32）：普通乘法会超出双精度，走几百步就开始重复 */
const dice = (seed: number) => {
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1))
  /** 打乱先后（Fisher–Yates）。不用随机的比较函数排序：各引擎比较的次数不同，后面的数就跟着不同 */
  const shuffle = <T,>(list: T[]): T[] => {
    for (let i = list.length - 1; i > 0; i--) {
      const k = int(0, i)
      ;[list[i], list[k]] = [list[k], list[i]]
    }
    return list
  }
  return { int, one: <T,>(list: readonly T[]): T => list[int(0, list.length - 1)], shuffle }
}

test('平常的金额随机 6000 组，和用分算的整数逐个对照：合计、同期多少、有没有越线都一样', () => {
  const { int, one, shuffle } = dice(20261225)
  /** 单价 × 数量，从几分到几万亿；写法有几种，尾差各不一样。答案按分记 */
  const money = () => {
    const size = 10 ** int(1, 15)
    const price = int(1, Math.min(size, 10 ** int(1, 7)))
    const [count, sign] = [Math.max(1, int(1, Math.floor(size / price))), one([1, -1])]
    return { cents: sign * price * count, v: sign * one([(price / 100) * count, (price * count) / 100, count * (price / 100)]) }
  }
  type Part = ReturnType<typeof money>
  const cents = (list: Part[]) => list.reduce((a, p) => a + p.cents, 0)
  /** 几笔钱；一半最后再扣一笔，只剩几分 */
  const bill = () => {
    const list = Array.from({ length: int(1, 6) }, money)
    const rest = cents(list) - int(-3, 3)
    if (one([true, false])) list.push({ cents: -rest, v: -rest / 100 })
    return shuffle(list)
  }
  const wrong: unknown[] = []
  let count = 0
  while (count < 6000) {
    const now = bill()
    // 同期：同样的几笔换一种写法，再差几分
    const past = [...now.map((p) => p.cents), int(-2, 2)].map((c) => ({ cents: c, v: c / 100 }))
    const [sum, before] = [now, past].map((list) => sumOf(list.map((p) => p.v)))
    const limit = cents(now) + int(-1, 1)
    // 合计本身也在范围里：不到 10 万亿
    if ([cents(now), cents(past), limit].some((c) => Math.abs(c) >= 1e15)) continue
    count++
    const gap = cents(now) - limit
    const seen = [sum, diffOf(sum, before), diffOf(sum, limit / 100), misses({ goal: 'above', value: limit / 100 }, sum), misses({ goal: 'below', value: limit / 100 }, sum)]
    const want = [cents(now) / 100, (cents(now) - cents(past)) / 100, gap / 100, gap < 0, gap > 0].map((v) => (v === 0 ? 0 : v))
    if (seen.some((v, k) => !Object.is(v, want[k]))) wrong.push([now.map((p) => p.v), limit / 100, seen, want])
  }
  expect(wrong.slice(0, 3)).toEqual([])
})

test('拆成几笔扣和一笔扣完结果一样：随机 4000 组，合计、和同期比、有没有越线都相同', () => {
  const { int, one, shuffle } = dice(31250)
  const wrong: unknown[] = []
  for (let r = 0; r < 4000; r++) {
    // 按分记：本金到万亿，扣的那笔从一分到和本金一样大
    const whole = int(1, 10 ** int(2, 14))
    const cut = one([int(1, Math.min(whole, 10000)), int(1, whole), whole])
    const n = int(2, 24)
    // 平分，或者按比例分，每份都除不尽
    const weights = one([Array<number>(n).fill(1), Array.from({ length: n }, () => int(1, 9))])
    const all = weights.reduce((a, w) => a + w, 0)
    const parts = shuffle([...weights.map((w) => ((-cut / 100) * w) / all), whole / 100])
    const [split, once] = [sumOf(parts), sumOf([whole / 100, -cut / 100])]
    const limit = (whole - cut + int(-1, 1)) / 100
    const judge = (sum: number) => [sum, diffOf(sum, limit), misses({ goal: 'above', value: limit }, sum), misses({ goal: 'below', value: limit }, sum)]
    if (once !== (whole - cut) / 100 || diffOf(split, once) !== 0 || judge(split).some((v, k) => !Object.is(v, judge(once)[k]))) wrong.push([parts, limit, judge(split), judge(once)])
  }
  expect(wrong.slice(0, 3)).toEqual([])
})

test('平常的比例随机 8000 组，和用个数算的对照：持平、多还是少、有没有越线都一样', () => {
  const { int, one } = dice(95100)
  /** 几个里的几个，占多少；写法有几种，取补数的尾差最大 */
  const share = (part: number, all: number, scale: number) => one([(part / all) * scale, (1 - (all - part) / all) * scale, ((all - (all - part)) / all) * scale])
  const wrong: unknown[] = []
  for (let r = 0; r < 8000; r++) {
    const [all, scale] = [one([int(1, 300), int(1, 20000), 100, 1000, 10000]), one([100, 1])]
    const part = int(0, all)
    const now = share(part, all, scale)
    // 上限和目标写到 0.01%，挑挨着真值的
    const line = Math.max(0, Math.round((part * 10000) / all) + int(-1, 1))
    const side = Math.sign(part * 10000 - line * all)
    const limit = line / (scale === 100 ? 100 : 10000)
    // 同期：总数翻几倍的同一个比例，或者多一个、少一个
    const times = int(1, 4)
    const other = Math.min(all * times, Math.max(0, part * times + int(-1, 1)))
    const past = share(other, all * times, scale)
    const seen = [Math.sign(diffOf(now, limit)), misses({ goal: 'above', value: limit }, now), misses({ goal: 'below', value: limit }, now), Math.sign(diffOf(now, past))]
    const want = [side, side < 0, side > 0, Math.sign(part * times - other)]
    if (seen.some((v, k) => v !== want[k])) wrong.push([part, all, now, limit, past, seen, want])
  }
  expect(wrong.slice(0, 3)).toEqual([])
})

test('堆叠的小数正负相抵：合计正好压在线上的不算没达标，差一点点的才算', () => {
  const at = (list: number[], goal: ReferenceInput['goal'] = 'above', value = 0) => {
    const p = planCombo(input({ count: 1, stacked: true, series: list.map((v, k) => series(`s${k}`, 'bar', [v])), references: [reference('线', value, goal)] }))
    return [p.totals[0], p.badTotals.length, p.missed.length]
  }
  for (const goal of ['above', 'below'] as const)
    for (const list of [[1.2, -1, -0.2], [0.3, -0.1, -0.2], [-0.2, 0.3, -0.1], [0.1 + 0.2, -0.3]]) expect(at(list, goal)).toEqual([0, 0, 0])
  expect(at([0.1, 0.2], 'below', 0.3)).toEqual([0.3, 0, 0])
  expect([at([1.2, -1, -0.201]), at([0.1, 0.201], 'below', 0.3)]).toEqual([[-0.001, 1, 1], [0.301, 1, 1]])
  // 折线、并排的柱也用同一种比较
  const line = planCombo(input({ count: 1, series: [series('a', 'line', [0.1 + 0.2]), series('b', 'bar', [0.1 + 0.2])], references: [reference('线', 0.3, 'below')] }))
  expect([line.dots.filter((d) => d.kind === 'ring').length, line.badBars.size]).toEqual([0, 0])
})

test('并排的柱、折线有负数：柱从 0 往下长，线落在 0 以下；没有负数的图和以前一样从 0 起', () => {
  const p = planCombo(input({ series: [series('a', 'bar', [10, -6, 3]), series('b', 'line', [5, -8, 2])] }))
  const y = p.y('left')
  const zero = y(0)
  const [up, down] = p.barRects.map((b) => b.rect)
  expect([near(up.y + up.h, zero, 1e-6), near(down.y, zero, 1e-6), near(down.y + down.h, y(-6), 1e-6)]).toEqual([true, true, true])
  expect(p.shape!.to[p.lineAt + 1] > zero && p.shape!.to[p.lineAt + 1] <= p.h).toBe(true)
  expect(p.left.ticks.includes(0) && p.leftTicks.some((t) => t.text.startsWith('-'))).toBe(true)
  const plain = planCombo(input({ series: [series('a', 'bar', [10, 6, 3])] }))
  expect([plain.left.min, plain.y('left')(0) === plain.h, plain.mixed]).toEqual([0, true, []])
  // 参考线是负的也够得到
  const floor = planCombo(input({ series: [series('a', 'line', [1, 2, 3])], references: [reference('下限', -5, 'above')] }))
  expect(floor.left.min <= -5).toBe(true)
})

test('双轴有负数：两根轴的 0 在同一条线上，刻度落在同一批网格线；没有负数的轴，0 以下不写刻度', () => {
  for (const h of [150, 200, 260, 340])
    for (const low of [-3, -30, -90, -400]) {
      const p = planCombo(input({ series: [series('net', 'bar', [90, low, 40]), series('rate', 'line', [77, 98, 60], 'right')], right: percent, box: { w: 420, h } }))
      expect(near(p.y('left')(0), p.y('right')(0), 1e-6)).toBe(true)
      expect(p.left.min <= low && p.left.top >= 90 && p.right!.top >= 100).toBe(true)
      expect(p.rightTicks.every((t) => !t.text.startsWith('-') && t.y <= p.y('right')(0) + 1e-6)).toBe(true)
      for (const t of p.rightTicks) expect(p.left.ticks.some((v) => near(p.y('left')(v), t.y, 1e-6))).toBe(true)
    }
})

const fixed = { count: 2, box: { w: 480, h: 256 }, left: { max: 10, text: String } }
test('单轴有负数，固定的上限不变：负数比上限大十倍，也只往下延伸', () => {
  const one = planCombo(input({ ...fixed, series: [series('net', 'bar', [8, -100])] }))
  expect([one.left.min, one.left.top]).toEqual([-100, 10])
  expect(one.leftTicks.map((t) => t.text)).toEqual(['-100', '-80', '-60', '-40', '-20', '0', '10'])
  // 上限是 0：只看亏损
  expect(planCombo(input({ ...fixed, left: { max: 0, text: String }, series: [series('loss', 'bar', [-3, -8])] })).left.top).toBe(0)
  // 没有负数：照旧从 0 平均分到上限
  expect(planCombo(input({ ...fixed, series: [series('net', 'bar', [8, 3])] })).left.ticks).toEqual([0, 2, 4, 6, 8, 10])
})

test('双轴有负数，两根轴固定的上限都不变，0 仍在同一条线上', () => {
  const two = planCombo(input({ ...fixed, right: percent, series: [series('net', 'bar', [8, -100]), series('rate', 'area', [78, 98], 'right')] }))
  expect([two.left.min, two.left.top, two.right!.top]).toEqual([-100, 10, 100])
  expect(two.rightTicks.map((t) => t.text)).toEqual(['0%', '100%'])
  expect(near(two.y('left')(0), two.y('right')(0), 1e-6)).toBe(true)
  // 只有一根轴定死、上限不是整齐的数
  expect(planCombo(input({ ...fixed, left: plain, right: { max: 37.5, text: String }, series: [series('net', 'bar', [90, -30]), series('rate', 'line', [30, 20], 'right')] })).right!.top).toBe(37.5)
})

test('固定的上限配各种高度、各种大小的负数：上限不变，放得下，0 对齐，刻度不叠字', () => {
  for (const h of [130, 150, 200, 256, 400])
    for (const max of [1, 7, 10, 37.5, 100])
      for (const low of [-0.4, -3, -30, -104, -620, -5000])
        for (const right of [undefined, { max: 100, low: 78 }, { max: 100, low: -300 }, { max: undefined, low: -45 }]) {
          const p = planCombo(input({
            count: 2, box: { w: 480, h }, left: { max, text: String }, right: right && { max: right.max, text: String },
            series: [series('net', 'bar', [max * 0.8, low]), ...(right ? [series('rate', 'line', [98, right.low], 'right')] : [])],
          }))
          expect([p.left.top, p.left.min <= low + 1e-6]).toEqual([max, true])
          if (right) {
            expect([right.max === undefined ? p.right!.top >= 98 : p.right!.top === right.max, p.right!.min <= right.low + 1e-6]).toEqual([true, true])
            expect(near(p.y('left')(0), p.y('right')(0), 1e-6)).toBe(true)
          }
          for (const list of [p.leftTicks, p.rightTicks]) {
            const ys = list.map((t) => t.y).sort((a, b) => a - b)
            expect(ys.every((y, k) => k === 0 || y - ys[k - 1] >= 16 - 1e-6)).toBe(true)
            expect(list.length === 0 || list.some((t) => t.text === '0')).toBe(true)
          }
          // 右轴写出来的刻度都落在网格线上
          for (const t of p.rightTicks) expect(p.left.ticks.some((v) => near(p.y('left')(v), t.y, 1e-6))).toBe(true)
        }
})

test('很小的数（十亿分之几）：刻度盖得住数据和目标，不同的数画在不同的高度', () => {
  const nano = { text: (v: number) => `${Number((v * 1e9).toPrecision(9))} ns` }
  const up = planCombo(input({ ...fixed, right: nano, series: [series('net', 'bar', [8, -100]), series('t', 'area', [1.2e-9, 1.9e-9], 'right')], references: [reference('目标', 1.7e-9, 'below', { axis: 'right' })] }))
  expect([up.left.top, up.right!.top]).toEqual([10, 2e-9])
  const [low, high, line] = [up.shape!.to[up.lineAt], up.shape!.to[up.lineAt + 1], up.shape!.to[up.refAt]]
  expect(high < line && line < low).toBe(true)
  const down = planCombo(input({ ...fixed, left: { ...nano, max: 1e-9 }, right: percent, series: [series('t', 'bar', [0.8e-9, -8e-9]), series('rate', 'line', [78, 98], 'right')], references: [reference('下限', -6e-9, 'above')] }))
  expect([down.left.min, down.left.top, down.right!.top]).toEqual([-8e-9, 1e-9, 100])
  const bar = down.barRects[1].rect
  expect([near(bar.y + bar.h, down.h, 1e-6), down.shape!.to[down.refAt] < down.h - 10]).toEqual([true, true])
})

test('同一张图把数放大、缩小很多倍：范围跟着变，比例不变，数据和目标都在里面', () => {
  // 轴字一样宽，坐标才比得了
  const text = () => '0'
  const at = (k: number, max?: number, low = -100, stacked = false) =>
    planCombo(input({
      ...fixed, stacked, left: { max: max && max * k, text }, right: { text },
      series: [series('net', 'bar', [8 * k, low * k]), series('rate', 'line', [1.2 * k, 1.9 * k], 'right')],
      references: [reference('目标', 1.7 * k, 'below', { axis: 'right', tag: '目标' }), reference('下限', 0.6 * low * k, 'above', { tag: '下限' })],
    }))
  for (const max of [undefined, 10, 37.5])
    for (const low of [-3, -100, -620])
      for (const stacked of [false, true]) {
        const usual = at(1, max, low, stacked)
        // 堆叠的合计最多看到 12 位小数
        for (const k of [...(stacked ? [] : [1e-30, 1e-12]), 1e-9, 1e-6, 1e9, 1e30]) {
          const p = at(k, max, low, stacked)
          expect([k, max, low, p.shape!.to.every((v, i) => near(v, usual.shape!.to[i], 1e-3))]).toEqual([k, max, low, true])
          for (const [axis, lo, hi] of [[p.left, low, 8], [p.right!, 0, 1.9]] as const) expect(axis.min <= lo * k * (1 - 1e-6) && axis.top >= hi * k * (1 - 1e-6)).toBe(true)
        }
      }
})

test('有负数时的常驻数值：写在柱的外端，不压柱、不出图；key 标最高和最低', () => {
  const data = input({ count: 5, stacked: true, box: { w: 480, h: 300 }, series: [series('in', 'bar', [40, 60, 20, 80, 10]), series('out', 'bar', [-10, -20, -70, -30, -5])] })
  const texts = (valueLabels: 'key' | 'all') => {
    const p = planCombo({ ...data, valueLabels })
    const labels = planValueLabels({ ...data, valueLabels }, p)
    for (const l of labels) for (const b of p.barRects) expect(hit(l, b.rect)).toBe(false)
    for (const l of labels) expect(l.y >= -22 && l.y + l.h <= p.h + p.foot).toBe(true)
    return labels.map((l) => l.text).sort()
  }
  expect(texts('all')).toEqual(['-50', '30', '40', '5', '50'])
  expect(texts('key')).toEqual(['-50', '50'])
  // 柱底正好贴着最低的刻度，数值也写得下
  const edge = input({ ...fixed, series: [series('net', 'bar', [8, -100])] })
  expect(planValueLabels(edge, planCombo(edge)).map((l) => l.text)).toEqual(['8', '-100'])
})

test('tickCount 定几个刻度，两根轴一样多；tick 只改刻度；不给、给得离谱时照按高度定', () => {
  const texts = (over: Partial<ComboInput>) => {
    const p = planCombo(input({ series: [series('a', 'bar', [37, 128, 90]), series('b', 'line', [77, 98, 60], 'right')], left: { ...plain, max: 200 }, right: percent, ...over }))
    return [p.leftTicks.map((t) => t.text), p.rightTicks.map((t) => t.text)]
  }
  expect(texts({ tickCount: 5 })).toEqual([['0', '50', '100', '150', '200'], ['0%', '25%', '50%', '75%', '100%']])
  expect(texts({ tickCount: 3 })).toEqual([['0', '100', '200'], ['0%', '50%', '100%']])
  expect(texts({ tickCount: 3, left: { max: 200, text: String, tick: (v) => `${v / 100}百` } })[0]).toEqual(['0百', '1百', '2百'])
  for (const tickCount of [undefined, Number.NaN]) expect(texts({ tickCount })).toEqual(texts({}))
})

test('tickCount 给多了：图矮时少写几个，刻度字不叠，两根轴还是一样多；有负数时也不叠', () => {
  for (const low of [30, -20])
    for (const h of [120, 160, 220, 320])
      for (const tickCount of [5, 8, 12, 21, 1000]) {
        const p = planCombo(input({ series: [series('a', 'bar', [low, 128, 90]), series('b', 'line', [77, 98, 60], 'right')], right: percent, tickCount, box: { w: 400, h } }))
        for (const ticks of [p.leftTicks, p.rightTicks]) {
          const ys = ticks.map((t) => t.y).sort((a, b) => a - b)
          expect(ys.length > 1 && ys.slice(1).every((y, i) => y - ys[i] >= 15.99)).toBe(true)
        }
        if (low > 0) expect(p.leftTicks.length).toBe(p.rightTicks.length)
      }
})

test('只写一格：堆叠写合计，没达标的数写在离开目标线的一侧，越界和没有数的格不写', () => {
  const args = input({ stacked: true, left: { ...plain, max: 100 }, series: [series('a', 'bar', [10, 20, null]), series('b', 'bar', [5, 10, null]), series('s', 'line', [92, 70, null], 'right')], right: percent, references: [reference('目标', 85, 'above', { axis: 'right' })] })
  const p = planCombo(args)
  const at = (i: number) => planSlotLabels(args, p, i)
  expect(at(0).map((l) => l.text).sort()).toEqual(['15', '92%'])
  expect(at(1).map((l) => l.text).sort()).toEqual(['30', '70%'])
  const low = at(1).find((l) => l.text === '70%')!
  expect(low.y > p.y('right')(70)).toBe(true)
  expect([at(2), at(3), at(-1)]).toEqual([[], [], []])
})

test('只有折线时，当前格的竖线不从数字中间穿过；数字挪到旁边，最右一格挪到左边，图上沿外面的照旧居中', () => {
  const args = input({ count: 6, series: [series('a', 'line', [10, 20, 30, 40, 30, 20]), series('b', 'line', [5, 10, 15, 20, 15, 10]), series('s', 'line', [90, 92, 88, 80, 91, 95], 'right')], right: percent, references: [reference('目标', 85, 'above', { axis: 'right' })], box: { w: 640, h: 300 } })
  const p = planCombo(args)
  /** 竖线占的那一条，从图上沿到 0 */
  const rule = (i: number) => ({ x: p.cx(i) - 0.5, y: 0, w: 1, h: p.h })
  for (let i = 0; i < args.count; i++) {
    const labels = planSlotLabels(args, p, i)
    expect(labels.map((l) => l.key).sort()).toEqual(['now a', 'now b', 'now s'])
    for (const l of labels) expect(hit(l, rule(i))).toBe(false)
  }
  const at = (i: number, key: string) => planSlotLabels(args, p, i).find((l) => l.key === `now ${key}`)!
  const middle = (l: Rect) => l.x + l.w / 2
  // 40 正好顶到图的上沿，写在图外，碰不到竖线
  expect([Math.round(middle(at(3, 'a')) - p.cx(3)), at(3, 'a').y < 0]).toEqual([0, true])
  expect(at(3, 's').y > p.y('right')(80)).toBe(true)
  expect(at(5, 'b').x + at(5, 'b').w < p.cx(5)).toBe(true)
  // 每个都标时，停着的那一格也绕开；不给当前格，位置和以前一样
  const every = { ...args, valueLabels: 'all' as const }
  for (const l of planValueLabels(every, p, 2)) expect(hit(l, rule(2))).toBe(false)
  expect(planValueLabels(every, p).filter((l) => hit(l, rule(2))).length > 0).toBe(true)
  // 有柱时那一格是一列底色，数值照旧居中
  const bars = input({ series: [series('a', 'bar', [10, 20, 30]), series('s', 'line', [90, 60, 95], 'right')], right: percent })
  const q = planCombo(bars)
  expect(Math.round(middle(planSlotLabels(bars, q, 1).find((l) => l.key === 'now s')!) - q.cx(1))).toBe(0)
})

// 原来分界落在半个点上，1 的缝在 1 倍屏上摊成两排浅灰
test('堆叠柱：段和段之间的缝正好 1，落在整数上；一摞的两头照实画，很矮的一段也还在', () => {
  for (const h of [173, 220, 251]) {
    const values = [[13, 28, -17], [19, 25, -21], [27, 31, -14]]
    const p = planCombo(input({ count: 3, stacked: true, box: { w: 400, h }, series: values.map((v, k) => series(`s${k}`, 'bar', v)) }))
    const y = p.y('left')
    for (let i = 0; i < 3; i++) {
      const rects = p.barRects.filter((b) => b.i === i).map((b) => b.rect).sort((a, b) => a.y - b.y)
      const seams = rects.slice(1).map((r, k) => [rects[k]!.y + rects[k]!.h, r.y])
      for (const [from, to] of seams) expect([h, i, Number.isInteger(from), Math.abs(to! - from! - 1) < 1e-9]).toEqual([h, i, true, true])
      const total = values.reduce((sum, v) => sum + v[i]!, 0)
      const ends = [rects[0]!.y, rects[2]!.y + rects[2]!.h]
      expect(ends.map((end, k) => near(end, [y(Math.max(0, total)), y(Math.min(0, total))][k]!, 1e-6))).toEqual([true, true])
    }
  }
  const thin = planCombo(input({ count: 1, stacked: true, box: { w: 300, h: 300 }, series: [100, 0.5, 100].map((v, k) => series(`s${k}`, 'bar', [v])) }))
  expect(thin.barRects[1]!.rect.h).toBeGreaterThan(0.4)
})
