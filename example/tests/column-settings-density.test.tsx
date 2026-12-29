// covers: ColumnSettingsButton
import { expect, open, test } from './app'

const isOn = (node: { selected?: boolean; checked?: string | null } | null) => node?.selected === true || node?.checked === 'true'

test('ColumnSettings 行高：旧值 dense 读入显示为「紧凑」；切换只回调规范值 default / compact', async () => {
  const app = await open('./fixtures/column-settings-density.tsx', { platform: 'macos', width: 600, height: 600 })
  await app.press('id:column-settings')
  await app.waitFor('id:column-settings-density')
  expect(isOn(app.accessibility('id:column-settings-density-compact'))).toBe(true)
  expect(isOn(app.accessibility('id:column-settings-density-default'))).toBe(false)
  await app.press('id:column-settings-density-default')
  await app.waitFor('text:收到：default')
  await app.press('id:column-settings-density-compact')
  await app.waitFor('text:收到：default,compact')
  expect(isOn(app.accessibility('id:column-settings-density-compact'))).toBe(true)
})
