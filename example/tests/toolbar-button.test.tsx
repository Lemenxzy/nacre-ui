// covers: ToolbarButton
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre-ui/testing'

test('ToolbarButton：label 是读屏名与文字；pressed 切换时底色变；compact 只留图标、读屏名不变', async () => {
  const app = await openPage('toolbar-button')
  await app.waitFor('id:example-ToolbarButtonUsage')
  const usage = 'id:example-ToolbarButtonUsage'
  expect(app.accessibility(`${usage} >> label:快捷语`)?.role).toBe('button')
  expect(app.texts()).toContain('⌘/')
  const toggle = `${usage} >> label:自动翻译`
  const bg = () => app.viewStyle(toggle)?.backgroundColor ?? null
  const off = bg()
  await app.press(toggle)
  await app.waitUntil(() => bg() !== off)
  await app.press(toggle)
  await app.waitUntil(() => bg() === off)
  // 只图标：宽 = 高 = 28，文字不显示但读屏名在
  const compact = app.layout('id:example-ToolbarButtonCompact >> label:编辑')!
  expect(compact.width).toBe(28)
  expect(compact.height).toBe(28)
  expect(app.texts()).not.toContain('编辑')
})

test('ToolbarButton：桌面纯图标显示名称，已有文字不重复，自定义提示优先', async () => {
  const app = await openPage('toolbar-button')
  await app.waitFor('id:example-ToolbarButtonCompact')
  const writingLabels = () => app.texts().filter((text) => text === '写作助手').length
  const before = writingLabels()
  await app.hover('id:example-ToolbarButtonUsage >> label:写作助手')
  await app.wait(750)
  expect(writingLabels()).toBe(before)
  await app.hover('id:example-ToolbarButtonCompact >> label:编辑')
  await app.waitFor('text:编辑')
  await app.hover('id:example-ToolbarButtonStates >> label:邀请评价')
  await app.waitFor('text:客户已完成评价')
  await app.waitFor('text:编辑', { state: 'gone' })
})

test('ToolbarButton：expanded 报展开态；禁用不可点；表情 children 点击生效', async () => {
  const app = await openPage('toolbar-button')
  await app.waitFor('id:example-ToolbarButtonStates')
  const trigger = 'id:example-ToolbarButtonStates >> label:更多格式'
  expect(app.accessibility(trigger)?.expanded).toBe(false)
  await app.press(trigger)
  await app.waitFor('text:弹出的面板开着')
  expect(app.accessibility(trigger)?.expanded).toBe(true)
  expect(app.enabled('id:example-ToolbarButtonStates >> label:写作助手')).toBe(false)
  await app.press('id:example-ToolbarButtonEmoji >> label:🙏')
  await app.waitFor('text:已插入 🙏')
})

test('ToolbarButton：反色表面按下态翻底、再按复原', async () => {
  const app = await openPage('toolbar-button')
  await app.waitFor('id:example-ToolbarButtonInverse')
  const mute = 'id:example-ToolbarButtonInverse >> label:静音'
  const bg = () => app.viewStyle(mute)?.backgroundColor ?? null
  const off = bg()
  await app.press(mute)
  await app.waitUntil(() => bg() !== off)
  expect(app.accessibility(mute)?.role).toBe('button')
  await app.press(mute)
  await app.waitUntil(() => bg() === off)
})

test('ToolbarButton / IconButton 表面 / Button 色调：浅深截图', async () => {
  for (const [key, id] of [['toolbar-button', 'example-ToolbarButtonInverse'], ['icon-button', 'example-IconButtonSurfaces'], ['button', 'example-ButtonTones']] as const) {
    const app = await openPage(key)
    await app.waitFor(`id:${id}`)
    await app.scroll(`id:${id}`, app.layout(`id:${id}`)!.y - 360)
    await shot(app, `.nsh/shots/tbtn-${key}-light.png`)
    await app.setColorScheme('dark')
    await app.wait(200)
    await shot(app, `.nsh/shots/tbtn-${key}-dark.png`)
  }
})

