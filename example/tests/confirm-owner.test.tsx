// covers: ConfirmPopover
// 等接口时键盘归谁：焦点还在这个确认里，结果回来才归还焦点、回车才是重试；去了别处就不抢。
// 「别处」包括直接用的 nsh/base 输入框、代码里 ref.focus() 的控件、后开的对话框；无关的区域隐藏不算。Esc 归最上面的一层
import type { App } from 'nsh/test'
import { expect, open, test } from './app'
import { windowTest } from './window'

type Params = { scope?: boolean; inDialog?: boolean; inPopover?: boolean; banner?: boolean; takeover?: boolean }
/** 弹出确认的同一拍里，哪一块隐藏或卸载了 */
type Alongside = { which: 'page' | 'aside'; drop: '隐藏' | '卸载' }
const fixture = (params: Params) => open('./fixtures/confirm-owner.tsx', { platform: 'macos', width: 760, height: 560, host: { params: { scope: true, ...params } } })
const line = (app: App, name: string) => app.texts().find((text) => text.startsWith(`${name} `))?.slice(name.length + 1) ?? ''
const calls = (app: App, expected: string) => app.waitUntil(() => line(app, 'calls') === expected, { timeout: 1500 })
const typed = (app: App, expected: string) => app.waitUntil(() => line(app, 'text') === expected, { timeout: 1500 })
const gone = (app: App, id: string) => app.waitFor(`id:${id}`, { state: 'gone' })
/** 有结果：成功的收起，失败的留着写明原因 */
async function answer(app: App, succeeds: boolean, id: string) {
  await app.host.send('reply', succeeds ? {} : { reason: '没有权限' })
  if (succeeds) await gone(app, id)
  else await app.waitFor('text:没有权限')
  await app.wait(100)
}
const outcomes = [[true, '成功'], [false, '失败']] as const
/** 触发的按钮、确认框的 testID、接口收到的名字 */
const kinds = {
  popover: ['popover', 'pop', 'pop'],
  near: ['first', 'near', 'near'],
  dialog: ['dialog', 'dialog-ask', 'dialog-ask'],
  pageDialog: ['page-dialog', 'dialog-ask', 'dialog-ask'],
  // 按钮在保活的页面里
  pageNear: ['page-near', 'near', 'near'],
  pageAt: ['page-at', 'at', 'at'],
} as const
/** 从保活的页面里问的几种写法：组件，和在事件里直接调用的两个函数 */
const inPage = { ConfirmPopover: 'popover', confirmNear: 'pageNear', confirmAt: 'pageAt' } as const
async function waiting(kind: keyof typeof kinds, params: Params = {}, alongside?: Alongside, how: '鼠标' | '键盘' = '鼠标') {
  const app = await fixture(params)
  const [trigger, id, call] = kinds[kind]
  await app.waitFor(`id:${trigger}`)
  // 对话框入场；页面量好自己的位置
  if (params.inDialog || alongside) await app.wait(300)
  if (params.banner) {
    await app.host.send('raise', {})
    await app.wait(200)
  }
  if (alongside) await app.host.send('alongside', alongside)
  await app.press(`id:${trigger}`)
  await app.waitFor(`id:${id}-confirm`)
  await app.wait(200)
  if (how === '鼠标') await app.press(`id:${id}-confirm`)
  else {
    // 打开后焦点在取消上，Tab 一下到确认
    await app.keyboard.press('tab')
    await app.keyboard.press('enter')
  }
  await calls(app, call)
  return { app, id, call }
}

