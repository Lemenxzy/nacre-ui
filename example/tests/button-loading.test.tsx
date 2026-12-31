// covers: Button
import { expect, open, test } from './app'
import { readPng } from './png'
import { headlessTest, windowTest } from './window'
import { shotOf } from './shotOf'

for (const platform of ['macos', 'ios', 'android'] as const) {
  const platformTest = platform === 'macos' ? test : headlessTest
  platformTest(`Button ${platform}：加载和恢复时保持按钮宽度及相邻控件位置`, async () => {
    const app = await open('./fixtures/button-loading.tsx', { platform, colorScheme: 'light', width: 460, height: 300, reducedMotion: true })
    const ids = ['ordinary', 'save', 'named-icon', 'custom-icon', 'trailing', 'start', 'inline', 'large', 'wide-gap', 'limited']
    const geometry = () => ({
      widths: ids.map((id) => app.layout('id:' + id)!.width),
      neighbors: [app.layout('id:reset')!.x, app.layout('id:next')!.x],
    })
    await app.waitFor('id:next >> text:简体中文')
    const idle = geometry()
    const save = app.layout('id:save')!
    const label = app.layout('id:save-label')!
    expect(Math.abs(label.x + label.width / 2 - save.x - save.width / 2)).toBeLessThan(1)
    // 平时不给转圈留空位：和没有加载态的同一颗按钮一样宽
    expect(save.width).toBeCloseTo(app.layout('id:ordinary')!.width, 1)
    expect(app.layout('id:unused')!.width).toBeCloseTo(save.width, 1)
    await app.press('id:save')
    await app.waitUntil(() => app.accessibility('id:save')?.busy === true)
    // 加载中不禁用（焦点要留在按钮上），只报 busy
    expect(app.enabled('id:save')).toBe(true)
    expect(geometry()).toEqual(idle)
    // 转圈盖在字上：字还占着位置、看不见，圈在按钮正中
    expect(app.layout('id:save-label')).toEqual(label)
    expect(app.viewStyle('id:save-label')!.effectiveOpacity).toBe(0)
    if (platform === 'macos') {
      await shotOf(app, '.nsh/shots/button-loading-light.png')
      await app.setColorScheme('dark')
      await shotOf(app, '.nsh/shots/button-loading-dark.png')
    }
    await app.press('id:reset')
    await app.waitUntil(() => app.accessibility('id:save')?.busy === false)
    expect(app.accessibility('id:save')?.busy).toBe(false)
    expect(geometry()).toEqual(idle)
  })
}

const custom = async (reducedMotion = false) => {
  const app = await open('./fixtures/button-loading.tsx', { platform: 'macos', colorScheme: 'light', width: 460, height: 300, clock: {}, reducedMotion })
  await app.waitFor('id:original')
  app.clock!.pause()
  const ids = ['cover', 'lead', 'render']
  const marks = () => ids.map((id) => app.count('id:' + id + '-mark'))
  const place = () => ids.map((id) => app.layout('id:' + id))
  return { app, marks, place }
}

test('Button loadingIcon：字和两种前置图标原位交接，旧图标退完才撤', async () => {
  const { app, marks, place } = await custom()
  const idle = place()
  await app.press('id:save')
  await app.clock!.runFor(50)
  expect(marks()).toEqual([1, 1, 1])
  expect(app.shows('id:original')).toBe(true)
  expect(app.shows('id:lead-icon-phone')).toBe(true)
  expect(place()).toEqual(idle)
  await app.clock!.runFor(250)
  expect(app.shows('id:original')).toBe(false)
  expect(app.shows('id:lead-icon-phone')).toBe(false)
  expect(app.viewStyle('id:cover-label')!.effectiveOpacity).toBe(0)
  await app.press('id:reset')
  await app.clock!.runFor(50)
  expect(marks()).toEqual([1, 1, 1])
  expect(app.shows('id:original')).toBe(true)
  expect(place()).toEqual(idle)
  await app.clock!.runFor(250)
  expect(marks()).toEqual([0, 0, 0])
  expect(app.viewStyle('id:cover-label')!.effectiveOpacity).toBe(1)
  expect(place()).toEqual(idle)
})

test('Button loadingIcon：短请求和退到一半又加载，不叠两枚，成功时交给勾', async () => {
  const { app, marks } = await custom()
  for (const ms of [10, 50, 100, 150]) {
    await app.press('id:save')
    await app.clock!.runFor(ms)
    await app.press('id:reset')
    await app.clock!.runFor(40)
    expect(marks()).toEqual([1, 1, 1])
  }
  await app.press('id:save')
  // 真窗口里，掉头再走的那一下要到下一步才开始：分两步推
  await app.clock!.runFor(40)
  await app.clock!.runFor(260)
  expect(marks()).toEqual([1, 1, 1])
  expect(app.shows('id:original')).toBe(false)
  await app.press('id:ok')
  expect(marks()).toEqual([1, 1, 1])
  expect(app.shows('id:cover-icon-check')).toBe(true)
  await app.clock!.runFor(300)
  expect(marks()).toEqual([0, 0, 0])
  expect(app.shows('id:cover-icon-check')).toBe(true)
  await app.clock!.runFor(1250)
  await app.clock!.runFor(250)
  expect(app.shows('id:cover-icon-check')).toBe(false)
  expect(app.viewStyle('id:cover-label')!.effectiveOpacity).toBe(1)
})

test('Button loadingIcon：减少动态效果时也等淡出再撤', async () => {
  const { app, marks } = await custom(true)
  await app.press('id:save')
  await app.clock!.runFor(120)
  await app.press('id:reset')
  await app.clock!.runFor(40)
  expect(marks()).toEqual([1, 1, 1])
  await app.clock!.runFor(80)
  expect(marks()).toEqual([0, 0, 0])
})

windowTest('Button loadingIcon：字先淡，图标晚一步出现，退到一半再按不闪', async () => {
  const { app } = await custom()
  // 图标是红方块，字和底是灰色。红色总量随透明度和面积一起变
  const red = async () => {
    await app.wait(80)
    const { width, at } = readPng(await app.window('main').screenshot())
    const scale = width / 460
    const box = app.layout('id:cover')!
    let sum = 0
    for (let y = 0; y < box.height * scale; y++) {
      for (let x = 0; x < box.width * scale; x++) {
        const rgb = at(box.x * scale + x, box.y * scale + y)
        sum += Math.max(0, rgb[0]! - rgb[1]! - 15)
      }
    }
    return sum
  }
  await app.press('id:save')
  await app.clock!.runFor(15)
  expect(await red()).toBe(0)
  await app.clock!.runFor(300)
  const full = await red()
  expect(full).toBeGreaterThan(0)
  await app.press('id:reset')
  await app.clock!.runFor(40)
  const part = await red()
  expect(part).toBeGreaterThan(0)
  expect(part).toBeLessThan(full)
  await app.press('id:save')
  expect(Math.abs(await red() - part)).toBeLessThan(full * 0.05)
  await app.clock!.runFor(300)
  expect(await red()).toBeGreaterThan(full * 0.95)
})
