// covers: AiMark, Button, IconButton
import { expect, open, test } from 'nsh/test'
import type { LayoutTreeNode } from 'nsh/test'
import { openPage } from './gallery'

const WORKING = ['think', 'search', 'write']

test('AiMark：六种状态各自可见，工作时能分清在做什么、报忙碌', async () => {
  const app = await openPage('ai-mark')
  for (const state of ['rest', 'done', 'fail']) {
    await app.waitFor(`id:ai-mark-${state}-${state}`)
    expect(app.shows(`id:ai-mark-${state}-playing`)).toBe(false)
  }
  for (const state of WORKING) {
    await app.waitFor(`id:ai-mark-${state}-playing`)
    expect(app.shows(`id:ai-mark-${state}-${state}`)).toBe(true)
    for (const other of WORKING.filter((name) => name !== state)) expect(app.shows(`id:ai-mark-${state}-${other}`)).toBe(false)
  }
})

test('AiMark：进后台停下、回到前台再播', async () => {
  const app = await openPage('ai-mark')
  for (const state of WORKING) await app.waitFor(`id:ai-mark-${state}-playing`)
  await app.setLifecycle('inactive')
  expect(app.shows('id:ai-mark-think-playing')).toBe(true)
  await app.setLifecycle('background')
  for (const state of WORKING) await app.waitFor(`id:ai-mark-${state}-still`)
  await app.setLifecycle('active')
  for (const state of WORKING) await app.waitFor(`id:ai-mark-${state}-playing`)
})

test('AiMark：依次走过思考、查资料、输出，停在完成', async () => {
  const app = await openPage('ai-mark', { clock: {} })
  await app.waitFor('id:ai-mark-sequence-rest')
  await app.press('id:ai-mark-play')
  for (const state of WORKING) {
    await app.waitFor(`id:ai-mark-sequence-${state}`)
    expect(app.shows('id:ai-mark-sequence-playing')).toBe(true)
  }
  await app.waitFor('id:ai-mark-sequence-done')
  expect(app.shows('id:ai-mark-sequence-playing')).toBe(false)
  expect(app.enabled('id:ai-mark-play')).toBe(true)
})

test('AiMark：数据更新但状态没变时不重画，完成播完后停住', async () => {
  const app = await open('./fixtures/ai-mark-states.tsx', { platform: 'macos', width: 320, height: 240, clock: {} })
  await app.press('id:start')
  await app.waitFor('id:mark-0-playing')
  await app.wait(500)
  const playing = app.workCounts().ops
  await app.press('id:chunk')
  await app.wait(500)
  expect(app.workCounts().ops).toBe(playing)
  await app.press('id:finish')
  await app.waitFor('id:mark-0-done')
  await app.wait(1500)
  const settled = app.workCounts()
  await app.wait(2000)
  expect(app.workCounts()).toEqual(settled)
})

test('AiMark：按钮进行中换成动图标，报忙、再按没有反应，结束后换回来', async () => {
  const app = await openPage('ai-mark', { clock: {} })
  expect(app.shows('id:ai-mark-loading')).toBe(false)
  await app.press('id:ai-mark-button')
  await app.waitFor('id:ai-mark-loading-playing')
  expect(app.accessibility('id:ai-mark-button')?.busy).toBe(true)
  expect(app.enabled('id:ai-mark-button')).toBe(true)
  await app.wait(4000)
  await app.waitUntil(() => app.accessibility('id:ai-mark-button')?.busy !== true)
  expect(app.shows('id:ai-mark-loading')).toBe(false)
})

test('AiMark 放进 loadingIcon：loader 不出现，报忙、再按没有反应；减少动态效果时不播', async () => {
  const app = await open('./fixtures/button-loading-icon.tsx', { platform: 'macos', width: 320, height: 240, reducedMotion: true })
  await app.waitFor('id:custom-still')
  const drawn = (testID: string) => {
    const find = (nodes: LayoutTreeNode[]): LayoutTreeNode | undefined => {
      for (const node of nodes) {
        const found = node.testID === testID ? node : find(node.children)
        if (found) return found
      }
    }
    const types = (node: LayoutTreeNode): string[] => [node.type, ...node.children.flatMap(types)]
    return types(find(app.layoutTree())!)
  }
  for (const [button, mark] of [['button', 'id:custom-still'], ['icon-button', 'id:custom-icon-still']] as const) {
    expect(app.shows(mark)).toBe(true)
    expect(drawn(button)).toContain('canvas')
    expect(drawn(button)).not.toContain('image')
    expect(app.accessibility('id:' + button)?.busy).toBe(true)
    expect(app.enabled('id:' + button)).toBe(true)
    await app.press('id:' + button)
  }
  expect(app.texts('id:presses')).toEqual(['0'])
  await app.press('id:done')
  await app.waitUntil(() => app.accessibility('id:button')?.busy !== true)
  expect(app.shows('id:custom-still')).toBe(false)
  expect(drawn('button')).toContain('image')
})
