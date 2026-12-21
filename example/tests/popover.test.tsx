// covers: Popover, HoverPreview, FloatingLayer
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre-ui/testing'

test('独立锚点：浮层贴在按钮旁，Esc 关闭后键盘仍能操作原按钮', async () => {
  const app = await openPage('popover')
  await app.press('id:demo-float-show')
  await app.waitFor('id:demo-float')
  const trigger = app.layout('id:demo-float-show')!
  const layer = app.layout('id:demo-float')!
  expect(layer.y + layer.height <= trigger.y || layer.y >= trigger.y + trigger.height).toBe(true)
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-float', { state: 'gone' })
  await app.keyboard.press('space')
  await app.waitFor('id:demo-float')
})

test('HoverPreview：点独立按钮预览，Esc 收起，焦点仍可用空格打开', async () => {
  const app = await openPage('popover')
  await app.press('id:demo-preview-trigger')
  await app.waitFor('id:demo-hover-preview')
  expect(app.accessibility('id:demo-preview-trigger')?.expanded).toBe(true)
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-hover-preview', { state: 'gone' })
  await app.keyboard.press('space')
  await app.waitFor('id:demo-hover-preview')
})

test('HoverPreview：触屏不需要悬停，点一次展开，再点一次收起', async () => {
  const app = await open('../App.tsx', { platform: 'ios', colorScheme: 'light', width: 390, height: 844 })
  await app.press('id:touch-tab-catalog')
  await app.type('id:touch-catalog-search', 'HoverPreview')
  await app.press('id:touch-go-popover')
  await app.press('id:demo-preview-trigger')
  await app.waitFor('id:demo-hover-preview')
  await app.press('id:demo-preview-trigger')
  await app.waitFor('id:demo-hover-preview', { state: 'gone' })
})

test('Popover：点触发器打开，再点触发器关闭，原因 triggerPress；读屏名在浮层上', async () => {
  const app = await openPage('popover')
  await app.waitFor('id:example-PopoverUsage')
  await app.press('id:demo-popover-trigger')
  await app.waitFor('id:demo-popover')
  expect(app.texts()).toContain('客户等级')
  expect(app.accessibility('id:demo-popover')?.label).toBe('客户等级说明')
  expect(app.accessibility('id:demo-popover-trigger')?.expanded).toBe(true)
  await app.press('id:demo-popover-trigger')
  await app.waitFor('id:demo-popover', { state: 'gone' })
  expect(app.texts()).toContain('上次关闭原因：triggerPress')
})

test('Popover：Esc 关闭，原因 cancel；焦点回到触发器（再按空格又打开）', async () => {
  const app = await openPage('popover')
  await app.waitFor('id:example-PopoverUsage')
  await app.press('id:demo-popover-trigger')
  await app.waitFor('id:demo-popover')
  await app.wait(200)
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-popover', { state: 'gone' })
  expect(app.texts()).toContain('上次关闭原因：cancel')
  await app.wait(200)
  // 焦点在触发器上：空格按下它，浮层重新打开
  await app.keyboard.press('space')
  await app.waitFor('id:demo-popover')
})

test('Popover：点外面关闭，原因 pressOutside；受控时可以按原因拒绝关闭', async () => {
  const app = await openPage('popover')
  await app.waitFor('id:example-PopoverUsage')
  await app.press('id:demo-popover-trigger')
  await app.waitFor('id:demo-popover')
  // 点另一个按钮：桌面上这一下照常落到按钮上（打开备注），前一个浮层以 pressOutside 关闭
  await app.press('id:demo-popover-note-trigger')
  await app.waitFor('id:demo-popover', { state: 'gone' })
  expect(app.texts()).toContain('上次关闭原因：pressOutside')

  // 备注浮层忽略 pressOutside：点外面不关，保存才关
  await app.waitFor('id:demo-popover-note')
  await app.type('id:demo-popover-note-field', '下周回访')
  await app.press('id:demo-popover-menu-trigger')
  await app.wait(300)
  expect(app.shows('id:demo-popover-note')).toBe(true)
  await app.press('id:demo-popover-note-save')
  await app.waitFor('id:demo-popover-note', { state: 'gone' })
  expect(app.texts()).toContain('下周回访')
})

test('Popover surface=menu：打开即不透明；选一项收起', async () => {
  const app = await openPage('popover')
  await app.waitFor('id:example-PopoverMenu')
  await app.press('id:demo-popover-menu-trigger')
  await app.waitFor('id:demo-popover-menu')
  expect(app.viewStyle('id:demo-popover-menu')?.opacity ?? 1).toBe(1)
  await app.press('text:忙碌')
  await app.waitFor('id:demo-popover-menu', { state: 'gone' })
  expect(app.texts()).toContain('忙碌')
})

test('Popover 外观：浅色、深色各一张（内容卡、菜单）', async () => {
  for (const scheme of ['light', 'dark'] as const) {
    const app = await openPage('popover', { colorScheme: scheme })
    await app.waitFor('id:example-PopoverUsage')
    await app.press('id:demo-popover-trigger')
    await app.waitFor('id:demo-popover')
    await app.wait(400)
    await shot(app, `/tmp/loc-sync/popover/popover-card-${scheme}.png`)
    await app.keyboard.press('escape')
    await app.waitFor('id:demo-popover', { state: 'gone' })
    await app.press('id:demo-popover-menu-trigger')
    await app.waitFor('id:demo-popover-menu')
    await app.wait(400)
    await shot(app, `/tmp/loc-sync/popover/popover-menu-${scheme}.png`)
  }
})

test('Popover onOpen：打开后把焦点移进浮层，⏎ 按下第一项；选完焦点回触发器', async () => {
  const app = await openPage('popover')
  await app.waitFor('id:example-PopoverFocusInside')
  await app.press('id:demo-popover-focus-trigger')
  await app.waitFor('id:demo-popover-focus')
  await app.wait(200)
  await app.keyboard.press('enter')
  await app.waitFor('id:demo-popover-focus', { state: 'gone' })
  expect(app.texts()).toContain('链接')
  await app.wait(200)
  await app.keyboard.press('space')
  await app.waitFor('id:demo-popover-focus')
})

test('Popover obscured 保留输入内容与挂载，恢复后可继续编辑', async () => {
  const app = await openPage('popover')
  await app.waitFor('id:obscured-trigger')
  await app.press('id:obscured-trigger')
  await app.waitFor('id:obscured-input')
  await app.type('id:obscured-input', '保留草稿')
  await app.press('id:obscured-toggle')
  expect(app.accessibility('id:obscured-trigger')?.expanded).toBe(true)
  await app.press('id:obscured-toggle')
  expect(app.value('id:obscured-input')).toBe('保留草稿')
  await app.keyboard.press('escape')
  await app.waitFor('id:obscured-panel', { state: 'gone' })
})