for (const [succeeds, name] of outcomes) {
  test(`confirmDialog 给了 returnFocus，等接口时又开了对话框，接口${name}：不打断新对话框里的输入`, async () => {
    const { app, id } = await waiting('dialog')
    await app.host.send('outer', {})
    await app.waitFor('id:inner')
    await app.wait(200)
    await app.type('id:inner', 'a')
    await answer(app, succeeds, id)
    await app.keyboard.press('b')
    await typed(app, 'ab')
  })

  for (const scope of [true, false]) {
    const place = scope ? '' : '（窗口的根没有 OverlayScope）'
    test(`等接口时去原生输入框里打字，接口${name}：不打断输入，按回车也不会再提交${place}`, async () => {
      // 用键盘确认的，焦点在确认钮上：留在那里的话，在输入框里按的回车会再提交一次
      for (const [kind, how] of [['popover', '鼠标'], ['popover', '键盘'], ['near', '鼠标'], ['near', '键盘']] as const) {
        const { app, id, call } = await waiting(kind, { scope }, undefined, how)
        await app.type('id:raw', 'a')
        await answer(app, succeeds, id)
        await app.keyboard.press('b')
        await typed(app, 'ab')
        // 第一下让输入框失去焦点，这时没人拿着键盘，第二下也不能算到确认头上
        await app.keyboard.press('enter')
        await app.wait(100)
        await app.keyboard.press('enter')
        await app.wait(100)
        expect(line(app, 'calls')).toBe(call)
        app.dispose()
      }
    })

    test(`等接口时代码把焦点放到了别的按钮上，接口${name}：回车按的是那个按钮，不会再提交${place}`, async () => {
      for (const kind of ['popover', 'near'] as const) {
        const { app, id, call } = await waiting(kind, { scope })
        await app.host.send('focus', { id: 'second' })
        await app.wait(100)
        await answer(app, succeeds, id)
        await app.keyboard.press('enter')
        await calls(app, `${call}, second pressed`)
        app.dispose()
      }
    })
  }
}

for (const [name, kind] of Object.entries(inPage)) {
  test(`${name}：等接口时无关的区域隐藏了，键盘仍归确认，失败后回车就是重试，成功后焦点回到按钮`, async () => {
    for (const scope of [true, false]) {
      const { app, id, call } = await waiting(kind, { scope })
      await app.host.send('hide', { which: 'aside' })
      await app.wait(100)
      await answer(app, false, id)
      await app.keyboard.press('enter')
      await calls(app, `${call}, ${call}`)
      await answer(app, true, id)
      await app.keyboard.press('enter')
      await app.waitFor(`id:${id}-confirm`)
      app.dispose()
    }
  })

  test(`${name}：等接口时切走了发起的页面，结果回来后在新页面按回车不会再提交；切回来仍可以点确认重试`, async () => {
    // 页面在窗口里，或在对话框里
    for (const [succeeds, inDialog] of [[false, false], [true, false], [false, true], [true, true]] as const) {
      const { app, id, call } = await waiting(kind, { inDialog })
      await app.host.send('hide', { which: 'page' })
      await app.waitFor('text:另一页')
      await app.host.send('reply', succeeds ? {} : { reason: '没有权限' })
      await app.wait(200)
      await app.keyboard.press('enter')
      await app.wait(100)
      expect(line(app, 'calls')).toBe(call)
      expect(app.shows(`id:${id}-confirm`)).toBe(!succeeds)
      await app.host.send('back', {})
      if (!succeeds) {
        // 原因那行字切走时也在，等它等于没等。气泡在页面回来的那一刻才重新贴着按钮摆，之前点会落在空处
        await app.waitFor(`id:${kinds[kind][0]}`)
        await app.waitFor('text:没有权限')
        await app.press(`id:${id}-confirm`)
        await calls(app, `${call}, ${call}`)
      }
      app.dispose()
    }
  })

  test(`${name}：失败后按 Tab 走到取消上，这时切走页面，在新页面按回车不会收掉气泡，失败的原因还在`, async () => {
    const { app, id, call } = await waiting(kind)
    await answer(app, false, id)
    await app.keyboard.press('shift+tab')
    await app.host.send('hide', { which: 'page' })
    await app.waitFor('text:另一页')
    await app.wait(100)
    await app.keyboard.press('enter')
    await app.wait(300)
    await app.host.send('back', {})
    await app.waitFor('text:没有权限')
    expect(line(app, 'calls')).toBe(call)
    app.dispose()
  })

  test(`${name}：失败后焦点在确认钮上，这时切走页面，在新页面按回车不会再提交`, async () => {
    // 页面在窗口里、在对话框里；气泡的触发钮在另一个浮层里
    for (const params of [{}, { inDialog: true }, ...(kind === 'popover' ? [{ inPopover: true }] : [])]) {
      const { app, id, call } = await waiting(kind, params)
      await answer(app, false, id)
      await app.host.send('hide', { which: 'page' })
      await app.waitFor('text:另一页')
      await app.wait(100)
      await app.keyboard.press('enter')
      await app.wait(100)
      expect(line(app, 'calls')).toBe(call)
      app.dispose()
    }
  })
}

