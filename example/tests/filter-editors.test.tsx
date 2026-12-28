// covers: TextEditor, MultiEditor, TreeEditor, DateRangeEditor, SkinnedCalendar
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

const chipText = (app: Awaited<ReturnType<typeof openPage>>, key: string) => app.accessibility(`id:filter-chip-${key}`)?.label ?? ''

test('TextEditor：点芯片出输入框，回车生效', async () => {
  const app = await openPage('filter')
  await app.waitFor('id:filter-chip-customerName')
  await app.press('id:filter-chip-customerName')
  await app.waitFor('id:filter-editor-customerName')
  await app.clear('id:filter-editor-customerName')
  await app.type('id:filter-editor-customerName', '新客户')
  await app.submit('id:filter-editor-customerName')
  await app.waitUntil(() => chipText(app, 'customerName').includes('新客户'))
})

test('MultiEditor：勾一下就生效，没有「应用」，浮层留着接着勾（ADR 0036）', async () => {
  const app = await openPage('filter')
  await app.waitFor('id:filter-chip-issueType')
  await app.press('id:filter-chip-issueType')
  await app.waitFor('id:filter-editor-issueType')
  expect(app.shows('id:filter-editor-issueType-apply')).toBe(false)
  await app.press('id:filter-editor-issueType >> text:开户')
  // 芯片显示第一个已选值 + 余下个数：入金 +2 → 入金 +3
  await app.waitUntil(() => chipText(app, 'issueType') === '问题类型：入金 +3')
  expect(app.shows('id:filter-editor-issueType')).toBe(true)
  // 再点一下取消，同样即时
  await app.press('id:filter-editor-issueType >> text:开户')
  await app.waitUntil(() => chipText(app, 'issueType') === '问题类型：入金 +2')
})

test('TreeEditor：勾选子节点就生效，没有「应用」（ADR 0036）', async () => {
  const app = await openPage('filter')
  await app.waitFor('id:filter-chip-ownerTeam')
  const before = chipText(app, 'ownerTeam')
  await app.press('id:filter-chip-ownerTeam')
  // 页面上「几种编辑器」里也有一棵同样的树，认浮层里的这棵
  const team = 'id:filter-editor-ownerTeam >> id:filter-tree-cs-sg'
  await app.waitFor(team)
  expect(app.shows('id:filter-apply-ownerTeam')).toBe(false)
  await app.press(team)
  await app.waitUntil(() => chipText(app, 'ownerTeam') !== before)
  expect(app.shows(team)).toBe(true)
})

test('DateRangeEditor + SkinnedCalendar：日历出现；预设「今天」直接生效', async () => {
  const app = await openPage('filter')
  await app.waitFor('id:filter-chip-createdRange')
  const before = chipText(app, 'createdRange')
  await app.press('id:filter-chip-createdRange')
  await app.waitFor('id:filter-date-createdRange')
  expect(app.shows('id:filter-date-createdRange-calendar')).toBe(true)
  await app.press('id:filter-date-createdRange-today')
  await app.waitUntil(() => chipText(app, 'createdRange') !== before)
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`日期筛选：${colorScheme} 键盘进入日格、移动、提交并回到触发器`, async () => {
    const app = await openPage('filter', { colorScheme, width: 1100, height: 900 })
    const panel = 'id:filter-date-createdRange'
    const chip = 'id:filter-chip-createdRange'
    await app.press(chip)
    await app.keyboard.press('escape')
    await app.waitFor(panel, { state: 'gone' })
    await app.keyboard.press('enter')
    await app.waitFor(panel)
    // 初始焦点在「开始」。两个端点及翻月按钮都保留独立键盘入口。
    for (let i = 0; i < 4; i++) await app.keyboard.press('tab')
    await shotOf(app, `.nsh/shots/calendar-focus-${colorScheme}.png`)
    await app.keyboard.press('right')
    await shotOf(app, `.nsh/shots/calendar-next-${colorScheme}.png`)
    await app.keyboard.press('enter')
    await app.waitUntil(() => app.accessibility(panel + '-end')?.name === '结束 选择日期')
    const first = app.accessibility(panel + '-start')!.name.slice('开始 '.length)
    await app.keyboard.press('right')
    await app.keyboard.press('enter')
    const last = app.accessibility(panel + '-end')!.name.slice('结束 '.length)
    expect(Date.parse(last) - Date.parse(first)).toBe(86400000)
    await app.keyboard.press('tab')
    await app.keyboard.press('tab')
    await app.keyboard.press('enter')
    await app.waitFor(panel, { state: 'gone' })
    expect(app.accessibility(chip)?.name).toBe(`创建日期：${first} – ${last}`)
    await app.keyboard.press('space')
    await app.waitFor(panel)
  })
}

test('日期筛选：正反向 Tab 循环在面板里，Esc 放弃草稿', async () => {
  const app = await openPage('filter', { width: 1100, height: 900 })
  const panel = 'id:filter-date-createdRange'
  const chip = 'id:filter-chip-createdRange'
  const current = () => app.accessibility(chip)?.name
  const original = current()
  await app.press(chip)
  // 开始 → 第三个预设 → 第二个 → 首个 → 应用。
  for (let i = 0; i < 4; i++) await app.keyboard.press('shift+tab')
  await app.keyboard.press('enter')
  await app.waitFor(panel, { state: 'gone' })
  expect(current()).toBe(original)
  await app.keyboard.press('enter')
  await app.waitFor(panel)
  // 开始 → 结束 → 前月 → 后月 → 日格 → 清空 → 应用 → 首个预设「今天」。
  for (let i = 0; i < 7; i++) await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor(panel, { state: 'gone' })
  expect(/^创建日期：\d{4}-\d{2}-\d{2}$/.test(current() ?? '')).toBe(true)
  await app.keyboard.press('enter')
  await app.waitFor(panel)
  for (let i = 0; i < 4; i++) await app.keyboard.press('tab')
  await app.keyboard.press('left')
  await app.keyboard.press('enter')
  expect(app.enabled(panel + '-apply')).toBe(false)
  const previous = current()
  await app.keyboard.press('escape')
  await app.waitFor(panel, { state: 'gone' })
  expect(current()).toBe(previous)
})
