// covers: Collapse, Disclosure, DisclosureContent
import { expect, open, test } from './app'
import { steadyShot } from './png'
import { windowTest } from './window'
import type { App } from 'nsh/test'

const start = async (reducedMotion = false) => {
  const app = await open('./fixtures/collapse.tsx', { platform: 'macos', width: 360, height: 420, colorScheme: 'light', clock: {}, reducedMotion })
  await app.waitFor('id:toggle-alone')
  app.clock!.pause()
  const top = (id: string) => app.layout(`id:${id}`)!.y
  return { app, top }
}

/** 那块黑的画在哪一行：页面报的位置是终点，走到一半只能看画出来的 */
const painted = async (app: App) => {
  const { width, at } = await steadyShot(app)
  const scale = width / 360
  // 在右边缘那一列找：那里只有它，没有字
  const dark = (y: number) => at(336 * scale, y * scale).every((v) => v < 90)
  let y = 20
  while (y < 400 && !dark(y)) y += 0.5
  return y
}

windowTest('Disclosure 内容写在里面：下面的内容一路往下让，不过冲；开到一半又合上，从眼下的高度往回走', async () => {
  const { app } = await start()
  const rest = await painted(app)
  await app.press('id:owned')
  const down: number[] = []
  for (const ms of [48, 48, 64, 240]) {
    await app.clock!.runFor(ms)
    down.push(await painted(app) - rest)
  }
  // 80 高的内容，加标题下面 4；只往下、不来回，中间真的有走到一半的样子
  expect(down.every((y, i) => y > (down[i - 1] ?? 0) - 0.6)).toBe(true)
  expect(down[0]! > 1 && down[0]! < 80).toBe(true)
  expect(Math.round(down[3]!)).toBe(84)
  await app.press('id:owned')
  await app.clock!.runFor(80)
  const half = await painted(app) - rest
  expect(half > 1 && half < 83).toBe(true)
  await app.press('id:owned')
  await app.clock!.runFor(16)
  // 不先跳到头，也不先收完再开
  expect(Math.abs(await painted(app) - rest - half)).toBeLessThan(20)
  await app.clock!.runFor(400)
  expect(Math.round(await painted(app) - rest)).toBe(84)
})

test('Disclosure 内容写在里面：开合以后下面的内容正好让出、收回内容的高', async () => {
  const { app, top } = await start()
  const rest = top('below')
  await app.press('id:owned')
  await app.clock!.runFor(400)
  expect(Math.round(top('below') - rest)).toBe(84)
  await app.press('id:owned')
  await app.clock!.runFor(400)
  expect(top('below')).toBe(rest)
})

test('Disclosure 内容写在里面：第一次展开才挂上，收起再展开还是同一份', async () => {
  const { app } = await start()
  for (let i = 0; i < 3; i++) {
    await app.press('id:owned')
    await app.clock!.runFor(400)
  }
  expect(app.texts('id:late')).toEqual(['第 1 次挂上'])
})

test('Disclosure 内容写在里面：收起以后，里面绑的快捷键不再响应，再展开又有', async () => {
  const { app } = await start()
  const hits = () => app.texts('id:hits').join('')
  await app.press('id:owned')
  await app.clock!.runFor(400)
  await app.keyboard.press('j')
  expect(hits()).toBe('1')
  await app.press('id:owned')
  // 一开始收就停，不等收完
  await app.keyboard.press('j')
  await app.clock!.runFor(400)
  await app.keyboard.press('j')
  expect(hits()).toBe('1')
  await app.press('id:owned')
  await app.clock!.runFor(400)
  await app.keyboard.press('j')
  expect(hits()).toBe('2')
})

test('Disclosure 内容写在里面：焦点在里面时从外面收起，焦点交回标题，不会丢', async () => {
  const { app } = await start()
  await app.press('id:owned')
  await app.clock!.runFor(400)
  // 标题 → 里面的按钮
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.keyboard.press('space')
  expect(app.texts('id:hits')).toEqual(['100'])
  await app.keyboard.press('k')
  await app.clock!.runFor(400)
  expect(app.accessibility('id:owned')?.expanded).toBe(false)
  await app.keyboard.press('space')
  expect(app.accessibility('id:owned')?.expanded).toBe(true)
  expect(app.texts('id:hits')).toEqual(['100'])
})

