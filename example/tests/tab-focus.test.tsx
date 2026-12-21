// covers: Segmented, Tabs
import { expect, open, test } from 'nsh/test'
import { shot } from 'nacre-ui/testing'

test('纯键盘正反向进出页签，横排页签只接左右键', async () => {
  const app = await open('./fixtures/tab-focus.tsx', { platform: 'macos' })
  const selected = (id: string) => app.accessibility('id:' + id)?.selected === true
  await app.waitFor('id:view-preview')
  await app.keyboard.press('tab')
  await app.keyboard.press('right')
  await app.waitUntil(() => selected('view-code'))
  await app.keyboard.press('up')
  expect(selected('view-code')).toBe(true)
  await app.keyboard.press('tab')
  await app.keyboard.press('end')
  await app.waitUntil(() => selected('panel-note'))
  // Tab 移到文字提示：macOS 键盘焦点不出提示，方向键不再动侧栏页签
  await app.keyboard.press('tab')
  await app.keyboard.press('left')
  await app.wait(200)
  expect(selected('panel-note')).toBe(true)
  expect(app.shows('text:同步完成')).toBe(false)
  await app.keyboard.press('shift+tab')
  await app.keyboard.press('left')
  await app.waitUntil(() => selected('panel-member'))
  await app.keyboard.press('shift+tab')
  await app.keyboard.press('home')
  await app.waitUntil(() => selected('view-preview'))
})

test('点侧栏页签后，方向键操作刚点的页签组', async () => {
  const app = await open('./fixtures/tab-focus.tsx', { platform: 'macos' })
  const selected = (id: string) => app.accessibility('id:' + id)?.selected === true
  await app.waitFor('id:view-preview')
  await app.keyboard.press('tab')
  await app.keyboard.press('right')
  await app.waitUntil(() => selected('view-code'))
  await app.press('id:panel-note')
  await app.keyboard.press('left')
  await app.waitUntil(() => selected('panel-member'))
  expect(selected('view-code')).toBe(true)
})

test('页签：鼠标与键盘落在同一段，Tab 进入和离开侧栏组，选中位置与尺寸稳定', async () => {
  const app = await open('./fixtures/tab-focus.tsx', { platform: 'macos', colorScheme: 'light', width: 420, height: 240 })
  const code = 'id:view-code'
  const note = 'id:panel-note'
  const selected = (id: string) => app.accessibility(id)?.selected === true
  await app.waitFor(code)
  const size = app.layout(code)!
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    await app.press(code)
    await app.waitUntil(() => selected(code))
    await app.wait(400)
    await shot(app, `.nsh/shots/tab-selection-pointer-${scheme}.png`)
    await app.keyboard.press('left')
    await app.waitUntil(() => selected('id:view-preview'))
    await app.keyboard.press('right')
    await app.waitUntil(() => selected(code))
    await app.wait(400)
    await shot(app, `.nsh/shots/tab-selection-keyboard-${scheme}.png`)
    expect(app.layout(code)?.width).toBe(size.width)
    expect(app.layout(code)?.height).toBe(size.height)
    await app.keyboard.press('tab')
    await app.keyboard.press('home')
    await app.waitUntil(() => selected('id:panel-member'))
    await app.keyboard.press('right')
    await app.waitUntil(() => selected(note))
    await app.wait(180)
    await shot(app, `.nsh/shots/rail-tab-keyboard-${scheme}.png`)
    await app.keyboard.press('tab')
    await app.keyboard.press('left')
    await app.wait(200)
    expect(selected(note)).toBe(true)
    expect(app.shows('text:同步完成')).toBe(false)
    await app.keyboard.press('shift+tab')
  }
})
