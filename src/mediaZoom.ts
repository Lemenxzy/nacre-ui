/**
 * 看大图的缩放和平移：纯计算，不依赖界面。倍数按原图像素算，1 是 1 个图片像素对 1 个点。
 * 位置是图的中心到画面中心的距离，手势给的点也从画面中心量
 */
export type MediaSize = { width: number; height: number }
export type MediaPoint = { x: number; y: number }
export type MediaView = MediaPoint & {
  scale: number
  /** 处在「适合窗口」：画面变大变小时跟着变 */
  fitted: boolean
}

export const ZOOM_MAX = 8
const ZOOM_FLOOR = 0.25
export const ZOOM_STEPS: readonly number[] = [ZOOM_FLOOR, 0.5, 0.75, 1, 1.5, 2, 3, 4, ZOOM_MAX]
/** 按一下方向键，画面移动几分之几 */
const PAN_STEP = 0.25
const EPSILON = 0.001

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** 「适合窗口」：放得下的最大倍数，不超过原图大小 */
export function fitScale(image: MediaSize, box: MediaSize): number {
  if (image.width <= 0 || image.height <= 0 || box.width <= 0 || box.height <= 0) return 1
  return Math.min(1, box.width / image.width, box.height / image.height)
}

export const minScale = (image: MediaSize, box: MediaSize): number => Math.min(ZOOM_FLOOR, fitScale(image, box))

export const fitView = (image: MediaSize, box: MediaSize): MediaView => ({ scale: fitScale(image, box), x: 0, y: 0, fitted: true })

/** 图的边不离开画面的边；这个方向上放得下时居中 */
function settle(view: MediaView, image: MediaSize, box: MediaSize): MediaView {
  const reachX = Math.max(0, (image.width * view.scale - box.width) / 2)
  const reachY = Math.max(0, (image.height * view.scale - box.height) / 2)
  return { ...view, x: reachX && clamp(view.x, -reachX, reachX), y: reachY && clamp(view.y, -reachY, reachY) }
}

/** 缩放到 `to` 倍，`at` 这一点下面的内容不动 */
export function zoomTo(view: MediaView, to: number, at: MediaPoint, image: MediaSize, box: MediaSize): MediaView {
  const fit = fitScale(image, box)
  const scale = clamp(to, minScale(image, box), ZOOM_MAX)
  const by = scale / view.scale
  return settle({ scale, x: at.x - (at.x - view.x) * by, y: at.y - (at.y - view.y) * by, fitted: Math.abs(scale - fit) < EPSILON }, image, box)
}

/** 上面或下面最近的一档 */
export function stepScale(scale: number, direction: 1 | -1, image: MediaSize, box: MediaSize): number {
  if (direction > 0) return ZOOM_STEPS.find((step) => step > scale + EPSILON) ?? ZOOM_MAX
  return ZOOM_STEPS.findLast((step) => step < scale - EPSILON) ?? minScale(image, box)
}

/** 「适合窗口」和 100% 之间换；双击时，适合窗口本来就是 100% 的换到 200% */
export function toggleScale(view: MediaView, image: MediaSize, box: MediaSize, whenActual: 1 | 2 = 1): number {
  const fit = fitScale(image, box)
  if (Math.abs(view.scale - fit) >= EPSILON) return fit
  return fit < 1 - EPSILON ? 1 : whenActual
}

export const panBy = (view: MediaView, dx: number, dy: number, image: MediaSize, box: MediaSize): MediaView =>
  settle({ ...view, x: view.x + dx, y: view.y + dy }, image, box)

/** 方向键往 `dx`、`dy` 看过去一步；已经到边、或者整张都看得见时返回 null */
export function nudge(view: MediaView, dx: number, dy: number, image: MediaSize, box: MediaSize): MediaView | null {
  const next = panBy(view, -dx * box.width * PAN_STEP, -dy * box.height * PAN_STEP, image, box)
  return Math.hypot(next.x - view.x, next.y - view.y) < 1 ? null : next
}

export const pannable = (view: MediaView, image: MediaSize, box: MediaSize): boolean =>
  image.width * view.scale > box.width + 1 || image.height * view.scale > box.height + 1

/** 画面大小或原图大小变了：「适合窗口」跟着变，手动缩放过的保持倍数 */
export const refit = (view: MediaView, image: MediaSize, box: MediaSize): MediaView =>
  view.fitted ? fitView(image, box) : settle({ ...view, scale: clamp(view.scale, minScale(image, box), ZOOM_MAX) }, image, box)

const NOTCH = 1.1
const NOTCHES_MAX = 3
/** 每滑 100 点约 1.25 倍 */
const SWIPE_RATE = 0.00223
/** 浏览器把捏合报成 Ctrl 加滚轮，一次只有几点 */
const WEB_PINCH_RATE = 0.01
const SWIPE_MAX = 0.12
/** 间隔不到这么久的算同一串滑动 */
const SWIPE_GAP_MS = 80

export type WheelInput = MediaPoint & {
  mode: 'points' | 'lines'
  /** 按着 ⌘ 或 Ctrl */
  zoom: boolean
  /** 毫秒 */
  time: number
}
export type WheelAction = { zoom: number } | { pan: MediaPoint } | null

/** 滚轮和双指滑动该缩放还是平移。松开 ⌘ 以后同一串滑动里剩下的丢掉，惯性不会把缩放变成平移 */
export function createWheel(options: { web?: boolean } = {}): (e: WheelInput) => WheelAction {
  let zooming = false
  let last = -Infinity
  return (e) => {
    const same = e.time - last < SWIPE_GAP_MS
    last = e.time
    if (e.mode === 'lines') {
      zooming = false
      return e.y === 0 ? null : { zoom: NOTCH ** -clamp(e.y, -NOTCHES_MAX, NOTCHES_MAX) }
    }
    if (e.zoom) {
      zooming = true
      return { zoom: clamp(Math.exp(-e.y * (options.web ? WEB_PINCH_RATE : SWIPE_RATE)), 1 - SWIPE_MAX, 1 + SWIPE_MAX) }
    }
    if (zooming && same) return null
    zooming = false
    return { pan: { x: -e.x, y: -e.y } }
  }
}
