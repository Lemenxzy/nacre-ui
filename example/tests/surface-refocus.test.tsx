// covers: Popover, GrowMenu, MenuContent
import type { App } from 'nsh/test'
import { expect, open, test } from './app'
import { stillShows } from './window'

type Case = 'pair' | 'plain' | 'dialog' | 'select' | 'menu' | 'long' | 'turn' | 'dead' | 'mixed' | 'swap' | 'less' | 'once' | 'grow' | 'throws' | 'leaves' | 'drops'

async function start(kind: Case) {
  const app = await open('./fixtures/surface-refocus.tsx', { platform: 'macos', width: 760, height: 480, storage: { case: kind }, host: {} })
  await app.waitFor('id:go')
  return app
}
const log = (app: App) => app.texts('id:log').join('')
const state = (app: App) => app.texts('id:state').join('')
/** 用键盘打开：焦点先放到按钮上，再按回车 */
const openByKey = async (app: App) => {
  await app.host.send('go')
  await app.wait(100)
  await app.keyboard.press('return')
  await app.waitFor('id:layer')
  await app.wait(300)
}
/** 用鼠标点开 */
const openByPress = async (app: App) => {
  await app.press('id:go')
  await app.waitFor('id:layer')
  await app.wait(300)
}
/** 按 Esc，趁还没收完马上再按回车打开 */
const reopen = async (app: App) => {
  app.clock!.pause()
  await app.keyboard.press('escape')
  await app.clock!.runFor(40)
  expect([stillShows(app, 'id:layer'), state(app)]).toEqual([true, '收着'])
  await app.keyboard.press('return')
  app.clock!.resume()
  await app.waitFor('id:layer')
  await app.wait(100)
  expect(state(app)).toBe('开着')
}

// 焦点在另一个浮层、或者对话框里的另一颗按钮上，应用把这一个收掉：上面还有浮层开着，不等于焦点还是它的（组件标准 3.21）
for (const [kind, name] of [['pair', '气泡'], ['plain', '气泡（触发器写成元素）'], ['dialog', '对话框里的账号菜单']] as const) {
  test(`${name}：焦点在别的浮层里，应用把它收掉，不抢回来`, async () => {
    const app = await start(kind)
    await app.host.send('a')
    await app.waitFor('id:layer')
    if (kind !== 'dialog') await app.host.send('b')
    await app.waitFor('id:other')
    await app.wait(300)
    await app.host.send('in')
    await app.wait(150)
    await app.host.send('shut')
    await app.waitFor('id:layer', { state: 'gone' })
    await app.wait(150)
    await app.keyboard.press('space')
    expect([log(app), state(app)]).toEqual(['旁', '收着'])
  })
}

test('气泡里的下拉还开着、焦点在下拉里，应用把气泡收掉，焦点回到打开气泡的按钮', async () => {
  const app = await start('select')
  await openByKey(app)
  await app.host.send('pick')
  await app.wait(100)
  await app.keyboard.press('return')
  await app.waitFor('id:pick-list-option-y')
  await app.wait(300)
  await app.host.send('shut')
  await app.waitFor('id:layer', { state: 'gone' })
  await app.wait(300)
  await app.keyboard.press('space')
  expect([log(app), state(app)]).toEqual(['开 开', '开着'])
})

// 收到一半又打开，里面可能已经变过：内容重新建一份，焦点按这时候的样子放
test('MenuContent：选了另一项，收起的途中又打开，焦点在刚选的那一项上，再按回车不会改回去', async () => {
  const app = await start('menu')
  await openByKey(app)
  await app.keyboard.press('down')
  await app.keyboard.press('return')
  await reopen(app)
  await app.wait(300)
  await app.keyboard.press('return')
  expect(log(app)).toBe('开 beta 开 beta')
})

test('MenuContent：首字母找到一半收起，马上再打开重新找，不接着上次的字母', async () => {
  const app = await start('menu')
  await openByKey(app)
  await app.keyboard.press('a')
  await reopen(app)
  await app.keyboard.press('b')
  await app.keyboard.press('return')
  expect(log(app)).toBe('开 开 beta')
})

test('MenuContent：一屏放不下的菜单滚到底以后收起，途中又打开，从勾选的那一行看起', async () => {
  const app = await start('long')
  await openByKey(app)
  await app.keyboard.press('end')
  await app.wait(300)
  const shown = () => {
    const menu = app.layout('id:menu')!
    const row = app.layout('id:row0')!
    return row.y >= menu.y - 1 && row.y + row.height <= menu.y + menu.height + 1
  }
  expect(shown()).toBe(false)
  await reopen(app)
  await app.wait(300)
  expect(shown()).toBe(true)
  await app.keyboard.press('return')
  expect(log(app)).toBe('开 开 row0')
})

