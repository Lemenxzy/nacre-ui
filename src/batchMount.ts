import { cleanup, effect, signal, untracked } from 'nsh'
import type { Accessor } from 'nsh'

/** 首帧几行（可视区的头两行），之后每帧再加几行 */
const FIRST_ROWS = 2
const ROWS_PER_FRAME = 4

/**
 * 长列表分批填内容（120fps 门槛，ADR 0027 第 10 条，FINDINGS 124）：每行约 0.5ms，看得见的十几行一次填上，那一帧要掉。
 * 返回「现在该填几行」：首帧 2 行，之后每帧加 4 行，直到 `total`；总数变多时接着长。
 * 调用方决定从哪一行填起（已有搜索词时通常一次填全）
 */
export function batchedRows(total: Accessor<number>): Accessor<number> {
  const mounted = signal(FIRST_ROWS)
  let disposed = false
  let growing = false
  cleanup(() => {
    disposed = true
  })
  const grow = () => {
    if (growing) return
    growing = true
    const step = () => {
      if (disposed) return
      if (untracked(mounted) >= untracked(total)) {
        growing = false
        return
      }
      mounted.update((n) => n + ROWS_PER_FRAME)
      requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  effect(() => {
    if (total() > untracked(mounted)) untracked(grow)
  })
  return mounted
}
