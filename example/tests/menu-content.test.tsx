// covers: MenuContent
import { expect, test } from 'nsh/test'
import { checkedOf, openPage } from './gallery'
import { shot } from 'nacre-ui/testing'

test('MenuContent：组标题、项、禁用、危险项都在；选一项回调 onSelect 并收起，焦点回到触发器', async () => {
  const app = await openPage('dropdown-menu')
  await app.waitFor('id:example-MenuContentUsage')
  await app.press('id:demo-menuc-trigger')
  await app.waitFor('id:demo-menuc')
  for (const text of ['会话', '标记待处理', '⌘P', '转接…', '导出记录…（无权限）', '结束会话']) expect(app.texts()).toContain(text)
  expect(app.accessibility('id:demo-menuc')?.role).toBe('menu')
  expect(app.accessibility('id:demo-menuc-item-1')?.role).toBe('menuitem')
  // 不能打勾的动作不报勾选状态，免得被念成「未勾选」
  expect(checkedOf(app, 'id:demo-menuc-item-1')).toBe(null)
  expect(app.accessibility('id:demo-menuc-item-3')?.disabled).toBe(true)
  expect(app.accessibility('id:demo-menuc-end')?.role).toBe('menuitem')
  expect(app.shows('id:demo-menuc-item-5')).toBe(false)
  await app.press('id:demo-menuc-item-2')
  await app.waitFor('id:demo-menuc', { state: 'gone' })
  expect(app.texts()).toContain('上次选择：转接…')
  await app.wait(200)
  // 焦点回到触发器：空格再打开
  await app.keyboard.press('space')
  await app.waitFor('id:demo-menuc')
})

/** 打开 Usage 示例的菜单，按一串键再回车，返回「上次选择」 */
async function chooseByKeys(app: Awaited<ReturnType<typeof openPage>>, keys: string[], prefix = '上次选择：') {
  await app.press('id:demo-menuc-trigger')
  await app.waitFor('id:demo-menuc')
  await app.wait(150)
  for (const key of keys) await app.keyboard.press(key)
  await app.keyboard.press('return')
  await app.waitFor('id:demo-menuc', { state: 'gone' })
  await app.wait(150)
  return app.texts().find((t) => t.startsWith(prefix))?.slice(prefix.length)
}

test('MenuContent：点开时没有当前行，↓ 从第一行起，跳过禁用行并回绕，End / Home 到首尾，Return 选中', async () => {
  const app = await openPage('dropdown-menu')
  await app.waitFor('id:example-MenuContentUsage')
  await app.press('id:demo-menuc-trigger')
  await app.waitFor('id:demo-menuc')
  await app.wait(150)
  const fill = (index: number) => app.viewStyle(`id:demo-menuc-item-${index}`)?.backgroundColor
  expect(fill(1)).toBe(undefined)
  await app.keyboard.press('down')
  await app.waitUntil(() => fill(1) !== undefined)
  await shot(app, '.nsh/shots/menu-content-light.png')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-menuc', { state: 'gone' })
  await app.wait(150)
  // 用键盘打开：一打开就亮第一行
  await app.keyboard.press('space')
  await app.waitUntil(() => fill(1) !== undefined)
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-menuc', { state: 'gone' })
  await app.wait(150)
  // 导出记录禁用：第三下 ↓ 跳过它落在结束会话
  expect(await chooseByKeys(app, ['down', 'down', 'down'])).toBe('结束会话')
  // 第四下回绕到第一行
  expect(await chooseByKeys(app, ['down', 'down', 'down', 'down'])).toBe('标记待处理')
  // 没有当前行时 ↑ 从末行起
  expect(await chooseByKeys(app, ['up'])).toBe('结束会话')
  expect(await chooseByKeys(app, ['end', 'home'])).toBe('标记待处理')
  expect(await chooseByKeys(app, ['end'])).toBe('结束会话')
})

