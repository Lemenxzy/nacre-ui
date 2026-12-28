// covers: ShimmerText, Shimmer
import { expect, open, test } from 'nsh/test'
import type { AccessibilityNode } from 'nsh/test'
import { openPage } from './gallery'

const openFixture = (reducedMotion = false) => open('./fixtures/shimmer-text.tsx', { platform: 'macos', width: 320, height: 480, reducedMotion })
const CASES = ['short', 'wrapped', 'cut', 'clamped']

test('ShimmerText：换行、截断和普通 Text 一样大，开始和停止都不改布局', async () => {
  const app = await openFixture()
  const same = () => {
    for (const name of CASES) {
      const plain = app.layout(`id:plain-${name}`)!
      const text = app.layout(`id:${name}`)!
      expect([text.width, text.height]).toEqual([plain.width, plain.height])
    }
  }
  for (const name of CASES) await app.waitFor(`id:${name}-sweep`)
  same()
  await app.press('id:toggle')
  for (const name of CASES) expect(app.shows(`id:${name}-sweep`)).toBe(false)
  same()
})

test('ShimmerText：播放时文字只出现一次，读屏也只读一次', async () => {
  const app = await openFixture()
  await app.waitFor('id:short-sweep')
  expect(app.texts('id:short')).toEqual(['Thinking'])
  const spoken = (node: AccessibilityNode): string[] => [node.name, ...node.children.flatMap(spoken)]
  expect(spoken(app.accessibility('id:short')!).filter((name) => name === 'Thinking')).toEqual(['Thinking'])
})

test('ShimmerText：进后台停下、回到前台再播；减少动态效果时只有灰字', async () => {
  const app = await openFixture()
  await app.waitFor('id:short-sweep')
  await app.setLifecycle('background')
  await app.waitFor('id:short-sweep', { state: 'gone' })
  await app.setLifecycle('active')
  await app.waitFor('id:short-sweep')
  const still = await openFixture(true)
  await still.waitFor('id:short')
  await still.wait(200)
  expect(still.shows('id:short-sweep')).toBe(false)
  expect(still.texts('id:short')).toEqual(['Thinking'])
})

test('ShimmerText：换文字时继续播，文字和宽度跟着换', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:demo-shimmer-text-sweep')
  const before = app.layout('id:demo-shimmer-text')!.width
  await app.press('id:demo-shimmer-text-change')
  expect(app.shows('id:demo-shimmer-text-sweep')).toBe(true)
  expect(app.texts('id:demo-shimmer-text')).toEqual(['正在查知识库'])
  expect(app.layout('id:demo-shimmer-text')!.width).toBeGreaterThan(before)
})

test('旧名 active 和 loading 效果相同：ShimmerText、Shimmer 照样扫、照样停', async () => {
  const app = await openFixture()
  for (const id of ['old-text', 'old-band']) await app.waitFor(`id:${id}-sweep`)
  await app.press('id:toggle')
  for (const id of ['old-text', 'old-band']) await app.waitFor(`id:${id}-sweep`, { state: 'gone' })
})