/** 发起的页面摆在哪。最后一种：发起之前外层整块上移过，页面的按钮到了 aside 原来的位置 */
const places = [['窗口里', {}], ['对话框里', { inDialog: true }], ['外层移动过', { banner: true }]] as const
for (const [place, params] of places) {
  test(`弹出确认的同一拍里，旁边的区域隐藏或卸载了（${place}）：来源页还在前台，失败后回车照样是重试`, async () => {
    for (const kind of ['pageNear', 'pageAt'] as const) {
      for (const drop of ['隐藏', '卸载'] as const) {
        const { app, id, call } = await waiting(kind, params, { which: 'aside', drop })
        expect(app.shows('text:一行说明')).toBe(false)
        await answer(app, false, id)
        await app.keyboard.press('enter')
        await calls(app, `${call}, ${call}`)
        app.dispose()
      }
    }
  })

  test(`弹出确认的同一拍里，来源页自己隐藏或卸载了（${place}）：失败后按回车不会再提交`, async () => {
    for (const drop of ['隐藏', '卸载'] as const) {
      const { app, id, call } = await waiting('pageAt', params, { which: 'page', drop })
      await answer(app, false, id)
      await app.keyboard.press('enter')
      await app.wait(100)
      expect(line(app, 'calls')).toBe(call)
      await app.press(`id:${id}-confirm`)
      await calls(app, `${call}, ${call}`)
      app.dispose()
    }
  })
}

for (const scope of [true, false]) {
  const place = scope ? '' : '（窗口的根没有 OverlayScope）'
  test(`confirmDialog 等接口时切了页，新页的输入框拿走了键盘，失败后不抢回来，按回车不会再提交${place}`, async () => {
    const { app, id, call } = await waiting('pageDialog', { scope, takeover: true })
    await app.host.send('hide', { which: 'page' })
    await app.waitFor('id:next-input')
    await app.wait(200)
    await app.keyboard.press('a')
    await app.wait(100)
    // 模态层底下的输入框，macOS 上拿得到焦点也收得到字，普通无头里只报焦点，web 上焦点都拿不到（FINDINGS 338）。
    // 键盘归谁看焦点，不看字进没进去：拿到焦点的不能再动它，没拿到的回车仍是重试
    const focus = line(app, 'focus')
    const before = line(app, 'text')
    await answer(app, false, id)
    expect(line(app, 'focus')).toBe(focus)
    await app.keyboard.press('b')
    await typed(app, before === 'a' ? 'ab' : '')
    await app.keyboard.press('enter')
    await app.wait(100)
    expect(line(app, 'calls')).toBe(focus === 'next-input' ? call : `${call}, ${call}`)
  })

  test(`confirmDialog 等接口时切了页，键盘没有别处拿走，失败后回车就是重试${place}`, async () => {
    const { app, id, call } = await waiting('pageDialog', { scope })
    await app.host.send('hide', { which: 'page' })
    await app.waitFor('text:另一页')
    await answer(app, false, id)
    await app.keyboard.press('enter')
    await calls(app, `${call}, ${call}`)
  })
}

