import { expect, open, test } from './app'
import { realPlatform } from 'nacre-ui/testing'
import { windowTest } from './window'

/**
 * 浮层一开始收起，里面就不再响应（组件标准 3.18）：双击、连按两下回车只执行一次，按两下 Esc、点两下 × 只叫一次 `onClose`。
 * 对话框、命令面板、看大图、手机的底部弹层，遮罩撤完以前继续挡着，第二下不漏到下面的页面；抽屉、气泡、菜单、通知条，一收起点击就给下面。
 * 停着时钟按，不靠手快。手机的在 leaving-touch
 */
type App = Awaited<ReturnType<typeof open>>
type Clock = { runFor: (ms: number) => Promise<void>; pause: () => void }
type Options = Parameters<typeof open>[1]
const clockOf = (app: App) => (app as unknown as { clock: Clock }).clock
const time = Date.UTC(2026, 11, 28, 12)

/** 里面那个「执行」。没有自己标识的按文字找 */
const TARGET: Record<string, string> = { grow: 'id:layer >> text:执行', submenu: 'id:layer >> text:更多', viewer: 'id:viewer-action-yes', field: 'id:name', ask: 'text:执行', bubble: 'text:执行', menu: 'text:执行', palette: 'text:执行', toast: 'text:执行' }
const target = (kind: string) => TARGET[kind] ?? 'id:yes'
/** 浮层还看不看得见。按文字找的那几种，「执行」会和记账的那行字撞上，改看浮层里别的东西 */
const visible = (app: App, kind: string) => app.shows(kind === 'menu' ? 'text:别的' : TARGET[kind]?.startsWith('text:') ? 'id:layer' : target(kind))
const start = async (kind: string): Promise<App> => {
  const app = await open('./fixtures/leaving.tsx', { platform: 'macos', width: 900, height: 640, storage: { case: kind }, clock: { time } } as Options)
  await app.waitFor('id:go')
  await app.press('id:go')
  await app.waitFor(target(kind))
  await clockOf(app).runFor(700)
  // 真窗里焦点晚一两帧才到，不受停着的时钟管
  if (await realPlatform(app)) await app.wait(200)
  clockOf(app).pause()
  return app
}
const count = (app: App, word: string) => app.texts('id:log').join('').split(' ').filter((one) => one === word).length
/** 再点一下窗口上的同一个位置，盖在上面的是谁就归谁。点不中底下的页面时会报错，不算失败 */
const again = (app: App, at: { x: number; y: number }) => app.press('id:page', { position: at }).catch(() => {})
const middle = (app: App, selector: string) => {
  const box = app.layout(selector)!
  return { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) }
}
const wait = async (app: App, ms: number) => {
  if (ms) await clockOf(app).runFor(ms)
}

/** 收完以后，回车在窗口里照常：收起时接管的按键都还了 */
const back = async (app: App) => {
  await app.type('id:outside', '字')
  await app.keyboard.press('return')
  await wait(app, 40)
  expect(count(app, '发出')).toBe(1)
}

/** 按 Tab、方向键换焦点以后等一等：真窗里焦点晚几帧才到，不等的话回车可能没按在按钮上，用例就白跑了 */
const settle = async (app: App) => {
  if (await realPlatform(app)) await app.wait(120)
}

const NAMES: Record<string, string> = {
  dialog: '对话框', ask: '危险确认', viewer: '看大图', palette: '命令面板',
  drawer: '抽屉', bubble: '确认气泡', popover: '气泡', menu: '菜单', float: '浮着的面板', grow: '账号菜单', toast: '通知条', field: '对话框里的输入框',
}

for (const kind of ['dialog', 'ask', 'viewer', 'palette']) {
  test(`${NAMES[kind]}：双击只执行一次，第二下也不漏到下面的页面`, async () => {
    for (const gap of [0, 60]) {
      const app = await start(kind)
      const at = middle(app, target(kind))
      await app.press(target(kind))
      await wait(app, gap)
      await app.press(target(kind)).catch(() => {})
      await again(app, at)
      await wait(app, 600)
      expect([gap, count(app, '执行'), count(app, '漏')]).toEqual([gap, 1, 0])
    }
  })
}

