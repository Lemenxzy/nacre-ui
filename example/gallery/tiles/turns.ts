/**
 * 目录里谁在动、谁停着：同一时刻只有两格自己播，轮着来；指针或键盘停在哪格，哪格马上播，算第三格。
 * 只管排队，不碰界面，本地画廊和文档站用同一份规则。
 */
/** 自己轮播的名额 */
export const TURNS = 2
/** 空出名额后隔多久补上下一格，免得几格同时起步 */
export const GAP = 500
/** 一圈放完，静止帧至少停这么久才放下一圈 */
export const REST = 1500
/** 开始播之前留的一点时间：不等静止帧停满，指针一停上去就动 */
export const LEAD = 120
/** 露出这么多才开始播 */
export const VISIBLE = 0.35

/** 静止帧还要停多久：lead 是这一格原定的停留，rested 是上一圈放完到现在过了多久 */
export const leadTime = (lead: number, rested: number) => Math.max(LEAD, Math.min(lead, REST - rested))

export type Shown = 'in' | 'edge' | 'out'
/** 露出的比例换成三档：够多、只剩边上一点、完全看不见 */
export const shownAt = (ratio: number): Shown => ratio >= VISIBLE ? 'in' : ratio > 0 ? 'edge' : 'out'

/**
 * play 让一格从静止帧开始放一圈，halt 让它停下、回到静止帧。
 * later 是带取消的 setTimeout，测试里换成自己拨的表。
 */
export function createTurns({ play, halt, later = (run, ms) => { const id = setTimeout(run, ms); return () => clearTimeout(id) } }: {
  play: (key: string) => void
  halt: (key: string) => void
  later?: (run: () => void, ms: number) => () => void
}) {
  // 排在前面的先播，播过的回到队尾
  const queue: string[] = []
  // 正在播的，按开始的先后
  const running = new Set<string>()
  let held: string | undefined
  let on = true
  let cancel: (() => void) | undefined

  const start = (key: string) => {
    const at = queue.indexOf(key)
    if (at >= 0) queue.push(...queue.splice(at, 1))
    running.add(key)
    play(key)
  }
  const end = (key: string) => { if (running.delete(key)) halt(key) }
  const auto = () => [...running].filter((key) => key !== held)
  const next = () => auto().length < TURNS ? queue.find((key) => key !== held && !running.has(key)) : undefined
  const fill = () => {
    if (cancel || !on || !next()) return
    cancel = later(() => {
      cancel = undefined
      const key = next()
      if (key) start(key)
      fill()
    }, GAP)
  }
  const pause = () => { cancel?.(); cancel = undefined; for (const key of [...running]) end(key) }

  return {
    /** 这一格露出来多少。只剩边上一点时不再排队，手上这一圈放完为止 */
    show(key: string, shown: Shown) {
      const at = queue.indexOf(key)
      if (shown === 'in' && at < 0) queue.push(key)
      if (shown !== 'in' && at >= 0) queue.splice(at, 1)
      if (shown === 'out') end(key)
      fill()
    },
    /** 指针或键盘停在这格上 */
    hold(key: string) {
      if (key === held) return
      held = key
      if (!on) return
      if (!running.has(key)) start(key)
      // 指针一路划过去时，刚离开的几格算进轮播的名额；多出来的停掉刚开始的，它离静止帧最近
      for (const extra of auto().slice(TURNS)) end(extra)
      fill()
    },
    /** 离开后把这一圈放完再停 */
    release(key: string) {
      if (key !== held) return
      held = undefined
      for (const extra of auto().slice(TURNS)) end(extra)
      fill()
    },
    /** 这一格放完了一圈 */
    finish(key: string) {
      if (!running.has(key)) return
      if (key === held) { play(key); return }
      end(key)
      fill()
    },
    /** 减少动态效果、切到后台时全部停下 */
    allow(value: boolean) {
      if (value === on) return
      on = value
      if (!on) { pause(); return }
      if (held) start(held)
      fill()
    },
    stop() { pause(); queue.length = 0; held = undefined },
  }
}
export type Turns = ReturnType<typeof createTurns>
