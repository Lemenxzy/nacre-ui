import { context, untracked, windowSize } from 'nsh'
import type { ViewRef } from 'nsh'
import { SurfaceScopeContext } from './Activity'
import type { SurfaceScope } from './Activity'
import type { Focusable } from './focusMemory'
import { useOwnLayer } from './overlayWindow'
import type { OverlayWindow } from './overlayWindow'
import type { MeasuredBox } from './pages'

/** 一块会滚的区域，里面的东西滚出它的框就看不见了。`surface`、`layer` 是它画在哪块浮层、哪个对话框里，`outer` 是套着它的那一块 */
export type Viewport = { view?: ViewRef; surface: SurfaceScope | undefined; layer: OverlayWindow; outer: Viewport | undefined }

export const ViewportContext = context<Viewport | undefined>(undefined)

/** 滚动区的组件体里调用：把自己的视图写进 `view`，整个放进 `ViewportContext` 包住内容 */
export function createViewport(): Viewport {
  return { surface: SurfaceScopeContext(), layer: useOwnLayer(), outer: ViewportContext() }
}

/** 组件体里调用：这里的东西被哪块滚动区裁着。浮层、对话框另画一层，页面上的滚动区裁不到它们里面的东西 */
export function useViewport(): Viewport | undefined {
  const around = ViewportContext()
  return around && around.surface === SurfaceScopeContext() && around.layer === useOwnLayer() ? around : undefined
}

/** 这一段整个露在外面；比框还长的，露着一截就算 */
const shows = (start: number, length: number, from: number, room: number): boolean =>
  length > room ? start < from + room && start + length > from : start > from - 1 && start + length < from + room + 1

const boxOf = async (node: Focusable | ViewRef): Promise<MeasuredBox | null | undefined> => {
  if (!('measure' in node) || typeof node.measure !== 'function') return undefined
  return node.measure().catch(() => null)
}

/**
 * 此刻把焦点放到 `node` 上，页面用不用跟着滚：它整个在窗口里，也在裁着它的滚动区（`around`）里，就不用滚。
 * NSH 的 `focus()` 没有「不滚动」的写法，看不见的一得焦，macOS 和网页都会把页面滚回它那里（FINDINGS 504）。
 * 量不了的（调用方自己写的 `focus`）当作看得见，已经不在界面上的算看不见
 */
export async function inSight(node: Focusable | undefined, around?: Viewport): Promise<boolean> {
  if (!node) return true
  const { width, height } = untracked(windowSize)
  const areas: ViewRef[] = []
  for (let at = around; at; at = at.outer) if (at.view && at.surface === around?.surface && at.layer === around?.layer) areas.push(at.view)
  const [box, ...boxes] = await Promise.all([node, ...areas].map(boxOf))
  if (box === undefined) return true
  if (box === null) return false
  const within = (x: number, y: number, room: { width: number; height: number }) =>
    shows(box.pagePosition.x, box.bounds.size.width, x, room.width) && shows(box.pagePosition.y, box.bounds.size.height, y, room.height)
  return within(0, 0, { width, height }) && boxes.every((area) => !area || within(area.pagePosition.x, area.pagePosition.y, area.bounds.size))
}
