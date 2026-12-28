import { expect, open, test } from 'nsh/test'

// 加载中的按钮不设 disabled（焦点要留在上面），浮层照样收得到那一下按下：忙的时候不能展开，忙完照常
test('触发器加载中：Popover、DropdownMenu 不展开，ConfirmPopover 不重复执行', async () => {
  const app = await open('./fixtures/overlay-trigger-loading.tsx', { platform: 'macos', width: 360, height: 360 })
  await app.press('id:confirm')
  await app.waitFor('text:runs=1')

  await app.press('id:toggle')
  await app.waitUntil(() => app.accessibility('id:popover')?.busy === true)
  await app.press('id:popover')
  await app.press('id:menu')
  await app.press('id:confirm')
  await app.keyboard.press('enter')
  await app.wait(80)
  expect(app.shows('text:气泡内容')).toBe(false)
  expect(app.shows('text:归档')).toBe(false)
  expect(app.texts()).toContain('runs=1')

  await app.press('id:toggle')
  await app.waitUntil(() => app.accessibility('id:popover')?.busy === false)
  await app.press('id:popover')
  await app.waitFor('text:气泡内容')
  await app.keyboard.press('escape')
  await app.waitUntil(() => !app.shows('text:气泡内容'))
  await app.press('id:menu')
  await app.waitFor('text:归档')
})