test('手机上直接调用的气泡：点确认就执行，不当成点了外面', async () => {
  for (const platform of ['ios', 'android'] as const) {
    for (const [trigger, id, call] of [kinds.pageNear, kinds.pageAt]) {
      const app = await open('./fixtures/confirm-owner.tsx', { platform, width: 760, height: 560, host: { params: { scope: true } } })
      await app.press(`id:${trigger}`)
      await app.waitFor(`id:${id}-confirm`)
      await app.wait(300)
      await app.press(`id:${id}-confirm`)
      await calls(app, call)
      app.dispose()
    }
  }
})

test('发起的页面整个卸载了，和切走一样：直接调用的气泡失败后留着写明原因，按回车不会再提交', async () => {
  for (const kind of ['pageNear', 'pageAt'] as const) {
    const { app, id, call } = await waiting(kind)
    await app.host.send('unmount', {})
    await app.wait(100)
    await answer(app, false, id)
    await app.keyboard.press('enter')
    await app.wait(100)
    expect(line(app, 'calls')).toBe(call)
    app.dispose()
  }
})

for (const kind of ['popover', 'near'] as const) {
  test(`等接口时又开了对话框（${kind}），按 Esc 收的是对话框：接口返回前、失败后、重试时都一样；它收起后，Esc 才归气泡`, async () => {
    for (const when of ['返回前', '失败后', '重试时'] as const) {
      const { app, id, call } = await waiting(kind)
      if (when === '重试时') {
        await answer(app, false, id)
        await app.keyboard.press('enter')
        await calls(app, `${call}, ${call}`)
      }
      await app.host.send('outer', {})
      await app.waitFor('id:inner')
      await app.wait(200)
      await app.type('id:inner', 'a')
      if (when === '失败后') await answer(app, false, id)
      await app.keyboard.press('escape')
      await gone(app, 'outer')
      expect(app.shows(`id:${id}`)).toBe(true)
      await app.wait(200)
      if (when !== '失败后') await answer(app, false, id)
      await app.keyboard.press('escape')
      await gone(app, id)
      app.dispose()
    }
  })
}

// 无头里 `focus()` 不会滚页面，只有真窗口会
for (const scope of [true, false]) {
  windowTest(`按钮直接放在滚动的一长列里：点了确认、失败、重试、成功，页面都不滚走${scope ? '' : '（窗口的根没有 OverlayScope）'}`, async () => {
    const app = await open('./fixtures/confirm-long-page.tsx', { platform: 'macos', width: 480, height: 480, host: { params: { scope } } })
    await app.waitFor('id:delete')
    await app.host.send('scroll', 460)
    await app.wait(200)
    await app.press('id:delete')
    await app.waitFor('id:pop-confirm')
    await app.wait(200)
    const at = app.layout('id:delete')!.y
    // 上面那一大块的开头已经滚出画面
    expect(at).toBeLessThan(400)
    const now = async () => {
      await app.wait(200)
      return Math.round(app.layout('id:delete')!.y - at)
    }
    await app.press('id:pop-confirm')
    const moved = { 等接口: await now(), 失败: 0, 重试: 0, 成功: 0 }
    await app.host.send('reply', { reason: '没有权限' })
    await app.waitFor('text:没有权限')
    moved.失败 = await now()
    await app.press('id:pop-confirm')
    moved.重试 = await now()
    await app.host.send('reply', {})
    await gone(app, 'pop')
    moved.成功 = await now()
    expect(moved).toEqual({ 等接口: 0, 失败: 0, 重试: 0, 成功: 0 })
    expect(line(app, 'calls')).toBe('2')
  })
}

test('等接口时又开了菜单，失败后按 Esc 先收菜单，再按才收气泡', async () => {
  const { app, id } = await waiting('popover')
  await app.press('id:menu')
  await app.waitFor('label:导出')
  await answer(app, false, id)
  await app.keyboard.press('escape')
  await app.waitFor('label:导出', { state: 'gone' })
  expect(app.shows(`id:${id}`)).toBe(true)
  await app.wait(100)
  await app.keyboard.press('escape')
  await gone(app, id)
})
