// covers: ConfirmPopover
// 确认框等接口返回：等待中转圈且关不掉、连点只发一次、失败留在原处可重试或取消、第三个按钮、勾选项、键盘与焦点归还；
// 只拿布尔值的老用法不变。手机走系统确认框，见文件末尾
import type { App } from 'nsh/test'
import { expect, open, test } from './app'

const fixture = () => open('./fixtures/confirm-async.tsx', { platform: 'macos', width: 720, height: 560 })
/** 接口收到的请求，每次一个勾选项的值；ok、fail 应答最早的一个 */
const requests = (app: App) => JSON.parse(app.texts().find((text) => text.startsWith('calls '))!.slice(6)) as boolean[]
/** 等到为止，不成立时尽快失败 */
const until = (app: App, condition: () => boolean) => app.waitUntil(condition, { timeout: 1500 })
const asked = (app: App, times: number) => until(app, () => requests(app).length === times)
const ok = (app: App) => app.host.send('reply', {})
const fail = (app: App, reason: string) => app.host.send('reply', { reason })
const gone = (app: App, id: string) => app.waitFor(`id:${id}`, { state: 'gone' })
const focus = (app: App, id: string) => app.waitFor(`text:focus ${id}`, { timeout: 1500 })

test('confirmDialog：等接口时转圈、连点只发一次，取消、Esc、点遮罩都关不掉；成功才关，焦点回到触发器', async () => {
  const app = await fixture()
  await app.keyboard.press('tab')
  await focus(app, 'dialog')
  await app.keyboard.press('enter')
  await app.waitFor('id:ask-confirm')
  const idle = app.layout('id:ask-confirm')!
  await app.press('id:ask-confirm')
  await until(app, () => app.accessibility('id:ask-confirm')?.busy === true)
  // 转圈不改按钮宽
  expect(app.layout('id:ask-confirm')!.width).toBe(idle.width)
  expect(app.enabled('id:ask-cancel')).toBe(false)
  await app.press('id:ask-confirm').catch(() => {})
  await app.keyboard.press('enter')
  await app.keyboard.press('space')
  await app.keyboard.press('escape')
  await app.press('id:ask-backdrop', { position: { x: 5, y: 5 } }).catch(() => {})
  await app.wait(300)
  expect(app.shows('id:ask')).toBe(true)
  expect(app.shows('text:result -')).toBe(true)
  expect(requests(app)).toHaveLength(1)
  await ok(app)
  await gone(app, 'ask')
  await app.waitFor('text:result true')
  await focus(app, 'dialog')
})

test('confirmDialog：危险操作打开后焦点在取消上，回车就是取消，Tab 一下到确认；不危险的停在卡片上，回车什么也不做', async () => {
  const app = await fixture()
  const ask = async (id: string) => {
    await app.press(`id:${id}`)
    await app.waitFor('id:ask-confirm')
    // 焦点隔两帧才放进去
    await app.wait(150)
  }
  await ask('dialog')
  await app.keyboard.press('enter')
  await app.waitFor('text:result false')
  await gone(app, 'ask')
  expect(requests(app)).toHaveLength(0)
  await ask('dialog')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await asked(app, 1)
  await ok(app)
  await gone(app, 'ask')
  await ask('dialog-default')
  await app.keyboard.press('enter')
  await app.wait(300)
  expect(app.shows('id:ask')).toBe(true)
  expect(requests(app)).toHaveLength(1)
})

test('confirmDialog：失败留在原处写明原因，焦点回到确认钮，回车就能重试；重试成功后关', async () => {
  const app = await fixture()
  await app.press('id:dialog')
  await app.press('id:ask-confirm')
  await asked(app, 1)
  await fail(app, '还有 3 个会话在用这个标签')
  await app.waitFor('text:还有 3 个会话在用这个标签')
  expect(app.accessibility('id:ask-error')?.role).toBe('alert')
  expect(app.enabled('id:ask-cancel')).toBe(true)
  expect(app.shows('text:result -')).toBe(true)
  await app.keyboard.press('enter')
  await asked(app, 2)
  // 重试时原因还在，卡片高度不跳
  expect(app.shows('id:ask-error')).toBe(true)
  await ok(app)
  await gone(app, 'ask')
  await app.waitFor('text:result true')
})

