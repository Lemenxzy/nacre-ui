import { effect, signal, untracked } from 'nsh'
import type { Accessor } from 'nsh'
import { delayed } from '../Skeleton'

/**
 * 区间填反了，什么时候说：打字途中会短暂地反着，停 600ms 才说；打开时就是反的（存下来的旧条件）不等，晚一拍才出说明，下面的内容会跟着往下跳。
 * `say()` 马上说，给「反着就按了回车」用
 */
export function reversedNotice(reversed: Accessor<boolean>): { shown: Accessor<boolean>; say: () => void } {
  const settled = delayed(reversed, 600)
  const told = signal(untracked(reversed))
  effect(() => {
    if (!reversed()) told.set(false)
  })
  return { shown: () => reversed() && (settled() || told()), say: () => told.set(true) }
}
