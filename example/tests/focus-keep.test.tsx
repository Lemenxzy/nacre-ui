// 换层、展开、变灰、加载完以后，键盘焦点还在原处或交给接替它的那个（组件标准 3.17）。
// 每条都是按完接着再按一下，看按到了谁；焦点丢了的话，回车没反应、Tab 回到最前面
import { expect, open, test } from 'nsh/test'

const start = async (kind: string) => {
  const app = await open('./fixtures/focus-keep.tsx', { platform: 'macos', width: 900, height: 640, reducedMotion: true, storage: { case: kind } })
  await app.waitFor('id:after')
  await app.wait(150)
  return app
}
type App = Awaited<ReturnType<typeof start>>
const said = (app: App) => app.texts('id:did').join('')
const press = async (app: App, ...keys: string[]) => {
  for (const key of keys) {
    await app.keyboard.press(key)
    await app.wait(120)
  }
}

test('PaneStack：推进去焦点进上层，连按两下回车不会又退回来；返回后回到刚才按的那一行', async () => {
  const app = await start('pane')
  // 前 → 接待 → 快捷回复
  await press(app, 'tab', 'tab', 'tab', 'enter')
  expect(said(app)).toBe('进快捷回复')
  await press(app, 'enter')
  expect(said(app)).toBe('进快捷回复')
  await press(app, 'tab', 'enter')
  expect(said(app)).toBe('进快捷回复 返回')
  await press(app, 'enter')
  expect(said(app)).toBe('进快捷回复 返回 进快捷回复')
})

test('PaneStack：返回时那一行已经不在了，焦点落在底层，Tab 从底层第一个控件走起', async () => {
  const app = await start('pane')
  await press(app, 'tab', 'tab', 'tab', 'enter')
  // 上层：返回 → 去掉这一项
  await press(app, 'tab', 'tab', 'enter', 'shift+tab', 'enter')
  expect(said(app)).toBe('进快捷回复 返回')
  await app.wait(200)
  await press(app, 'tab', 'enter')
  expect(said(app)).toBe('进快捷回复 返回 进接待')
})

test('QueryTable：开着一行，再展开下面的另一行，焦点还在那一行的按钮上', async () => {
  const app = await start('expanded')
  for (let i = 0; i < 6 && !app.shows('id:body'); i++) await press(app, 'tab', 'enter')
  expect(app.texts('id:body')).toEqual(['T1 的明细'])
  await press(app, 'tab', 'enter')
  await app.wait(200)
  expect(app.texts('id:body')).toEqual(['T2 的明细'])
  await press(app, 'enter')
  expect(app.shows('id:body')).toBe(false)
})

for (const [kind, name] of [['button', 'Button'], ['icon', 'IconButton'], ['toolbar', 'ToolbarButton'], ['inline', 'InlineAction']] as const) {
  test(`${name}：按完自己变灰，再按没有反应，Tab 接着走到后面那颗；走开以后停不回来`, async () => {
    const app = await start(kind)
    await press(app, 'tab', 'tab', 'space', 'space')
    expect(said(app)).toBe('按')
    await press(app, 'tab', 'space')
    expect(said(app)).toBe('按 后')
    await press(app, 'shift+tab', 'space')
    expect(said(app)).toBe('按 后 前')
  })
}

test('删掉一行：焦点交给顶上来的那一行，删到最后一行交给上一行', async () => {
  const app = await start('remove')
  // 前 → 甲 → 乙
  await press(app, 'tab', 'tab', 'tab', 'space')
  expect(app.shows('id:remove-乙')).toBe(false)
  await press(app, 'space')
  expect(app.shows('id:remove-丙')).toBe(false)
  await press(app, 'space')
  expect(app.shows('id:remove-甲')).toBe(false)
})

test('LoadMore：全部加载完、按钮收走，焦点交给新加载出来的第一行', async () => {
  const app = await start('more')
  // 列表整个是一个停靠点，下一个就是「加载更多」
  await press(app, 'tab', 'tab', 'tab', 'space')
  await app.waitFor('text:第 5 条')
  await app.wait(200)
  expect(app.shows('id:more')).toBe(false)
  await press(app, 'enter')
  expect(said(app)).toBe('打开3')
})

test('PaneHeader：没有 PaneStack 时，返回钮和打开它的那颗互相交接', async () => {
  const app = await start('header')
  await press(app, 'tab', 'tab', 'enter', 'enter', 'enter')
  expect(said(app)).toBe('打开 返回 打开')
})

test('SelectMenu 带搜索：开着时按 Tab，收起后焦点回到触发器，再按一下走到后面那颗', async () => {
  const app = await start('select')
  // 无头测试的 Tab 不经过 keymap，只在真窗口里查：nsh test --target macos --headless
  const headless = await app.window('main').screenshot('.nsh/shots/select-tab.png').then(() => false, () => true)
  if (headless) return
  await press(app, 'tab', 'tab', 'enter')
  await app.waitFor('id:s-list-search')
  await app.wait(300)
  await press(app, 'tab')
  await app.wait(300)
  expect(app.shows('id:s-list-search')).toBe(false)
  await press(app, 'space')
  await app.waitFor('id:s-list-search')
  await app.wait(300)
  await press(app, 'escape')
  await app.wait(300)
  await press(app, 'tab', 'space')
  expect(said(app)).toBe('后')
})
