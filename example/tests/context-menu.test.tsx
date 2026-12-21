// covers: ContextMenuHost
// 右键菜单换成库菜单（ADR 0033）：锚在指针处、项与 DropdownMenu 同一套；右键里的删除在原处弹气泡确认
import { expect, open, test } from 'nsh/test'
import { chooseContextMenuItem, closeContextMenu, contextMenuEntries, rightClickMenu } from 'nacre-ui/testing'

const fixture = () => open('./fixtures/context-menu.tsx', { platform: 'macos', width: 600, height: 400 })

test('右键弹库菜单：假值跳过、禁用读得到、读屏名不带快捷键；Esc 收起，选了执行', async () => {
  const app = await fixture()
  await rightClickMenu(app, 'id:target')
  expect(contextMenuEntries(app)).toEqual([
    { label: '复制', disabled: false, checked: null },
    { label: '转接', disabled: true, checked: null },
    { label: '删除', disabled: false, checked: null },
  ])
  // 左上角贴着指针（目标正中）往右下展开
  const target = app.layout('id:target')!
  const first = app.layout('id:context-menu-item-0')!
  expect(first.x).toBeGreaterThanOrEqual(target.x + target.width / 2)
  expect(first.y).toBeGreaterThanOrEqual(target.y + target.height / 2)
  await app.wait(250)
  await app.screenshot('.nsh/shots/context-menu.png').catch(() => new Uint8Array())
  await closeContextMenu(app)
  expect(contextMenuEntries(app)).toBeNull()
  await rightClickMenu(app, 'id:target')
  await chooseContextMenuItem(app, '复制')
  expect(app.texts()).toContain('copy')
  expect(app.menu()).toBeNull()
})

test('右键里的删除：在右键位置弹气泡确认，取消不删、确认才删', async () => {
  const app = await fixture()
  await rightClickMenu(app, 'id:target')
  await chooseContextMenuItem(app, '删除')
  await app.waitFor('id:confirm')
  expect(app.shows('text:确认删除吗？')).toBe(true)
  await app.wait(250)
  await app.screenshot('.nsh/shots/context-confirm.png').catch(() => new Uint8Array())
  expect(app.dialogs().length).toBe(0)
  await app.press('id:confirm-cancel')
  await app.waitUntil(() => app.texts().includes('kept'))
  await rightClickMenu(app, 'id:target')
  await chooseContextMenuItem(app, '删除')
  await app.press('id:confirm-confirm')
  await app.waitUntil(() => app.texts().includes('deleted'))
})
