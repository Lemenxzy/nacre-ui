import { keymap, signal, untracked } from 'nsh'
import type { ViewRef } from 'nsh'

/** Tab 按下后这么久之内到的焦点，算是 Tab 送来的（毫秒） */
const TAB_ARRIVAL_MS = 100
let tabbed: { at: number; back: boolean } | undefined
let watching = false

/** 组件体里调用，开始记最近一次 Tab。菜单、日期面板打开时自己接 Tab，绑得更晚、先轮到它们，这里不会抢 */
export function watchTab(): void {
  if (watching) return
  watching = true
  // 推到组件渲染之后再绑：渲染期间绑的会跟着那个组件一起卸掉
  queueMicrotask(() => keymap.bind({
    tab: () => { tabbed = { at: Date.now(), back: false } },
    'shift+tab': () => { tabbed = { at: Date.now(), back: true } },
  }, { passThrough: true }))
}

/** 刚到的焦点是按 Tab 走来的吗，返回 Tab 的方向。浮层收起后还回来的、点出来的、代码里调 `focus()` 的都不是 */
export function tabArrival(): 'forward' | 'back' | undefined {
  if (!tabbed || Date.now() - tabbed.at > TAB_ARRIVAL_MS) return undefined
  return tabbed.back ? 'back' : 'forward'
}

export type FocusGroup<K> = {
  /** 这一项的 `focusable`：焦点在组里别的项上时，Tab 停不到它 */
  focusable: (item: K) => false | undefined
  /** 接在这一项的 `ref` 上：代码里调它的 `focus()` 时先放开它，焦点已经在组里也送得到 */
  attach: (item: K, node: ViewRef) => void
  /** 焦点现在在哪一项 */
  current: () => K | null
  /** 某一项拿到焦点。从组外按 Tab 进来的，返回 Tab 的方向 */
  enter: (item: K) => 'forward' | 'back' | undefined
  /** 某一项失去焦点，或者带着焦点被卸载 */
  leave: (item: K) => void
}

/**
 * 一组控件只占一个 Tab 停靠点（组件标准 8.3），组内用方向键。焦点在组里时，别的项 Tab 停不到，下一次 Tab 直接走出去；
 * 焦点在组外时每一项都停得到。NSH 还没有「Tab 停不到、但能用代码聚焦」这一档（FINDINGS 76），有了就改用它
 */
export function createFocusGroup<K extends object | number | string>(): FocusGroup<K> {
  const at = signal<K | null>(null)
  watchTab()
  return {
    focusable: (item) => (at() === null || at() === item ? undefined : false),
    attach(item, node) {
      const focus = node.focus
      node.focus = () => {
        if (untracked(at) !== null) at.set(item)
        focus.call(node)
      }
    },
    current: at,
    enter(item) {
      const outside = untracked(at) === null
      at.set(item)
      return outside ? tabArrival() : undefined
    },
    leave(item) {
      if (untracked(at) === item) at.set(null)
    },
  }
}
