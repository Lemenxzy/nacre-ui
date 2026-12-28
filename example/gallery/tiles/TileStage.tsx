import { View, cleanup, computed, effect, signal, untracked } from 'nsh'
import { TILE_HEIGHT } from './scene'
import { playScene } from './play'
import { shownAt } from './turns'
import type { Turns } from './turns'
import { TILES } from './index'

/** 目录所在滚动区现在露出哪一段：Gallery 的 Scroll 写，格子据此决定要不要播 */
export const visibleRange = signal({ top: 0, height: 900 })

/**
 * 一格的画面。快滚到时才画，轮到了才播（谁先谁后见 turns.ts）。
 * 画面里是真组件，指针和读屏都绕开它；键盘绕不开（NSH 没有让一整块退出 Tab 顺序的办法，FINDINGS 470），
 * 由 onFocusIn 把焦点还给卡片自己的两个停点。
 */
export function TileStage(props: { page: string; top: number; turns: Turns; round: number; onFocusIn: () => void }) {
  const scene = TILES[props.page]
  if (!scene) throw new Error(`目录里的 ${props.page} 还没有画面，在 gallery/tiles 里补一个`)
  const near = () => {
    const { top, height } = visibleRange()
    return props.top + TILE_HEIGHT * 2.5 > top && props.top < top + height + TILE_HEIGHT * 1.5
  }
  if (scene.steps.length > 1) {
    const key = untracked(() => props.page)
    effect(() => {
      const { top, height } = visibleRange()
      const shown = Math.min(props.top + TILE_HEIGHT, top + height) - Math.max(props.top, top)
      untracked(() => props.turns.show(key, shownAt(Math.max(0, shown) / TILE_HEIGHT)))
    })
    cleanup(() => props.turns.show(key, 'out'))
  }
  // 别的格子开始、停下时，这一格不重新计时
  const round = computed(() => props.round)
  const step = playScene(scene, round, () => props.turns.finish(props.page))
  return (
    <View accessibilityElementsHidden onFocusIn={props.onFocusIn} class="items-center rounded-2xl bg-plane border border-border overflow-hidden"
      classList={{ 'justify-center': scene.align !== 'top', 'pt-6': scene.align === 'top' }} style={{ height: TILE_HEIGHT, pointerEvents: 'none' }}>
      <If when={near()}>{scene.render(step)}</If>
    </View>
  )
}
