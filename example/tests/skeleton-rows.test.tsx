// covers: SkeletonRows
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('SkeletonRows：按 count 画行，media 有前导图，leading="none" 没有', async () => {
  const app = await openPage('skeleton')
  await app.waitFor('id:example-SkeletonRowsMedia')
  expect(app.shows('id:demo-rows-media-row-1')).toBe(true)
  expect(app.shows('id:demo-rows-media-row-2')).toBe(false)
  expect(app.layout('id:demo-rows-media-row-0-leading')!.width).toBe(32)
  expect(app.shows('id:demo-rows-text-row-0')).toBe(true)
  expect(app.shows('id:demo-rows-text-row-0-leading')).toBe(false)
  expect(app.shows('id:demo-rows-lines-row-2')).toBe(true)
  expect(app.shows('id:demo-rows-lines-row-3')).toBe(false)
  // 行里真有灰条：lines 一行是标题 16 + 两行 12、行距 6；没有前导图的两行字 12 + 12、行距 6
  expect(app.layout('id:demo-rows-lines-row-0')!.height).toBe(52)
  expect(app.layout('id:demo-rows-text-row-0')!.height).toBe(30)
  // 灰条看得见：有底色、不透明（只量行高的话灰条变透明也测不出）
  for (const bar of ['demo-rows-lines-row-0-line-0', 'demo-rows-lines-row-0-line-2', 'demo-rows-text-row-0-line-1', 'demo-rows-media-row-0-leading']) {
    const style = app.viewStyle(`id:${bar}`)
    expect(style?.backgroundColor ?? null).not.toBeNull()
    expect(style!.effectiveOpacity).toBeGreaterThan(0)
  }
  // count 0 一行都不画，不被下限抬成 1
  expect(app.count('id:demo-rows-empty-row-0')).toBe(0)
  expect(app.layout('id:demo-rows-empty')?.height ?? 0).toBe(0)
})

test('SkeletonRows、自己拼的骨架：读屏听到「加载中…」和忙，数据到了就不再报', async () => {
  const app = await openPage('skeleton')
  await app.waitFor('id:example-SkeletonRowsMedia')
  const rows = app.accessibility('id:demo-rows-media')!
  expect(rows.busy).toBe(true)
  expect(rows.name).toBe('加载中…')
  // 一行都不画时没有东西在加载，不报
  expect(app.accessibility('id:demo-rows-empty')?.busy ?? false).toBe(false)
  expect(app.accessibility('id:demo-skeleton-region')!.busy).toBe(true)
  await app.press('id:demo-skeleton-toggle')
  await app.waitUntil(() => app.accessibility('id:demo-skeleton-region')?.busy === false)
})

test('SkeletonRows：给了行高的 media 行和真实行同高、贴着排；block 按 height 撑高', async () => {
  const app = await openPage('skeleton')
  await app.waitFor('id:example-SkeletonRowsMedia')
  const first = app.layout('id:demo-rows-avatar-row-0')!
  const second = app.layout('id:demo-rows-avatar-row-1')!
  expect(first.height).toBe(80)
  expect(second.y).toBe(first.y + 80)
  expect(app.layout('id:demo-rows-avatar-row-0-leading')!.width).toBe(40)
  await app.waitFor('id:demo-rows-block-row-1')
  expect(app.layout('id:demo-rows-block-row-0')!.height).toBe(56)
})

test('SkeletonRows delayed：挂上后先透明，过 SKELETON_DELAY 才显出', async () => {
  // 手动时钟：原来用真实时间等 200ms，CI 机器慢时前面几步已经超过 300ms，骨架提前显出（2026-12-10 公开镜像 CI 两次偶发失败）
  const app = await openPage('skeleton', { clock: {} })
  await app.waitFor('id:example-SkeletonRowsBlock')
  const clock = app.clock!
  clock.pause()
  await app.press('id:demo-rows-block-reload')
  await app.waitFor('id:demo-rows-block')
  expect(app.viewStyle('id:demo-rows-block')?.opacity).toBe(0)
  // 200ms 内返回的请求不该闪出骨架
  await clock.runFor(200)
  expect(app.viewStyle('id:demo-rows-block')?.opacity).toBe(0)
  await clock.runFor(150)
  clock.resume()
  await app.waitUntil(() => app.viewStyle('id:demo-rows-block')?.opacity === 1)
})

test('SkeletonRows 截图（浅色 / 深色）', async () => {
  for (const scheme of ['light', 'dark'] as const) {
    const app = await openPage('skeleton', { colorScheme: scheme })
    await app.waitFor('id:example-SkeletonRowsMedia')
    await app.scroll('id:gallery-scroll', Math.max(0, app.layout('id:example-SkeletonRowsMedia')!.y - 40))
    await shotOf(app, `.nsh/shots/skeleton-rows-${scheme}.png`)
  }
})