test('MenuContent：字母按标签前缀跳行，跳过禁用行（英文界面）', async () => {
  const app = await openPage('dropdown-menu')
  await app.press('id:gallery-locale-list')
  await app.press('text:English')
  await app.waitFor('id:example-MenuContentUsage')
  await app.waitFor('text:Last chosen: --')
  expect(await chooseByKeys(app, ['t'], 'Last chosen: ')).toBe('Transfer…')
  // e 开头的 Export history 禁用：落在 End chat
  expect(await chooseByKeys(app, ['e'], 'Last chosen: ')).toBe('End chat')
  // 连打拼前缀
  expect(await chooseByKeys(app, ['m', 'a'], 'Last chosen: ')).toBe('Mark as pending')
})

test('MenuContent：closeOnSelect={false} 选了不收、只换勾；勾在行尾，读屏读 checked；Esc 收起', async () => {
  const app = await openPage('dropdown-menu')
  await app.waitFor('id:example-MenuContentCheckable')
  await app.press('id:demo-menuc-theme-trigger')
  await app.waitFor('id:demo-menuc-theme')
  expect(app.accessibility('id:demo-menuc-theme-item-0')?.role).toBe('menuitemcheckbox')
  expect(checkedOf(app, 'id:demo-menuc-theme-item-0')).toBe('true')
  await app.press('id:demo-menuc-theme-item-2')
  expect(app.shows('id:demo-menuc-theme')).toBe(true)
  await app.waitUntil(() => checkedOf(app, 'id:demo-menuc-theme-item-2') === 'true')
  expect(checkedOf(app, 'id:demo-menuc-theme-item-0')).toBe('false')
  await app.press('id:demo-menuc-theme-item-6')
  expect(app.shows('id:demo-menuc-theme')).toBe(true)
  expect(checkedOf(app, 'id:demo-menuc-theme-item-6')).toBe('true')
  await app.wait(200)
  await app.setColorScheme('dark')
  await app.wait(200)
  await shot(app, '.nsh/shots/menu-content-dark.png')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-menuc-theme', { state: 'gone' })
})

test('MenuContent：value 命中的项打勾；选完默认收起', async () => {
  const app = await openPage('dropdown-menu')
  await app.waitFor('id:example-MenuContentValue')
  await app.press('id:demo-menuc-sort-trigger')
  await app.waitFor('id:demo-menuc-sort')
  expect(checkedOf(app, 'id:demo-menuc-sort-item-0')).toBe('true')
  await app.press('id:demo-menuc-sort-item-2')
  await app.waitFor('id:demo-menuc-sort', { state: 'gone' })
  await app.press('id:demo-menuc-sort-trigger')
  await app.waitFor('id:demo-menuc-sort')
  expect(checkedOf(app, 'id:demo-menuc-sort-item-2')).toBe('true')
  expect(checkedOf(app, 'id:demo-menuc-sort-item-0')).toBe('false')
})

test('MenuContent 当前行：指针移到的行显示淡底；方向键移走后，指针停着的旧行不留第二条高亮', async () => {
  const app = await openPage('dropdown-menu')
  await app.waitFor('id:example-MenuContentUsage')
  await app.press('id:demo-menuc-trigger')
  await app.waitFor('id:demo-menuc')
  await app.wait(150)
  const bg = (i: number) => app.viewStyle(`id:demo-menuc-item-${i}`)?.backgroundColor ?? null
  const plain = bg(2)
  await app.hover('id:demo-menuc-item-1')
  await app.waitUntil(() => bg(1) !== plain)
  const current = bg(1)
  await shot(app, '.nsh/shots/menu-current-light.png')
  await app.setColorScheme('dark')
  await app.wait(150)
  await shot(app, '.nsh/shots/menu-current-dark.png')
  await app.setColorScheme('light')
  await app.wait(150)
  await app.keyboard.press('down')
  await app.waitUntil(() => bg(2) === current)
  expect(bg(1)).toBe(plain)
  // 禁用行（item-3）指针压上去也不高亮
  await app.hover('id:demo-menuc-item-3')
  await app.wait(100)
  expect(bg(3)).not.toBe(current)
})
