import { expect, open, test } from 'nsh/test'

type App = Awaited<ReturnType<typeof open>>
const press = async (app: App, ...keys: string[]) => {
  for (const key of keys) {
    await app.keyboard.press(key)
    await app.wait(350)
  }
}
const start = async (name: string) => {
  const app = await open('./fixtures/focus-examples.tsx', { platform: 'macos', width: 760, height: 700, reducedMotion: true, storage: { case: name } })
  await app.waitFor('id:after')
  await app.wait(300)
  await press(app, 'tab')
  return app
}
const said = (app: App) => app.texts('id:did').join('')

for (const [name, row, restore] of [['ListActionRows', 'action-row-delete-', 'action-row-restore'], ['ListManage', 'manage-delete-', 'manage-restore']] as const) {
  test(`${name}：一路删到底，焦点每次交给顶上来的那一行，删完交给「恢复」`, async () => {
    const app = await start(name)
    const rows = () => (app.shows(`id:${restore}`) ? 0 : name === 'ListManage' ? [0, 1, 2].filter((i) => app.shows(`id:${row}${i}`)).length : ['有效会话', '本周差评'].filter((one) => app.shows(`id:${row}${one}`)).length)
    const first = rows()
    // 第一行自己（或「下移」）停一次，再到删除钮
    await press(app, 'tab', 'tab', 'space')
    expect(rows()).toBe(first - 1)
    await press(app, 'space', 'space')
    expect(app.shows(`id:${restore}`)).toBe(true)
    await press(app, 'space')
    expect(rows()).toBe(first)
    await press(app, 'space')
    expect(rows()).toBe(first - 1)
  })
}

test('ListSections：「加载更多」取完收走，焦点在新取来的第一条上', async () => {
  const app = await start('ListSections')
  await press(app, 'tab', 'tab', 'space')
  expect(app.shows('id:sections-more')).toBe(false)
  expect(app.shows('id:sections-m18')).toBe(true)
  await press(app, 'tab', 'space')
  expect(said(app)).toBe('后')
})

test('DisclosureActions：「清空」按完收走，焦点在这一组的标题上', async () => {
  const app = await start('DisclosureActions')
  await press(app, 'tab', 'tab', 'tab', 'space')
  expect(app.shows('id:group-ended-clear')).toBe(false)
  expect(app.accessibility('id:group-ended')?.expanded).toBe(true)
  await press(app, 'space')
  expect(app.accessibility('id:group-ended')?.expanded).toBe(false)
})

test('PaneHeaderPanel：查看全部、返回、关闭、重新打开互相交接', async () => {
  const app = await start('PaneHeaderPanel')
  await press(app, 'tab', 'space')
  expect(app.shows('id:demo-panel-return')).toBe(true)
  await press(app, 'space')
  expect(app.shows('id:demo-panel-all')).toBe(true)
  await press(app, 'tab', 'space')
  expect(app.shows('id:demo-panel-reopen')).toBe(true)
  await press(app, 'space')
  expect(app.shows('id:demo-panel-close')).toBe(true)
  await press(app, 'tab', 'space')
  expect(said(app)).toBe('后')
})

test('PaneHeaderBack：返回和打开工单互相交接', async () => {
  const app = await start('PaneHeaderBack')
  await press(app, 'tab', 'space')
  expect(app.shows('id:demo-back-open')).toBe(true)
  await press(app, 'space')
  expect(app.shows('id:demo-back-open')).toBe(false)
  await press(app, 'space', 'tab', 'space')
  expect(said(app)).toBe('后')
})

test('FloatingDocked：按「稍后」收起，焦点回到打开它的按钮', async () => {
  const app = await start('FloatingDocked')
  await press(app, 'tab', 'space')
  expect(app.shows('id:demo-float-dock')).toBe(true)
  await press(app, 'tab', 'tab', 'space')
  if (app.shows('id:demo-float-dock')) await press(app, 'tab', 'space')
  expect(app.shows('id:demo-float-dock')).toBe(false)
  await press(app, 'space')
  expect(app.shows('id:demo-float-dock')).toBe(true)
})
