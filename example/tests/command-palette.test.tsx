// covers: CommandPalette, CommandTrigger
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { separatedTextContent, shot } from 'nacre-ui/testing'

test('CommandPalette：换词、关掉重开或另选会作废旧的异步回车', async () => {
  const app = await open('./fixtures/pending-command.tsx', { platform: 'macos', width: 1000, height: 700, clock: {} })
  const panel = 'id:pending'
  await app.waitFor(panel)
  await app.keyboard.press('enter')
  await app.type(panel, '新词')
  await app.wait(450)
  expect(app.shows(panel)).toBe(true)
  expect(app.texts()).toContain('执行：')
  await app.keyboard.press('escape')
  await app.keyboard.press('enter')
  await app.keyboard.press('escape')
  await app.press('id:open')
  await app.wait(450)
  expect(app.shows(panel)).toBe(true)
  expect(app.texts()).toContain('执行：')
  await app.keyboard.press('enter')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor(panel, { state: 'gone' })
  expect(app.texts()).toContain('执行：second')
})

test('CommandPalette：预览只执行当前项，等待时换词作废旧选择', async () => {
  const app = await open('./fixtures/pending-command.tsx', { platform: 'macos', width: 1200, height: 700, clock: {} })
  await app.waitFor('id:preview-first')
  await app.press('id:preview-first')
  await app.type('id:pending', '新词')
  await app.wait(450)
  expect(app.texts()).toContain('执行：')
  await app.keyboard.press('down')
  await app.waitFor('id:preview-second')
  await app.press('id:preview-second')
  await app.waitFor('id:pending', { state: 'gone' })
  expect(app.texts()).toContain('执行：second')
})

test('CommandPalette：等待期间被移除或禁用的结果不能再执行', async () => {
  const app = await open('./fixtures/pending-command.tsx', { platform: 'macos', width: 1000, height: 700, clock: {} })
  for (const label of ['即将移除', '即将禁用']) {
    await app.press(`text:${label}`)
    await app.wait(450)
    expect(app.shows('id:pending')).toBe(true)
    expect(app.texts()).toContain('执行：')
  }
  expect(app.shows('text:即将移除')).toBe(false)
  expect(app.enabled('text:即将禁用')).toBe(false)
})

test('CommandTrigger：长得像搜索框的按钮，读屏名与键帽；按下打开命令面板', async () => {
  const app = await openPage('command-palette')
  await app.waitFor('id:example-CommandPaletteUsage')
  const node = app.accessibility('id:demo-cmdp-trigger')
  expect(node?.role).toBe('button')
  expect(node?.label).toBe('命令面板')
  expect(app.texts()).toContain('全局搜索')
  expect(app.texts()).toContain('⌘K')
  await app.press('id:demo-cmdp-trigger')
  await app.waitFor('id:demo-cmdp')
})

test('CommandPalette：分组、快捷键显示；搜索过滤（标签与 keywords），没有命中时显示空结果', async () => {
  const app = await openPage('command-palette')
  await app.waitFor('id:example-CommandPaletteUsage')
  await app.press('id:demo-cmdp-trigger')
  await app.waitFor('id:demo-cmdp')
  for (const text of ['跳页', '命令', '会话', '工作看板', '⌘1', '⇧⌘S', '刷新会话列表']) expect(app.texts()).toContain(text)
  await shot(app, '.nsh/shots/command-palette-light.png')
  await app.type('id:demo-cmdp', 'reload')
  await app.waitUntil(() => !app.texts().includes('工作看板'))
  expect(app.texts()).toContain('刷新会话列表')
  await app.type('id:demo-cmdp', 'zzzz')
  await app.waitFor('id:demo-cmdp-empty')
  expect(app.texts()).toContain('没有匹配的结果')
})

test('CommandPalette：结果数只数能选的行，禁用行不算', async () => {
  const app = await openPage('command-palette')
  await app.waitFor('id:example-CommandPaletteUsage')
  await app.press('id:demo-cmdp-trigger')
  await app.waitFor('id:demo-cmdp')
  await app.type('id:demo-cmdp', '导出记录')
  await app.waitFor('text:导出记录（无权限）')
  expect(app.texts()).toContain('0 个结果')
})

test('CommandPalette：回车执行当前行并收起，焦点回到入口（空格再打开）', async () => {
  const app = await openPage('command-palette')
  await app.waitFor('id:example-CommandPaletteUsage')
  await app.press('id:demo-cmdp-trigger')
  await app.waitFor('id:demo-cmdp')
  await app.type('id:demo-cmdp', '看板')
  await app.wait(100)
  await app.keyboard.press('return')
  await app.waitFor('id:demo-cmdp', { state: 'gone' })
  expect(app.texts()).toContain('上次执行：go.dashboard')
  await app.wait(200)
  await app.keyboard.press('space')
  await app.waitFor('id:demo-cmdp')
})

