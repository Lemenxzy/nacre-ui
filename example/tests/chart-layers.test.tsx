// covers: ComboChart, DonutChart, Sparkline, Dialog, Drawer, Popover
// Esc 归本窗口最上面的一层：上面开着别的时，焦点怎么换，底下的图都不占；上面收起后，图先收读数，再按才关图所在的那一层。
// 普通无头里环形图和迷你线收不到按键，直接返回；要带 `--target macos`（可加 `--headless`）或 `--target web`
import { expect, open, test } from './app'
import type { App } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

type Place = 'big' | 'side' | 'pop' | 'page' | 'wide'
const TAIL = { combo: '-combo-plot', ring: '-ring-plot', line: '-line' }
const SECOND = '乙 5，占 63%，第 2 / 2 项'
const value = (app: App, id: string) => (app.shows(`id:${id}`) ? String(app.accessibility(`id:${id}`)?.value ?? '') : '没了')
const at = (app: App) => app.texts().find((t) => t.startsWith('焦点 '))!.slice(3).split('；')[0]
const press = async (app: App, ...keys: string[]) => {
  for (const key of keys) await app.keyboard.press(key)
  await app.wait(250)
}
const STOPS = ['combo', 'ring', 'fixed', 'line']
/** 走到这张图上。已经走过头的往回走，不绕圈：Tab 走出气泡，气泡就收起了 */
const land = async (app: App, name: string, key = STOPS.includes(name) && STOPS.indexOf(at(app)) > STOPS.indexOf(name) ? 'shift+tab' : 'tab') => {
  for (let k = 0; k < 24 && at(app) !== name; k++) await app.keyboard.press(key)
  expect(at(app)).toBe(name)
}
const enter = async (place: Place) => {
  const app = await open('./fixtures/chart-overlay.tsx', { platform: 'macos', width: 760, height: 720 })
  await app.press(`id:open-${place}`)
  await app.waitFor(`id:${place}-remove`)
  await app.wait(400)
  return app
}
/** 再按一下，图所在的那一层就关；页面上的归页面自己 */
const leave = async (app: App, place: Place) => {
  await press(app, 'escape')
  if (place === 'page') expect(app.shows('text:页面收到 Esc 1 次')).toBe(true)
  else await app.waitFor(`id:${place}-remove`, { state: 'gone' })
}

