// covers: FormRow, Field
// 手机上设置行（flex 横排）：控件放得下就和标签左右排；放不下（宽输入框）改成标签在上、控件在下，标签与错误不被挤成一两个字一行
import { expect, open, test } from './app'

test('手机 FormRow：开关与标签同一行；宽输入框放不下时标签在上，错误在输入框下面', async () => {
  const app = await open('./fixtures/touch-form-row.tsx', { platform: 'ios', width: 360, height: 640, colorScheme: 'light' })
  await app.waitFor('id:nickname')
  const label = app.layout('id:row-switch >> text:声音提醒')!
  const toggle = app.layout('id:switch')!
  expect(Math.abs((toggle.y + toggle.height / 2) - (label.y + label.height / 2))).toBeLessThan(4)
  const nick = app.layout('id:row-wide >> text:昵称')!
  const field = app.layout('id:nickname')!
  const error = app.layout('id:row-wide-error')!
  expect(field.y).toBeGreaterThan(nick.y + nick.height - 1)
  expect(error.y).toBeGreaterThan(field.y + field.height - 1)
  // 标签与错误各占一行，不竖着断行
  expect(nick.height).toBeLessThan(30)
  expect(error.height).toBeLessThan(30)
})

