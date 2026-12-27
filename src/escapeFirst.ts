import { computed, context, effect } from 'nsh'
import type { Accessor } from 'nsh'
import { WindowFocusContext, useActive, useWindowKeymap } from './Activity'
import { trackPopup } from './menu'

/**
 * 一层（对话框、抽屉、气泡）收到 Esc 时，里面可能有要先收的东西，比如图表正读着的那一格。里面的登记上，这一层先问一声再关自己。
 *
 * 不让里面的自己去抢 Esc：Esc 归哪一层，宿主和 `trackPopup` 已经排好了，这一层收得到，就说明上面没有别的开着。
 * 里面另挂快捷键或 `Overlay`，先后就成了「谁后挂」：上面开着菜单、确认时，焦点回到图上会把那一下抢走
 */
export type EscapeFirst = {
  hold(fn: () => void): () => void
  /** 里面有要先收的就让它收，返回 true：这一下用掉了，这一层不关 */
  take(): boolean
}

/**
 * 此刻最近的、按 Esc 会来问的一层；不在任何一层里（页面上）时是 undefined。
 * 给的是 accessor：抽屉能不能关会中途变（所在的页面切走再切回来），里面的不重建，跟着它换登记的地方
 */
export const EscapeFirstContext = context<Accessor<EscapeFirst | undefined>>(() => undefined)

/** 会按 Esc 关掉的一层在组件体里建一个，提供给内容 */
export function createEscapeFirst(): EscapeFirst {
  let held: readonly (() => void)[] = []
  return {
    hold(fn) {
      const own = () => fn()
      held = [...held, own]
      return () => {
        held = held.filter((other) => other !== own)
      }
    },
    take() {
      const fn = held.at(-1)
      fn?.()
      return fn !== undefined
    },
  }
}

/**
 * 组件体里调用：`wants` 为真时，所在的那一层按 Esc 先执行 `fn`。`wants` 里要含「焦点在自己身上」，同一层里几个才不会互相抢。
 * 窗口没焦点、页面切走时不算。页面上没有哪一层来问，自己接快捷键，这个窗口里开着浮层时让开
 */
export function useEscapeFirst(wants: () => boolean, fn: () => void): void {
  const layer = EscapeFirstContext()
  const keys = useWindowKeymap()
  const active = useActive()
  const windowFocused = WindowFocusContext()
  // 自己不登记成浮层，只借它看这个窗口里有没有开着的
  const nothingAbove = trackPopup(() => false)
  const ready = computed(() => wants() && active() && windowFocused() && (layer() !== undefined || nothingAbove()))
  effect(() => {
    if (!ready()) return
    const at = layer()
    return at ? at.hold(fn) : keys.bind('escape', fn, { when: 'notEditing' })
  })
}
