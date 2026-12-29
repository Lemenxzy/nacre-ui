/** 方向键、翻页、头尾要去的那一行。`current` 是当前行，没有时是 null；`resume` 是没有当前行时从哪接着走 */
export type RowStep = (current: number | null, count: number, resume: number | null) => number

/** 走一步，越界时停在头尾。`count` 要大于 0 */
export const stepRow = (step: RowStep, current: number | null, count: number, resume: number | null) => Math.max(0, Math.min(count - 1, step(current, count, resume)))

/** 换数据前第 `at` 行和换完后第 `to` 行是不是同一条：同一个对象，或标识一样、并且两份里都只有它一行（重复的分不清是哪条，不算） */
export function sameRecord<Row>(before: readonly Row[], at: number, next: readonly Row[], to: number, keyOf: (row: Row) => unknown): boolean {
  const was = before[at]
  const now = next[to]
  if (was === undefined || now === undefined) return false
  if (was === now) return true
  const key = keyOf(was)
  const once = (rows: readonly Row[]) => rows.filter((row) => keyOf(row) === key).length === 1
  return keyOf(now) === key && once(before) && once(next)
}
