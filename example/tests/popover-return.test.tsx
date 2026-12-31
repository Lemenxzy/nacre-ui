// covers: Popover
import type { App } from 'nsh/test'
import { expect, open, test } from './app'
import { windowTest } from './window'

const TRIGGERS = { button: 'Button', select: 'SelectTrigger', view: '自己写的 View', row: '一行里有两颗按钮的 View' }

const SCOPES = { yes: '有 OverlayScope', no: '没有 OverlayScope', dialog: '在对话框里' }

async function start(kind: keyof typeof TRIGGERS | 'swap' | 'ref', scope: keyof typeof SCOPES = 'yes', trigger = 'go') {
  const app = await open('./fixtures/popover-return.tsx', { platform: 'macos', width: 480, height: 480, storage: { case: kind, scope }, host: {} })
  await app.waitFor('id:go')
  // 外面包了一层的点在边上，不点中里面的按钮
  await app.press(`id:${trigger}`, (kind === 'row' || kind === 'swap') && trigger === 'go' ? { position: { x: 3, y: 3 } } : undefined)
  await app.waitFor('id:done')
  await app.wait(300)
  return app
}
/** 收完以后：焦点在哪；按一下空格，气泡开没开 */
const landed = async (app: App) => {
  await app.waitFor('id:done', { state: 'gone' })
  await app.wait(200)
  const at = app.texts('id:at').join('')
  await app.keyboard.press('space')
  await app.wait(200)
  return [at, app.texts('id:open').join('')]
}
/** 走到里面最后一个控件，再按一下 Tab 出去 */
const walkOut = async (app: App) => {
  for (let i = 0; i < 3; i++) {
    expect(app.texts('id:open').join('')).toBe('开着')
    await app.keyboard.press('tab')
    await app.wait(150)
  }
}

// 用鼠标打开的，nsh/base 收起时不把焦点还给触发器：焦点没了着落，按空格没有反应，下一次 Tab 从窗口开头走起
for (const kind of Object.keys(TRIGGERS) as (keyof typeof TRIGGERS)[]) {
  test(`Popover：触发器直接写成元素（${TRIGGERS[kind]}），按 Esc、按里面的按钮收起，焦点都回到触发器`, async () => {
    const app = await start(kind)
    await app.keyboard.press('escape')
    expect(['Esc', ...await landed(app)]).toEqual(['Esc', '气泡', '开着'])
    await app.press('id:done')
    expect(['按钮', ...await landed(app)]).toEqual(['按钮', '气泡', '开着'])
  })

  // 无头测试不把 Tab 送给浮层（nsh 0.11.0）
  windowTest(`Popover：触发器直接写成元素（${TRIGGERS[kind]}），按 Tab 走出去就收起，焦点回到触发器，不停在后面的控件上`, async () => {
    const app = await start(kind)
    await walkOut(app)
    expect(await landed(app)).toEqual(['气泡', '开着'])
  })
}

for (const scope of ['no', 'dialog'] as const) {
  test(`Popover：触发器写成元素，${SCOPES[scope]}，按 Esc 收起焦点也回到触发器`, async () => {
    const app = await start('button', scope)
    await app.keyboard.press('escape')
    expect(await landed(app)).toEqual(['气泡', '开着'])
  })
}

test('Popover：由一行里面的按钮打开的，收起后焦点回到这一行', async () => {
  const app = await start('row', 'yes', 'inner')
  await app.keyboard.press('escape')
  expect(await landed(app)).toEqual(['气泡', '开着'])
})

test('Popover：开着时触发器里面的按钮换了一颗，收起后焦点照样回到触发器', async () => {
  const app = await start('swap')
  await app.host.send('swap')
  await app.waitFor('id:go-new')
  await app.keyboard.press('escape')
  expect(await landed(app)).toEqual(['气泡', '开着'])
})

windowTest('Popover：开着时触发器里面的按钮换了一颗，按 Tab 走出去，焦点照样回到触发器', async () => {
  const app = await start('swap')
  await app.host.send('swap')
  await app.waitFor('id:go-new')
  await walkOut(app)
  expect(await landed(app)).toEqual(['气泡', '开着'])
})

