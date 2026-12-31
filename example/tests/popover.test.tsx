// covers: Popover, HoverPreview, FloatingLayer
import { expect, open, test } from './app'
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

test('Popover：没给名字时读触发按钮的字；打开后光标直接在第一个输入框里，没有输入框时在浮层上', async () => {
  const app = await open('./fixtures/popover-focus.tsx', { platform: 'macos', width: 480, height: 360 })
  await app.press('id:form-trigger')
  await app.waitFor('id:form')
  expect(app.accessibility('id:form')?.role).toBe('dialog')
  expect(app.accessibility('id:form')?.label).toBe('加标签')
  await app.waitFor('text:光标在标签名')
  await app.keyboard.press('escape')
  await app.waitFor('id:form', { state: 'gone' })
  // 跳过禁用和只读的输入框
  await app.press('id:locked-trigger')
  await app.waitFor('text:光标在备注')
})

// 真窗口里浮层进场时放进去的焦点拿不到键盘（FINDINGS 451），无头测试里都正常，要带 --target macos 才测得出
test('Popover：打开后直接打字，字进第一个输入框；autoFocus、在 onOpen 里放焦点的也一样', async () => {
  const app = await open('./fixtures/popover-focus.tsx', { platform: 'macos', width: 480, height: 420 })
  for (const layer of ['form', 'auto', 'own']) {
    await app.press(`id:${layer}-trigger`)
    await app.waitFor(`id:${layer}`)
    await app.wait(300)
    await app.keyboard.press('q')
    await app.waitFor('text:打了「q」')
    await app.keyboard.press('escape')
    await app.waitFor(`id:${layer}`, { state: 'gone' })
    await app.press('id:wipe')
  }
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

const floating = () => open('./fixtures/floating-focus.tsx', { platform: 'macos', width: 520, height: 420 })

/** 用键盘打开小浮层，再按 Tab 走进去 */
async function enterLayer(app: Awaited<ReturnType<typeof floating>>, layer: string) {
  await app.keyboard.press('enter')
  await app.waitFor(layer)
  await app.wait(300)
  // 打开时不动焦点
  expect(app.texts()).toContain('焦点在外面')
  for (let i = 0; i < 8 && !app.texts().includes('焦点在浮层里'); i++) {
    await app.keyboard.press('tab')
    await app.wait(40)
  }
  expect(app.texts()).toContain('焦点在浮层里')
}

test('FloatingLayer：跟着按钮的，按 Tab 走进去以后收起，焦点回到那个按钮', async () => {
  const app = await floating()
  await app.keyboard.press('tab')
  // Esc 收起、按里面的按钮收起都一样：回来以后还能按回车再打开
  for (const key of ['escape', 'enter']) {
    await enterLayer(app, 'id:near-layer')
    await app.keyboard.press(key)
    await app.waitFor('id:near-layer', { state: 'gone' })
    await app.wait(100)
  }
  await app.keyboard.press('enter')
  await app.waitFor('id:near-layer')
})

test('FloatingLayer：停靠在窗口边上的，焦点回到 returnFocus 给的按钮', async () => {
  const app = await floating()
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await enterLayer(app, 'id:docked-layer')
  await app.keyboard.press('escape')
  await app.waitFor('id:docked-layer', { state: 'gone' })
  await app.wait(100)
  await app.keyboard.press('enter')
  await app.waitFor('id:docked-layer')
})

test('FloatingLayer：焦点已经移到外面的输入框，收起时不把它拉回来', async () => {
  const app = await floating()
  await app.keyboard.press('tab')
  await enterLayer(app, 'id:near-layer')
  await app.press('id:to-outside')
  await app.waitFor('text:焦点在外面')
  await app.keyboard.press('escape')
  await app.waitFor('id:near-layer', { state: 'gone' })
  await app.wait(100)
  await app.keyboard.press('b')
  await app.waitUntil(() => app.value('id:outside') === 'b')
})

// 窗口的根没有 `OverlayScope`，查不到直接用的 nsh 输入框：点的可能正是它，这时放回按钮就是抢。有 `OverlayScope` 的在 drawer.test.tsx
test('FloatingLayer：没有 OverlayScope 的窗口里点外面收起，不把焦点放回打开它的按钮', async () => {
  const app = await floating()
  await app.press('id:light')
  await app.waitFor('id:light-layer')
  await app.wait(300)
  for (let i = 0; i < 12 && !app.texts().includes('焦点在浮层里'); i++) {
    await app.keyboard.press('tab')
    await app.wait(40)
  }
  expect(app.texts()).toContain('焦点在浮层里')
  await app.press('id:blank')
  await app.waitFor('id:light-layer', { state: 'gone' })
  await app.wait(100)
  await app.keyboard.press('enter')
  await app.wait(300)
  expect(app.shows('id:light-layer')).toBe(false)
})

test('FloatingLayer：鼠标按过里面的按钮再按 Esc，焦点回到打开它的按钮', async () => {
  const app = await floating()
  await app.press('id:light')
  await app.waitFor('id:light-layer')
  await app.wait(300)
  await app.press('id:mute')
  await app.waitFor('text:静音 1 次')
  await app.keyboard.press('escape')
  await app.waitFor('id:light-layer', { state: 'gone' })
  await app.wait(100)
  await app.keyboard.press('enter')
  await app.waitFor('id:light-layer')
})
