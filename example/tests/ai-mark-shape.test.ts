import { expect, test } from 'nsh/test'
import { AI_MARK_STATES, blend, pose } from '../../src/aiMarkShape'
import type { Dot } from '../../src/aiMarkShape'

const SIZES = [12, 16, 64]
const PHASES = Array.from({ length: 241 }, (_, i) => i / 240)
const distance = (a: Dot, b: Dot) => Math.hypot(a.x - b.x, a.y - b.y)
/** 两个姿态之间，同一个点的位置、大小、颜色最多差多少 */
const gap = (a: Dot[], b: Dot[]) => Math.max(...a.map((dot, i) => Math.max(...(Object.keys(dot) as (keyof Dot)[]).map((key) => Math.abs(dot[key] - b[i][key])))))

test('think、search、write 一轮首尾接得上，中途没有突变', () => {
  for (const state of ['think', 'search', 'write'] as const) {
    for (const size of SIZES) {
      expect(gap(pose(state, 0, size), pose(state, 1, size))).toBeLessThan(0.001)
      const steps = PHASES.slice(1).map((phase, i) => gap(pose(state, PHASES[i], size), pose(state, phase, size)))
      expect(Math.max(...steps)).toBeLessThan(0.4)
    }
  }
})

test('所有姿态都在画布内，透明度不超过 1', () => {
  for (const state of AI_MARK_STATES) {
    for (const size of SIZES) {
      for (const dot of PHASES.flatMap((phase) => pose(state, phase, size))) {
        expect(Math.min(dot.x, dot.y) - dot.radius).toBeGreaterThanOrEqual(-1e-9)
        expect(Math.max(dot.x, dot.y) + dot.radius).toBeLessThanOrEqual(1 + 1e-9)
        expect(Math.min(dot.radius, dot.neutral, dot.dot, dot.ai)).toBeGreaterThanOrEqual(0)
        expect(dot.neutral + dot.dot + dot.ai).toBeLessThanOrEqual(1 + 1e-9)
      }
    }
  }
})

test('12 和 16pt 静止时七个点分得开，中心点最大、不透明', () => {
  for (const size of [12, 16]) {
    const dots = pose('rest', 0, size)
    expect(dots.length).toBe(7)
    dots.forEach((dot, i) => dots.slice(i + 1).forEach((other) => expect((distance(dot, other) - dot.radius - other.radius) * size).toBeGreaterThan(0.5)))
    for (const outer of dots.slice(1)) expect(outer.radius).toBeLessThan(dots[0].radius)
    expect(dots[0].neutral).toBe(1)
  }
})

test('done 和 fail 从六角队形出发，停在对勾和叉上', () => {
  const rest = pose('rest', 0, 64)
  for (const state of ['done', 'fail'] as const) {
    pose(state, 0, 64).forEach((dot, i) => expect(distance(dot, rest[i])).toBeLessThan(0.001))
  }
  const check = [...pose('done', 1, 64)].sort((a, b) => a.x - b.x)
  const lowest = check.findIndex((dot) => dot.y === Math.max(...check.map((other) => other.y)))
  expect(lowest).toBeGreaterThan(0)
  expect(lowest).toBeLessThan(check.length - 1)
  expect(check[check.length - 1].y).toBeLessThan(check[0].y)
  const cross = pose('fail', 1, 64)
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) {
    expect(cross.some((dot) => Math.sign(Math.round((dot.x - 0.5) * 100)) === x && Math.sign(Math.round((dot.y - 0.5) * 100)) === y)).toBe(true)
  }
})

