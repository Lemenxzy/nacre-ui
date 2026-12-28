import { signal, untracked } from 'nsh'

/**
 * 同一条记录会有好几个对象：后台刷新换了新的，几张表先各自加载、后来又共用一份数据。
 * 每个对象指向认出它时的那一个，一路指到头就是这条记录的代表
 */
const parents = new WeakMap<object, unknown>()

const isObject = (row: unknown): row is object => typeof row === 'object' && row !== null

/** 这条记录的代表：执行中的操作、开着的确认都按它比，换了对象还认得出是同一条 */
export const originOf = (row: unknown): unknown => {
  let origin = row
  while (isObject(origin) && parents.has(origin)) origin = parents.get(origin)
  return origin
}

/** 用着的记录（有操作在跑、开着确认）又认出了一个对象时加一：查「在不在执行」的地方读它，已经画着的按钮才会跟着重算 */
export const relinked = signal(0)

export type RowKey = string | number

const idOf = (row: unknown): RowKey | undefined => {
  const id = isObject(row) ? (row as { id?: unknown }).id : undefined
  return typeof id === 'string' || typeof id === 'number' ? id : undefined
}

/** 认一条记录：调用方给了 rowKey 就用它，没给用行的 id 字段，都没有就按对象认 */
export const keyOf = <Row>(row: Row, rowKey?: (row: Row) => RowKey | undefined): unknown => rowKey?.(row) ?? idOf(row) ?? row

/**
 * 每张表一份：每次换行先调一次，把同一条记录的新对象接到旧对象上。
 * `inUse` 说一条记录有没有操作在跑、确认开着：已经不在表里也要记着，翻走再翻回来仍是同一条
 */
export function createRowLinks(rowKey: (row: unknown) => RowKey | undefined, inUse: (origin: unknown) => boolean): (rows: readonly unknown[]) => void {
  const known = new Map<RowKey, unknown>()
  return (rows) => untracked(() => {
    const keys = new Map<RowKey, unknown>()
    const repeated = new Set<RowKey>()
    for (const row of rows) {
      const key = rowKey(row) ?? idOf(row)
      if (key === undefined) continue
      if (keys.has(key)) repeated.add(key)
      else keys.set(key, row)
    }
    // 两行同一个 key，分不清谁是谁：都按对象认
    for (const key of repeated) {
      keys.delete(key)
      known.delete(key)
    }
    let used = false
    for (const [key, row] of keys) {
      const seen = known.get(key)
      const next = originOf(row)
      if (seen === undefined) {
        known.set(key, next)
        continue
      }
      const origin = originOf(seen)
      if (origin === next) continue
      used ||= inUse(origin) || inUse(next)
      // 接的是代表，不是这一个对象：别的表可能已经把它认成了另一条，两边由此并成一条，哪边在执行都查得到
      if (isObject(next)) parents.set(next, origin)
      else if (isObject(origin)) parents.set(origin, next)
    }
    for (const [key, seen] of known) if (!keys.has(key) && !inUse(originOf(seen))) known.delete(key)
    if (used) relinked.set(relinked() + 1)
  })
}
