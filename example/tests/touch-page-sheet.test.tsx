// covers: TouchPageSheet
import { expect, open, test } from 'nsh/test'

for (const platform of ['ios', 'android'] as const) {
  test(`${platform}：表单弹层没填内容时完成不可点，填了完成交值并收起`, async () => {
    const app = await open('./fixtures/touch-page-sheet.tsx', { colorScheme: 'light', platform })
    await app.press('id:open-note')
    await app.waitFor('id:note-input')
    await expect(app.press('id:note-done')).rejects.toMatchObject({ code: 'ERR_NSH_TEST_DISABLED' })
    await app.type('id:note-input', '明天回电')
    await app.press('id:note-done')
    await app.waitFor('id:note-input', { state: 'gone' })
    expect(app.texts()).toContain('明天回电')
  })

  test(`${platform}：取消收起弹层，不交值`, async () => {
    const app = await open('./fixtures/touch-page-sheet.tsx', { colorScheme: 'light', platform })
    await app.press('id:open-note')
    await app.waitFor('id:note-input')
    await app.type('id:note-input', '草稿')
    await app.press('id:note-cancel')
    await app.waitFor('id:note-input', { state: 'gone' })
    expect(app.texts()).not.toContain('草稿')
  })
}

for (const platform of ['ios', 'android'] as const) {
  test(`${platform}：弹层里推入下一页，返回回到根页`, async () => {
    const app = await open('./fixtures/touch-page-sheet-pages.tsx', { colorScheme: 'light', platform })
    await app.press('id:open-sheet')
    await app.press('id:push-detail')
    await app.waitFor('id:detail-body')
    await app.back()
    await app.waitFor('id:detail-body', { state: 'gone' })
    await app.waitFor('id:push-detail')
  })
}

// 推入页的底色只铺内容区：顶栏留在弹层底色上，和抓手一截连成一片，否则顶部会断成两色（安卓客户资料的备注页）
test('android：推入页有自己的底色时，抓手一截和顶栏仍是弹层底色', async () => {
  const app = await open('./fixtures/touch-page-sheet-pages.tsx', { colorScheme: 'light', platform: 'android' })
  await app.press('id:open-sheet')
  await app.waitFor('id:push-detail')
  // NSH Sheet 的面板没有 testID：按「只有上面两角是圆角」在视图里找
  const panelId = Array.from({ length: 80 }, (_, i) => `view:${i}`).find((id) => {
    const radii = app.viewStyle(id)?.cornerRadii
    return !!radii && radii[0]! > 0 && radii[2] === 0
  })
  expect(panelId).toBeTruthy()
  const panel = () => app.viewStyle(panelId!)?.backgroundColor
  const root = panel()
  expect(root).toBeTruthy()
  await app.press('id:push-detail')
  await app.waitFor('id:detail-body')
  expect(panel()).toBe(app.viewStyle('id:page-detail')?.backgroundColor)
  expect(panel()).toBe(root)
  await app.back()
  await app.waitFor('id:detail-body', { state: 'gone' })
  expect(panel()).toBe(root)
})
