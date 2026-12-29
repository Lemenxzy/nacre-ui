// 图标页签栏放得下几个条目、拖过来插到哪：纯计算，界面在 Dock.tsx，用例在 example/tests/dock-fit.test.ts

/** 一枚图标页签多宽（`size-7`） */
export const TAB_SIZE = 28
/** 条目之间的间隙，由两侧条目各接一半：间隙没有条目接的话，松手时面板会掉回原处 */
export const TAB_GAP = 4

type Entries<T> = readonly (readonly T[])[]
export type Side = 'before' | 'after'

const holds = <T>(entries: Entries<T>, panel: T | null): number => (panel === null ? -1 : entries.findIndex((entry) => entry.includes(panel)))

/** 放得下的条目，报它们的序号。从头整个整个地装，不切一半；装不下时给「更多」留出 `more`，当前条目被挤掉时换到露着的最后一位。还没量到宽时先全放 */
export function fitEntries<T>(entries: Entries<T>, current: T | null, room: number, more: number): number[] {
  const all = entries.map((_, index) => index)
  const width = (list: readonly number[]) => list.reduce((sum, index) => sum + entries[index]!.length * TAB_SIZE + TAB_GAP, -TAB_GAP)
  if (room <= 0 || width(all) <= room) return all
  const budget = room - more
  const picked: number[] = []
  for (const index of all) {
    if (width([...picked, index]) > budget) break
    picked.push(index)
  }
  const keep = holds(entries, current)
  if (keep >= 0 && !picked.includes(keep)) {
    while (picked.length > 0 && width([...picked, keep]) > budget) picked.pop()
    picked.push(keep)
  }
  return picked
}

/** 面板拆成独立条目、插到 `before` 前面（null 是末尾）以后的排法，和调用方收到 `onDetach` 后改成的一样 */
export function detachPanel<T>(entries: Entries<T>, panel: T, before: T | null): T[][] {
  const rest = entries.map((entry) => entry.filter((item) => item !== panel)).filter((entry) => entry.length > 0)
  const at = before === null ? rest.length : holds(rest, before)
  return [...rest.slice(0, at), [panel], ...rest.slice(at)]
}

/** 松手后怎么办：`side` 是插入线画在指着的条目哪边，`before` 是插到谁前面（null 是末尾），`stay` 是放回原处、不用动 */
export type DropPlace<T> = { side: Side; before: T | null; stay: boolean }

/**
 * 面板拖到露着的第 `at` 个条目的左半边或右半边，插到哪。插进去会马上被收进「更多」的位置不算，往左让到露得出来为止：
 * 拖到最后一枚的右边，改插在它左边；正在看的那个是借了最后一位的，拖到它左边，插在它前面露着的那几个里。怎么都露不出来就不收
 */
export function dropPlace<T>(entries: Entries<T>, current: T | null, panel: T, at: number, side: Side, fit: (entries: Entries<T>, current: T | null) => number[]): DropPlace<T> | null {
  const shown = fit(entries, current)
  // 从正在看的连体条目里拆出来的，按「看的还是剩下那几枚」算：调用方换不换当前条目，它都露得出来
  const left = entries[holds(entries, current)]?.find((item) => item !== panel)
  const kept = current === panel && left !== undefined ? left : current
  const place = (slot: number, line: Side): DropPlace<T> | null => {
    const target = entries[slot]
    const before = target ? target.find((item) => item !== panel) : null
    // 那一格就是被拖的面板自己：放回原处
    if (before === undefined) return shown.includes(slot) ? { side: line, before: null, stay: true } : null
    const next = detachPanel(entries, panel, before)
    return fit(next, kept).includes(next.findIndex((entry) => entry.length === 1 && entry[0] === panel)) ? { side: line, before, stay: false } : null
  }
  const here = shown[at]
  if (here === undefined) return null
  const previous = shown[at - 1]
  return (side === 'after' ? place(here + 1, 'after') : null)
    ?? place(here, 'before')
    ?? (previous === undefined ? null : (place(previous + 1, 'before') ?? place(previous, 'before')))
}