test('confirmDialog：没给 errorText 时用默认的失败说明；失败后取消按没确认算', async () => {
  const app = await fixture()
  await app.press('id:dialog-default')
  await app.press('id:ask-confirm')
  await asked(app, 1)
  await fail(app, 'stack trace')
  await app.waitFor('text:没有完成，请重试')
  expect(app.shows('text:stack trace')).toBe(false)
  await app.press('id:ask-cancel')
  await gone(app, 'ask')
  await app.waitFor('text:result false')
})

test('confirmDialog：第三个按钮不发请求，立即关；确认走接口；Esc 是取消', async () => {
  const app = await fixture()
  await app.press('id:dialog-three')
  await app.waitFor('id:ask-alternative')
  // 第三个按钮在最左，和取消、确认隔开
  const [alternative, cancel, confirm] = ['alternative', 'cancel', 'confirm'].map((part) => app.layout(`id:ask-${part}`)!)
  expect(alternative.x + alternative.width).toBeLessThan(cancel.x)
  expect(cancel.x).toBeLessThan(confirm.x)
  await app.press('id:ask-alternative')
  await gone(app, 'ask')
  await app.waitFor('text:result {"action":"alternative","checked":false}')
  expect(requests(app)).toHaveLength(0)
  await app.press('id:dialog-three')
  await app.press('id:ask-confirm')
  await asked(app, 1)
  expect(app.enabled('id:ask-alternative')).toBe(false)
  await ok(app)
  await app.waitFor('text:result {"action":"confirm","checked":false}')
  await gone(app, 'ask')
  await app.press('id:dialog-three')
  await app.waitFor('id:ask')
  await app.keyboard.press('escape')
  await app.waitFor('text:result null')
})

test('confirmDialog：勾选结果随确认交给接口并交回；等待时不能改；下次打开恢复默认', async () => {
  const app = await fixture()
  await app.press('id:dialog-check')
  await app.waitFor('id:ask-check')
  expect(app.accessibility('id:ask-check')?.checked).toBe('false')
  await app.press('id:ask-check')
  await until(app, () => app.accessibility('id:ask-check')?.checked === 'true')
  await app.press('id:ask-confirm')
  await asked(app, 1)
  expect(requests(app)[0]).toBe(true)
  expect(app.enabled('id:ask-check')).toBe(false)
  await ok(app)
  await app.waitFor('text:result {"action":"confirm","checked":true}')
  await gone(app, 'ask')
  await app.press('id:dialog-check')
  await app.waitFor('id:ask-check')
  expect(app.accessibility('id:ask-check')?.checked).toBe('false')
  await app.press('id:ask-cancel')
  await app.waitFor('text:result null')
})

test('confirmDialog：不给 onConfirm 只问一句时点了就关，勾选项按默认值交回', async () => {
  const app = await fixture()
  await app.press('id:dialog-plain')
  await app.press('id:ask-confirm')
  await app.waitFor('text:result {"action":"confirm","checked":true}')
  await gone(app, 'ask')
})

test('confirmDialog：等接口时被另一个确认顶掉，仍按接口的结果算；失败改用提示说明', async () => {
  for (const succeeds of [true, false]) {
    const app = await fixture()
    await app.press('id:dialog-replaced')
    await app.press('id:ask-confirm')
    await app.waitFor('id:next')
    expect(app.shows('text:result -')).toBe(true)
    if (succeeds) await ok(app)
    else await fail(app, '这个标签已经被删除')
    await app.waitFor(`text:result ${succeeds}`)
    // 后来的那个不受影响
    expect(app.shows('id:next')).toBe(true)
    expect(app.shows('text:这个标签已经被删除')).toBe(!succeeds)
    app.dispose()
  }
})

for (const kind of ['at', 'near', 'popover'] as const) {
  test(`气泡确认（${kind}）：等接口时关不掉、连点只发一次，失败留在原处，重试成功才收起`, async () => {
    const app = await fixture()
    await app.press(`id:${kind}`)
    await app.waitFor('id:pop-confirm')
    await app.press('id:pop-confirm')
    await until(app, () => app.accessibility('id:pop-confirm')?.busy === true)
    expect(app.enabled('id:pop-cancel')).toBe(false)
    await app.press('id:pop-confirm').catch(() => {})
    await app.keyboard.press('escape')
    await app.press('id:page')
    await app.wait(300)
    expect(app.shows('id:pop')).toBe(true)
    expect(requests(app)).toHaveLength(1)
    await fail(app, '这条已经被别人删除')
    await app.waitFor('text:这条已经被别人删除')
    await app.keyboard.press('enter')
    await asked(app, 2)
    await ok(app)
    await gone(app, 'pop')
    if (kind !== 'popover') await app.waitFor('text:result true')
    if (kind !== 'at') await focus(app, kind)
  })
}

