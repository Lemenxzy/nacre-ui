import { expect, open, test } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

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
const TARGET: Record<string, string> = { grow: 'id:layer >> text:执行', viewer: 'id:viewer-action-yes', field: 'id:name', ask: 'text:执行', bubble: 'text:执行', menu: 'text:执行', palette: 'text:执行', toast: 'text:执行' }
const target = (kind: string) => TARGET[kind] ?? 'id:yes'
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
      await app.keyboard.press('return')
      expect(count(app, '执行')).toBe(1)
      await wait(app, gap)
      await app.keyboard.press('return')
      await wait(app, 600)
      expect([gap, count(app, '执行'), count(app, '发出')]).toEqual([gap, 1, 0])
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
  test(`双击打开${NAMES[kind]}：第二下落在刚出来的遮罩上，不算点遮罩，开着不关`, async () => {
    const app = await open('./fixtures/leaving.tsx', { platform: 'macos', width: 900, height: 640, storage: { case: kind }, clock: { time } } as Options)
    await app.waitFor('id:go')
    // 不开窗口时，换了一个控件点击次数就从 1 重数，分不出双击
    if (!(await realPlatform(app))) return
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
    await app.keyboard.press('return')
    await wait(app, 100)
    expect([count(app, '执行'), count(app, '发出')]).toEqual([0, 1])
  })
}

test('人在抽屉外面打字时，抽屉收起的途中回车照常', async () => {
  const app = await start('drawer')
  await app.type('id:outside', '字')
  await app.keyboard.press('escape')
  await wait(app, 40)
  await app.keyboard.press('return')
  expect([count(app, '关'), count(app, '发出')]).toEqual([1, 1])
})
