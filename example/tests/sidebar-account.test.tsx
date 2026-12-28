// covers: SidebarAccount
import { expect, open, test } from 'nsh/test'

const size = { platform: 'macos', width: 640, height: 480 } as const
const MENU = 'id:account-menu'

test('SidebarAccount：点入口弹出账号菜单，选「挂起」后状态跟着变；Esc 收起，焦点回到入口', async () => {
  const app = await open('./fixtures/sidebar-account.tsx', size)
  await app.press('id:account')
  await app.waitFor(MENU)
  expect(app.accessibility('id:account')?.expanded).toBe(true)
  await app.press(`${MENU} >> label:挂起`)
  await app.waitFor('text:away')
  await app.waitFor(MENU, { state: 'gone' })
  await app.keyboard.press('enter')
  await app.waitFor(MENU)
  await app.keyboard.press('escape')
  await app.waitFor(MENU, { state: 'gone' })
  await app.keyboard.press('space')
  await app.waitFor(MENU)
  await app.press('id:account-close')
  await app.waitFor(MENU, { state: 'gone' })
})

test('SidebarAccount：侧栏放在哪，菜单都从这一行长出来，底行的头像压在原来的头像上', async () => {
  const app = await open('./fixtures/sidebar-account.tsx', size)
  const center = (id: string) => {
    const box = app.layout(id)!
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }
  for (const variant of ['default', 'collapsed', 'rail']) {
    await app.press(`id:as-${variant}`)
    await app.waitUntil(() => app.shows('id:row-avatar'))
    await app.wait(400)
    const row = center('id:row-avatar')
    await app.press('id:account')
    await app.waitFor(MENU)
    const menu = center('id:menu-avatar')
    expect(Math.abs(menu.x - row.x)).toBeLessThan(0.51)
    expect(Math.abs(menu.y - row.y)).toBeLessThan(0.51)
    await app.keyboard.press('escape')
    await app.waitFor(MENU, { state: 'gone' })
  }
})
