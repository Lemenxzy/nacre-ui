// covers: Drawer, DrawerHeader, FloatingLayer
import { expect, open, test } from './app'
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

test('Drawer：焦点在左缘的把手上按 Esc，也回到打开它的按钮', async () => {
  const app = await open('./fixtures/drawer-focus.tsx', { platform: 'macos', width: 900, height: 500 })
  await app.press('id:open')
  await app.waitFor('id:drawer')
  await app.wait(300)
  await toGrip(app, { ahead: 3, back: 1 })
  await app.keyboard.press('left')
  await app.waitUntil(() => app.texts().includes('宽 376'))
  await app.keyboard.press('escape')
  await app.waitFor('id:drawer', { state: 'gone' })
  await app.wait(100)
  await app.keyboard.press('enter')
  await app.waitFor('id:drawer')
})

test('Drawer：焦点在把手上时改成不能改宽，把手没了；人后来走到外面，收起不把焦点拉回来', async () => {
  const app = await open('./fixtures/drawer-focus.tsx', { platform: 'macos', width: 900, height: 500, host: {} })
  await app.press('id:open')
  await app.waitFor('id:drawer')
  await app.wait(300)
  await toGrip(app, { ahead: 3, back: 1 })
  await app.keyboard.press('left')
  await app.waitUntil(() => app.texts().includes('宽 376'))
  await app.host.send('fixed')
  await app.waitFor('id:drawer-grip', { state: 'gone' })
  await app.press('id:go-outside')
  await app.press('id:shut')
  await app.waitFor('id:drawer', { state: 'gone' })
  // 要是被拉回打开它的按钮，这一下回车会把抽屉又打开
  await app.keyboard.press('enter')
  await app.wait(200)
  expect(app.shows('id:drawer')).toBe(false)
})

const LAYERS = { drawer: 'Drawer', float: 'FloatingLayer', popover: 'Popover' }
/** 打开抽屉、浮着的面板或气泡；`scope`：窗口的根包了 `OverlayScope`，焦点落在外面哪里都查得到；`home` 是收起后焦点还给谁：打开它的按钮、直接用的 nsh 输入框，none 是谁也不还 */
async function openOutside(kind: keyof typeof LAYERS, scope: boolean, home: 'go' | 'raw' | 'none' = 'go') {
  const app = await open('./fixtures/layer-outside.tsx', { platform: 'macos', width: 900, height: 500, storage: { kind, scope: scope ? 'yes' : 'no', home }, host: {} })
  await app.waitFor('id:go')
  await app.press('id:go')
  await app.waitFor('id:inside')
  await app.wait(300)
  return app
}
/** 面还看不看得见、要不要开着、焦点在不在它里面。收起的途中是 `[true, '收着 …']` */
const state = (app: App) => [app.shows('id:layer'), app.texts('id:state').join('')]
/** 收起以后按一下回车，看焦点停在谁身上：面有没有又打开，按到了什么 */
const afterEnter = async (app: App) => {
  await app.waitFor('id:layer', { state: 'gone' })
  await app.wait(150)
  await app.keyboard.press('return')
  await app.wait(150)
  return [app.shows('id:layer'), app.texts('id:log').join('')]
}

// 真窗口里用鼠标按过里面的按钮，焦点就不在里面了，面以为人还在里面操作。后来走到外面的按钮上，收起时又被拉回来
for (const kind of ['drawer', 'float'] as const) for (const scope of [true, false]) {
  test(`${LAYERS[kind]}：在里面用过鼠标，再走到外面的按钮上按 Esc，焦点留在那颗按钮上（${scope ? '有' : '没有'} OverlayScope）`, async () => {
    const app = await openOutside(kind, scope)
    await app.press('id:inside')
    await app.host.send('leave')
    await app.wait(150)
    await app.keyboard.press('escape')
    expect(await afterEnter(app)).toEqual([false, '里 旁'])
  })
}

