// covers: Drawer, DrawerHeader, FloatingLayer
import { expect, open, test } from './app'
import type { App } from 'nsh/test'
import { chooseContextMenuItem, contextMenuEntries, realPlatform, rightClickMenu } from 'nacre-ui/testing'
import { openPage } from './gallery'
import { headlessTest, onWeb, pressesFields, stillShows, windowTest } from './window'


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

const LAYERS = { drawer: 'Drawer', area: 'Drawer（整页包了 DrawerArea）', float: 'FloatingLayer', popover: 'Popover', plain: 'Popover（触发器写成元素）', grow: 'GrowMenu' }
/**
 * 打开抽屉、浮着的面板、气泡或账号菜单；`scope`：窗口的根包了 `OverlayScope`，焦点落在外面哪里都查得到；`home` 是收起后焦点还给谁：打开它的按钮、直接用的 nsh 输入框，none 是谁也不还；
 * `more` 是 follow 时面里的键跟着面走，nest 时面里还有一个气泡；open、field、menu 换掉气泡里的内容（见夹具）
 */
async function openOutside(kind: keyof typeof LAYERS, scope: boolean, home: 'go' | 'raw' | 'none' = 'go', { more = '', reducedMotion = false }: { more?: 'follow' | 'nest' | 'open' | 'field' | 'menu' | ''; reducedMotion?: boolean } = {}) {
  const app = await open('./fixtures/layer-outside.tsx', { platform: 'macos', width: 900, height: 500, reducedMotion, storage: { kind, scope: scope ? 'yes' : 'no', home, more }, host: {} })
  await app.waitFor('id:go')
  await app.press('id:go')
  // 账号菜单的行没有 testID；打开时焦点已经在第一行上
  await app.waitFor(kind === 'grow' ? 'id:layer' : 'id:inside')
  await app.wait(300)
  return app
}
/** 收起的途中看：面还看得见、已经是收着、焦点在不在它里面。是 `[true, '收着 …']` */
const state = (app: App) => [stillShows(app, 'id:layer'), app.texts('id:state').join('')]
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

}

// 打开它的按钮是页面上第一个停靠点，往回走一站就绕到正在收起的面里；程序也可能晚一步才往里放焦点
for (const kind of ['drawer', 'float', 'popover', 'plain'] as const) {
  test(`${LAYERS[kind]}：按 Esc、点空白处收起，还没收完，按 Tab 走不进面里，焦点也放不进去`, async () => {
    for (const how of ['Esc', '空白'] as const) for (const back of ['Tab', '程序'] as const) {
      const app = await openOutside(kind, true)
      await app.host.send('enter')
      await app.wait(150)
      app.clock!.pause()
      if (how === 'Esc') await app.keyboard.press('escape')
      else await app.press('id:page', { position: { x: 100, y: 400 } })
      await app.clock!.runFor(40)
      if (back === 'Tab') await app.keyboard.press('shift+tab')
      else await app.host.send('enter')
      await app.clock!.runFor(20)
      expect([how, back, ...state(app)]).toEqual([how, back, true, '收着 外'])
      await app.keyboard.press('space')
      await app.clock!.runFor(20)
      expect([how, back, app.texts('id:log').join('')]).toEqual([how, back, how === 'Esc' ? '' : '空'])
    }
  })
}