// 焦点已经被送到外面的，不抢回来（组件标准 3.21）。按下的那一刻还没报上来，当场就还会盖掉它
for (const scope of ['yes', 'no', 'dialog'] as const) {
  test(`Popover：触发器写成元素，焦点送去了外面的输入框，收起时不抢回来（${SCOPES[scope]}）`, async () => {
    for (const how of ['里面的按钮送', 'onOpenChange 里送', '先送去再由应用收起']) {
      const app = await start('button', scope)
      if (how === '里面的按钮送') await app.press('id:send')
      else if (how === 'onOpenChange 里送') {
        await app.host.send('hand')
        await app.keyboard.press('escape')
      } else {
        await app.host.send('field')
        await app.wait(150)
        await app.host.send('shut')
      }
      expect([how, ...await landed(app)]).toEqual([how, '输入框', '收着'])
    }
  })
}

for (const kind of ['button', 'ref'] as const) {
  const form = kind === 'ref' ? '写成函数' : '写成元素'
  windowTest(`Popover：触发器${form}，按 Tab 走出去时 onOpenChange 把焦点送去了外面的输入框，不抢回来`, async () => {
    const app = await start(kind)
    await app.host.send('hand')
    await walkOut(app)
    expect(await landed(app)).toEqual(['输入框', '收着'])
  })

  // 正在改名时不肯收，这类。先把焦点拿回触发器再问的话，下一下 Tab 又走进气泡，永远出不去
  for (const plain of [false, true]) windowTest(`Popover：触发器${form}，调用方不肯收，按 Tab 照样走到后面${plain ? '自己写的 View ' : '的按钮'}上，不在触发器和气泡之间打转`, async () => {
    const app = await start(kind)
    if (plain) await app.host.send('plain')
    await app.host.send('keep')
    await walkOut(app)
    expect([app.texts('id:at').join(''), app.texts('id:open').join('')]).toEqual(['后面', '开着'])
    await app.keyboard.press('tab')
    await app.wait(150)
    expect([app.texts('id:at').join(''), app.texts('id:open').join('')]).toEqual(['输入框', '开着'])
  })

  windowTest(`Popover：触发器${form}，后面是自己写的 View，按 Tab 走出去照样收起，焦点回到触发器`, async () => {
    const app = await start(kind)
    await app.host.send('plain')
    await walkOut(app)
    expect(await landed(app)).toEqual(['气泡', '开着'])
  })

  windowTest(`Popover：触发器${form}，按 Tab 走出去时 onOpenChange 抛了错，外面的错误边界照样接住`, async () => {
    const app = await start(kind)
    await app.host.send('fail')
    await walkOut(app)
    expect(app.texts('id:failed').join('')).toBe('收不了')
  })

  windowTest(`Popover：触发器${form}，按 Tab 走出去时 onOpenChange 先把气泡整个撤掉再抛错，错误照样报出来`, async () => {
    const app = await start(kind)
    await app.host.send('leave')
    // 应用里没人接的错，由测试的下一步报出来
    let seen = ''
    try {
      await walkOut(app)
      await app.wait(200)
    } catch (error) {
      seen = (error as Error).message
    }
    expect(seen).toContain('收不了')
  })

  // 按住 Tab 不放：收起的动画还没放完，下一下已经到了
  windowTest(`Popover：触发器${form}，按 Tab 走出去，还没收完又按一下，走到触发器后面那一个`, async () => {
    for (const gap of [0, 50, 90]) {
      const app = await start(kind)
      await app.keyboard.press('tab')
      await app.wait(150)
      await app.keyboard.press('tab')
      await app.wait(150)
      await app.keyboard.press('tab')
      if (gap) await app.wait(gap)
      await app.keyboard.press('tab')
      await app.waitFor('id:done', { state: 'gone' })
      await app.wait(200)
      expect([gap, app.texts('id:at').join('')]).toEqual([gap, '后面'])
    }
  })
}
