// covers: Drawer, DrawerHeader
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'
import { chooseContextMenuItem, contextMenuEntries, realPlatform, rightClickMenu } from 'nacre-ui/testing'
import { openPage } from './gallery'


/** 用键盘停到左缘的把手上。Tab 的先后：无头里把手排在内容后面；macOS 真窗口按位置排，它在最左边，排在头部前面，要倒着走 */
async function toGrip(app: App, steps: { ahead: number; back: number }) {
  const real = await realPlatform(app)
  for (let i = 0; i < (real ? steps.back : steps.ahead); i++) await app.keyboard.press(real ? 'shift+tab' : 'tab')
}

test('DrawerHeader：没有 back 时不显示返回；下一条、关闭各自回调', async () => {
  const app = await openPage('drawer')
  await app.waitFor('id:example-DrawerUsage')
  expect(app.shows('id:demo-drawer-return')).toBe(false)
  expect(app.texts('id:demo-drawer-title').join('')).toBe('陈志远')
  await app.press('id:demo-drawer-next')
  expect(app.texts('id:demo-drawer-title').join('')).toBe('林嘉怡')
  await app.press('id:demo-drawer-close')
  await app.wait(400)
  expect(app.shows('id:demo-drawer-title')).toBe(false)
})

test('DrawerHeader：第 2 层显示「返回 上一层标题」，按下回到第 1 层', async () => {
  const app = await openPage('drawer')
  await app.waitFor('id:example-DrawerStack')
  await app.press('id:demo-push')
  expect(app.texts()).toContain('返回 通话详情')
  expect(app.texts()).toContain('客诉工单')
  await app.press('id:demo-stack-return')
  await app.waitFor('id:demo-stack-return', { state: 'gone' })
  expect(app.texts('id:demo-stack-title').join('')).toBe('通话详情')

  // 在第 2 层关闭是关整栈，再打开从第 1 层开始
  await app.press('id:demo-push')
  await app.waitFor('id:demo-stack-return')
  await app.press('id:demo-stack-close')
  await app.waitFor('id:demo-stack-drawer', { state: 'gone' })
  await app.press('id:demo-stack-open')
  await app.waitFor('id:demo-stack-drawer')
  expect(app.shows('id:demo-stack-return')).toBe(false)
})

test('Drawer：窄容器里压到 480；比 480 还窄时铺满容器，不越过左缘', async () => {
  const app = await openPage('overview', { width: 700, height: 600 })
  await app.press('id:gallery-compact-nav')
  await app.type('id:gallery-compact-nav-list-search', 'Drawer')
  await app.press('id:gallery-compact-nav-list-option-drawer')
  await app.waitFor('id:example-DrawerNarrow')
  const box = app.layout('id:demo-narrow-surface')!
  const frame = app.layout('id:demo-narrow-frame')!
  // 减去左缘 1pt 发丝线
  expect(Math.round(box.width)).toBeGreaterThanOrEqual(Math.min(480, Math.floor(frame.width)) - 1)
  expect(box.x).toBeGreaterThanOrEqual(frame.x)
})

test('Drawer：拖左缘改宽，交给 onWidthChange', async () => {
  const app = await openPage('drawer')
  await app.waitFor('id:example-DrawerWidth')
  await app.drag('id:demo-width-grip', { x: -60, y: 0 })
  expect(app.texts('id:demo-width-now').join('')).toBe('宽度 540')
})

test('Drawer：键盘停到左缘能用左右键改宽；没给 onWidthChange 的没有把手', async () => {
  const app = await open('./fixtures/drawer-focus.tsx', { platform: 'macos', width: 900, height: 500 })
  await app.press('id:open')
  await app.waitFor('id:drawer')
  expect(app.accessibility('id:drawer-grip')?.name).toBe('调整宽度')
  // 焦点隔两帧才放进去，真窗口里还要再晚一点
  await app.wait(300)
  // 抽屉这块面 → 关闭 → 正文里的按钮 → 左缘
  await toGrip(app, { ahead: 3, back: 1 })
  await app.keyboard.press('left')
  await app.waitUntil(() => app.texts().includes('宽 376'))
  await app.keyboard.press('right')
  await app.keyboard.press('right')
  await app.waitUntil(() => app.texts().includes('宽 344'))
  await app.press('id:fixed')
  await app.waitFor('id:drawer-grip', { state: 'gone' })
  expect(app.shows('id:drawer')).toBe(true)
})

