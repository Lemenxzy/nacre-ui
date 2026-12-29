import { cleanup, effect, untracked } from 'nsh'
import type { ViewRef } from 'nsh'
import { useWindowKeymap } from './Activity'
import { createFocusGroup } from './focusGroup'

type Watch = { onFocus?: () => void; onBlur?: () => void }

/** 展开到一行的 View 上；`focusable` 由 `RowStops.focusable` 另给 */
export type RowStop = { ref: (node: ViewRef) => void; onFocus: () => void; onBlur: () => void }

export type RowStops<K extends string> = {
  /**
   * 每行在自己的组件体里调一次。`own` 是这一行自己还要听的得焦、失焦；按 Tab 进来落在别的行、马上要转到该停的那一行时，
   * 落的那一行不叫 `own.onFocus`
   */
  row: (key: K, own?: Watch) => RowStop
  /** 这一行现在 Tab 停不停得到 */
  focusable: (key: K) => boolean
}

/**
 * 一组能点的行（图例、横条）在 Tab 顺序里只占一站，组里用方向键走，Home、End 到头尾（组件标准 8.3）。
 * 从外面按 Tab 进来，停在 `at` 给的那一行（亮着的），没有就停在上次停的那一行，再没有就是第一行。
 * `order` 是画面上从前往后的次序，只放能点的。`keys` 是用哪几个键：`column`（默认）一列的行，用 ↑↓；`wrap` 横着排、会折行，
 * 四个方向键都用；`cells` 用在读数表里，左右键和 Home、End 在那里换格，只用 ↑↓
 */
export function createRowStops<K extends string>(from: { order: () => readonly K[]; at?: () => K | null | undefined; keys?: 'column' | 'wrap' | 'cells' }): RowStops<K> {
  const group = createFocusGroup<K>()
  const nodes = new Map<K, ViewRef>()
  const keymap = useWindowKeymap()
  let last: K | null = null
  const focus = (key: K | undefined) => {
    const node = key === undefined ? undefined : nodes.get(key)
    node?.focus()
    // 用代码给的焦点，外面的滚动区不会跟着走
    node?.reveal({ vertical: 'nearest' })
  }
  const step = (by: -1 | 1) => () => {
    const order = untracked(from.order)
    const now = untracked(group.current)
    const next = now === null ? undefined : order[order.indexOf(now) + by]
    if (next !== undefined) focus(next)
  }
  const edge = (index: 0 | -1) => () => focus(untracked(from.order).at(index))
  effect(() => {
    if (group.current() === null) return
    const [back, on] = [step(-1), step(1)]
    const keys: Record<string, () => void> = { up: back, down: on }
    if (from.keys === 'wrap') Object.assign(keys, { left: back, right: on })
    if (from.keys !== 'cells') Object.assign(keys, { home: edge(0), end: edge(-1) })
    return keymap.bind(keys, { when: 'notEditing', repeat: true })
  })
  /** 从外面进来该停在哪一行 */
  const landing = () => {
    const order = untracked(from.order)
    return [untracked(() => from.at?.()), last, order[0]].find((key) => key != null && order.includes(key))
  }
  return {
    focusable: (key) => group.focusable(key) ?? true,
    row: (key, own) => {
      let node: ViewRef | undefined
      // 带着焦点被卸掉时不报失焦
      cleanup(() => {
        if (nodes.get(key) !== node) return
        nodes.delete(key)
        group.leave(key)
      })
      return {
        ref: (next) => {
          node = next
          group.attach(key, next)
          nodes.set(key, next)
        },
        onFocus: () => {
          const to = group.enter(key) ? landing() : key
          if (to != null && to !== key) return focus(to)
          last = key
          own?.onFocus?.()
        },
        onBlur: () => {
          group.leave(key)
          own?.onBlur?.()
        },
      }
    },
  }
}
