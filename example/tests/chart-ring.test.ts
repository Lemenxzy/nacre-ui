// covers: DonutChart
import { expect, test } from 'nsh/test'
import { RING_STRIDE, refitRing, restArc, ringCoords } from '../../src/chartRing'
import type { RingPart } from '../../src/chartRing'

type Item = [key: string, value: number]
type Ring = { from: number[]; to: number[]; meta: RingPart<string>[] }
const shape = (items: Item[], gap = 0) => ({ to: ringCoords(items.map(([, v]) => v), gap), meta: items.map(([key]) => ({ key, look: key })) })
const still = (items: Item[], gap = 0): Ring => {
  const { to, meta } = shape(items, gap)
  return { from: to, to, meta }
}
const at = (ring: Ring, p: number) => ring.to.map((z, i) => ring.from[i] + (z - ring.from[i]) * p)
/** 每块占的起止 */
const parts = (ring: Ring, p: number) => {
  const coords = at(ring, p)
  return ring.meta.map(({ key }, i) => ({ key, start: coords[i * RING_STRIDE], end: coords[i * RING_STRIDE + 1] }))
}
/** 圈上这几处此刻各是哪块 */
const seen = (ring: Ring, p: number, turns: number[]) => {
  const all = parts(ring, p)
  return turns.map((turn) => all.filter((x) => turn >= x.start && turn < x.end).map((x) => x.key).join())
}
const PROBES = Array.from({ length: 41 }, (_, i) => (i + 0.5) / 41)

/** 任何一帧：从 0 排到 1，后一块的起点就是前一块的终点 */
const closed = (ring: Ring) => {
  for (const p of [0, 0.13, 0.5, 0.87, 1]) {
    let end = 0
    for (const x of parts(ring, p)) {
      expect(Math.abs(x.start - end)).toBeLessThan(1e-9)
      expect(x.end).toBeGreaterThanOrEqual(x.start - 1e-9)
      end = x.end
    }
    expect(Math.abs(end - 1)).toBeLessThan(1e-9)
  }
}

test('对调顺序：占比大的留在原处移动，小的在旧位置收掉、同时在新位置长出来，中途没有空出来的地方', () => {
  const old = still([['甲', 70], ['乙', 30]])
  const ring = refitRing(old.to, old.meta, shape([['乙', 30], ['甲', 70]]))
  closed(ring)
  expect(ring.meta.map((x) => x.key)).toEqual(['乙', '甲', '乙'])
  expect(parts(ring, 0.5).map((x) => Math.round((x.end - x.start) * 100))).toEqual([15, 70, 15])
})

test('删掉一段：在原处收到 0，不会一下子空出来；后加的段从邻段的边上长出来', () => {
  const old = still([['甲', 50], ['乙', 30], ['丙', 20]])
  const removed = refitRing(old.to, old.meta, shape([['甲', 50], ['丙', 20]]))
  closed(removed)
  expect(removed.meta.map((x) => x.key)).toEqual(['甲', '乙', '丙'])
  expect(seen(removed, 0, [0.6])).toEqual(['乙'])
  const added = refitRing(old.to, old.meta, shape([['甲', 50], ['丁', 40], ['乙', 30], ['丙', 20]]))
  closed(added)
  expect(parts(added, 0)[1]).toEqual({ key: '丁', start: 0.5, end: 0.5 })
})

test('两头各让半道缝：变形途中起点不越过终点，和邻段不重叠', () => {
  for (const values of [[62, 23, 15], [1000, 1, 0, 3], [5], [0, 7]]) {
    const out = ringCoords(values, 0.01)
    for (let i = 0; i < out.length; i += RING_STRIDE) expect(out[i + 3]).toBeGreaterThanOrEqual(out[i + 2])
  }
  expect(ringCoords([5], 0.01)).toEqual([0, 1, 0, 1])
  expect(ringCoords([0, 0], 0.01)).toEqual(new Array(8).fill(0))
  const old = still([['甲', 70], ['乙', 30]], 0.01)
  const ring = refitRing(old.to, old.meta, shape([['乙', 60], ['丙', 5], ['甲', 35]], 0.01))
  for (const p of [0, 0.3, 0.6, 1]) {
    const c = at(ring, p)
    let end = 0
    for (let i = 0; i < c.length; i += RING_STRIDE) {
      expect(c[i + 2]).toBeGreaterThanOrEqual(end - 1e-9)
      expect(c[i + 3]).toBeGreaterThanOrEqual(c[i + 2] - 1e-9)
      end = c[i + 3]
    }
  }
})

test('随机增删、换序、归零，途中反复打断：始终是完整的一圈，打断的那一刻画面不跳', () => {
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let ring = still([['a', 3], ['b', 2]])
  for (let round = 0; round < 300; round++) {
    const keys = 'abcdefg'.split('').filter(() => random() < 0.6)
    for (let i = keys.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[keys[i], keys[j]] = [keys[j], keys[i]]
    }
    const items: Item[] = [...keys.map((k): Item => [k, random() < 0.2 ? 0 : Math.ceil(random() * 90)]), ['z', 5]]
    const p = random()
    const next = refitRing(at(ring, p), ring.meta, shape(items))
    closed(next)
    expect(seen(next, 0, PROBES)).toEqual(seen(ring, p, PROBES))
    const total = items.reduce((s, [, v]) => s + v, 0)
    for (const [key, v] of items) {
      const size = parts(next, 1).filter((x) => x.key === key).reduce((s, x) => s + x.end - x.start, 0)
      expect(Math.abs(size - v / total)).toBeLessThan(1e-9)
    }
    ring = next
  }
})

test('底轨只画还没有段的那一截：长出来的途中从最后一段接到 12 点，长满就不画，全为 0 是一整圈', () => {
  // 按圈数读：0 是 12 点，1 转回 12 点
  const rest = (items: Item[], p: number) => {
    const coords = shape(items).to.map((v) => v * p)
    const arc = restArc((read) => read(coords), items.length)
    return arc && [arc.from, arc.to].map((angle) => Math.round(((Number(angle) + Math.PI / 2) / (Math.PI * 2)) * 1000) / 1000)
  }
  const some: Item[] = [['a', 62], ['b', 23], ['c', 15]]
  expect([0, 0.25, 1].map((p) => rest(some, p))).toEqual([[0, 1], [0.25, 1], null])
  expect(rest([['a', 0], ['b', 0]], 1)).toEqual([0, 1])
  expect(rest([], 1)).toEqual([0, 1])
})