test('Drawer：打开时焦点进去，按 Tab 到第一个控件；收起后回到打开它的按钮', async () => {
  const app = await open('./fixtures/drawer-focus.tsx', { platform: 'macos', width: 900, height: 500 })
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('id:drawer')
  await app.wait(50)
  // 第一下 Tab 停在关闭钮上，回车关掉抽屉
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('id:drawer', { state: 'gone' })
  await app.keyboard.press('enter')
  await app.waitFor('id:drawer')
  await app.wait(50)
  // Esc 收起也一样
  await app.keyboard.press('escape')
  await app.waitFor('id:drawer', { state: 'gone' })
  await app.keyboard.press('enter')
  await app.waitFor('id:drawer')
})

// 真窗口里用鼠标按按钮，焦点会先离开抽屉、又不落到别处；无头测试里不会，要带 --target macos 才测得出
test('Drawer：用鼠标按关闭，焦点回到打开它的按钮', async () => {
  const app = await open('./fixtures/drawer-focus.tsx', { platform: 'macos', width: 900, height: 500 })
  await app.press('id:open')
  await app.waitFor('id:drawer')
  await app.wait(300)
  await app.press('role:button[关闭]')
  await app.waitFor('id:drawer', { state: 'gone' })
  await app.wait(100)
  await app.keyboard.press('enter')
  await app.waitFor('id:drawer')
})

test('Drawer：里面有输入框，打开时直接进输入框；焦点已经移到外面的控件时，收起不把它拉回来', async () => {
  const app = await open('./fixtures/drawer-focus.tsx', { platform: 'macos', width: 900, height: 500 })
  await app.press('id:with-field')
  await app.press('id:open')
  await app.waitFor('id:field')
  await app.wait(300)
  // 焦点在输入框里，后面就是左缘的把手；前面是正文里的按钮、关闭
  await toGrip(app, { ahead: 1, back: 3 })
  await app.keyboard.press('left')
  await app.waitUntil(() => app.texts().includes('宽 376'))
  await app.press('id:go-outside')
  await app.press('id:shut')
  await app.waitFor('id:drawer', { state: 'gone' })
  // 焦点要是被拉回打开它的按钮，这一下回车会把抽屉又打开
  await app.keyboard.press('enter')
  await app.wait(200)
  expect(app.shows('id:drawer')).toBe(false)
})

test('Drawer onDismiss：在抽屉外按下报 pressOutside，Esc 报 cancel，收起后都能再打开', async () => {
  const app = await openPage('drawer')
  await app.waitFor('id:example-DrawerDismiss')
  await app.press('id:demo-dismiss-open')
  await app.waitFor('id:demo-dismiss-title')
  // headless 的按下有真实落点（FINDINGS 83 已修）。点外面要点一个与抽屉无关、点了不改状态的地方（顶栏已选中的「浅色」）：
  // 点「打开详情」会先报 pressOutside 收起、按钮的点击又把它打开，两者先后不定（外面按下是异步判断落点）
  await app.press('id:gallery-scheme-light')
  await app.waitFor('id:demo-dismiss-title', { state: 'gone' })
  expect(app.texts()).toContain('上次收起：pressOutside')
  await app.press('id:demo-dismiss-open')
  await app.waitFor('id:demo-dismiss-title')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-dismiss-title', { state: 'gone' })
  expect(app.texts()).toContain('上次收起：cancel')
  await app.press('id:demo-dismiss-open')
  await app.waitFor('id:demo-dismiss-title')
})

test('Drawer：页面露出的部分可以点', async () => {
  const app = await openPage('drawer')
  await app.waitFor('id:example-DrawerUsage')
  await app.press('id:demo-under')
  expect(app.texts()).toContain('刚刚更新')
})

