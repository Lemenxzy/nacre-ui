// TitleSelect 的边界（fixtures/title-select.tsx）：16 号英文标题的行高、当前值不在选项里时的留宽
import { expect, open, test } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const openFixture = () => open('./fixtures/title-select.tsx', { platform: 'macos', colorScheme: 'light', width: 600, height: 300 })

test('panel 档标题文字自己按 16 号拿 24 行高：不是被按钮 12 号字的 16 行高夹住（真窗口里英文 g、y 的下伸部会被裁）', async () => {
  const app = await openFixture()
  await app.waitFor('id:ts-title-label')
  // 无头布局不按外层行高夹文字，套一层 16 号 Text 的写法照样量到 24；只有真窗口（--target macos）量得出被夹成 16
  if (!(await realPlatform(app))) return
  expect(app.layout('id:ts-title-label')!.height).toBe(24)
})

test('当前值暂时不在选项里（选项还在加载）：标题留宽不丢，计数不往左挪', async () => {
  const app = await openFixture()
  await app.waitFor('id:ts-detail')
  const before = app.layout('id:ts-detail')!.x
  await app.press('id:ts-unknown')
  await app.wait(100)
  expect(app.layout('id:ts-detail')!.x).toBe(before)
})
