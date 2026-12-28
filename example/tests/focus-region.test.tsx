// covers: FocusRegion
// 焦点区域的入口与保活：图标页签（focusRef）、表格（focusRef）做入口；保活隐藏的页面里同名的区域不参与 F6
import { expect, open, test } from 'nsh/test'

async function openFixture() {
  const app = await open('./fixtures/focus-regions.tsx', { platform: 'macos', width: 700, height: 500 })
  await app.waitFor('id:tabs-one')
  return app
}

type FixtureApp = Awaited<ReturnType<typeof openFixture>>
const state = (app: FixtureApp) => app.texts().find((text) => text.startsWith('tab:')) ?? ''

test('首个焦点区域卸载后，F6 和 Shift+F6 仍在剩下的区域间切换', async () => {
  const app = await open('./fixtures/focus-region-switch.tsx', { platform: 'macos', width: 480, height: 360 })
  await app.waitFor('id:first')
  await app.press('id:next')
  await app.waitFor('id:second')
  await app.press('id:next')
  await app.waitFor('id:first', { state: 'gone' })
  await app.keyboard.press('f6')
  await app.keyboard.press('x')
  await app.waitUntil(() => app.value('id:second') === 'x')
  await app.keyboard.press('shift+f6')
  await app.keyboard.press('y')
  await app.waitUntil(() => app.value('id:third') === 'y')
})

test('F6 依次落在页签的当前项、激活页面的入口、表格（没有当前行时第一行），到头回绕；Shift+F6 回退', async () => {
  const app = await openFixture()
  await app.keyboard.press('f6')
  await app.keyboard.press('right')
  await app.waitUntil(() => state(app).startsWith('tab:two'))

  await app.keyboard.press('f6')
  await app.keyboard.press('enter')
  await app.waitUntil(() => state(app).endsWith('body-a'))

  // 搜索框：直接打字
  await app.keyboard.press('f6')
  await app.keyboard.press('x')
  await app.waitUntil(() => app.value('id:search') === 'x')

  // 表格（从输入框进来）默认只在焦点在表里时收 ↑↓⏎：能换行、打开，说明焦点真的进了表格
  await app.keyboard.press('f6')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitUntil(() => state(app).endsWith('open-陈子安'))
  expect(app.value('id:search')).toBe('x')

  // 回绕到页签：落在当前项「二」，→ 到「三」
  await app.keyboard.press('f6')
  await app.keyboard.press('right')
  await app.waitUntil(() => state(app).startsWith('tab:three'))

  // Shift+F6 从页签回绕到表格（表格还记着当前行：第二行）
  await app.keyboard.press('shift+f6')
  await app.keyboard.press('up')
  await app.keyboard.press('enter')
  await app.waitUntil(() => state(app).endsWith('open-林嘉怡'))
})

test('保活隐藏的页面不参与 F6：切到 b 页后，同名区域落在 b 的入口', async () => {
  const app = await openFixture()
  await app.press('id:switch-page')
  await app.keyboard.press('f6')
  await app.keyboard.press('f6')
  await app.keyboard.press('enter')
  await app.waitUntil(() => state(app).endsWith('body-b'))
  expect(state(app).includes('body-a')).toBe(false)
})

test('区域里又套了一块区域：焦点在里面那块时，F6 接着往后走，不退回外面那块重来', async () => {
  const app = await open('./fixtures/focus-region-nested.tsx', { platform: 'macos', width: 480, height: 420 })
  await app.waitFor('id:nav')
  const visited: string[] = []
  for (let i = 0; i < 5; i++) {
    await app.keyboard.press('f6')
    await app.wait(50)
    visited.push(app.texts('id:at').join(''))
  }
  expect(visited).toEqual(['nav', 'body', 'detail', 'composer', 'nav'])
})