for (const wait of [0, 50, 150, 400]) {
  test(`Disclosure 内容写在里面：收起 ${wait} 毫秒时按 Tab，跳过里面，直接到下一个标题`, async () => {
    const { app } = await start()
    await app.keyboard.press('tab')
    await app.keyboard.press('space')
    await app.clock!.runFor(400)
    await app.keyboard.press('space')
    if (wait) await app.clock!.runFor(wait)
    await app.keyboard.press('tab')
    await app.keyboard.press('space')
    expect({ owned: app.accessibility('id:owned')?.expanded, next: app.accessibility('id:apart')?.expanded, hits: app.texts('id:hits') }).toEqual({ owned: false, next: false, hits: ['0'] })
  })
}

test('DisclosureContent open：焦点在里面时从外面收起，也交回标题', async () => {
  const { app } = await start()
  // 第一个标题 → 第二个标题 → 它里面的按钮
  for (let i = 0; i < 3; i++) await app.keyboard.press('tab')
  await app.keyboard.press('l')
  await app.clock!.runFor(400)
  expect(app.accessibility('id:apart')?.expanded).toBe(false)
  await app.keyboard.press('space')
  expect(app.accessibility('id:apart')?.expanded).toBe(true)
})

test('Disclosure：外面包一层、传进来的内容是空的，展开后不多出一截', async () => {
  const { app } = await start()
  const height = app.layout('id:wrapped')!.height
  await app.press('id:hollow')
  await app.clock!.runFor(400)
  expect(app.accessibility('id:hollow')?.expanded).toBe(true)
  expect(app.layout('id:wrapped')!.height).toBe(height)
})

test('Disclosure 内容写在里面：每种尺寸、箭头在哪头、有没有前置图标，内容都和标题文字左边对齐', async () => {
  const app = await open('./fixtures/collapse.tsx', { platform: 'macos', width: 760, height: 480, host: { params: { kind: 'sizes' } } })
  await app.waitFor('text:标题startfalse')
  for (const size of ['', 'xs', 'sm', 'md', 'lg']) {
    for (const chevron of ['start', 'end']) {
      for (const leading of [false, true]) {
        const name = `${size}${chevron}${leading}`
        expect({ name, off: Math.abs(app.layout(`text:标题${name}`)!.x - app.layout(`text:内容${name}`)!.x) < 0.5 }).toEqual({ name, off: true })
      }
    }
  }
})

test('DisclosureContent open：打开就展开着的不播；收起后里面的按钮读不到、停不到', async () => {
  const { app } = await start()
  expect(app.shows('id:inside')).toBe(true)
  await app.press('id:apart')
  await app.clock!.runFor(400)
  expect(app.shows('id:inside')).toBe(false)
  expect(app.accessibility('id:inside')).toBe(null)
  expect(app.accessibility('id:apart')?.expanded).toBe(false)
  // 按遍所有停得到的，没有一下按到里面那颗
  for (let i = 0; i < 12; i++) await app.keyboard.press('tab')
  expect(app.count('id:inside')).toBe(0)
})

test('Collapse：减动中反向直接回到目标高度，收起随即归还正文焦点', async () => {
  const app = await open('./fixtures/motion-preference.tsx', { platform: 'macos', width: 500, height: 300, colorScheme: 'light', reducedMotion: true, clock: {} })
  await app.waitFor('id:show')
  app.clock!.pause()
  const top = () => app.layout('id:below')!.y
  const start = top()
  await app.press('id:show')
  expect(top() - start).toBe(96)
  await app.press('id:hide')
  expect(top()).toBe(start)
  await app.press('id:show')
  await app.clock!.runFor(80)
  await app.clock!.runFor(20)
  expect(app.count('id:swap-copy')).toBe(0)
  expect(app.count('id:count-roll')).toBe(0)
  for (let i = 0; i < 3; i++) await app.keyboard.press('tab')
  await app.keyboard.press('space')
  expect(app.texts('id:below')).toEqual(['点击 1'])
  await app.keyboard.press('k')
  expect(top()).toBe(start)
  expect(app.texts('id:below')).toEqual(['点击 1'])
  await app.keyboard.press('space')
  expect(top() - start).toBe(96)
})

test('Collapse：没有标题也能用；减少动态效果时一下到位', async () => {
  const { app, top } = await start(true)
  const rest = top('toggle-alone')
  await app.press('id:toggle-alone')
  await app.clock!.runFor(32)
  expect(Math.round(top('toggle-alone') - rest)).toBe(24)
})
