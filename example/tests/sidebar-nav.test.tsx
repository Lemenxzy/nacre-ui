// 侧栏的方向键（SidebarItem arrowActivates / navGroup）与收起后的角标；组件覆盖登记在 sidebar-account.test.tsx
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('侧栏 ↑↓：点过一项后方向键按显示顺序切页，Home / End 到首尾，到头停住', async () => {
  const app = await openPage('button')
  await app.press('id:gallery-go-button')
  await app.keyboard.press('down')
  await app.waitFor('id:gallery-page-icon-button')
  await app.keyboard.press('up')
  await app.waitFor('id:gallery-page-button')
  // 跨分组：按钮之前是「基础」的最后一页
  await app.keyboard.press('up')
  await app.waitFor('id:gallery-page-motion')
  await app.keyboard.press('end')
  await app.waitFor('id:gallery-page-composer')
  await app.keyboard.press('down')
  await app.wait(200)
  expect(app.shows('id:gallery-page-composer')).toBe(true)
  await app.keyboard.press('home')
  await app.waitFor('id:gallery-page-intro')
})

test('侧栏 ↑↓：搜索过滤后只在剩下的项之间走；焦点不在侧栏时不接管方向键', async () => {
  const app = await openPage('button')
  await app.type('id:gallery-nav-search', 'chat')
  await app.waitFor('id:gallery-go-chat-message')
  await app.press('id:gallery-go-chat-message')
  await app.keyboard.press('down')
  await app.waitFor('id:gallery-page-chat-reply')
  // 焦点回到搜索框（再敲一个空格，过滤去首尾空白、结果不变）：↓ 归输入框，不切页
  await app.type('id:gallery-nav-search', ' ')
  await app.keyboard.press('down')
  await app.wait(200)
  expect(app.shows('id:gallery-page-chat-reply')).toBe(true)
})

test('侧栏 ↑↓：按住连按时焦点立刻跟着走，停下后只切一次页', async () => {
  const app = await openPage('button')
  await app.press('id:gallery-go-button')
  const t0 = Date.now()
  for (let i = 0; i < 7; i++) await app.keyboard.press('down')
  const typed = Date.now() - t0
  // 图标钮、工具栏按钮、命令面板，然后跨组到输入框、固定文字、搜索框、表单字段。
  await app.waitFor('id:gallery-page-field')
  console.log(`KEYS 7 presses ${typed}ms, settled ${Date.now() - t0}ms`)
  expect(app.shows('id:gallery-page-search-field')).toBe(false)
})

test('图标栏：6pt 未读点让开图形，整格都可点，读屏保留条数', async () => {
  const app = await openPage('sidebar')
  await app.waitFor('id:demo-rail-badge')
  const dot = app.layout('id:demo-rail-badge')!
  const item = app.layout('id:demo-rail-chat')!
  expect([item.width, item.height]).toEqual([36, 36])
  expect([dot.width, dot.height]).toEqual([6, 6])
  // 圆点中心对齐图形框的右上角，留出与选中底的间距。
  expect(dot.x + dot.width / 2 - item.x).toBe(28)
  expect(dot.y + dot.height / 2 - item.y).toBe(8)
  expect(app.accessibility('id:demo-rail-badge')?.label).toBe('3 条未读')
})

test('Sidebar collapsed：收成一列图标，宽 48，项照样能点，名字在读屏名里；再点展开回到原宽', async () => {
  const app = await openPage('sidebar')
  await app.waitFor('id:demo-collapsible')
  const wide = app.layout('id:demo-collapsible')!.width
  expect(wide).toBeGreaterThan(200)
  await app.press('id:demo-collapsible-toggle')
  await app.waitUntil(() => app.layout('id:demo-collapsible')?.width === 48)
  expect(app.accessibility('id:demo-collapsible-sound')?.label).toBe('声音提醒')
  await app.press('id:demo-collapsible-sound')
  expect(app.accessibility('id:demo-collapsible-toggle')?.label).toBe('展开导航')
  await app.press('id:demo-collapsible-toggle')
  await app.waitUntil(() => app.layout('id:demo-collapsible')?.width === wide)
})