for (const kind of ['drawer', 'bubble', 'popover', 'menu', 'float', 'grow', 'toast']) {
  test(`${NAMES[kind]}：双击只执行一次，一收起点击就给下面的页面`, async () => {
    const twice = await start(kind)
    await twice.press(target(kind))
    await twice.press(target(kind)).catch(() => {})
    await wait(twice, 600)
    expect(count(twice, '执行')).toBe(1)
    const app = await start(kind)
    const at = middle(app, target(kind))
    await app.press(target(kind))
    await wait(app, 40)
    await again(app, at)
    await wait(app, 600)
    expect([count(app, '执行'), count(app, '漏')]).toEqual([1, 1])
  })
}

for (const kind of ['dialog', 'field', 'ask', 'palette', 'drawer', 'bubble', 'popover', 'menu', 'float', 'grow']) {
  test(`${NAMES[kind]}：连按两下回车只执行一次，第二下也不落到刚拿回焦点的输入框里`, async () => {
    for (const gap of [0, 60]) {
      const app = await start(kind)
      if (kind === 'menu') await app.keyboard.press('down')
      // 危险确认打开时焦点在「取消」上
      else if (kind !== 'palette' && kind !== 'field' && kind !== 'float' && kind !== 'grow') await app.keyboard.press('tab')
      await settle(app)
      expect(visible(app, kind)).toBe(true)
      await app.keyboard.press('return')
      expect(count(app, '执行')).toBe(1)
      await wait(app, gap)
      await app.keyboard.press('return')
      await wait(app, 600)
      // 也没有把它又打开
      expect([gap, count(app, '执行'), count(app, '发出'), visible(app, kind)]).toEqual([gap, 1, 0, false])
      await back(app)
    }
  })
}

for (const kind of ['dialog', 'viewer', 'palette', 'drawer', 'float', 'grow']) {
  test(`${NAMES[kind]}：按两下 Esc 只叫一次 onClose`, async () => {
    const app = await start(kind)
    await app.keyboard.press('escape')
    expect(count(app, '关')).toBe(1)
    await wait(app, 40)
    await app.keyboard.press('escape')
    await wait(app, 600)
    expect(count(app, '关')).toBe(1)
    await back(app)
  })
}

test('点两下遮罩、点两下 × 只叫一次 onClose', async () => {
  for (const [kind, selector, position] of [['dialog', 'id:layer-backdrop', { x: 20, y: 20 }], ['viewer', 'id:viewer-close', undefined]] as const) {
    const app = await start(kind)
    await app.press(selector, position && { position })
    expect(count(app, '关')).toBe(1)
    await wait(app, 40)
    await app.press(selector, position && { position }).catch(() => {})
    await wait(app, 600)
    expect(count(app, '关')).toBe(1)
  }
})

for (const kind of ['dialog', 'palette', 'viewer']) {
  windowTest(`双击打开${NAMES[kind]}：第二下落在刚出来的遮罩上，不算点遮罩，开着不关`, async () => {
    const app = await open('./fixtures/leaving.tsx', { platform: 'macos', width: 900, height: 640, storage: { case: kind }, clock: { time } } as Options)
    await app.waitFor('id:go')
    // 不开窗口时，换了一个控件点击次数就从 1 重数，分不出双击
    await app.wait(300)
    const at = middle(app, 'id:go')
    // 点遮罩关过一次再双击打开，也一样
    for (const closed of [0, 1]) {
      await app.press('id:go')
      await again(app, at)
      await wait(app, 900)
      expect([count(app, '关'), app.shows(kind === 'viewer' ? 'id:media-viewer' : 'text:执行')]).toEqual([closed, true])
      await again(app, { x: 30, y: 420 })
      await wait(app, 900)
    }
  })
}