test('气泡确认：失败后 Esc 收起按取消算；confirmNear、ConfirmPopover 收起后焦点回到按钮', async () => {
  for (const kind of ['near', 'popover'] as const) {
    const app = await fixture()
    await app.press(`id:${kind}`)
    await app.press('id:pop-confirm')
    await asked(app, 1)
    await fail(app, '没有权限')
    await app.waitFor('id:pop-error')
    await app.keyboard.press('escape')
    await gone(app, 'pop')
    if (kind === 'near') await app.waitFor('text:result false')
    await focus(app, kind)
    // 再打开时上次的原因不留着
    await app.keyboard.press('space')
    await app.waitFor('id:pop-confirm')
    expect(app.shows('id:pop-error')).toBe(false)
    app.dispose()
  }
})

test('confirmAt：给了 returnFocus，Esc 收起后焦点回到那里', async () => {
  const app = await fixture()
  await app.press('id:near')
  await app.waitFor('id:pop')
  await app.keyboard.press('escape')
  await focus(app, 'near')
  await app.keyboard.press('shift+tab')
  await focus(app, 'at')
  await app.keyboard.press('enter')
  await app.waitFor('id:pop')
  await app.keyboard.press('escape')
  await gone(app, 'pop')
  await focus(app, 'at')
})

test('confirmNear：气泡在按钮下方、右缘对齐，内容滚动时跟着走；再点一次按钮收起，不会又弹出来', async () => {
  const app = await fixture()
  await app.press('id:near')
  await app.waitFor('id:pop')
  const button = app.layout('id:near')!
  const pop = app.layout('id:pop')!
  expect(pop.y).toBeGreaterThanOrEqual(button.y + button.height)
  expect(Math.abs(pop.x + pop.width - (button.x + button.width))).toBeLessThanOrEqual(1)
  // 真窗口里气泡开着时 app.scroll 不生效，改由应用自己滚
  await app.host.send('scroll', 20)
  await until(app, () => app.layout('id:near')!.y < button.y)
  await until(app, () => Math.abs(app.layout('id:pop')!.y - pop.y - (app.layout('id:near')!.y - button.y)) <= 1)
  await app.press('id:near')
  await gone(app, 'pop')
  await app.waitFor('text:result false')
  await app.wait(200)
  expect(app.shows('id:pop')).toBe(false)
})

test('confirmNear：第三个按钮的左缘和标题对齐：没有底的看字，危险的看浅红底', async () => {
  const app = await fixture()
  const left = (selector: string) => app.layout(selector)!.x
  await app.press('id:near-full')
  await app.waitFor('id:pop-alternative')
  expect(Math.abs(left('id:pop-alternative >> text:不保存') - left('text:有未保存的修改'))).toBeLessThan(0.5)
  await app.keyboard.press('escape')
  await gone(app, 'pop')
  await app.press('id:near-danger')
  await app.waitFor('id:pop-alternative')
  expect(Math.abs(left('id:pop-alternative') - left('text:删除这一条？'))).toBeLessThan(0.5)
})

test('confirmNear：第三个按钮和勾选项；默认焦点在取消上，Tab 依次走到勾选、第三个按钮、取消、确认', async () => {
  const app = await fixture()
  await app.press('id:near-full')
  await app.waitFor('id:pop-check')
  await app.press('id:pop-check')
  await app.press('id:pop-alternative')
  await app.waitFor('text:result {"action":"alternative","checked":true}')
  await gone(app, 'pop')
  expect(requests(app)).toHaveLength(0)
  // 焦点在取消上，回车不会误确认
  await app.press('id:near-full')
  await app.waitFor('id:pop-check')
  await app.keyboard.press('enter')
  await app.waitFor('text:result null')
  await gone(app, 'pop')
  await app.press('id:near-full')
  await app.waitFor('id:pop-check')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await asked(app, 1)
  expect(requests(app)[0]).toBe(false)
  await ok(app)
  await app.waitFor('text:result {"action":"confirm","checked":false}')
})