test('抽屉里开着对话框时 Esc 只关对话框，抽屉留着；再按一次才收抽屉', async () => {
  const app = await openPage('drawer')
  await app.waitFor('id:example-DrawerDismiss')
  await app.press('id:demo-dismiss-open')
  await app.waitFor('id:demo-dismiss-title')
  await app.press('id:demo-dismiss-confirm')
  await app.waitFor('id:demo-dismiss-dialog')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-dismiss-dialog', { state: 'gone' })
  expect(app.shows('id:demo-dismiss-title')).toBe(true)
  expect(app.texts()).not.toContain('上次收起：cancel')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-dismiss-title', { state: 'gone' })
  expect(app.texts()).toContain('上次收起：cancel')
})

const openPress = () => open('./fixtures/drawer-press.tsx', { platform: 'macos', width: 700, height: 500, colorScheme: 'light' })

test('DrawerArea 里：页面和抽屉的行点右键都出菜单，抽屉不报 pressOutside；左键点外面照报', async () => {
  const app = await openPress()
  for (const row of ['page-row', 'drawer-row']) {
    await rightClickMenu(app, `id:${row}`)
    expect(contextMenuEntries(app)?.map((e) => e.label)).toEqual(['复制'])
    await chooseContextMenuItem(app, '复制')
    await app.waitUntil(() => app.texts().includes(`picked:${row}`))
  }
  await app.press('id:inside')
  await app.wait(200)
  expect(app.texts()).toContain('dismissed:')
  await app.press('id:outside')
  await app.waitUntil(() => app.texts().includes('dismissed:pressOutside'))
  await app.keyboard.press('escape')
  await app.waitUntil(() => app.texts().includes('dismissed:pressOutside,cancel'))
})

test('DrawerArea 里：在开着的下拉里按下不报；没给 onDismiss 时点外面不报', async () => {
  const app = await openPress()
  await app.press('id:menu-trigger')
  await app.waitFor('id:menu-item-0')
  await app.press('id:menu-item-0')
  await app.waitUntil(() => app.texts().includes('picked:甲'))
  await app.press('id:deactivate')
  await app.press('id:outside')
  await app.wait(200)
  expect(app.texts()).toContain('dismissed:')
})

test('不在 DrawerArea 里直接用 Drawer：左键点外面、Esc 照报', async () => {
  const app = await openPress()
  await app.press('id:use-bare')
  await app.press('id:inside')
  await app.wait(200)
  expect(app.texts()).toContain('dismissed:')
  await app.press('id:outside')
  await app.waitUntil(() => app.texts().includes('dismissed:pressOutside'))
  await app.keyboard.press('escape')
  await app.waitUntil(() => app.texts().includes('dismissed:pressOutside,cancel'))
})

for (const place of ['DrawerArea 里', '直接用 Drawer'])
  test(`${place}：保存中点外面、Esc 都不报，存完照报`, async () => {
    const app = await openPress()
    if (place === '直接用 Drawer') await app.press('id:use-bare')
    await app.host.send('busy', { on: true })
    await app.waitFor('text:保存中')
    await app.press('id:outside')
    await app.keyboard.press('escape')
    // 直接用 Drawer 时右键被它的 Overlay 截走（FINDINGS 210）
    if (place === 'DrawerArea 里') {
      await rightClickMenu(app, 'id:page-row')
      await app.keyboard.press('escape')
    }
    await app.wait(200)
    expect(app.texts()).toContain('dismissed:')
    await app.host.send('busy', { on: false })
    await app.waitFor('text:已保存')
    await app.press('id:outside')
    await app.waitUntil(() => app.texts().includes('dismissed:pressOutside'))
    await app.keyboard.press('escape')
    await app.waitUntil(() => app.texts().includes('dismissed:pressOutside,cancel'))
  })

test('Drawer：换到有输入框的一层，焦点直接进输入框；换回没有输入框的一层，焦点还留在抽屉里', async () => {
  const app = await open('./fixtures/drawer-level.tsx', { platform: 'macos', width: 800, height: 400 })
  await app.waitFor('id:next')
  await app.press('id:next')
  await app.waitFor('id:field')
  // 焦点隔两帧才放进去，真窗口里还要再晚一点
  await app.wait(300)
  await app.keyboard.press('a')
  await app.waitUntil(() => app.texts('id:note').join('') === 'a')
  await app.press('id:back')
  await app.waitFor('id:next')
  await app.wait(300)
  // Tab 依次是关闭钮、「下一层」：焦点要是丢了，这两下走不到它
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('id:field')
})