for (const kind of ['drawer', 'menu', 'grow']) {
  // 点外面时平台先报按下、晚一两帧才报焦点，只有真窗里试得出来。气泡、浮着的面板不在里面：输入框拿到焦点又会丢，是 NSH 的问题（FINDINGS 336）
  test(`${NAMES[kind]}：开着时去点外面的输入框，收起以后打的字、回车都归那个输入框`, async () => {
    const app = await start(kind)
    await app.type('id:outside', '字')
    await wait(app, 600)
    // 不开窗口时点不中原生输入框，浮层还开着
    if (await realPlatform(app)) expect(app.shows(target(kind))).toBe(false)
    await app.keyboard.press('return')
    await wait(app, 100)
    expect([count(app, '执行'), count(app, '发出')]).toEqual([0, 1])
  })
}

for (const kind of ['drawer', 'bubble', 'popover', 'float', 'grow']) {
  test(`${NAMES[kind]}：按 Esc 收起，还没收完就去外面的输入框打字，回车归那个输入框`, async () => {
    const app = await start(kind)
    await app.keyboard.press('escape')
    await wait(app, 30)
    await app.type('id:outside', '字')
    await wait(app, 30)
    // 还在收
    expect(app.shows(target(kind))).toBe(true)
    await app.keyboard.press('return')
    await wait(app, 30)
    expect([count(app, '执行'), count(app, '发出')]).toEqual([0, 1])
    expect(app.value('id:outside')).toContain('字')
  })
}

test('账号菜单：焦点在子菜单里，按 Tab 收起，还没收完就按回车，子菜单的项没有反应', async () => {
  const app = await start('submenu')
  await app.keyboard.press('right')
  await wait(app, 60)
  await app.waitFor('id:layer-submenu')
  await settle(app)
  await app.keyboard.press('tab')
  await wait(app, 40)
  // 还在收
  expect([count(app, '关'), app.shows('id:layer')]).toEqual([1, true])
  await app.keyboard.press('return')
  await wait(app, 600)
  expect(count(app, '执行')).toBe(0)
})

test('账号菜单：点外面的输入框收起，紧接着按的回车也归那个输入框', async () => {
  const app = await start('grow')
  // 不开窗口时点不中原生输入框：先点空白收起，再把光标放进去
  await again(app, { x: 600, y: 300 })
  await app.type('id:outside', '字')
  await app.keyboard.press('return')
  await wait(app, 40)
  expect([count(app, '执行'), count(app, '发出')]).toEqual([0, 1])
})

// 右键点外面不挪焦点，过一两帧由浮层还给打开它的按钮，接着按的回车归那颗按钮，又打开了。
// 账号菜单的方向键绑到卸下为止，点了空白处再按也走不回正在收起的菜单里
for (const [kind, right] of [['grow', true], ['popover', true], ['float', true], ['grow', false]] as const) {
  test(`${NAMES[kind]}：${right ? '右键点外面' : '点空白处'}收起，还没收完就按${right ? '' : ' ↓、'}回车，里面没有反应${right ? '，归打开它的按钮' : ''}`, async () => {
    const app = await start(kind)
    if (kind === 'popover') await app.keyboard.press('tab')
    await settle(app)
    if (right) await app.rightClick('id:page')
    else await app.press('id:page', { position: { x: 600, y: 300 } })
    await wait(app, 40)
    // 还在收
    expect(visible(app, kind)).toBe(true)
    if (!right) await app.keyboard.press('down')
    await settle(app)
    await app.keyboard.press('return')
    await wait(app, 600)
    expect([count(app, '执行'), visible(app, kind)]).toEqual([0, right])
  })
}

test('命令面板：Tab、Shift+Tab 走不到背后的页面，接着打的字还在搜索框里', async () => {
  const app = await start('palette')
  for (const key of ['tab', 'tab', 'tab', 'shift+tab', 'shift+tab', 'x']) {
    await app.keyboard.press(key)
    await settle(app)
  }
  expect(app.value('id:layer')).toBe('x')
})

test('人在抽屉外面打字时，抽屉收起的途中回车照常', async () => {
  const app = await start('drawer')
  await app.type('id:outside', '字')
  await app.keyboard.press('escape')
  await wait(app, 40)
  await app.keyboard.press('return')
  expect([count(app, '关'), count(app, '发出')]).toEqual([1, 1])
})
