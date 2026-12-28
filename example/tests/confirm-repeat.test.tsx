// covers: ConfirmPopover
// 同一个操作的接口没回来之前再问：不换成新的确认，也不会提交第二次。登记跟着请求走，不跟着界面走：
// 中间换成过别的确认、手机上没有等待界面，都一样；请求结束（成功或失败）才放开。行操作按记录认，见 row-confirm
import type { App } from 'nsh/test'
import { expect, open, test } from 'nsh/test'

type Ask = { kind?: 'dialog' | 'at' | 'near'; id: string; title?: string; description?: string; key?: string; button?: string; x?: number; times?: number }
const fixture = () => open('./fixtures/confirm-owner.tsx', { platform: 'macos', width: 760, height: 560 })
const line = (app: App, name: string) => app.texts().find((text) => text.startsWith(`${name} `))?.slice(name.length + 1) ?? ''
const calls = (app: App, expected: string) => app.waitUntil(() => line(app, 'calls') === expected, { timeout: 1500 })
const results = (app: App, expected: string) => app.waitUntil(() => line(app, 'results') === expected, { timeout: 1500 })
const gone = (app: App, id: string) => app.waitFor(`id:${id}`, { state: 'gone' })
const send = async (app: App, ask: Ask) => {
  await app.host.send('ask', { kind: 'dialog', ...ask })
  await app.wait(200)
}
const submit = async (app: App, ask: Ask) => {
  await send(app, ask)
  await app.press(`id:${ask.id}-confirm`)
}
const ok = (app: App) => app.host.send('reply', {})
const fail = (app: App, reason: string) => app.host.send('reply', { reason })

for (const kind of ['dialog', 'at', 'near'] as const) {
  const name = { dialog: 'confirmDialog', at: 'confirmAt（同一点）', near: 'confirmNear（同一个按钮）' }[kind]

  test(`${name}：在等接口时换成了别的确认，再问同一句直接取消，不换掉现在的，也不会再提交；接口回来后能再问`, async () => {
    const app = await fixture()
    await submit(app, { kind, id: 'a' })
    await calls(app, 'a')
    await send(app, { kind, id: 'b' })
    await app.waitFor('id:b-confirm')
    await send(app, { kind, id: 'a' })
    await results(app, 'a=false')
    expect(app.shows('id:b-confirm')).toBe(true)
    // 现在的那个收起以后也一样
    await app.press('id:b-cancel')
    await gone(app, 'b')
    await send(app, { kind, id: 'a' })
    await results(app, 'a=false, b=false, a=false')
    expect(app.shows('id:a-confirm')).toBe(false)
    expect(line(app, 'calls')).toBe('a')
    await ok(app)
    await results(app, 'a=false, b=false, a=false, a=true')
    await submit(app, { kind, id: 'a' })
    await calls(app, 'a, a')
  })

  test(`${name}：被换掉之后接口失败，可以再问、再提交`, async () => {
    const app = await fixture()
    await submit(app, { kind, id: 'a' })
    await send(app, { kind, id: 'b' })
    await fail(app, '没有权限')
    await results(app, 'a=false')
    await submit(app, { kind, id: 'a' })
    await calls(app, 'a, a')
    await ok(app)
    await results(app, 'a=false, b=false, a=true')
  })
}

test('手机的系统确认框：接口没回来之前再问，不弹也不提交；一次弹出两个、都点了确认，也只提交一次', async () => {
  const app = await open('./fixtures/confirm-owner.tsx', { platform: 'ios', width: 390, height: 844 })
  const answers: string[] = []
  app.onDialog(() => answers.shift() ?? '删除')
  await send(app, { id: 'a' })
  await calls(app, 'a')
  await send(app, { id: 'a' })
  await results(app, 'a=false')
  expect(app.dialogs()).toHaveLength(1)
  await ok(app)
  await results(app, 'a=false, a=true')
  await send(app, { id: 'c', times: 2 })
  await calls(app, 'a, c')
  await results(app, 'a=false, a=true, c=false')
  // 失败后照旧再弹一次，可以重试
  await fail(app, '名称重复')
  await calls(app, 'a, c, c')
  expect(app.dialogs().at(-1)?.message).toBe('名称重复')
  await ok(app)
  await results(app, 'a=false, a=true, c=false, c=true')
})

test('两件事碰巧用同一句话问：贴着不同的按钮、弹在不同的点，或给了不同的 key，都照常问、照常提交', async () => {
  const title = '删除这一条？'
  for (const [first, second] of [
    [{ kind: 'near', id: 'a', title, button: 'first' }, { kind: 'near', id: 'b', title, button: 'second' }],
    [{ kind: 'at', id: 'a', title, x: 60 }, { kind: 'at', id: 'b', title, x: 90 }],
    [{ kind: 'dialog', id: 'a', title, key: 'rule:a' }, { kind: 'dialog', id: 'b', title, key: 'rule:b' }],
  ] as [Ask, Ask][]) {
    const app = await fixture()
    await submit(app, first)
    await submit(app, second)
    await calls(app, 'a, b')
    await ok(app)
    await ok(app)
    await results(app, 'a=true, b=true')
    app.dispose()
  }
})

test('没给 key，在同一处用同一句话问：分不出是两件事，前一个没结束时后一个按取消返回', async () => {
  const same = { title: '删除这一条？', description: '影响当前记录。' }
  for (const kind of ['dialog', 'at', 'near'] as const) {
    const app = await fixture()
    await submit(app, { kind, id: 'a', ...same })
    await send(app, { kind, id: 'b', ...same })
    await results(app, 'b=false')
    expect(app.shows('id:a-confirm')).toBe(true)
    expect(line(app, 'calls')).toBe('a')
    await ok(app)
    await results(app, 'b=false, a=true')
    app.dispose()
  }
})

test('给了相同的 key 就是同一个操作：问话、位置不同也不会再提交', async () => {
  const app = await fixture()
  await submit(app, { kind: 'at', id: 'a', key: 'rule:1' })
  await send(app, { kind: 'dialog', id: 'b', key: 'rule:1' })
  await results(app, 'b=false')
  expect(app.shows('id:b-confirm')).toBe(false)
  expect(line(app, 'calls')).toBe('a')
  await ok(app)
  await results(app, 'b=false, a=true')
})

test('行操作按记录认：两条记录用同一句话问，一条还在执行、确认被换掉了，另一条照常', async () => {
  const app = await fixture()
  await app.press('id:row-a-drop')
  await app.waitFor('id:drop-a-confirm')
  await app.press('id:drop-a-confirm')
  await calls(app, 'drop a')
  await send(app, { id: 'b' })
  await app.press('id:b-cancel')
  await gone(app, 'b')
  // 执行中的只报忙、按了没反应；另一条照常
  expect(app.accessibility('id:row-a-drop')?.busy).toBe(true)
  await app.press('id:row-a-drop')
  await app.wait(200)
  expect(app.shows('id:drop-a-confirm')).toBe(false)
  await app.press('id:row-b-drop')
  await app.waitFor('id:drop-b-confirm')
  await app.wait(200)
  await app.press('id:drop-b-confirm')
  await calls(app, 'drop a, drop b')
})