test('CommandPalette：点一行执行；禁用项点了不执行', async () => {
  const app = await openPage('command-palette')
  await app.waitFor('id:example-CommandPaletteUsage')
  await app.press('id:demo-cmdp-trigger')
  await app.waitFor('id:demo-cmdp')
  expect(app.enabled('text:导出记录（无权限）')).toBe(false)
  await app.press('text:刷新会话列表')
  await app.waitFor('id:demo-cmdp', { state: 'gone' })
  expect(app.texts()).toContain('上次执行：cmd.refresh')
})

test('CommandPalette：Esc 有词先清空、再按关闭，焦点回到入口', async () => {
  const app = await openPage('command-palette')
  await app.waitFor('id:example-CommandPaletteUsage')
  await app.press('id:demo-cmdp-trigger')
  await app.waitFor('id:demo-cmdp')
  await app.type('id:demo-cmdp', 'zzzz')
  await app.waitFor('id:demo-cmdp-empty')
  await app.keyboard.press('escape')
  await app.waitUntil(() => app.texts().includes('工作看板'))
  expect(app.shows('id:demo-cmdp')).toBe(true)
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-cmdp', { state: 'gone' })
  await app.wait(200)
  await app.keyboard.press('space')
  await app.waitFor('id:demo-cmdp')
})

test('CommandPalette：搜索词受控，按词拼进动态来源；自定义空结果文案；深色截图', async () => {
  const app = await openPage('command-palette')
  await app.waitFor('id:example-CommandPaletteQuery')
  await app.press('id:demo-cmdp-query-trigger')
  await app.waitFor('id:demo-cmdp-query')
  expect(app.texts()).not.toContain('林嘉怡')
  await app.type('id:demo-cmdp-query', 'C001')
  await app.waitFor('text:林嘉怡')
  await app.waitFor(`text:${separatedTextContent(['林嘉怡', 'C001'])}`)
  await app.wait(200)
  await app.setColorScheme('dark')
  await app.wait(200)
  await shot(app, '.nsh/shots/command-palette-dark.png')
  await app.type('id:demo-cmdp-query', '没有这个人')
  await app.waitFor('text:没有这个客户的会话')
  await app.keyboard.press('escape')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-cmdp-query', { state: 'gone' })
})

test('CommandPalette：命令多到列表要滚时，行尾快捷键给滚动条让出 10，不被压住；少时贴到行尾', async () => {
  const app = await openPage('command-palette')
  await app.waitFor('id:example-CommandPaletteLong')
  await app.press('id:demo-cmdp-long-trigger')
  await app.waitFor('id:demo-cmdp-long')
  await app.wait(300)
  await shot(app, '.nsh/shots/command-palette-long-light.png')
  const panel = app.layout('id:demo-cmdp-long')!
  const right = (text: string) => {
    const box = app.layout(`id:demo-cmdp-long >> text:${text}`)!
    return box.x + box.width
  }
  // 会滚：快捷键右缘在面板右缘 − 行区内缩 8 − 行内边距 10 − 滚动条让位 10 附近（±2，含面板描边）
  const scrolling = right('⇧⌘1')
  expect(Math.abs(panel.x + panel.width - 28 - scrolling)).toBeLessThanOrEqual(2)
  // 搜到只剩一项：不滚，快捷键回到行尾，比会滚时靠右 10
  await app.type('id:demo-cmdp-long', '18')
  await app.waitUntil(() => !app.texts().includes('命令 1'))
  expect(Math.round(right('⌥⌘9') - scrolling)).toBe(10)
  await app.keyboard.press('return')
  await app.waitFor('id:demo-cmdp-long', { state: 'gone' })
  expect(app.texts()).toContain('上次执行：cmd.18')
})

test('CommandPalette：窄窗口里没有详情时面板在窗口正中；右边出现详情才左移让位，关掉重开回到正中', async () => {
  // 1100 宽：面板 620 + 详情 360 并排得下，但面板居中时右边放不下详情，要左移让位（用户窗口约 1060 宽时只有命令也偏左）
  const app = await openPage('command-palette', { width: 1100 })
  await app.waitFor('id:example-CommandPaletteQuery')
  await app.press('id:demo-cmdp-query-trigger')
  await app.waitFor('id:demo-cmdp-query')
  await app.wait(300)
  const centerOf = () => {
    const panel = app.layout('id:demo-cmdp-query')!
    return panel.x + panel.width / 2
  }
  expect(Math.abs(centerOf() - 550)).toBeLessThanOrEqual(1)
  await shot(app, '.nsh/shots/command-palette-narrow-light.png')
  await app.type('id:demo-cmdp-query', 'C001')
  await app.waitFor('id:demo-cmdp-query-detail')
  await app.wait(300)
  expect(centerOf()).toBeLessThan(530)
  const detail = app.layout('id:demo-cmdp-query-detail')!
  expect(detail.x + detail.width).toBeLessThanOrEqual(1100)
  await app.keyboard.press('escape')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-cmdp-query', { state: 'gone' })
  await app.setColorScheme('dark')
  await app.press('id:demo-cmdp-query-trigger')
  await app.waitFor('id:demo-cmdp-query')
  await app.wait(300)
  expect(Math.abs(centerOf() - 550)).toBeLessThanOrEqual(1)
  await shot(app, '.nsh/shots/command-palette-narrow-dark.png')
})