for (const [where, place] of [['对话框', 'big'], ['抽屉', 'side'], ['气泡', 'pop'], ['页面', 'page']] as const) {
  const ring = place + TAIL.ring

  test(`${where}：上面开了面板再把焦点换到环上，Esc 先关面板；关不掉的面板开着时，图也不动`, async () => {
    const app = await enter(place)
    if (!(await realPlatform(app))) return
    await land(app, 'combo')
    await press(app, 'end', 'm')
    await app.waitFor('id:panel')
    await land(app, 'ring')
    await press(app, 'end', 'escape')
    expect([app.shows('id:panel'), value(app, ring), at(app)]).toEqual([false, SECOND, 'ring'])
    await press(app, 'b')
    await land(app, 'combo')
    await land(app, 'ring')
    await press(app, 'end', 'escape', 'escape')
    expect([app.shows('id:panel'), value(app, ring)]).toEqual([true, SECOND])
    await press(app, 'b', 'escape')
    expect([app.shows('id:panel'), value(app, ring), app.shows(`id:${place}-remove`)]).toEqual([false, '甲 3；乙 5', true])
    await leave(app, place)
  })

  test(`${where}：弹着确认时走回环上，确认算取消；等接口时关不掉，焦点在环上按 Esc 图也不动`, async () => {
    const app = await enter(place)
    if (!(await realPlatform(app))) return
    await app.press(`id:${place}-remove`)
    await app.waitFor('id:ask-confirm')
    await land(app, 'ring', 'shift+tab')
    expect([app.shows('id:ask-confirm'), app.shows('text:结果 false，重试 0 次')]).toEqual([false, true])
    await press(app, 'end', 'escape')
    expect([value(app, ring), app.shows(`id:${place}-remove`)]).toEqual(['甲 3；乙 5', true])
    await app.press(`id:${place}-remove`)
    await app.waitFor('id:ask-confirm')
    // 用键盘确认：在气泡里弹的确认，鼠标点「移除」算点在外层气泡外面，会把它一起关掉（以前就这样）
    await press(app, 'tab', 'enter')
    expect(app.accessibility('id:ask-confirm')?.busy).toBe(true)
    await land(app, 'ring', 'shift+tab')
    await press(app, 'end', 'escape')
    expect([app.shows('id:ask-confirm'), value(app, ring)]).toEqual([true, SECOND])
    await press(app, 'd')
    await app.waitFor('id:ask-confirm', { state: 'gone' })
    expect([at(app), value(app, ring)]).toEqual(['ring', SECOND])
    await press(app, 'escape')
    expect([value(app, ring), app.shows(`id:${place}-remove`)]).toEqual(['甲 3；乙 5', true])
    await leave(app, place)
  })

  test(`${where}：同一层里几张图来回切，Esc 只收焦点所在的那张，再按就关`, async () => {
    const app = await enter(place)
    if (!(await realPlatform(app))) return
    for (const name of ['combo', 'ring', 'line', 'combo', 'ring'] as const) {
      await land(app, name)
      await press(app, 'end')
    }
    expect([value(app, ring), value(app, place + TAIL.line)]).toEqual([SECOND, '一 1；二 3；三 2'])
    await press(app, 'escape')
    expect([value(app, ring), app.shows(`id:${place}-remove`)]).toEqual(['甲 3；乙 5', true])
    await leave(app, place)
  })
}

test('读数成了一张表：上面开着面板时从图上按 Tab 走进表里，Esc 先关面板；关不掉的面板开着时，读数也不动', async () => {
  const app = await enter('wide')
  const reading = () => app.accessibility('id:wide-readout-title')?.name
  /** 焦点真的在表的这一行上：回车开关的是它。按两下还原 */
  const onRow = async (name: string) => {
    const rows = () => ['分类 0', '分类 1', '分类 2'].filter((row) => app.accessibility(`role:checkbox[${row}]`)?.checked === 'false')
    await press(app, 'enter')
    expect(rows()).toEqual([name])
    await press(app, 'enter')
    expect(rows()).toEqual([])
  }
  await land(app, 'wide')
  await press(app, 'home')
  expect(reading()).toBe('N1')
  await press(app, 'm', 'tab', 'right', 'escape')
  expect([app.shows('id:panel'), reading()]).toEqual([false, 'N2'])
  await onRow('分类 0')
  // 表只占 Tab 的一站，行与行之间用 ↑↓
  await press(app, 'b', 'down', 'right', 'escape')
  expect([app.shows('id:panel'), reading()]).toEqual([true, 'N3'])
  await onRow('分类 1')
  await press(app, 'b', 'escape')
  expect([app.shows('id:panel'), reading(), app.shows('id:wide-remove')]).toEqual([false, 'N5', true])
  await leave(app, 'wide')
})

for (const [where, place] of [['对话框', 'big'], ['气泡', 'pop']] as const)
  test(`${where}自己关不掉时，里面的图照样先收读数，再按${where}还在`, async () => {
    const app = await enter(place)
    await land(app, 'combo')
    await press(app, 'end', 'l', 'escape')
    expect([value(app, place + TAIL.combo), app.shows(`id:${place}-remove`)]).toEqual(['', true])
    await press(app, 'escape')
    expect(app.shows(`id:${place}-remove`)).toBe(true)
    await press(app, 'l')
    await leave(app, place)
  })

/** 三张图各自读着一项、没在读时的读数 */
const PLAIN = { combo: '', ring: '甲 3；乙 5', line: '一 1；二 3；三 2' }
const READ = { combo: '三；来电 30 个；接通 28 个', ring: SECOND, line: '三 2' }
const PLOTS = ['combo', 'ring', 'line'] as const
const pageEsc = (app: App) => app.texts().find((t) => t.startsWith('页面收到 Esc'))!.replace(/\D/g, '')

