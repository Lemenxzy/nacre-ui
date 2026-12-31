import { expect, test } from 'nsh/test'
import { mediaFlight, unionArea } from '../../src/mediaFlight'
import { assumedMediaSize, mediaFrameSize, placeMediaFrame } from '../../src/mediaFrame'
import { createWheel, fitScale, fitView, nudge, panBy, refit, stepScale, toggleScale, zoomTo } from '../../src/mediaZoom'
import type { MediaSize, MediaView } from '../../src/mediaZoom'

const image: MediaSize = { width: 1600, height: 1000 }
const box: MediaSize = { width: 800, height: 500 }
const screen: MediaSize = { width: 1512, height: 949 }
const near = (a: number, b: number) => expect(Math.abs(a - b) < 0.01 ? b : a).toBe(b)
/** 画面上的点 `at` 下面是图的哪一点 */
const under = (view: MediaView, at: { x: number; y: number }) => ({ x: (at.x - view.x) / view.scale, y: (at.y - view.y) / view.scale })

test('窗口大小：放得下按原图，放不下等比缩，小图有下限', () => {
  expect(mediaFrameSize({ width: 900, height: 500 }, true, screen)).toEqual({ width: 1012, height: 640 })
  expect(mediaFrameSize({ width: 900, height: 500 }, false, screen)).toEqual({ width: 932, height: 576 })
  expect(mediaFrameSize({ width: 60, height: 40 }, true, screen)).toEqual({ width: 480, height: 360 })
  const tall = mediaFrameSize({ width: 1170, height: 2532 }, true, screen)
  expect(tall.height).toBe(806)
  expect(tall.width).toBe(480)
  expect(mediaFrameSize({ width: 9000, height: 6000 }, false, { width: 4000, height: 3000 })).toEqual({ width: 1568, height: 1100 })
  const wide = mediaFrameSize({ width: 4000, height: 1000 }, false, screen)
  expect(wide.width).toBe(1209)
})

test('看图面板按客户区适配，缩小的窗口会多经过 75% 这一档', () => {
  const photo = { width: 1200, height: 800 }
  for (const [height, w, h, percent, next] of [[900, 1024, 748, 76, 1], [856, 993, 727, 73, 0.75]]) {
    const frame = mediaFrameSize(photo, true, { width: 1280, height })
    expect(frame).toEqual({ width: w, height: h })
    const room = { width: w - 112, height: h - 140 }
    const fit = fitScale(photo, room)
    expect(Math.round(fit * 100)).toBe(percent)
    expect(stepScale(fit, 1, photo, room)).toBe(next)
  }
})

test('窗口位置：上边中点放在给的点上，超出可用区域挪回来', () => {
  const area = { x: 0, y: 33, width: 1512, height: 949 }
  expect(placeMediaFrame({ width: 800, height: 600 }, { x: 700, y: 100 }, area)).toEqual({ x: 300, y: 100, width: 800, height: 600 })
  expect(placeMediaFrame({ width: 800, height: 600 }, { x: 1500, y: 900 }, area)).toEqual({ x: 712, y: 382, width: 800, height: 600 })
  expect(placeMediaFrame({ width: 800, height: 600 }, { x: 0, y: 0 }, area)).toEqual({ x: 0, y: 33, width: 800, height: 600 })
})

test('原图大小没回来时先按宽高比估', () => {
  expect(assumedMediaSize({ kind: 'image' })).toEqual({ width: 720, height: 540 })
  expect(assumedMediaSize({ kind: 'image', aspectRatio: 0.5 })).toEqual({ width: 360, height: 720 })
  expect(assumedMediaSize({ kind: 'video' })).toEqual({ width: 960, height: 540 })
})

test('适合窗口不放大小图', () => {
  expect(fitScale(image, box)).toBe(0.5)
  expect(fitScale({ width: 60, height: 40 }, box)).toBe(1)
})

