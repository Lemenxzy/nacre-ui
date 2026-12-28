// covers: CallPanelHeader
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre-ui/testing'

test('来电与拨号表头沿用弹框底色，拨号表头的关闭按钮能关掉面板', async () => {
  const app = await openPage('call-panel-header')
  await app.waitFor('id:demo-incoming-header')
  // 桌面定高：没有操作 40、有操作 48（两行字也在这个高里；手机字阶大才按内容撑高，touch-alignment 25）
  expect(app.layout('id:demo-plain-header')?.height).toBe(40)
  expect(app.layout('id:demo-dialer-header')?.height).toBe(48)
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    expect(app.viewStyle('id:demo-incoming-header')?.backgroundColor ?? null).toBe(null)
    await shot(app, `.nsh/shots/gallery-call-panel-header-${scheme}.png`)
  }
  await app.press('id:demo-dialer-close')
  await app.waitFor('text:打开拨号盘')
})

test('热线名很长时让出位置，标题仍看得见', async () => {
  const app = await openPage('call-panel-header')
  await app.waitFor('id:demo-long-header')
  const header = app.layout('id:demo-long-header')!
  const title = app.layout('id:demo-long-header >> text:来电呼入')!
  const meta = app.layout('id:demo-long-header >> text:香港新客开户与入金咨询热线')!
  expect(title.width).toBeGreaterThan(50)
  expect(meta.x).toBeGreaterThanOrEqual(title.x + title.width)
  expect(meta.x + meta.width).toBeLessThanOrEqual(header.x + header.width)
})