for (const name of PLOTS) {
  test(`抽屉（${name}）：正读着时变得关不掉，Esc 先收读数、再按归页面；正读着时又变得能关，先收读数、再按关抽屉`, async () => {
    const app = await enter('side')
    if (!(await realPlatform(app))) return
    const now = () => [value(app, `side${TAIL[name]}`), pageEsc(app), app.shows('id:side-remove')]
    await land(app, name)
    await press(app, 'end', 'l')
    expect(now()).toEqual([READ[name], '0', true])
    await press(app, 'escape')
    expect(now()).toEqual([PLAIN[name], '0', true])
    await press(app, 'escape')
    expect(now()).toEqual([PLAIN[name], '1', true])
    await press(app, 'end', 'l')
    expect(now()).toEqual([READ[name], '1', true])
    await press(app, 'escape')
    expect(now()).toEqual([PLAIN[name], '1', true])
    await press(app, 'escape')
    await app.waitFor('id:side-remove', { state: 'gone' })
    expect(pageEsc(app)).toBe('1')
  })

  test(`抽屉（${name}）：在切走的页面里就挂上了，切回来 Esc 先收读数、再按关抽屉`, async () => {
    const app = await open('./fixtures/chart-overlay.tsx', { platform: 'macos', width: 760, height: 720 })
    if (!(await realPlatform(app))) return
    await press(app, 'h')
    await app.press('id:open-side')
    await app.wait(400)
    await press(app, 'h')
    await app.waitFor('id:side-remove')
    const now = () => [value(app, `side${TAIL[name]}`), pageEsc(app), app.shows('id:side-remove')]
    for (const again of [true, false]) {
      await land(app, name)
      await press(app, 'end', 'escape')
      expect(now()).toEqual([PLAIN[name], '0', true])
      // 再切走切回一次，还是一样
      if (again) await press(app, 'h', 'h')
    }
    await press(app, 'escape')
    await app.waitFor('id:side-remove', { state: 'gone' })
    expect(pageEsc(app)).toBe('0')
  })
}

for (const [where, place] of [['对话框', 'big'], ['气泡', 'pop']] as const)
  test(`${where}：打开时关不掉，正读着时变得能关，Esc 先收读数、再按就关`, async () => {
    const app = await enter(place)
    if (!(await realPlatform(app))) return
    await press(app, 'l')
    for (const name of PLOTS) {
      const now = () => [value(app, place + TAIL[name]), pageEsc(app), app.shows(`id:${place}-remove`)]
      await land(app, name)
      await press(app, 'end', 'l')
      expect(now()).toEqual([READ[name], '0', true])
      await press(app, 'escape')
      expect(now()).toEqual([PLAIN[name], '0', true])
      await press(app, 'l')
    }
    await press(app, 'l')
    await leave(app, place)
    expect(pageEsc(app)).toBe('0')
  })

test('抽屉开着时焦点回到页面上的图：Esc 先关抽屉，再收读数，再按归页面', async () => {
  const app = await enter('side')
  for (let k = 0; k < 24 && !app.shows('text:焦点在图里'); k++) await app.keyboard.press('tab')
  // 图例的两个开关在图前面
  for (let k = 0; k < 4 && !value(app, 'card-plot'); k++) await press(app, 'tab', 'end')
  const read = value(app, 'card-plot')
  expect(read).toMatch(/三/)
  await press(app, 'escape')
  expect([app.shows('id:side-remove'), value(app, 'card-plot')]).toEqual([false, read])
  await press(app, 'escape')
  expect([value(app, 'card-plot'), app.shows('text:页面收到 Esc 0 次')]).toEqual(['', true])
  await press(app, 'escape')
  expect(app.shows('text:页面收到 Esc 1 次')).toBe(true)
})
