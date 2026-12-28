// covers: PresenceDot, Badge, Card, ListRow, Sidebar, PaneStack, Dialog
import { expect, open, test } from 'nsh/test'

/** 外圈以前写死一个颜色，只有图标栏上对得上；放到卡片、对话框上就是一圈灰晕 */
test('状态点的外圈和它压着的那块面同色', async () => {
  const app = await open('./fixtures/surface-dots.tsx', { width: 480, height: 700, platform: 'macos', colorScheme: 'dark' })
  await app.waitFor('id:on-pane')
  for (const scheme of ['dark', 'light'] as const) {
    await app.setColorScheme(scheme)
    const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor
    expect(fill('ref-card')).toBeTruthy()
    expect(fill('on-page-ring')).toBe(fill('ref-background'))
    expect(fill('on-card-ring')).toBe(fill('ref-card'))
    expect(fill('badge-on-card-ring')).toBe(fill('ref-card'))
    expect(fill('on-rail-ring')).toBe(fill('ref-chrome'))
    expect(fill('on-pane-ring')).toBe(fill('ref-popover'))
    // 应用给了壳的底：只改直接压在壳上的那一圈，壳上的卡片里照旧
    expect(fill('on-changing-rail-ring')).toBe(fill('ref-chrome'))
    await app.press('id:raise')
    expect(fill('on-changing-rail-ring')).toBe(fill('ref-error'))
    expect(fill('on-rail-card-ring')).toBe(fill('ref-card'))
    expect(fill('on-rail-ring')).toBe(fill('ref-chrome'))
    await app.press('id:raise')
    expect(fill('on-page-fill')).toBe(fill('ref-error'))
  }
  await app.press('id:open-dialog')
  await app.waitFor('id:on-dialog')
  expect(app.viewStyle('id:on-dialog-ring')?.backgroundColor).toBe(app.viewStyle('id:ref-popover')?.backgroundColor)
})

/** 会话列表里选中的那一行：底已经变灰，点外面还留着一圈白 */
test('列表行悬停、选中时，头像上状态点的外圈跟着行的底变', async () => {
  const app = await open('./fixtures/row-dots.tsx', { width: 480, height: 400, platform: 'macos', colorScheme: 'light' })
  await app.waitFor('id:row-c')
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor
  const same = (row: string) => {
    expect(fill(`dot-${row}-ring-state`)).toEqual(fill(`row-${row}-fill`))
    expect(fill(`badge-${row}-ring-state`)).toEqual(fill(`row-${row}-fill`))
  }
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    await app.press('id:row-b')
    await app.hover('id:row-a')
    await app.wait(400)
    const [hovered, selected, rest] = [fill('row-a-fill'), fill('row-b-fill'), fill('row-c-fill')]
    expect(new Set([hovered, selected, rest]).size).toBe(3)
    for (const row of ['a', 'b', 'c']) same(row)
    await app.hover('id:row-c')
    await app.wait(400)
    expect(fill('row-c-fill')).toEqual(hovered)
    for (const row of ['a', 'c']) same(row)
    await app.press('id:row-a')
    await app.wait(400)
    for (const row of ['a', 'b']) same(row)
  }
  // 行里弹出的浮层是另一块面，不带行的底
  await app.press('id:row-b')
  await app.press('id:open-details')
  await app.waitFor('id:dot-in-popover')
  expect(app.shows('id:dot-in-popover-ring')).toBe(true)
  expect(app.shows('id:dot-in-popover-ring-state')).toBe(false)
})
