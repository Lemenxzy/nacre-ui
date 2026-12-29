// covers: Dialog, DialogPanel
import { expect, open, test } from './app'
import { openPage } from './gallery'

test('Dialog 确认型：标题与说明；取消、Esc 都能关', async () => {
  const app = await openPage('dialog')
  await app.waitFor('id:example-DialogConfirm')
  await app.press('id:demo-dialog-confirm-open')
  await app.waitFor('id:demo-dialog-confirm')
  // 角色只由模态层报一次；卡片接焦点，留着名字，不再说自己也是对话框
  expect(['id:demo-dialog-confirm-layer', 'id:demo-dialog-confirm'].map((id) => app.accessibility(id)).map((one) => [one?.role, one?.name])).toEqual([['alertdialog', '还没写小记，确定结束会话吗？'], ['group', '还没写小记，确定结束会话吗？']])
  expect(app.texts()).toContain('还没写小记，确定结束会话吗？')
  await app.press('text:取消')
  await app.waitFor('id:demo-dialog-confirm', { state: 'gone' })
  await app.press('id:demo-dialog-confirm-open')
  await app.waitFor('id:demo-dialog-confirm')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-dialog-confirm', { state: 'gone' })
  // 点遮罩关闭与 Esc 走同一个 close：遮罩的中心被卡片盖住，测试点不到，不单测
  // 里面没有输入框：焦点停在卡片上，按一下 Tab 就是「取消」
  await app.press('id:demo-dialog-confirm-open')
  await app.waitFor('id:demo-dialog-confirm')
  await app.wait(100)
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('id:demo-dialog-confirm', { state: 'gone' })
})

test('Dialog 表单型：没填原因时提交禁用并给提示；提交中点取消能关，这次提交停下；完成后关闭并出 toast', async () => {
  const app = await openPage('dialog')
  await app.waitFor('id:example-DialogConfirm')
  await app.press('id:demo-dialog-form-open')
  await app.waitFor('id:demo-dialog-form')
  expect(app.texts()).toContain('请填写转派原因')
  expect(app.enabled('id:demo-dialog-form-submit')).toBe(false)
  await app.type('id:demo-dialog-form-reason', '客户要求换人')
  await app.waitUntil(() => !app.texts().includes('请填写转派原因'))
  await app.press('id:demo-dialog-form-submit')
  expect(app.accessibility('id:demo-dialog-form-submit')?.busy).toBe(true)
  expect(app.enabled('id:demo-dialog-form-cancel')).toBe(true)
  await app.press('id:demo-dialog-form-cancel')
  await app.waitFor('id:demo-dialog-form', { state: 'gone' })
  await app.wait(1200)
  expect(app.texts()).not.toContain('已转派')
  // 重新打开，这回等它做完
  await app.press('id:demo-dialog-form-open')
  await app.waitFor('id:demo-dialog-form')
  await app.type('id:demo-dialog-form-reason', '客户要求换人')
  await app.waitUntil(() => app.enabled('id:demo-dialog-form-submit'))
  await app.press('id:demo-dialog-form-submit')
  await app.waitFor('id:demo-dialog-form', { state: 'gone' })
  await app.waitFor('text:已转派')
})

test('DialogPanel：外层 Presence 挂载，关闭后退场', async () => {
  const app = await openPage('dialog')
  await app.waitFor('id:example-DialogConfirm')
  await app.press('id:demo-dialog-panel-open')
  await app.waitFor('id:demo-dialog-panel')
  expect(app.texts()).toContain('删除这条常用回复？')
  expect(app.texts()).toContain('常用回复 A')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-dialog-panel', { state: 'gone' })
})

test('Dialog 焦点：Tab / Shift+Tab 在对话框里循环（含正文里的多行输入框）不出去；焦点在输入框里 Esc 也关，关闭后还给触发按钮', async () => {
  const app = await open('./fixtures/dialog-focus.tsx', { colorScheme: 'light', platform: 'macos', width: 600, height: 500 })
  const log = () => (app.accessibility('id:log')?.label ?? '').split(',')
  await app.waitFor('id:t')
  await app.press('id:t')
  await app.waitFor('id:d')
  // 打开就进第一个输入框，不用写 autoFocus
  await app.waitUntil(() => log().at(-1) === 'field')
  await app.wait(300)
  // 真窗口里按键要隔开（lessons L22），否则会丢
  const press = async (key: string) => { await app.keyboard.press(key); await app.wait(300) }
  for (let i = 0; i < 6; i++) await press('tab')
  // 原因、A、B 循环（真窗口里 AppKit 先排自己的视图再排输入框，顺序不固定），不会落到页面上的 page-after
  expect(log()).not.toContain('page-after')
  expect(log().filter((x) => x === 'field').length).toBeGreaterThanOrEqual(2)
  expect(log().filter((x) => x === 'b').length).toBeGreaterThanOrEqual(1)
  for (let i = 0; i < 3; i++) await press('shift+tab')
  expect(log()).not.toContain('page-after')
  // 停在输入框里按 Esc：输入框不吞掉，对话框关闭
  while (log().at(-1) !== 'field') await press('tab')
  await press('escape')
  await app.waitFor('id:d', { state: 'gone' })
  await app.waitUntil(() => log().at(-1) === 'trigger')
})

test('Dialog 里的 Button 给了 autoFocus：打开时焦点在它上面，回车按的是它；里面有输入框时还是先进输入框', async () => {
  const app = await open('./fixtures/dialog-safe-button.tsx', { platform: 'macos', width: 600, height: 480 })
  await app.press('id:open-plain')
  await app.waitFor('id:plain-cancel')
  // 焦点隔两帧才放进去
  await app.wait(300)
  await app.keyboard.press('enter')
  await app.waitFor('text:log cancelled')
  await app.waitFor('id:plain', { state: 'gone' })
  await app.press('id:open-field')
  await app.waitFor('text:log field')
})
