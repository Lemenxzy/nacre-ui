import { Overlay, effect, signal, untracked } from 'nsh'
import type { GestureResponderEvent, PressEvent, ViewRef } from 'nsh'
import { TOUCH } from '../textSize'

const SLOP = 8

/** 点按松手才选，横拖一过门槛就逐格读。竖向先越过门槛后，整次手势都留给滚动区。 */
export function createChartTouch(options: {
  current: () => number | null
  near: (x: number) => number | null
  select: (i: number | null) => void
}) {
  let plot: ViewRef | undefined
  let finger: { id: number; x: number; y: number; dragging: boolean } | undefined
  let handled = false
  const tap = (x: number) => {
    const i = options.near(x)
    if (i === null) return
    options.select(i === options.current() ? null : i)
  }
  const start = (e: GestureResponderEvent) => {
    handled = true
    finger = e.touches.length > 1 ? undefined : { id: e.identifier, x: e.pageX, y: e.pageY, dragging: false }
  }
  const move = (e: GestureResponderEvent) => {
    if (!finger || e.identifier !== finger.id) return
    if (!finger.dragging) {
      const dx = Math.abs(e.pageX - finger.x)
      const dy = Math.abs(e.pageY - finger.y)
      if (dy >= SLOP && dy >= dx) {
        finger = undefined
        return
      }
      if (dx < SLOP) return
      finger.dragging = true
    }
    options.select(options.near(e.locationX))
  }
  const end = (e: GestureResponderEvent) => {
    if (!finger || e.identifier !== finger.id) return
    if (!finger.dragging) tap(e.locationX)
    finger = undefined
  }
  return {
    handlers: TOUCH ? {
      ref: (node: ViewRef) => { plot = node },
      panActivation: { activeOffsetX: SLOP, failOffsetY: SLOP },
      onTouchStart: start,
      onTouchMove: move,
      onTouchEnd: end,
      onTouchCancel: () => { finger = undefined },
      // 触摸结束后平台还会报一次按下。只补没有触摸序列的激活（例如辅助功能）。
      onPress: (e: PressEvent) => {
        if (!handled || !e.clickCount) tap(e.position.x)
        handled = false
      },
    } : {},
    // 只用空锚点听图外按下，不挡下面的点击。读数本身留在图下方。
    Outside: () => <If when={TOUCH && options.current() !== null}>
      {() => <Overlay anchor={plot} class="w-0 h-0" onPressOutside={() => options.select(null)} />}
    </If>,
  }
}

/** 折线图和柱图的读数。鼠标停在原地时按横坐标重算，手指松开后固定格号，转屏也不换格。 */
export function createChartSelection(near: (x: number) => number | null, count: () => number, notify: (i: number | null) => void) {
  const active = signal<number | null>(null)
  const pointer = signal<number | null>(null)
  const select = (i: number | null) => {
    if (untracked(active) === i) return
    active.set(i)
    untracked(() => notify(i))
  }
  const touch = createChartTouch({ current: active, near, select })
  effect(() => {
    if (TOUCH) {
      if ((active() ?? -1) >= count()) select(null)
    } else {
      const x = pointer()
      select(x === null ? null : near(x))
    }
  })
  return { active, pointer, touch }
}