test('ToolbarButton keypad：40 高、宽由 class 均分；数字是 children、读屏名是 label；按下输入', async () => {
  const app = await openPage('toolbar-button')
  await app.waitFor('id:example-ToolbarButtonKeypad')
  const key = (k: string) => `id:example-ToolbarButtonKeypad >> label:${k}`
  const one = app.layout(key('1'))!
  const two = app.layout(key('2'))!
  const three = app.layout(key('3'))!
  // 240pt 扣掉两道 8pt 键距，余下 224pt 分三列。像素取整的余数可落在任一列。
  expect(three.x + three.width - one.x).toBe(240)
  expect(two.x - one.x - one.width).toBe(8)
  expect(three.x - two.x - two.width).toBe(8)
  for (const button of [one, two, three]) {
    expect(button.height).toBe(40)
    expect([74, 75]).toContain(button.width)
  }
  expect(app.accessibility(key('5'))?.role).toBe('button')
  // ghost 键：静止无底，按下才有底色
  expect(app.viewStyle(key('5'))?.backgroundColor ?? null).toBeNull()
  await app.press(key('5'))
  await app.press(key('#'))
  await app.waitFor('text:5#')
})

test('Button / IconButton 自带图标：渲染函数的图标照常显示，仍是按钮；Button 文字被收窄时截断不撑破', async () => {
  const button = await openPage('button')
  await button.waitFor('id:example-ButtonCustomIcon')
  expect(button.texts().some((text) => text.includes('00:12'))).toBe(true)
  const box = button.layout('id:example-ButtonCustomIcon')!
  const warn = button.layout('id:example-ButtonCustomIcon >> text:话后处理 01:29，回到这通电话写服务小记')!
  expect(warn.x + warn.width).toBeLessThanOrEqual(box.x + box.width)

  const icon = await openPage('icon-button')
  await icon.waitFor('id:example-IconButtonCustomIcon')
  const keypad = 'id:example-IconButtonCustomIcon >> label:拨号盘 >> nth=0'
  expect(icon.accessibility(keypad)?.role).toBe('button')
  const bg = () => icon.viewStyle(keypad)?.backgroundColor ?? null
  const off = bg()
  await icon.press(keypad)
  await icon.waitUntil(() => bg() !== off)
  expect(icon.accessibility(keypad)?.expanded).toBe(true)
})

test('ToolbarButton control：静止就有底，按下翻主色实底、再按复原；仍报按下态', async () => {
  const app = await openPage('toolbar-button')
  await app.waitFor('id:example-ToolbarButtonControl')
  const mute = 'id:example-ToolbarButtonControl >> label:静音'
  const hold = 'id:example-ToolbarButtonControl >> label:保持'
  const bg = (sel: string) => app.viewStyle(sel)?.backgroundColor ?? null
  // 静止态（保持）也有可见底，不只是灰字
  expect(bg(hold)).toBeTruthy()
  expect(bg(mute)).toBeTruthy()
  expect(bg(mute)).not.toBe(bg(hold))
  const on = bg(mute)
  await app.press(mute)
  await app.waitUntil(() => bg(mute) === bg(hold))
  await app.press(mute)
  await app.waitUntil(() => bg(mute) === on)
  expect(app.accessibility(mute)?.role).toBe('button')
})

test('Button align="start"：被撑宽时内容靠左', async () => {
  const app = await openPage('button')
  await app.waitFor('id:example-ButtonCustomIcon')
  const box = app.layout('id:button-align-start')!
  const text = app.layout('id:button-align-start >> text:话后处理 01:29')!
  expect(box.width).toBeGreaterThan(200)
  // 只隔着内边距 + 图标，不居中
  expect(text.x - box.x).toBeLessThan(40)
})
