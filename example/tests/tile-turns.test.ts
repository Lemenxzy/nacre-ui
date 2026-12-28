import { expect, test } from 'nsh/test'
import { GAP, LEAD, REST, createTurns, leadTime, shownAt } from '../gallery/tiles/turns'

/** 自己拨的表：run 走过一段时间，到点的回调按先后执行 */
function table(keys: string[]) {
  let now = 0
  let timers: { at: number; run: () => void }[] = []
  const on = new Set<string>()
  const log: string[] = []
  const turns = createTurns({
    play: (key) => { on.add(key); log.push(key) },
    halt: (key) => on.delete(key),
    later: (run, ms) => { const timer = { at: now + ms, run }; timers.push(timer); return () => { timers = timers.filter((item) => item !== timer) } },
  })
  const run = (ms: number) => {
    const end = now + ms
    for (let due = timers.sort((a, b) => a.at - b.at)[0]; due && due.at <= end; due = timers.sort((a, b) => a.at - b.at)[0]) {
      now = due.at
      timers = timers.filter((item) => item !== due)
      due.run()
    }
    now = end
  }
  for (const key of keys) turns.show(key, 'in')
  return { turns, run, log, playing: () => [...on].sort().join('') }
}

test('一屏只有两格自己播，前后错开起步', () => {
  const { run, playing } = table(['a', 'b', 'c', 'd'])
  expect(playing()).toBe('')
  run(GAP)
  expect(playing()).toBe('a')
  run(GAP)
  expect(playing()).toBe('ab')
  run(GAP * 10)
  expect(playing()).toBe('ab')
})

test('放完一圈就让给等得最久的那格，每格都轮得到', () => {
  const { turns, run, log } = table(['a', 'b', 'c', 'd'])
  run(GAP * 2)
  for (let i = 0; i < 6; i++) { turns.finish(log[i]!); run(GAP) }
  expect(log.join('')).toBe('abcdabcd')
})

test('指针停上去的那格马上播，和轮播的两格加起来最多三格', () => {
  const { turns, run, playing } = table(['a', 'b', 'c', 'd', 'e'])
  run(GAP * 2)
  turns.hold('d')
  expect(playing()).toBe('abd')
  turns.hold('e')
  expect(playing().length).toBe(3)
  expect(playing()).toContain('e')
  turns.hold('c')
  expect(playing().length).toBe(3)
  expect(playing()).toContain('c')
})

test('指针停着就一圈接一圈，移走后放完这一圈才停', () => {
  const { turns, run, log, playing } = table(['a', 'b', 'c'])
  turns.hold('c')
  turns.finish('c')
  expect(log.join('')).toBe('cc')
  turns.release('c')
  expect(playing()).toBe('c')
  run(GAP)
  expect(playing()).toBe('ac')
  // 移走的这格占着一个名额，放完才换下一格
  run(GAP * 4)
  expect(playing()).toBe('ac')
  turns.finish('c')
  run(GAP)
  expect(playing()).toBe('ab')
})

test('滚到边上的格子放完这一圈，完全滚出去马上停', () => {
  const { turns, run, playing } = table(['a', 'b', 'c'])
  run(GAP * 2)
  turns.show('a', 'edge')
  turns.show('b', 'out')
  expect(playing()).toBe('a')
  turns.finish('a')
  run(GAP * 4)
  expect(playing()).toBe('c')
})

test('减少动态效果或切到后台时全部停下，指针停着也不播，恢复后接着轮', () => {
  const { turns, run, playing } = table(['a', 'b', 'c'])
  run(GAP * 2)
  turns.allow(false)
  expect(playing()).toBe('')
  turns.hold('c')
  run(GAP * 4)
  expect(playing()).toBe('')
  turns.allow(true)
  expect(playing()).toBe('c')
  run(GAP * 2)
  expect(playing().length).toBe(3)
})

test('第一次播几乎不等，连着播时静止帧停够时间', () => {
  expect(leadTime(1900, Infinity)).toBe(LEAD)
  expect(leadTime(1900, 0)).toBe(REST)
  expect(leadTime(900, 0)).toBe(900)
  expect([0, .1, .5].map(shownAt)).toEqual(['out', 'edge', 'in'])
})