test('缩放：给的点下面的内容不动，到边和到头都停住', () => {
  const at = { x: 120, y: -60 }
  const start = zoomTo(fitView(image, box), 1, { x: 0, y: 0 }, image, box)
  const next = zoomTo(start, 2, at, image, box)
  near(under(next, at).x, under(start, at).x)
  near(under(next, at).y, under(start, at).y)
  expect(zoomTo(start, 99, at, image, box).scale).toBe(8)
  expect(zoomTo(start, 0.01, at, image, box).scale).toBe(0.25)
  expect(zoomTo(start, 0.01, at, { width: 8000, height: 5000 }, box).scale).toBe(0.1)
  expect(zoomTo(start, 0.5, at, image, box)).toEqual({ scale: 0.5, x: 0, y: 0, fitted: true })
})

test('档位：取上面或下面最近的一档', () => {
  expect(stepScale(0.63, 1, image, box)).toBe(0.75)
  expect(stepScale(0.63, -1, image, box)).toBe(0.5)
  expect(stepScale(1, 1, image, box)).toBe(1.5)
  expect(stepScale(8, 1, image, box)).toBe(8)
  expect(stepScale(0.25, -1, { width: 8000, height: 5000 }, box)).toBe(0.1)
})

test('双击和点百分比在适合窗口与 100% 之间换', () => {
  const small = { width: 60, height: 40 }
  expect(toggleScale(fitView(image, box), image, box)).toBe(1)
  expect(toggleScale({ scale: 0.75, x: 0, y: 0, fitted: false }, image, box)).toBe(0.5)
  expect(toggleScale(fitView(small, box), small, box, 2)).toBe(2)
  expect(toggleScale(fitView(small, box), small, box)).toBe(1)
})

test('滚轮每格 1.1 倍，一个事件最多算 3 格', () => {
  const wheel = createWheel()
  const lines = (y: number) => wheel({ x: 0, y, mode: 'lines', zoom: false, time: 0 }) as { zoom: number }
  near(lines(-1).zoom, 1.1)
  near(lines(-10).zoom, 1.1 ** 3)
  near(lines(10).zoom, 1.1 ** -3)
  near(lines(1).zoom, 1 / 1.1)
  near(lines(-3).zoom, 1.1 ** 3)
  near(lines(-3.5).zoom, 1.1 ** 3)
  expect(wheel({ x: 4, y: 0, mode: 'lines', zoom: false, time: 0 })).toBe(null)
})

test('滚轮滚一格，指针下面的内容不动；连滚十格到不了 3 倍', () => {
  const wheel = createWheel()
  const at = { x: 90, y: -40 }
  let view = zoomTo(fitView(image, box), 1, { x: 0, y: 0 }, image, box)
  const held = under(view, at)
  for (let i = 0; i < 10; i++) view = zoomTo(view, view.scale * (wheel({ x: 0, y: -1, mode: 'lines', zoom: false, time: i * 16 }) as { zoom: number }).zoom, at, image, box)
  near(view.scale, 1.1 ** 10)
  near(under(view, at).x, held.x)
  near(under(view, at).y, held.y)
})

test('按着 ⌘ 双指滑：每 100 点约 1.25 倍，一个事件最多 12%', () => {
  const wheel = createWheel()
  let scale = 1
  for (let i = 0; i < 10; i++) scale *= (wheel({ x: 0, y: -10, mode: 'points', zoom: true, time: i * 8 }) as { zoom: number }).zoom
  near(scale, Math.exp(0.223))
  expect(wheel({ x: 0, y: -500, mode: 'points', zoom: true, time: 90 })).toEqual({ zoom: 1.12 })
  expect(wheel({ x: 0, y: 500, mode: 'points', zoom: true, time: 98 })).toEqual({ zoom: 0.88 })
})