/** 按 Tab 走到哪：写在页面里的气泡，焦点等在触发钮旁边，走到它的下一个控件；直接调用的画在窗口最后，从头走起 */
const next = { at: 'dialog', near: 'dialog', popover: 'popover-legacy', 'popover-legacy': 'page' } as const
/** 等接口时去别处的几种走法，和焦点最后该在哪 */
const away = (kind: keyof typeof next): [(app: App) => Promise<void>, string][] => [
  [(app) => app.keyboard.press('tab'), next[kind]],
  [(app) => app.keyboard.press('f6'), 'region'],
  [async (app) => {
    await app.press('id:dialog-plain')
    await app.waitFor('id:ask')
    await app.wait(200)
  }, '-'],
]
for (const kind of ['at', 'near', 'popover', 'popover-legacy'] as const) {
  for (const succeeds of [true, false]) {
    test(`气泡确认（${kind}）：等接口时按 Tab、按 F6、开对话框去了别处，接口${succeeds ? '成功' : '失败'}后不把焦点拉回来，按回车也不会再发一次`, async () => {
      for (const [leave, at] of away(kind)) {
        const app = await fixture()
        await app.press(`id:${kind}`)
        await app.press('id:pop-confirm')
        await asked(app, 1)
        await leave(app)
        await focus(app, at)
        if (succeeds) await ok(app)
        else await fail(app, '没有权限')
        // 老用法失败也收起；其余留在原处写明原因
        if (succeeds || kind === 'popover-legacy') await gone(app, 'pop')
        else await app.waitFor('id:pop-error')
        await app.wait(100)
        expect(app.shows(`text:focus ${at}`)).toBe(true)
        await app.keyboard.press('enter')
        await app.wait(100)
        expect(requests(app)).toHaveLength(1)
        app.dispose()
      }
    })
  }
}

test('等接口时用键盘走回同一个按钮再按：不换成新的确认，不会提交第二次；有结果后照常收起，能再问', async () => {
  for (const kind of ['at', 'near', 'near-full', 'popover']) {
    const app = await fixture()
    await app.press(`id:${kind}`)
    await app.press('id:pop-confirm')
    await asked(app, 1)
    for (let i = 0; i < 20 && !app.shows(`text:focus ${kind}`); i++) await app.keyboard.press('tab')
    await focus(app, kind)
    await app.keyboard.press('enter')
    await app.wait(200)
    // 换成新的确认时，取消是能点的
    expect(app.enabled('id:pop-cancel')).toBe(false)
    expect(requests(app)).toHaveLength(1)
    await ok(app)
    await gone(app, 'pop')
    await app.press(`id:${kind}`)
    await until(app, () => app.enabled('id:pop-cancel'))
    app.dispose()
  }
})

test('等接口的对话框，快捷键又问了一遍同样的：不换成新的确认，不会提交第二次', async () => {
  const app = await fixture()
  await app.press('id:dialog')
  await app.press('id:ask-confirm')
  await asked(app, 1)
  await app.host.send('ask-again', {})
  await app.wait(100)
  expect(app.enabled('id:ask-cancel')).toBe(false)
  await app.keyboard.press('enter')
  await app.wait(100)
  expect(requests(app)).toHaveLength(1)
  await ok(app)
  await gone(app, 'ask')
})

test('ConfirmPopover：没给 errorText 的老用法，失败照样收起', async () => {
  const app = await fixture()
  await app.press('id:popover-legacy')
  await app.press('id:pop-confirm')
  await asked(app, 1)
  await fail(app, '没有权限')
  await gone(app, 'pop')
})

test('对话框里的气泡确认：等待时 Esc 既不关气泡也不关对话框；失败后 Esc 先关气泡，再按才关对话框', async () => {
  const app = await fixture()
  await app.press('id:in-dialog')
  await app.press('id:near-inner')
  await app.press('id:pop-confirm')
  await asked(app, 1)
  await app.keyboard.press('escape')
  await app.wait(300)
  expect(app.shows('id:pop')).toBe(true)
  expect(app.shows('id:outer')).toBe(true)
  await fail(app, '没有权限')
  await app.waitFor('id:pop-error')
  await app.keyboard.press('escape')
  await gone(app, 'pop')
  expect(app.shows('id:outer')).toBe(true)
  await app.keyboard.press('escape')
  await gone(app, 'outer')
})

