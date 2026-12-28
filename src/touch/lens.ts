import { computed, createMotion, effect, untracked } from 'nsh'
import type { Motion } from 'nsh'
import { slideLens } from '../motion'

/**
 * 底部导航的选中块：`at` 是第几格，`cell` 是一格的宽。换了一格就滑过去；第一次、只是格宽变了时直接落位。
 * 两个数先算成值再跟：标签换了内容（来了一条未读）而位置没变，不惊动正在滑的选中块，否则收回原大的那一下会被取消，一直停在放大的样子
 */
export function createLens(at: () => number, cell: () => number): Motion {
  const lens = createMotion({})
  const index = computed(at)
  const left = computed(() => index() * cell())
  let shown = -1
  effect(() => {
    const next = index()
    const x = left()
    return untracked(() => {
      const moved = shown >= 0 && shown !== next
      shown = next
      if (moved) return slideLens(lens, x)
      lens.translateX.set(x)
      lens.scale.set(1)
    })
  })
  return lens
}
