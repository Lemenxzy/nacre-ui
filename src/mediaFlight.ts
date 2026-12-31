import type { MediaArea } from './mediaFrame'

/** 展开收起：整块面板缩放平移，让图正好盖在缩略图上。和图比例不同的缩略图是裁过的，图也照着裁 */
export type MediaFlight = {
  translateX: number
  translateY: number
  scale: number
  /** 裁图的那一层四边各收进多少，上右下左 */
  clip: [number, number, number, number]
}

/**
 * `frame` 是面板，`box` 是裁图的那一层，`shown` 是图露出来的部分，`thumb` 是缩略图，都在同一个坐标里。
 * 面板绕自己的中心缩放
 */
export function mediaFlight(frame: MediaArea, box: MediaArea, shown: MediaArea, thumb: MediaArea): MediaFlight {
  const scale = Math.max(thumb.width / shown.width, thumb.height / shown.height)
  const center = { x: shown.x + shown.width / 2, y: shown.y + shown.height / 2 }
  const middle = { x: frame.x + frame.width / 2, y: frame.y + frame.height / 2 }
  const half = { width: thumb.width / scale / 2, height: thumb.height / scale / 2 }
  const inset = (value: number) => Math.max(0, value)
  return {
    scale,
    translateX: thumb.x + thumb.width / 2 - middle.x - (center.x - middle.x) * scale,
    translateY: thumb.y + thumb.height / 2 - middle.y - (center.y - middle.y) * scale,
    clip: [
      inset(center.y - half.height - box.y),
      inset(box.x + box.width - center.x - half.width),
      inset(box.y + box.height - center.y - half.height),
      inset(center.x - half.width - box.x),
    ],
  }
}

/** 两块地方合起来的一块：飞的时候窗口开这么大 */
export function unionArea(a: MediaArea, b: MediaArea): MediaArea {
  const x = Math.floor(Math.min(a.x, b.x))
  const y = Math.floor(Math.min(a.y, b.y))
  return { x, y, width: Math.ceil(Math.max(a.x + a.width, b.x + b.width)) - x, height: Math.ceil(Math.max(a.y + a.height, b.y + b.height)) - y }
}

export const areaWithin = (inner: MediaArea, outer: MediaArea): boolean =>
  inner.x >= outer.x - 1 && inner.y >= outer.y - 1 && inner.x + inner.width <= outer.x + outer.width + 1 && inner.y + inner.height <= outer.y + outer.height + 1
