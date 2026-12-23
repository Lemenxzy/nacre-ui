/**
 * 环形图的分区。任何一帧都首尾相接：不留空、不互相盖住。
 * 每块 4 个数（0–1 圈，从 12 点起）：占的起、占的止、画的起、画的止；画的比占的两头各让出半道缝
 */
export const RING_STRIDE = 4

/** 环上的一块。look 是画它要用的东西（颜色）：正在收掉的块已经不在数据里了，还要照原样画完 */
export type RingPart<Look> = { key: string; look: Look }

/** 各块按顺序围成一圈；全为 0 时都收在 12 点 */
export function ringCoords(values: readonly number[], gap: number): number[] {
  const amounts = values.map((v) => (Number.isFinite(v) ? Math.max(0, v) : 0))
  const sum = amounts.reduce((a, v) => a + v, 0)
  const several = amounts.filter((v) => v > 0).length > 1
  let end = 0
  return amounts.flatMap((v) => {
    const start = end
    end += sum > 0 ? v / sum : 0
    // 太窄的块不留缝（否则缝比块还宽），整块照画
    const cut = several && end - start > gap * 2 ? gap / 2 : 0
    return [start, end, start + cut, end - cut]
  })
}

type Sized = { key: string; size: number }

/** 先后顺序没变的块留在原处：两份顺序的公共子序列里取总占比最大的那条，返回 [旧下标, 新下标] */
function staying(old: Sized[], next: Sized[]): [number, number][] {
  const best = Array.from({ length: old.length + 1 }, () => new Array<number>(next.length + 1).fill(0))
  // 占比是 0 的也算一点点：能留在原处就不拆成两份
  const gain = (i: number, j: number) => (old[i].key === next[j].key ? best[i + 1][j + 1] + old[i].size + next[j].size + 1e-6 : 0)
  for (let i = old.length - 1; i >= 0; i--) for (let j = next.length - 1; j >= 0; j--) best[i][j] = Math.max(gain(i, j), best[i + 1][j], best[i][j + 1])
  const pairs: [number, number][] = []
  for (let i = 0, j = 0; i < old.length && j < next.length; ) {
    if (gain(i, j) > 0 && best[i][j] === gain(i, j)) pairs.push([i++, j++])
    else if (best[i][j] === best[i + 1][j]) i++
    else j++
  }
  return pairs
}

/**
 * 换数据：给每块找起点和终点。留在原处的块移动边界；删掉的块在原处收到 0；新加的块从 0 长出来；
 * 换了位置的块在旧位置收掉、同时在新位置长出来（途中有两份）。起点和终点都是完整的一圈，中间每一帧也就是完整的一圈
 */
export function refitRing<Look>(now: number[], from: RingPart<Look>[], next: { to: number[]; meta: RingPart<Look>[] }) {
  const coords = (all: number[], i: number) => all.slice(i * RING_STRIDE, (i + 1) * RING_STRIDE)
  const sized = (parts: RingPart<Look>[], all: number[]) => parts.map((p, i) => ({ key: p.key, size: coords(all, i)[1] - coords(all, i)[0] }))
  const old = sized(from, now)
  const out = { from: [] as number[], to: [] as number[], meta: [] as RingPart<Look>[] }
  let i = 0
  let j = 0
  /** 已经排好的块在起点、终点各排到哪 */
  let was = 0
  let will = 0
  const push = (a: number[], b: number[], part: RingPart<Look>) => {
    out.from.push(...a)
    out.to.push(...b)
    out.meta.push(part)
    was = a[1]
    will = b[1]
  }
  const point = (p: number) => new Array<number>(RING_STRIDE).fill(p)
  for (const [oi, nj] of [...staying(old, sized(next.meta, next.to)), [from.length, next.meta.length]]) {
    for (; i < oi; i++) if (old[i].size > 0) push(coords(now, i), point(will), from[i])
    for (; j < nj; j++) push(point(was), coords(next.to, j), next.meta[j])
    if (oi < from.length) push(coords(now, i++), coords(next.to, j), next.meta[j++])
  }
  return out
}