// 浮层定好位才放焦点，这中间内容可能又变了：缓存里的数据刚到、权限刚算出来
test('MenuContent：打开后、放焦点以前勾选换了，焦点在此刻勾选的那一行上', async () => {
  const app = await start('turn')
  await openByKey(app)
  await app.keyboard.press('return')
  expect(log(app)).toBe('开 beta')
})

test('MenuContent：一行都不能选，用键盘打开，焦点停在菜单上，再按回车不会把它收掉', async () => {
  const app = await start('dead')
  await openByKey(app)
  await app.keyboard.press('return')
  await app.wait(300)
  expect([log(app), state(app)]).toEqual(['开', '开着'])
})

test('Popover：打开后、放焦点以前撤掉了第一个输入框，直接打字进剩下的那个', async () => {
  const app = await start('less')
  await openByKey(app)
  await app.keyboard.press('x')
  expect(app.value('id:below')).toBe('下x')
})

for (const [by, show] of [['键盘', openByKey], ['鼠标', openByPress]] as const) {
  test(`Popover：卡片里有输入框，还有一列此刻都不能选的菜单，用${by}打开直接打字进输入框`, async () => {
    const app = await start('mixed')
    await show(app)
    await app.keyboard.press('x')
    expect(app.value('id:below')).toBe('下x')
  })
}

test('Popover：onOpen 只有第一次给、自己不放焦点，第一次打开照样直接打字', async () => {
  const app = await start('once')
  await openByKey(app)
  await app.keyboard.press('x')
  expect(app.value('id:one')).toBe('一x')
})

test('Popover：收起的途中又打开，紧接着整个撤掉，不再叫 onOpen', async () => {
  const app = await start('drops')
  await openByKey(app)
  app.clock!.pause()
  await app.keyboard.press('escape')
  await app.clock!.runFor(40)
  expect([stillShows(app, 'id:layer'), state(app)]).toEqual([true, '收着'])
  await app.keyboard.press('return')
  app.clock!.resume()
  await app.waitFor('id:layer', { state: 'gone' })
  await app.wait(100)
  expect(log(app)).toBe('开 到 开')
})

// 重新打开时的 onOpen 由库里来叫，抛的错不能吞掉
test('Popover：收起的途中又打开，onOpen 抛了错，外面的错误边界照样接住', async () => {
  const app = await start('throws')
  await openByKey(app)
  app.clock!.pause()
  await app.keyboard.press('escape')
  await app.clock!.runFor(40)
  expect([stillShows(app, 'id:layer'), state(app)]).toEqual([true, '收着'])
  await app.keyboard.press('return')
  app.clock!.resume()
  await app.wait(100)
  expect(app.texts('id:failed').join('')).toBe('打不开')
})

test('Popover：onOpen 先把气泡整个撤掉再抛错，错误照样报出来', async () => {
  const app = await start('leaves')
  await openByKey(app)
  app.clock!.pause()
  await app.keyboard.press('escape')
  await app.clock!.runFor(40)
  expect([stillShows(app, 'id:layer'), state(app)]).toEqual([true, '收着'])
  // 应用里没人接的错，由测试的下一步报出来
  let seen = ''
  try {
    await app.keyboard.press('return')
    await app.clock!.runFor(100)
  } catch (error) {
    seen = (error as Error).message
  }
  expect(seen).toContain('打不开')
})

test('Popover：里面第一个输入框换了，下面的还在，收起的途中又打开，直接打字进新换上的第一个', async () => {
  const app = await start('swap')
  await openByKey(app)
  await reopen(app)
  await app.wait(300)
  await app.keyboard.press('x')
  expect(app.value('id:two')).toBe('二x')
})

test('GrowMenu：停在带子菜单的那一行上收起，紧接着按 →，不再弹出子菜单，归页面', async () => {
  for (const how of ['Esc', '点空白处']) {
    const app = await start('grow')
    await openByKey(app)
    app.clock!.pause()
    if (how === 'Esc') await app.keyboard.press('escape')
    else await app.press('id:page', { position: { x: 600, y: 60 } })
    await app.keyboard.press('right')
    app.clock!.resume()
    await app.wait(400)
    expect([how, log(app), app.shows('id:layer-submenu')]).toEqual([how, how === 'Esc' ? '开 右' : '开 空 右', false])
  }
})