test('SidebarItem 当前项：selected 与已弃用的 active 一样铺选中底，两者都给时以 selected 为准；字重和别的项一样', async () => {
  const app = await open('./fixtures/sidebar-selected.tsx', { platform: 'macos', width: 320, height: 280 })
  // 当前项已经铺着选中底，指针停上去不再叠悬停底
  const current: boolean[] = []
  for (const id of ['item-selected', 'item-legacy', 'item-plain', 'item-override']) {
    const rest = app.viewStyle(`id:${id}`)?.backgroundColor
    await app.hover(`id:${id}`)
    await app.wait(200)
    current.push(app.viewStyle(`id:${id}`)?.backgroundColor === rest)
  }
  expect(current).toEqual([true, true, false, false])
  const weight = app.spanStyle('text:通知').fontWeight
  for (const text of ['会话', '资料', '档案']) expect(app.spanStyle(`text:${text}`).fontWeight).toBe(weight)
  // 读屏：都是以 label 为名的 button，不报 selected（当前项走 accessibilityState.current='page'；
  // nsh/test 的读屏节点还读不到 current，FINDINGS 151，上游补上后改断言 current）
  for (const [id, name] of [['item-selected', '会话'], ['item-legacy', '资料'], ['item-override', '档案']] as const) {
    const node = app.accessibility(`id:${id}`)
    expect(node?.role).toBe('button')
    expect(node?.name).toBe(name)
    expect(node?.selected).toBe(false)
  }
})

test('SidebarItem 弹层触发器展开：只报 expanded、不当成当前项；鼠标停在上面时按下底不被悬停底盖掉', async () => {
  const app = await open('./fixtures/sidebar-selected.tsx', { platform: 'macos', width: 320, height: 280 })
  const node = app.accessibility('id:item-expanded')
  expect(node?.expanded).toBe(true)
  expect(node?.selected).toBe(false)
  // 按下底与当前项的选中底同为 chrome-press；悬停底（chrome-hover）从普通项上量
  const press = app.viewStyle('id:item-selected-selection')?.backgroundColor
  await app.hover('id:item-plain')
  const hover = app.viewStyle('id:item-plain')?.backgroundColor
  expect(hover).not.toBe(press)
  await app.hover('id:item-expanded')
  expect(app.viewStyle('id:item-expanded')?.backgroundColor).toBe(press)
})

test('SidebarItem accessibilityLabel：给了就作读屏名，行上仍只显示 label', async () => {
  const app = await openPage('sidebar')
  await app.waitFor('id:sidebar-result-nickname')
  expect(app.accessibility('id:sidebar-result-nickname')?.label).toBe('昵称，个人资料')
  expect(app.shows('id:sidebar-result-nickname-label >> text:昵称')).toBe(true)
})

test('侧栏的 Tab：一组导航项只停一次，停在当前页；夹在中间的组标题自己停一次，再按就走出侧栏', async () => {
  const app = await open('./fixtures/sidebar-stops.tsx', { platform: 'macos', width: 360, height: 420 })
  const walk = async (key: string, expected: string) => {
    await app.keyboard.press(key)
    await app.waitFor(`text:at ${expected}`)
  }
  await walk('tab', 'before')
  // 当前页在组标题后面：不越过组标题，停在前一组的第一项
  await walk('tab', 'a1')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('id:b1', { state: 'gone' })
  await app.keyboard.press('enter')
  await app.waitFor('id:b1')
  await walk('tab', 'b2')
  await walk('tab', 'after')
  await walk('shift+tab', 'b2')
  // 方向键走到别的项之后，Tab 照样一步走出
  await walk('up', 'b1')
  await walk('tab', 'after')
})

test('侧栏：焦点已经在一项上时，代码仍能把焦点送到别的项', async () => {
  const app = await open('./fixtures/sidebar-stops.tsx', { platform: 'macos', width: 360, height: 420 })
  await app.press('id:a1')
  await app.waitFor('text:at a1')
  await app.keyboard.press('right')
  await app.waitFor('text:at b1')
  await app.keyboard.press('enter')
  await app.waitFor('text:page b1')
})
