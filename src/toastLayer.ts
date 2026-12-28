import { cleanup, effect, signal, untracked } from 'nsh'
import type { Accessor } from 'nsh'
import { useOverlayWindow } from './overlayWindow'
import type { OverlayWindow } from './overlayWindow'

/** 开着的模态层（对话框、查看器、手机的底部弹层），后开的排在后面。模态层盖在根视图的一切之上，提示要画在它里面才看得见、点得到 */
const layers = signal<{ window: OverlayWindow }[]>([])

const top = (window: OverlayWindow) => layers().filter((layer) => layer.window === window).at(-1)

/** 这个窗口开着模态层：根上的提示栈让位 */
export const toastLayerOpen = (window: OverlayWindow): boolean => top(window) !== undefined

/**
 * 组件体里调用：`open` 为真时登记一层，返回「提示归不归这一层画」（只有本窗口最上面那层画）。
 * 跟着 `open` 登记，不跟着挂载：关上时内容还留着播退场，按挂载算会把提示画进正在收走的层里
 */
export function claimToastLayer(open: Accessor<boolean>): Accessor<boolean> {
  const layer = { window: useOverlayWindow() }
  const leave = () => layers.update((list) => (list.includes(layer) ? list.filter((item) => item !== layer) : list))
  effect(() => {
    if (!open()) return leave()
    if (!untracked(layers).includes(layer)) layers.update((list) => [...list, layer])
  })
  cleanup(leave)
  return () => open() && top(layer.window) === layer
}