test('对话框里的右键菜单：画在对话框上面，Esc 只收菜单；选了删除，气泡也在这一层', async () => {
  const app = await fixture()
  await app.press('id:in-dialog')
  await app.waitFor('id:inner-row')
  await app.rightClick('id:inner-row')
  await app.waitFor('label:删除标签')
  await app.keyboard.press('escape')
  await app.waitFor('label:删除标签', { state: 'gone' })
  expect(app.shows('id:outer')).toBe(true)
  await app.rightClick('id:inner-row')
  await app.waitFor('label:删除标签')
  await app.press('label:删除标签')
  await app.press('id:pop-confirm')
  await asked(app, 1)
  await ok(app)
  await app.waitFor('text:result true')
  expect(app.shows('id:outer')).toBe(true)
})

test('对话框里的气泡在等接口：点遮罩、按 Esc 都关不掉外层对话框；有结果后照常能关', async () => {
  for (const [trigger, pop] of [['near-inner', 'pop'], ['inner-popover', 'inner-pop']] as const) {
    const app = await fixture()
    await app.press('id:in-dialog')
    await app.press(`id:${trigger}`)
    await app.press(`id:${pop}-confirm`)
    await asked(app, 1)
    await app.press('id:outer-backdrop', { position: { x: 5, y: 5 } })
    await app.keyboard.press('escape')
    await app.wait(300)
    expect([app.shows('id:outer'), app.shows(`id:${pop}`)]).toEqual([true, true])
    await ok(app)
    await gone(app, pop)
    await app.press('id:outer-backdrop', { position: { x: 5, y: 5 } })
    await gone(app, 'outer')
    app.dispose()
  }
})

test('等接口时宿主卸掉再挂上：气泡仍在等待，不能提前取消；结果照样交回', async () => {
  const app = await fixture()
  await app.press('id:at')
  await app.press('id:pop-confirm')
  await asked(app, 1)
  await app.host.send('host', { on: false })
  await gone(app, 'pop')
  await app.host.send('host', { on: true })
  await app.waitFor('id:pop')
  expect(app.enabled('id:pop-cancel')).toBe(false)
  await app.keyboard.press('escape')
  await app.wait(200)
  expect(app.shows('text:result -')).toBe(true)
  await fail(app, '没有权限')
  await app.waitFor('text:没有权限')
  await app.press('id:pop-confirm')
  await asked(app, 2)
  await ok(app)
  await app.waitFor('text:result true')
  await gone(app, 'pop')
})

test('等接口时宿主卸掉，这时有了结果：结果照样交回，宿主再挂上也不重新弹出来', async () => {
  const app = await fixture()
  await app.press('id:near')
  await app.press('id:pop-confirm')
  await asked(app, 1)
  await app.host.send('host', { on: false })
  await gone(app, 'pop')
  await ok(app)
  await app.waitFor('text:result true')
  await app.host.send('host', { on: true })
  await app.wait(300)
  expect(app.shows('id:pop')).toBe(false)
  await app.press('id:near')
  await app.waitFor('id:pop-confirm')
})

test('confirmNear 收起的途中马上又点这个按钮：照常再问，不当成想收起它；减少动态效果时也能接着问', async () => {
  for (const reducedMotion of [false, true]) {
    const app = await open('./fixtures/confirm-async.tsx', { platform: 'macos', width: 720, height: 560, reducedMotion })
    await app.press('id:near')
    await app.waitFor('id:pop-confirm')
    await app.wait(150)
    app.clock!.pause()
    await app.keyboard.press('escape')
    await app.clock!.runFor(30)
    await app.press('id:near')
    app.clock!.resume()
    await app.wait(400)
    expect([reducedMotion, app.shows('id:pop'), app.count('id:pop-confirm')]).toEqual([reducedMotion, true, 1])
    await app.press('id:pop-cancel')
    await gone(app, 'pop')
    app.dispose()
  }
})

test('errorText 自己抛错：用默认的失败说明，不卡在等待里', async () => {
  const app = await fixture()
  await app.press('id:dialog-throws')
  await app.press('id:ask-confirm')
  await asked(app, 1)
  await fail(app, '没有权限')
  await app.waitFor('text:没有完成，请重试')
  await app.press('id:ask-cancel')
  await app.waitFor('text:result false')
})

