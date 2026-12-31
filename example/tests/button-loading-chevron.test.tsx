// covers: Button
import type { LayoutTreeNode } from 'nsh/test'
import { expect, open, test } from './app'
import { readPng } from './png'
import { onWeb, windowTest } from './window'

const start = async (initial: 'up' | 'down', cover = '', reducedMotion = false) => {
  const app = await open('./fixtures/button-loading-chevron.tsx', { platform: 'macos', width: 320, height: 200, host: { params: { start: initial, cover } }, clock: {}, reducedMotion })
  await app.waitFor('id:fixed')
  if (!onWeb) app.clock!.pause()
  const find = (nodes: LayoutTreeNode[], match: (node: LayoutTreeNode) => boolean): LayoutTreeNode | undefined => {
    for (const node of nodes) {
      const found = match(node) ? node : find(node.children, match)
      if (found) return found
    }
  }
  const frame = (id: string) => {
    const button = find(app.layoutTree(), (node) => node.testID === id)!
    const box = find(button.children, (node) => node.type === 'image')!.frame
    return { ...box, x: box.x - button.frame.x, y: box.y - button.frame.y }
  }
  const check = (expanded: boolean, angles: string) => {
    expect(app.accessibility('id:toggle')?.expanded).toBe(expanded)
    expect(app.texts('id:angles')).toEqual([angles])
    expect(frame('toggle')).toEqual(frame('fixed'))
  }
  // NSH 的 Web 驱动不支持暂停时钟，按同样的时长在真窗口走完。
  const advance = (ms: number) => onWeb ? app.wait(ms) : app.clock!.runFor(ms)
  return { app, check, frame, advance }
}

test('Button trailingIcon：下箭头第一次展开转半圈，中途收回沿原路转回来', async () => {
  const { app, check, advance } = await start('down')
  check(false, '静止')
  await app.press('id:toggle')
  check(true, '180')
  await advance(80)
  await app.press('id:toggle')
  check(false, '180 0')
  await advance(400)
  expect(app.texts('id:icons')).toEqual(['chevron-down chevron-down'])
})

test('Button trailingIcon：带 loading 的按钮一开始朝上不转，收起再展开仍是同一枚箭头', async () => {
  const { app, check, advance } = await start('up', 'cover')
  check(true, '静止')
  expect(app.texts('id:icons')).toEqual(['chevron-down chevron-down'])
  await app.press('id:toggle')
  check(false, '0')
  await advance(400)
  await app.press('id:toggle')
  check(true, '0 180')
  expect(app.texts('id:icons')).toEqual(['chevron-down chevron-down'])
})

test('Button trailingIcon：减少动态效果时直接转到终点', async () => {
  const { app, check } = await start('down', '', true)
  await app.press('id:toggle')
  check(true, '静止')
  expect(app.texts('id:icons')).toEqual(['chevron-down chevron-down'])
})

windowTest('Button trailingIcon：转到两端时和静止的原图一样大、同色、同位置', async () => {
  const { app, frame, advance } = await start('up')
  const pixels = async (id: string) => {
    await app.wait(80)
    const { width, at } = readPng(await app.window('main').screenshot())
    const scale = width / 320
    const box = frame(id)
    const button = app.layout('id:' + id)!
    const rgb: number[] = []
    for (let y = 0; y < box.height * scale; y++) {
      for (let x = 0; x < box.width * scale; x++) rgb.push(...at((button.x + box.x) * scale + x, (button.y + box.y) * scale + y))
    }
    return rgb
  }
  const diff = (a: number[], b: number[]) => a.reduce((sum, value, i) => sum + Math.abs(value - b[i]!), 0)
  const up = await pixels('toggle')
  const down = await pixels('fixed')
  const gap = diff(up, down)
  expect(gap).toBeGreaterThan(0)
  // 独立对照：把静止的下箭头逐像素转半圈，初始朝上就要和它对齐。
  const rotated: number[] = []
  for (let i = down.length - 3; i >= 0; i -= 3) rotated.push(down[i]!, down[i + 1]!, down[i + 2]!)
  expect(diff(up, rotated)).toBeLessThan(gap * 0.1)
  for (const original of [down, up]) {
    await app.press('id:toggle')
    await advance(500)
    // 同一张图旋转后边缘的抗锯齿有舍入差
    expect(diff(await pixels('toggle'), original)).toBeLessThan(gap * 0.1)
  }
})