// 按 Esc 收起的没有连按的第二下，不能跟着吞：人已经在外面了
for (const kind of ['drawer', 'float', 'popover', 'plain'] as const) {
  // 触发器写成元素的，看清没人接住焦点才还，要多等几帧
  const plain = kind === 'plain'
  test(`${LAYERS[kind]}：按 Esc 收起，还没收完就按回车，归拿回焦点的按钮${plain ? '' : '；Tab 到下一颗再按，归下一颗'}`, async () => {
    const app = await openOutside(kind, true)
    for (const steps of plain ? [[]] : [[], ['tab']]) for (const gap of plain ? [80] : [0, 40]) {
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
for (const kind of ['drawer', 'float', 'popover', 'plain'] as const) {
  // 里面的按钮把焦点送去了旁边。触发器写成元素的不抢回来；别的由调用方在 `returnFocus` 里说（FINDINGS 494）
  const kept = kind === 'plain'
  test(`${LAYERS[kind]}：用鼠标按里面的按钮收起，还没收完按的回车不算；收完再按，归${kept ? '它送去的那颗' : '拿回焦点的'}按钮`, async () => {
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
    await app.wait(300)
    expect([app.shows('id:layer'), app.texts('id:log').join('')]).toEqual(kept ? [false, '交 旁'] : [true, '交'])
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
for (const kind of ['drawer', 'float', 'popover', 'plain'] as const) for (const home of ['go', 'none'] as const) {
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
for (const kind of ['drawer', 'float', 'popover', 'plain'] as const) {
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
      expect([right, ...state(app)]).toEqual([right, true, '收着 外'])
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

for (const kind of ['drawer', 'float', 'popover', 'plain', 'grow'] as const) {
  test(`${LAYERS[kind]}：焦点在里面，点一下空白处收起，回到打开它的按钮；关了动效也一样`, async () => {
    for (const reducedMotion of [false, true]) {
      const app = await openOutside(kind, true, 'go', { reducedMotion })
      if (kind !== 'grow') await app.host.send('enter')
      await app.wait(150)
      await app.press('id:page', { position: { x: 40, y: 400 } })
      expect([reducedMotion, ...await afterEnter(app)]).toEqual([reducedMotion, true, '空'])
    }
  })

  // 点的那一下，焦点去哪要晚一两帧才知道：这一小会儿里按的都不算，不能按到里面的按钮
  test(`${LAYERS[kind]}：点空白处收起，马上按的回车、空格按不到里面的按钮；还没收完再按，归打开它的按钮`, async () => {
    for (const key of ['return', 'space'] as const) for (const gap of [0, 60]) {
      const app = await openOutside(kind, true)
      if (kind !== 'grow') await app.host.send('enter')
      await app.wait(150)
      app.clock!.pause()
      await app.press('id:page', { position: { x: 40, y: 400 } })
      if (gap) await app.clock!.runFor(gap)
      expect([key, gap, stillShows(app, 'id:layer')]).toEqual([key, gap, true])
      await app.keyboard.press(key)
      app.clock!.resume()
      await app.wait(600)
      expect([key, gap, app.shows('id:layer'), app.texts('id:log').join('')]).toEqual([key, gap, gap > 0, '空'])
    }
  })

  // macOS 真窗口里点空白处，先报焦点离开、后报按下：看清焦点去哪以前按的回车，也不能触发面里直接绑在窗口上的那个
  // 包了 DrawerArea 的先记下按下、量完位置才收起，中间隔一会儿：认的是按下那一刻
  if (kind !== 'grow') for (const each of kind === 'drawer' ? (['drawer', 'area'] as const) : [kind]) test(`${LAYERS[each]}：焦点先离开、再报按在空白处，马上按的回车不触发面里绑的`, async () => {
    const app = await openOutside(each, true)
    await app.host.send('enter')
    await app.wait(150)
    app.clock!.pause()
    await app.host.send('drop')
    // 真窗口里过 17 到 33 毫秒才报离开
    await app.clock!.runFor(50)
    expect([app.shows('id:layer'), app.texts('id:state').join('')]).toEqual([true, '开着 外'])
    await app.press('id:page', { position: { x: 40, y: 400 } })
    await app.keyboard.press('return')
    app.clock!.resume()
    expect(await afterEnter(app)).toEqual([true, '空'])
  })

  // 头两帧里整块面还没封上（封早了会从外面的输入框手里把键盘收走），这时按 Tab、代码往里放焦点，最后也还给打开它的
  test(`${LAYERS[kind]}：点空白处收起的头两帧里按 Tab、代码把焦点放进去，最后都回到打开它的按钮`, async () => {
    for (const how of ['tab', 'enter'] as const) for (const gap of [0, 16]) {
      if (kind === 'grow' && how === 'enter') continue
      const app = await openOutside(kind, true)
      if (kind !== 'grow') await app.host.send('enter')
      await app.wait(150)
      app.clock!.pause()
      await app.press('id:page', { position: { x: 40, y: 400 } })
      if (gap) await app.clock!.runFor(gap)
      if (how === 'tab') await app.keyboard.press('tab')
      else await app.host.send('enter')
      app.clock!.resume()
      expect([how, gap, ...await afterEnter(app)]).toEqual([how, gap, true, '空'])
    }
  })

  test(`${LAYERS[kind]}：点外面，焦点进了输入框：不抢回来，马上打的、收完再打的字都归它`, async () => {
    for (const reducedMotion of [false, true]) {
      const app = await openOutside(kind, true, 'go', { reducedMotion })
      if (kind !== 'grow') await app.host.send('enter')
      await app.wait(150)
      await app.press('id:label')
      await app.keyboard.press('a')
      await app.waitFor('id:layer', { state: 'gone' })
      await app.wait(150)
      await app.keyboard.press('b')
      expect([reducedMotion, app.value('id:field'), app.texts('id:log').join('')]).toEqual([reducedMotion, 'ab', '字'])
    }
  })

  // 应用收之前常常先等一拍、量一下位置。这时焦点还没报上来，当成按 Esc 收起的话，刚点中的输入框就被抢走了。
  // 网页上 `Popover` 没收之前整页盖着一层，等一拍才收的，这一下点不到输入框
  const late = onWeb && (kind === 'popover' || kind === 'plain') ? test.skip : test
  late(`${LAYERS[kind]}：点外面的输入框，应用等一拍、量完位置才收，焦点留在输入框里`, async () => {
    for (const late of ['beat', 'measure']) {
      const app = await openOutside(kind, true)
      await app.host.send('late', late)
      if (kind !== 'grow') await app.host.send('enter')
      await app.wait(150)
      if (pressesFields) await app.type('id:field', 'a')
      else {
        await app.press('id:label')
        await app.keyboard.press('a')
      }
      await app.waitFor('id:layer', { state: 'gone' })
      await app.wait(150)
      await app.keyboard.press('b')
      expect([late, app.value('id:field')]).toEqual([late, 'ab'])
    }
  })

  // 真窗口里点空白处，正在打字的输入框会失去焦点
  headlessTest(`${LAYERS[kind]}：焦点本来就在外面的输入框里，点空白处收起，还在那里`, async () => {
    const app = await openOutside(kind, true)
    await app.host.send('field')
    await app.wait(150)
    await app.press('id:page', { position: { x: 40, y: 400 } })
    await app.waitFor('id:layer', { state: 'gone' })
    await app.wait(150)
    await app.keyboard.press('a')
    expect([app.value('id:field'), app.texts('id:log').join('')]).toEqual(['a', '空'])
  })
}

// 面要等动画放完才卸下。人已经点进外面的输入框，这时按 ⌘⏎ 是要提交页面，不能触发面里的提交
for (const kind of ['drawer', 'float', 'popover'] as const) {
  test(`${LAYERS[kind]}：面里用 useWindowKeymap 绑的键，一开始收起就解除，归页面；再打开照常`, async () => {
    const app = await openOutside(kind, true, 'go', { more: 'follow' })
    await app.host.send('enter')
    await app.wait(150)
    app.clock!.pause()
    await app.press('id:label')
    await app.clock!.runFor(20)
    expect(stillShows(app, 'id:layer')).toBe(true)
    await app.keyboard.press('mod+return')
    expect(app.texts('id:log').join('')).toBe('字 页')
    app.clock!.resume()
    await app.waitFor('id:layer', { state: 'gone' })
    await app.press('id:go')
    await app.waitFor('id:inside')
    await app.keyboard.press('mod+return')
    expect(app.texts('id:log').join('')).toBe('字 页 提')
  })
}

test('Popover：收起的途中又打开，里面照常：焦点放得进去，按钮按得动，绑的键还在', async () => {
  const app = await openOutside('popover', true, 'go', { more: 'follow' })
  await app.host.send('enter')
  await app.wait(150)
  app.clock!.pause()
  await app.keyboard.press('escape')
  await app.clock!.runFor(40)
  expect(state(app)).toEqual([true, '收着 外'])
  await app.keyboard.press('return')
  app.clock!.resume()
  await app.wait(400)
  await app.host.send('enter')
  await app.wait(150)
  expect([app.shows('id:layer'), app.texts('id:state').join('')]).toEqual([true, '开着 里'])
  await app.keyboard.press('return')
  await app.keyboard.press('mod+return')
  expect(app.texts('id:log').join('')).toBe('里 提')
})

// 收到一半又打开，nsh/base 接着用原来那份内容、不再报打开：库里重新建一份，焦点也再放一次，不然打开了却打不了字
for (const kind of ['popover', 'plain'] as const) for (const more of ['open', 'field'] as const) {
  test(`${LAYERS[kind]}：收起的途中又打开，焦点照样进去（${more === 'open' ? '由 onOpen 放' : '里面有输入框'}）`, async () => {
    const app = await openOutside(kind, true, 'go', { more })
    app.clock!.pause()
    await app.keyboard.press('escape')
    // 触发器写成元素的，看清没人接住焦点才还，要多等几帧
    await app.clock!.runFor(80)
    expect([stillShows(app, 'id:layer'), app.texts('id:state').join('').slice(0, 2)]).toEqual([true, '收着'])
    await app.keyboard.press('return')
    app.clock!.resume()
    await app.wait(400)
    expect([app.shows('id:layer'), app.texts('id:state').join('').slice(0, 2)]).toEqual([true, '开着'])
    if (more === 'open') {
      await app.keyboard.press('return')
      expect(app.texts('id:log').join('')).toBe('到 到 里')
    } else {
      await app.keyboard.press('a')
      expect(app.value('id:mine')).toBe('a')
    }
  })
}

// 菜单自己绑的 Tab、方向键、首字母，一开始收起也要解除：焦点已经还给按钮了，这一下 Tab 是要往后走
for (const kind of ['grow', 'popover'] as const) {
  test(`${LAYERS[kind]}${kind === 'popover' ? '里放 MenuContent' : ''}：按 Esc 收起，还没收完就按 Tab，焦点走到下一颗按钮`, async () => {
    for (const gap of [0, 40]) {
      const app = await openOutside(kind, true, 'go', { more: kind === 'popover' ? 'menu' : '' })
      app.clock!.pause()
      await app.keyboard.press('escape')
      if (gap) await app.clock!.runFor(gap)
      expect([gap, stillShows(app, 'id:layer')]).toEqual([gap, true])
      await app.keyboard.press('tab')
      app.clock!.resume()
      await app.wait(600)
      await app.keyboard.press('space')
      expect([gap, app.shows('id:layer'), app.texts('id:log').join('')]).toEqual([gap, false, '旁'])
    }
  })
}

// 应用自己收的，焦点早就在外面别处：不抢回来（组件标准 3.21）
for (const kind of ['drawer', 'float', 'popover', 'plain', 'grow'] as const) for (const scope of [true, false]) {
  test(`${LAYERS[kind]}：焦点已经在外面的输入框、按钮上，应用把面收掉，还留在那里（${scope ? '有' : '没有'} OverlayScope）`, async () => {
    const app = await openOutside(kind, scope)
    await app.host.send('field')
    await app.wait(150)
    await app.host.send('close')
    await app.keyboard.press('a')
    await app.waitFor('id:layer', { state: 'gone' })
    await app.wait(150)
    await app.keyboard.press('b')
    expect([app.value('id:field'), app.texts('id:log').join('')]).toEqual(['ab', ''])
    // 在外面的按钮上也一样
    await app.press('id:go')
    await app.waitFor('id:layer')
    await app.wait(300)
    await app.host.send('leave')
    await app.wait(150)
    await app.host.send('close')
    expect(await afterEnter(app)).toEqual([false, '旁'])
  })
}

// 里面的气泡还开着，外面那层先收：里面的不能把焦点还给跟着一起没了的触发器
for (const kind of ['drawer', 'float', 'popover', 'plain'] as const) {
  test(`${LAYERS[kind]}：里面还开着一个气泡，两层一起收、外面先收，焦点都回到打开外面那层的按钮`, async () => {
    for (const how of ['一起', '外面先收'] as const) {
      const app = await openOutside(kind, true, 'go', { more: 'nest' })
      await app.press('id:deep')
      await app.waitFor('id:both')
      await app.wait(300)
      if (how === '一起') {
        await app.keyboard.press('tab')
        await app.wait(100)
        await app.keyboard.press('space')
      } else await app.host.send('close')
      expect([how, ...await afterEnter(app)]).toEqual([how, true, how === '一起' ? '都收' : ''])
    }
  })
}

// 点一下正好是全选的话，接着打的字会把原文盖掉。无头里点不中输入框，那里只看得出打得进字；要带 --target web 或 macos 才测得到点的那一下
for (const kind of ['float', 'grow', 'popover', 'plain'] as const) {
  test(`${LAYERS[kind]}：开着时点一下外面已经有字的输入框，接着打的字插进去，原来的字都在`, async () => {
    const app = await openOutside(kind, true)
    const words = '原来写好的一段很长的字'
    await app.host.send('words', words)
    await app.host.send('enter')
    await app.wait(150)
    await app.type('id:field', '加')
    await app.wait(150)
    const now = app.value('id:field')!
    expect([now.includes('加'), now.replace('加', '')]).toEqual([true, words])
  })
}

// 无头里点不中原生输入框，点空白处焦点也不会走，下面几条只在真窗口里跑
for (const scope of [true, false]) {
  windowTest(`Drawer：点外面直接用的 nsh 输入框收起，焦点留在那个输入框里（真窗口，${scope ? '有' : '没有'} OverlayScope）`, async () => {
    const app = await openOutside('drawer', scope)
    await app.keyboard.press('tab')
    await app.wait(100)
    await app.type('id:raw', '字')
    expect(await afterEnter(app)).toEqual([false, '发出'])
    expect(app.value('id:raw')).toBe('字')
  })
}

windowTest('Drawer：焦点走到外面，又点了空白处收起：谁也没拿着，回到打开它的按钮（真窗口）', async () => {
  const app = await openOutside('drawer', true)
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