for (const kind of ['drawer', 'float'] as const) {
  // 停着时钟按：一帧都没画，焦点就要已经还回去
  test(`${LAYERS[kind]}：按 Esc 收起，紧接着打的字归拿回焦点的输入框，不落进正在收起的面里`, async () => {
    const app = await openOutside(kind, true, 'raw')
    // 真窗口里 `app.type` 往浮层的输入框打不进字（FINDINGS 146）
    await app.host.send('mine')
    await app.wait(150)
    await app.keyboard.press('a')
    app.clock!.pause()
    await app.keyboard.press('escape')
    await app.keyboard.press('b')
    expect([app.value('id:mine'), app.value('id:raw')]).toEqual(['a', 'b'])
  })

  // 打开它的按钮是页面上第一个停靠点，往回走一站就绕到正在收起的面里
  test(`${LAYERS[kind]}：按 Esc、点空白处收起，还没收完焦点又回到面里，按回车没有反应`, async () => {
    for (const how of ['Esc', '空白'] as const) {
      const app = await openOutside(kind, true)
      // 真窗口里点过空白处，焦点放不回正在收起的 FloatingLayer
      if (how === '空白' && kind === 'float' && await realPlatform(app)) return
      await app.host.send('enter')
      await app.wait(150)
      app.clock!.pause()
      if (how === 'Esc') await app.keyboard.press('escape')
      else await app.press('id:page', { position: { x: 100, y: 400 } })
      await app.clock!.runFor(20)
      // 真窗口里点过空白处，Tab 从窗口开头走起，走几站才到面里不一定
      if (how === 'Esc') await app.keyboard.press('shift+tab')
      else await app.host.send('enter')
      await app.clock!.runFor(40)
      expect([how, ...state(app)]).toEqual([how, true, '收着 里'])
      await app.keyboard.press('return')
      await app.clock!.runFor(20)
      expect([how, app.texts('id:log').join('')]).toEqual([how, how === 'Esc' ? '' : '空'])
    }
  })
}

// 按 Esc 收起的没有连按的第二下，不能跟着吞：人已经在外面了
for (const kind of ['drawer', 'float', 'popover'] as const) {
  test(`${LAYERS[kind]}：按 Esc 收起，还没收完就按回车，归拿回焦点的按钮${kind === 'popover' ? '' : '；Tab 到下一颗再按，归下一颗'}`, async () => {
    const app = await openOutside(kind, true)
    // 气泡在 Tab 顺序里紧跟着触发器，收完以前按 Tab 又走回它里面（FINDINGS 495）
    for (const steps of kind === 'popover' ? [[]] : [[], ['tab']]) for (const gap of [0, 40]) {
      await app.host.send('enter')
      await app.wait(150)
      app.clock!.pause()
      await app.keyboard.press('escape')
      for (const key of steps) await app.keyboard.press(key)
      // 0 是一帧都没画
      if (gap) await app.clock!.runFor(gap)
      // 还在收
      expect(state(app)).toEqual([true, '收着 外'])
      await app.keyboard.press('return')
      app.clock!.resume()
      await app.wait(600)
      expect([gap, app.shows('id:layer'), app.texts('id:log').join('')]).toEqual(steps.length ? [gap, false, gap ? '旁 旁' : '旁'] : [gap, true, ''])
      if (steps.length) await app.press('id:go')
      await app.waitFor('id:inside')
    }
  })
}

// 不是按 Esc 收起的，认不出有没有第二下，一律拦到收完
for (const kind of ['drawer', 'float', 'popover'] as const) {
  test(`${LAYERS[kind]}：用鼠标按里面的按钮收起，还没收完按的回车不算；收完再按，归拿回焦点的按钮`, async () => {
    const app = await openOutside(kind, true)
    app.clock!.pause()
    await app.press('id:hand')
    await app.clock!.runFor(40)
    expect(state(app)).toEqual([true, '收着 外'])
    await app.keyboard.press('return')
    app.clock!.resume()
    await app.wait(600)
    expect([app.shows('id:layer'), app.texts('id:log').join('')]).toEqual([false, '交'])
    await app.keyboard.press('return')
    await app.waitFor('id:layer')
  })

  // 按 ⌘⏎ 不算换回了键盘：上一下是鼠标的，平台这时仍说是在用鼠标
  test(`${LAYERS[kind]}：鼠标点过里面，再按 ⌘⏎ 提交并收起，连按的第二下不落到页面自己的 ⌘⏎ 上`, async () => {
    const app = await openOutside(kind, true)
    await app.press('id:inside')
    await app.host.send('enter')
    await app.wait(150)
    app.clock!.pause()
    await app.keyboard.press('mod+return')
    await app.clock!.runFor(40)
    expect([...state(app), app.texts('id:log').join('')]).toEqual([true, '收着 外', '里 提'])
    await app.keyboard.press('mod+return')
    app.clock!.resume()
    await app.wait(600)
    expect(app.texts('id:log').join('')).toBe('里 提')
    // 收完以后照常
    await app.keyboard.press('mod+return')
    expect(app.texts('id:log').join('')).toBe('里 提 页')
  })
}