test('ConfirmPopover skip：不弹气泡直接执行，没回来之前再点不重复', async () => {
  const app = await fixture()
  await app.press('id:skip')
  await asked(app, 1)
  await app.press('id:skip')
  await app.wait(100)
  expect(requests(app).length).toBe(1)
  await ok(app)
  await app.wait(50)
  await app.press('id:skip')
  await asked(app, 2)
})

test('浮层里的气泡确认在等接口：按 Esc、点外面、再点按钮、Tab 走出去，外层浮层都收不掉，请求只发一次；有结果后照常能收', async () => {
  const app = await fixture()
  await app.press('id:panel-trigger')
  await app.press('id:panel-delete')
  await app.press('id:panel-pop-confirm')
  await asked(app, 1)
  // 每一步之后都看：点外面收掉了，再点按钮又会打开
  const tryClose = async () => {
    for (const [how, act] of [
      ['Esc', () => app.keyboard.press('escape')],
      ['点外面', () => app.press('id:page', { position: { x: 5, y: 5 } })],
      ['再点按钮', () => app.press('id:panel-trigger')],
      ['Tab', () => app.keyboard.press('tab')],
    ] as const) {
      await act()
      await app.wait(250)
      expect([how, app.shows('id:panel'), app.shows('id:panel-pop')]).toEqual([how, true, true])
    }
  }
  await tryClose()
  // 失败、重试也一样
  await fail(app, '没有权限')
  await app.waitFor('text:没有权限')
  await app.press('id:panel-pop-confirm')
  await asked(app, 2)
  await tryClose()
  await ok(app)
  await gone(app, 'panel-pop')
  expect(app.shows('id:panel')).toBe(true)
  await app.keyboard.press('escape')
  await gone(app, 'panel')
  expect(requests(app)).toHaveLength(2)
})

// 接口慢一点才成功的：这时焦点停在页面里的占位上，不在气泡里，照样要算人还在这个确认里
for (const [trigger, id, name] of [['popover', 'pop', '气泡'], ['near', 'pop', 'confirmNear'], ['at', 'pop', 'confirmAt'], ['switch', 'turn-off', '关要确认、打开不用的开关']] as const) {
  for (const [key, label] of [['enter', '回车'], ['space', '空格']] as const) {
    test(`接口慢一点才成功，气泡收起的途中又按一下${label}（${name}）：不又打开，也不再提交一次`, async () => {
      for (const gap of [0, 50, 100]) {
        const app = await fixture()
        await app.press(`id:${trigger}`)
        await app.waitFor(`id:${id}-confirm`)
        await app.wait(150)
        // 打开后焦点在取消上，Tab 一下到确认
        await app.keyboard.press('tab')
        await app.keyboard.press('enter')
        await asked(app, 1)
        await app.wait(120)
        app.clock!.pause()
        await ok(app)
        if (gap) await app.clock!.runFor(gap)
        await app.keyboard.press(key)
        app.clock!.resume()
        await app.wait(600)
        expect([gap, requests(app).length, app.shows(`id:${id}`)]).toEqual([gap, 1, false])
        // 收完了，焦点在按钮上，再按照常打开
        if (trigger !== 'switch') {
          await focus(app, trigger)
          await app.keyboard.press(key)
          await app.waitFor(`id:${id}-confirm`, { timeout: 1500 })
        }
        app.dispose()
      }
    })
  }
}

test('手机走系统确认框：失败后再弹一次写明原因，可以重试；第三个按钮照常，勾选项放不下', async () => {
  const app = await open('./fixtures/confirm-async.tsx', { platform: 'ios', width: 390, height: 844 })
  const answers: (string | null)[] = ['保存', '保存', '不保存', '删除', '取消']
  app.onDialog(() => answers.shift()!)
  await app.press('id:dialog-three')
  await asked(app, 1)
  await fail(app, '名称重复')
  await asked(app, 2)
  expect(app.dialogs().map((dialog) => dialog.message)).toEqual(['离开后修改会丢失。', '名称重复'])
  await ok(app)
  await app.waitFor('text:result {"action":"confirm","checked":false}')
  await app.press('id:dialog-three')
  await app.waitFor('text:result {"action":"alternative","checked":false}')
  await app.press('id:dialog')
  await asked(app, 3)
  await fail(app, '没有权限')
  await app.waitFor('text:result false')
  expect(app.shows('id:ask')).toBe(false)
})
