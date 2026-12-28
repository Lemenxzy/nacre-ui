// covers: ConfirmPopover, TouchComposer, MediaButton, Popover
import { expect, open, test } from 'nsh/test'

const fixture = (platform: 'macos' | 'ios' = 'macos') => open('./fixtures/busy-cancel.tsx', { platform, colorScheme: 'light', width: 420, height: 700 })

test('ConfirmPopover：等结果时锁住取消，再按确认不重跑；有结果后收起，能再问', async () => {
  const app = await fixture()
  await app.press('id:confirm-trigger')
  await app.waitFor('id:confirm')
  await app.press('id:confirm-confirm')
  expect(app.accessibility('id:confirm-confirm')?.busy).toBe(true)
  await app.press('id:confirm-confirm')
  expect(app.shows('text:删除 1 次')).toBe(true)
  expect(app.enabled('id:confirm-cancel')).toBe(false)
  await app.host.send('finish', null)
  await app.waitFor('id:confirm', { state: 'gone' })
  expect(app.shows('text:删除 1 次')).toBe(true)
  await app.press('id:confirm-trigger')
  await app.waitFor('id:confirm')
  expect(app.enabled('id:confirm-cancel')).toBe(true)
})

test('MediaButton loading：报忙，按下没有反应', async () => {
  const app = await fixture()
  expect(app.accessibility('id:media')?.busy).toBe(true)
  expect(app.enabled('id:media')).toBe(true)
  await app.press('id:media')
  expect(app.shows('text:按图 0 次')).toBe(true)
})

test('TouchComposer：保存中再按不重复提交，取消照常能用', async () => {
  const app = await fixture('ios')
  await app.waitFor('id:note-submit')
  await app.press('id:note-submit')
  await app.waitUntil(() => app.accessibility('id:note-submit')?.busy === true)
  await app.press('id:note-submit')
  expect(app.shows('text:发送 1 次，取消 0 次')).toBe(true)
  expect(app.enabled('id:note-cancel')).toBe(true)
  await app.press('id:note-cancel')
  await app.waitFor('text:发送 1 次，取消 1 次')
})

test('Popover：从里面最后一个控件按 Tab 出去就收起，焦点回到触发按钮', async () => {
  const app = await fixture()
  // 无头测试不把 Tab 送给浮层（nsh 0.11.0），只在真窗口里查：nsh test --target macos --headless
  const headless = await app.window('main').screenshot('.nsh/shots/popover-tab-out.png').then(() => false, () => true)
  if (headless) return
  const press = async (key: string) => { await app.keyboard.press(key); await app.wait(200) }
  await app.press('id:small-trigger')
  await app.waitFor('id:small')
  await app.wait(300)
  await press('tab')
  await press('tab')
  expect(app.shows('id:small')).toBe(true)
  await press('tab')
  await app.waitFor('id:small', { state: 'gone' })
  await press('space')
  await app.waitFor('id:small')
})
