import { Image, effect, signal, untracked } from 'nsh'
import type { ImageAsset } from 'nsh'
import type { MediaPoint, MediaSize } from './mediaZoom'

/** 看大图的面板和窗口开多大、放在哪。1 个图片像素对 1 个点 */
export type MediaArea = { x: number; y: number; width: number; height: number }

export const MEDIA_BAR = 44
export const MEDIA_STRIP = 64
const PAD = 16
/** 上一张、下一张落在这里面，不压图片 */
const SIDE = 56
export const MEDIA_MIN: MediaSize = { width: 480, height: 360 }
const MAX: MediaSize = { width: 1600, height: 1100 }
const SHARE: MediaSize = { width: 0.8, height: 0.85 }
const IMAGE_WAIT_MS = 200

export const mediaPadding = (many: boolean): { x: number; y: number } => ({ x: many ? SIDE : PAD, y: PAD })

/** 按图定大小，放不下时等比缩；`area` 是屏幕可用区域，网页上是浏览器窗口 */
export function mediaFrameSize(image: MediaSize, many: boolean, area: MediaSize): MediaSize {
  const pad = mediaPadding(many)
  const around = { width: pad.x * 2, height: MEDIA_BAR + pad.y * 2 + (many ? MEDIA_STRIP : 0) }
  const max = { width: Math.min(MAX.width, area.width * SHARE.width), height: Math.min(MAX.height, area.height * SHARE.height) }
  const scale = Math.min(1, (max.width - around.width) / image.width, (max.height - around.height) / image.height)
  const side = (pixels: number, extra: number, least: number, most: number) => Math.min(Math.floor(Math.max(most, least)), Math.max(least, Math.round(pixels * scale) + extra))
  return { width: side(image.width, around.width, Math.min(MEDIA_MIN.width, area.width), max.width), height: side(image.height, around.height, Math.min(MEDIA_MIN.height, area.height), max.height) }
}

/** 上边中点放在 `top`，超出 `area` 的挪回来 */
export function placeMediaFrame(size: MediaSize, top: MediaPoint, area: MediaArea): MediaArea {
  const within = (at: number, length: number, start: number, room: number) => Math.round(Math.max(start, Math.min(at, start + room - length)))
  return { x: within(top.x - size.width / 2, size.width, area.x, area.width), y: within(top.y, size.height, area.y, area.height), ...size }
}

/** 原图大小还不知道时先按这个算 */
export function assumedMediaSize(item: { kind: 'image' | 'video'; aspectRatio?: number; size?: MediaSize }): MediaSize {
  if (item.size && item.size.width > 0 && item.size.height > 0) return item.size
  const ratio = item.aspectRatio && item.aspectRatio > 0 ? item.aspectRatio : item.kind === 'video' ? 16 / 9 : 4 / 3
  const long = item.kind === 'video' ? 960 : 720
  return ratio >= 1 ? { width: long, height: Math.round(long / ratio) } : { width: Math.round(long * ratio), height: long }
}

const KNOWN_MAX = 200
const known = new Map<string, MediaSize>()
/** 又量出一张就加一 */
const learned = signal(0)

/** 量过的原图大小；换一处看同一张图时一上来就准 */
export const knownMediaSize = (src: string | ImageAsset): MediaSize | undefined => (typeof src === 'string' ? known.get(src) : undefined)

export function rememberMediaSize(src: string | ImageAsset, size: MediaSize): void {
  if (typeof src !== 'string' || size.width <= 0 || size.height <= 0) return
  known.delete(src)
  known.set(src, { width: size.width, height: size.height })
  if (known.size > KNOWN_MAX) known.delete(known.keys().next().value!)
  learned.update((n) => n + 1)
}

export async function measureMedia(src: string | ImageAsset): Promise<MediaSize | null> {
  const size = knownMediaSize(src) ?? (await Image.getSize(src).catch(() => null))
  if (!size || size.width <= 0 || size.height <= 0) return null
  rememberMediaSize(src, size)
  return { width: size.width, height: size.height }
}

/** 定大小用的原图大小：最多等 200ms，没等到先给估的，之后量出来的由 `followMediaSize` 补 */
export async function openingMediaSize(item: { kind: 'image' | 'video'; src: string | ImageAsset; aspectRatio?: number; size?: MediaSize }): Promise<MediaSize> {
  const assumed = assumedMediaSize(item)
  if (item.kind === 'video' || !item.src) return assumed
  let timer: ReturnType<typeof setTimeout> | undefined
  const waited = new Promise<undefined>((resolve) => { timer = setTimeout(() => resolve(undefined), IMAGE_WAIT_MS) })
  const size = await Promise.race([measureMedia(item.src), waited])
  clearTimeout(timer)
  return size ?? assumed
}

/**
 * 点开的那一张量出原图大小时叫 `settle`：加载得慢、地址后到、重试以后才打开的都算。翻到别的以后就不再叫。
 * 要在组件里或 effect 里调用
 */
export function followMediaSize(item: () => { key: string; kind: 'image' | 'video'; src: string | ImageAsset } | undefined, settle: (size: MediaSize) => void): void {
  let opened: string | undefined
  let paged = false
  let asked: string | ImageAsset | undefined
  effect(() => {
    learned()
    const media = item()
    if (!media || paged) return
    opened ??= media.key
    paged = media.key !== opened
    if (paged || media.kind === 'video' || !media.src) return
    const size = knownMediaSize(media.src)
    if (size) untracked(() => settle(size))
    else if (asked !== media.src) {
      asked = media.src
      void measureMedia(media.src)
    }
  })
}