// 面里绑在窗口上的键到卸下才解除：工作台的待办备注按 Esc 取消，紧接着按 ⌘⏎，取消的备注不能又提交出去
for (const kind of ['drawer', 'float', 'popover'] as const) for (const home of ['go', 'none'] as const) {
  test(`${LAYERS[kind]}：按 Esc、右键点外面收起，还没收完按的 ⌘⏎${home === 'none' ? ' 和没有控件接的回车' : ''}，不触发面里绑的${home === 'none' ? '（焦点不还给谁）' : ''}`, async () => {
    const app = await openOutside(kind, true, home)
    for (const [how, gap, key] of [['Esc', 0, 'mod+return'], ['Esc', 40, home === 'none' ? 'return' : 'mod+return'], ['右键', 20, 'mod+return'], ...(home === 'none' ? [['右键', 20, 'return'] as const] : [])] as const) {
      const at = [how, gap, key]
      if (!app.shows('id:inside')) await app.press('id:go')
      await app.waitFor('id:inside')
      await app.host.send('enter')
      await app.wait(150)
      app.clock!.pause()
      if (how === 'Esc') await app.keyboard.press('escape')
      else await app.rightClick('id:state')
      if (gap) await app.clock!.runFor(gap)
      // 真的开始收了，不是还开着
      const [shown, word] = state(app)
      if (gap) expect([...at, shown, String(word).startsWith('收着')]).toEqual([...at, true, true])
      await app.keyboard.press(key)
      app.clock!.resume()
      await app.wait(600)
      expect([...at, app.shows('id:layer'), app.texts('id:log').join('')]).toEqual([...at, false, ''])
    }
  })
}

// 焦点没人接，收起的途中还停在里面的按钮上。右键点外面不挪焦点，还在里面
for (const kind of ['drawer', 'float', 'popover'] as const) {
  test(`${LAYERS[kind]}：焦点不还给谁，按 Esc 收起，还没收完就按回车，里面的按钮没有反应；中间右键点过外面也一样`, async () => {
    for (const right of [false, true]) {
      const app = await openOutside(kind, true, 'none')
      await app.host.send('enter')
      await app.wait(150)
      app.clock!.pause()
      await app.keyboard.press('escape')
      await app.clock!.runFor(20)
      if (right) await app.rightClick('id:state')
      await app.clock!.runFor(40)
      // 气泡一开始收，原生那边就把焦点放掉了
      expect([right, ...state(app)]).toEqual([right, true, kind === 'popover' ? '收着 外' : '收着 里'])
      await app.keyboard.press('return')
      await app.clock!.runFor(20)
      expect([right, app.texts('id:log').join('')]).toEqual([right, ''])
    }
  })
}

test('Drawer：里面的按钮把焦点送去外面的按钮、同一下收起，连按两下回车，第二下不落到那颗按钮上', async () => {
  const app = await openOutside('drawer', true, 'none')
  await app.host.send('hand')
  await app.wait(150)
  app.clock!.pause()
  await app.keyboard.press('return')
  await app.clock!.runFor(60)
  await app.keyboard.press('return')
  await app.clock!.runFor(600)
  expect([app.shows('id:layer'), app.texts('id:log').join('')]).toEqual([false, '交'])
  // 收完了，焦点确实在它身上
  await app.keyboard.press('return')
  expect(app.texts('id:log').join('')).toBe('交 旁')
})

test('Drawer：焦点在里面，点一下空白处收起，回到打开它的按钮', async () => {
  const app = await openOutside('drawer', true)
  await app.keyboard.press('tab')
  await app.wait(100)
  await app.press('id:page', { position: { x: 40, y: 400 } })
  expect(await afterEnter(app)).toEqual([true, '空'])
})

// 无头里点不中原生输入框，点空白处焦点也不会走，下面几条只在真窗口里跑
for (const scope of [true, false]) {
  test(`Drawer：点外面直接用的 nsh 输入框收起，焦点留在那个输入框里（真窗口，${scope ? '有' : '没有'} OverlayScope）`, async () => {
    const app = await openOutside('drawer', scope)
    if (!(await realPlatform(app))) return
    await app.keyboard.press('tab')
    await app.wait(100)
    await app.type('id:raw', '字')
    expect(await afterEnter(app)).toEqual([false, '发出'])
    expect(app.value('id:raw')).toBe('字')
  })
}

test('Drawer：焦点走到外面，又点了空白处收起：谁也没拿着，回到打开它的按钮（真窗口）', async () => {
  const app = await openOutside('drawer', true)
  if (!(await realPlatform(app))) return
  await app.host.send('leave')
  await app.wait(150)
  await app.press('id:page', { position: { x: 40, y: 400 } })
  expect(await afterEnter(app)).toEqual([true, '空'])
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