test('松开 ⌘ 后同一串滑动不平移，停过 80ms 才算新的一串', () => {
  const wheel = createWheel()
  const slide = (time: number, zoom = false) => wheel({ x: 3, y: 5, mode: 'points', zoom, time })
  slide(0, true)
  expect(slide(16)).toBe(null)
  expect(slide(90)).toBe(null)
  expect(slide(169)).toBe(null)
  expect(slide(249)).toEqual({ pan: { x: -3, y: -5 } })
  expect(slide(257)).toEqual({ pan: { x: -3, y: -5 } })
})

test('正好隔 80ms 就算新的一串；中间滚过滚轮也不再丢', () => {
  const pan = { pan: { x: -3, y: -5 } }
  const swipe = (wheel: ReturnType<typeof createWheel>, time: number, zoom: boolean) => wheel({ x: 3, y: 5, mode: 'points', zoom, time })
  const apart = createWheel()
  swipe(apart, 0, true)
  expect(swipe(apart, 79, false)).toBe(null)
  const next = createWheel()
  swipe(next, 0, true)
  expect(swipe(next, 80, false)).toEqual(pan)
  const mixed = createWheel()
  swipe(mixed, 0, true)
  mixed({ x: 0, y: 1, mode: 'lines', zoom: false, time: 10 })
  expect(swipe(mixed, 20, false)).toEqual(pan)
})

test('浏览器把捏合报成 Ctrl 加滚轮：每点约 1%，一个事件同样最多 12%', () => {
  const wheel = createWheel({ web: true })
  const pinch = (y: number) => (wheel({ x: 0, y, mode: 'points', zoom: true, time: 0 }) as { zoom: number }).zoom
  near(pinch(-5), Math.exp(0.05))
  expect([pinch(-100), pinch(100)]).toEqual([1.12, 0.88])
})

test('平移到边停住；方向键每次四分之一个画面，到边返回 null', () => {
  const view = zoomTo(fitView(image, box), 1, { x: 0, y: 0 }, image, box)
  expect(panBy(view, 9999, -9999, image, box)).toEqual({ scale: 1, x: 400, y: -250, fitted: false })
  const right = nudge(view, 1, 0, image, box)!
  expect(right.x).toBe(-200)
  const edge = nudge(right, 1, 0, image, box)!
  expect(edge.x).toBe(-400)
  expect(nudge(edge, 1, 0, image, box)).toBe(null)
  expect(nudge(fitView(image, box), 1, 0, image, box)).toBe(null)
})

test('窗口变大：适合窗口跟着变，手动缩放过的保持倍数', () => {
  const large = { width: 1200, height: 750 }
  expect(refit(fitView(image, box), image, large).scale).toBe(0.75)
  expect(refit(zoomTo(fitView(image, box), 2, { x: 0, y: 0 }, image, box), image, large).scale).toBe(2)
})

test('展开收起：图正好盖在缩略图上，方缩略图照着裁', () => {
  const frame = { x: 100, y: 50, width: 912, height: 640 }
  const area = { x: 156, y: 110, width: 800, height: 500 }
  const thumb = { x: 40, y: 600, width: 96, height: 96 }
  const flight = mediaFlight(frame, area, area, thumb)
  near(flight.scale, 96 / 500)
  const middle = { x: frame.x + frame.width / 2, y: frame.y + frame.height / 2 }
  const mapped = (x: number, y: number) => ({ x: middle.x + (x - middle.x) * flight.scale + flight.translateX, y: middle.y + (y - middle.y) * flight.scale + flight.translateY })
  const [top, right, bottom, left] = flight.clip
  near(mapped(area.x + left, 0).x, 40)
  near(mapped(area.x + area.width - right, 0).x, 136)
  near(mapped(0, area.y + top).y, 600)
  near(mapped(0, area.y + area.height - bottom).y, 696)
  expect(unionArea(frame, thumb)).toEqual({ x: 40, y: 50, width: 972, height: 646 })
})

test('可用区域比最小尺寸还小时，按可用区域来，不伸到外面去', () => {
  expect(mediaFrameSize({ width: 160, height: 120 }, false, { width: 420, height: 300 })).toEqual({ width: 420, height: 300 })
})
