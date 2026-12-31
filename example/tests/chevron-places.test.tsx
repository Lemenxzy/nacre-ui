// covers: SidebarGroup, GrowMenu, FilterBar, TreeEditor, Chevron
import { expect, open, test } from './app'

const start = async (place: string, target: string, platform: 'macos' | 'ios' = 'macos') => {
  // 桌面子菜单从旁边弹出，触控菜单才在原地展开
  const app = await open('./fixtures/chevron-places.tsx', { platform, width: place === 'menu' ? 520 : 360, height: 520, host: { params: { place } }, clock: {} })
  await app.waitFor(target)
  app.clock!.pause()
  const check = (expanded: boolean, name: string, angles = '静止') => {
    expect(app.accessibility(target)?.expanded).toBe(expanded)
    expect(app.accessibility(target)?.name).toBe(name)
    expect(app.texts('id:icons')).toEqual([place === 'more' ? 'chevron-down' : 'chevron-right'])
    expect(app.texts('id:angles')).toEqual([angles])
  }
  const turn = async (expanded: boolean, name: string, angles: string) => {
    await app.press(target)
    check(expanded, name, angles)
    await app.clock!.runFor(400)
    check(expanded, name, angles)
  }
  return { app, check, turn }
}

test('侧栏分组：原来的右箭头转向下，收起转回来', async () => {
  const { app, check, turn } = await start('sidebar', 'id:group-toggle')
  check(false, '会话')
  await turn(true, '会话', '90')
  expect(app.shows('text:待回复')).toBe(true)
  await turn(false, '会话', '90 0')
  expect(app.shows('text:待回复')).toBe(false)
})

test('菜单原地展开：箭头转向下，再按转回去', async () => {
  const { app, check, turn } = await start('menu', 'id:menu >> label:分配', 'ios')
  check(false, '分配')
  await turn(true, '分配', '90')
  expect(app.shows('text:客服')).toBe(true)
  await turn(false, '分配', '90 0')
  expect(app.shows('text:客服')).toBe(false)
})

test('桌面子菜单从侧边弹出：父行报展开，箭头仍指向右边', async () => {
  const target = 'id:menu >> label:分配'
  const { app, check } = await start('menu', target)
  check(false, '分配')
  await app.press(target)
  await app.clock!.runFor(400)
  expect(app.shows('id:menu-submenu >> text:客服')).toBe(true)
  check(true, '分配')
  await app.keyboard.press('escape')
  await app.clock!.runFor(400)
  check(false, '分配')
})

test('筛选条：更多的下箭头转半圈，收起再转回来', async () => {
  const { app, check, turn } = await start('more', 'id:filter-more')
  const name = app.texts('id:filter-more')[0]!
  expect(name.startsWith('更多 ')).toBe(true)
  check(false, name)
  await turn(true, '收起', '180')
  expect(app.shows('id:filter-chip-4')).toBe(true)
  await turn(false, name, '180 0')
  expect(app.shows('id:filter-chip-4')).toBe(false)
})

test('筛选树：打开时已经展开，收起转向右，再展开转向下', async () => {
  const { app, check, turn } = await start('tree', 'id:filter-tree-fold-cs')
  check(true, '收起 客服')
  await turn(false, '展开 客服', '0')
  expect(app.shows('id:filter-tree-hk')).toBe(false)
  await turn(true, '收起 客服', '0 90')
  expect(app.shows('id:filter-tree-hk')).toBe(true)
})
