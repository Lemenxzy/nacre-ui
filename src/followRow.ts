import { effect, untracked } from 'nsh'
import type { Signal } from 'nsh'

/** 原来在第 `at` 行的那一条，换了数据以后该停在第几行。先认原来那个对象，换了新对象再按标识认 */
function placeOf<Row>(before: readonly Row[], next: readonly Row[], at: number, keyOf: (row: Row) => unknown): number | null {
  const current = before[at]!
  if (next[at] === current) return at
  const objects = new Map(next.map((row, i) => [row, i] as const))
  const same = objects.get(current)
  if (same !== undefined) return same
  /** 每个标识在第几行，几行同一个标识时是 null */
  const places = new Map<unknown, number | null>()
  next.forEach((row, i) => {
    const key = keyOf(row)
    places.set(key, places.has(key) ? null : i)
  })
  // 标识重复、又都换了新对象，分不清谁是谁：不猜，免得回车打开另一条
  const key = keyOf(current)
  if (places.has(key) && (places.get(key) === null || before.some((row, i) => i !== at && keyOf(row) === key))) return null
  for (const row of [...before.slice(at), ...before.slice(0, at).reverse()]) {
    const to = objects.get(row) ?? places.get(keyOf(row))
    if (to != null) return to
  }
  return null
}

/**
 * 当前行存的是第几行，数据一换，同一个数字就指到别的记录。这里在换数据时把它挪到原来那条的新位置（component-standard 3.25）：
 * 那条没了落到它的下一条，没有下一条落到上一条；一条都认不出（换了整份结果、标识重复）就没有当前行。
 * 换数据时调用方自己也改了当前行、换了一份当前行，以调用方的为准
 */
export function followRow<Row>(rows: () => readonly Row[], cursor: () => Signal<number | null>, keyOf: (row: Row) => unknown): void {
  let known = untracked(rows)
  let held = untracked(cursor)
  let last = untracked(held)
  effect(() => {
    const next = rows()
    const current = cursor()
    const at = current()
    const before = known
    const moved = current !== held || at !== last
    known = next
    held = current
    last = at
    if (moved || at === null || before[at] === undefined) return
    untracked(() => {
      last = placeOf(before, next, at, keyOf)
      if (last !== at) current.set(last)
    })
  })
}