test('颜色分工：静止和失败只用中性色，工作时主角点用 ai、其余用 ai-dot，完成全是 ai', () => {
  const used = (key: 'neutral' | 'dot' | 'ai', dots: Dot[]) => dots.filter((dot) => dot[key] > 0.01).length
  for (const state of ['rest', 'fail'] as const) expect(used('neutral', pose(state, 1, 16))).toBe(7)
  const thinking = pose('think', 0.3, 16)
  expect(used('ai', thinking)).toBe(1)
  expect(thinking[0].ai).toBe(1)
  expect(used('dot', thinking)).toBe(6)
  for (const state of ['think', 'search', 'write'] as const) for (const phase of PHASES) expect(used('neutral', pose(state, phase, 16))).toBe(0)
  expect(used('ai', pose('done', 1, 16))).toBe(7)
})

const alphaOf = (dot: Dot) => dot.dot + dot.ai
/** 这些点按顺序一个比一个热：更大、更亮 */
const cooling = (dots: Dot[]) => dots.slice(1).forEach((dot, i) => {
  expect(dot.radius).toBeLessThan(dots[i].radius)
  expect(alphaOf(dot)).toBeLessThanOrEqual(alphaOf(dots[i]))
})

test('search 身后留一串渐暗的点：刚扫过的最热、用 ai，越早扫过越暗，没扫到的最暗', () => {
  // 中心点向右扫，刚过右边一列
  const right = pose('search', 0.105, 16)
  cooling([right[2], right[1], right[6]])
  expect(right[2].ai).toBeGreaterThan(right[2].dot)
  expect(right[6].ai).toBe(0)
  // 向左扫，刚过左边一列，顺序反过来
  const left = pose('search', 0.605, 16)
  cooling([left[6], left[1], left[2]])
})

test('search 的点亮得快、冷得慢', () => {
  const heat = (phase: number) => pose('search', phase, 64)[1].radius
  const cold = heat(0.45)
  const half = (heat(0.5) + cold) / 2
  const above = PHASES.filter((phase) => phase > 0.42 && phase < 0.8 && heat(phase) > half)
  expect((above[above.length - 1] - 0.5) / (0.5 - above[0])).toBeGreaterThan(4)
})

test('write 刚写出的点最热、用 ai，往前逐个变蓝，没写到的最暗', () => {
  // 刚写完第二行第二个
  const dots = pose('write', 4.5 / 9.5, 16)
  cooling([dots[5], dots[4], dots[3], dots[2], dots[1], dots[6]])
  expect(dots[5].ai).toBeGreaterThan(dots[5].dot)
  expect(dots[3].dot).toBeGreaterThan(dots[3].ai)
})

test('think 聚拢到位时中心点闪一下，随后外圈才亮起来', () => {
  const size = 64
  const seconds = Array.from({ length: 80 }, (_, i) => 1.7 + i * 0.01)
  const peak = (value: (dots: Dot[]) => number) => seconds.reduce((best, at) => (value(pose('think', at / 12.6, size)) > value(pose('think', best / 12.6, size)) ? at : best))
  const core = peak((dots) => dots[0].radius)
  expect(pose('think', core / 12.6, size)[0].radius / pose('think', 2.08 / 12.6, size)[0].radius).toBeCloseTo(1.15, 1)
  expect(peak((dots) => Math.min(...dots.slice(1).map(alphaOf)))).toBeGreaterThan(core)
})

test('think 在 12 和 16pt 聚拢时七个点仍分得开', () => {
  for (const size of [12, 16]) {
    for (const at of [1.8, 1.85, 1.9, 1.95, 2, 2.1, 4.95, 5.05, 5.25]) {
      const dots = pose('think', at / 12.6, size)
      dots.forEach((dot, i) => dots.slice(i + 1).forEach((other) => expect((distance(dot, other) - dot.radius - other.radius) * size).toBeGreaterThan(0.25)))
    }
  }
})

test('换状态从上一姿态出发，停在新姿态上，中间不越过两端', () => {
  const from = pose('think', 0.37, 16)
  const to = pose('write', 0, 16)
  expect(gap(blend(from, to, 0), from)).toBe(0)
  expect(gap(blend(from, to, 1), to)).toBeLessThan(1e-9)
  expect(gap(blend(from, to, 0.5), from)).toBeCloseTo(gap(from, to) / 2, 6)
})
