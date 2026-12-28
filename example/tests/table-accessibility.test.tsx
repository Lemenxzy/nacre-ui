import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

async function scrollToExample(app: Awaited<ReturnType<typeof openPage>>, name: string) {
  const selector = 'id:example-' + name
  await app.waitFor(selector)
  await app.scroll('id:gallery-scroll', app.layout(selector)!.y - 120)
}

test('记录筛选回到首页，无匹配项可以从表格清空并恢复分页', async () => {
  const app = await open('./fixtures/table-paged.tsx', { platform: 'macos', width: 760, height: 430, colorScheme: 'light' })
  await app.press('id:doc-table-paged-next')
  await app.waitUntil(() => app.accessibility('id:doc-table-paged-page')?.name === '第 2 页')
  await app.press('id:filter-menu')
  // 浮层内容分帧挂上，机器慢时按下前要等它出现
  await app.waitFor('id:filter-field-status')
  await app.press('id:filter-field-status')
  await app.waitFor('id:filter-editor-status >> text:已完结')
  await app.press('id:filter-editor-status >> text:已完结')
  await app.waitUntil(() => app.accessibility('id:doc-table-paged-data-table')?.name.includes('本页 8 条记录') === true)
  expect(app.shows('id:doc-table-paged-next')).toBe(false)
  // 多选的条件浮层选完仍开着、盖住芯片（NSH 0.9 按下被盖住的视图直接报错）：先 Esc 收起再点芯片重开
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-editor-status', { state: 'gone' })
  await app.press('id:filter-chip-status')
  await app.waitFor('id:filter-editor-status >> text:已撤回')
  await app.press('id:filter-editor-status >> text:已撤回')
  await app.waitFor('id:doc-table-paged-empty-clear')
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    await shotOf(app, `.nsh/shots/table-filter-empty-${scheme}.png`)
  }
  await app.press('id:doc-table-paged-empty-clear')
  expect(app.shows('id:filter-chip-status')).toBe(false)
  await app.waitUntil(() => app.accessibility('id:doc-table-paged-page')?.name === '第 1 页')
  expect(app.enabled('id:doc-table-paged-next')).toBe(true)
}, 120000)

test('记录表格的行操作与批量操作反馈目标，卡片内表格可调显示列', async () => {
  const app = await openPage('table')
  const actions = 'id:example-TableRowActions >> '
  await scrollToExample(app, 'TableRowActions')
  await app.press('id:doc-table-actions-action-0-detail')
  expect(app.shows(actions + 'text:详情 T001')).toBe(true)
  await app.press('id:doc-table-actions-select-0')
  await app.press('id:doc-table-actions-select-1')
  await app.press(actions + 'id:record-batch-assign')
  expect(app.shows(actions + 'text:分配 T001, T002')).toBe(true)
  await scrollToExample(app, 'TableColumnSettings')
  await app.press('id:example-TableColumnSettings >> id:column-settings')
  expect(app.enabled('id:column-toggle-id')).toBe(false)
  await app.press('id:column-toggle-duration')
  expect(app.accessibility('id:doc-table-card-data-table')?.name).toContain('3 个数据列')
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`表格正文可见焦点，Tab 可正向和反向离开（${colorScheme}）`, async () => {
    const app = await openPage('table', { width: 1100, height: 900, colorScheme })
    const table = 'id:doc-table-usage-data-table'
    const name = () => app.accessibility(table)?.name
    await app.waitFor('id:example-TableUsage-tab-preview')
    for (let i = 0; i < 3; i++) await app.keyboard.press('f6')
    expect(name()).toBe('数据表，本页 5 条记录，4 个数据列')
    // Tab 进表格：第一行成为当前行（淡品牌底就是焦点指示，不叠整块焦点框，component-standard §15 D1 D2）
    await app.keyboard.press('tab')
    await app.waitUntil(() => name() === '数据表，本页 5 条记录，4 个数据列，当前第 1 行，共 5 行')
    await shotOf(app, `.nsh/shots/table-focus-${colorScheme}.png`)
    await app.keyboard.press('down')
    expect(name()).toBe('数据表，本页 5 条记录，4 个数据列，当前第 2 行，共 5 行')
    await shotOf(app, `.nsh/shots/table-row-2-${colorScheme}.png`)
    // Tab 离开：方向键不再归表格
    await app.keyboard.press('tab')
    await app.keyboard.press('down')
    await app.wait(50)
    expect(name()).toBe('数据表，本页 5 条记录，4 个数据列，当前第 2 行，共 5 行')
    // Shift+Tab 回来：停在原来那一行，不跳回第一行
    await app.keyboard.press('shift+tab')
    await app.keyboard.press('down')
    await app.waitUntil(() => name() === '数据表，本页 5 条记录，4 个数据列，当前第 3 行，共 5 行')
  })
}

test('记录页键盘模式下，方向键选中的行由回车打开一次', async () => {
  const app = await open('./fixtures/table-focus.tsx', { platform: 'macos', width: 1100, height: 600 })
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  expect(app.accessibility('id:sample-data-table')?.name).toBe('数据表，本页 2 条记录，1 个数据列，当前第 2 行，共 2 行')
  await app.keyboard.press('enter')
  await app.waitUntil(() => app.accessibility('id:opened')?.name === '陈子安')
})

test('openOnPress=false：单击行只选中不打开，回车才打开', async () => {
  const app = await open('./fixtures/table-open-on-press.tsx', { platform: 'macos', width: 1100, height: 600 })
  await app.press('id:sample-data-table >> text:陈子安')
  await app.wait(100)
  expect(app.accessibility('id:opened')?.name ?? '').toBe('')
  await app.keyboard.press('enter')
  await app.waitUntil(() => app.accessibility('id:opened')?.name === '陈子安')
})

test('openOnPress=false：连按两次（双击）打开', async () => {
  const app = await open('./fixtures/table-open-on-press.tsx', { platform: 'macos', width: 1100, height: 600 })
  await app.press('id:sample-data-table >> text:陈子安')
  await app.press('id:sample-data-table >> text:陈子安')
  await app.waitUntil(() => app.accessibility('id:opened')?.name === '陈子安')
})

test('排序后保留键盘焦点，分页可连续翻至末页并返回', async () => {
  const app = await open('./fixtures/table-focus.tsx', { platform: 'macos', width: 1100, height: 600 })
  const sort = 'id:sort:customer'
  await app.press(sort)
  expect(app.accessibility(sort)?.name).toBe('客户排序，当前升序')
  for (const [key, name] of [['enter', '当前降序'], ['space', '当前未排序']] as const) {
    await app.keyboard.press(key)
    expect(app.accessibility(sort)?.name).toBe('客户排序，' + name)
  }
  // 页脚是「上一页、N / M、下一页」，当前页读作「第 N 页」
  const current = () => app.accessibility('id:sample-page')?.name
  await app.press('id:after-table')
  await app.keyboard.press('shift+tab')
  await app.keyboard.press('enter')
  expect(current()).toBe('第 2 页')
  await app.keyboard.press('space')
  expect(current()).toBe('第 3 页')
  // 到末页后「下一页」禁用，焦点自动交给「上一页」（只有这两颗钮）：直接回车就往回翻
  await app.wait(100)
  await app.keyboard.press('enter')
  expect(current()).toBe('第 2 页')
})

test('表格分页、列排序和刷新状态均有可访问语义', async () => {
  const app = await openPage('table')
  const pager = 'id:demo-pagination'
  const y = app.layout(pager)!.y
  await app.scroll('id:gallery-scroll', y - 500)
  const buttons = app.accessibility(pager)!.children.filter((node) => node.role === 'button')
  expect(buttons.length).toBe(2)
  expect(buttons.every((node) => node.name.length > 0)).toBe(true)
  expect(app.accessibility(pager + ' >> label:上一页')?.disabled).toBe(true)
  await app.press(pager + ' >> label:下一页')
  expect(app.enabled(pager + ' >> label:上一页')).toBe(true)
  // 换页、排序后新行分帧换上，换完前表格 busy、表头排序不响应（组件契约）；机器慢时换行窗口更长，每次点排序前先等它换完
  const idle = () => app.waitUntil(() => app.accessibility('id:demo-table')?.busy !== true)
  await idle()
  const sort = 'id:demo-data-table >> id:sort:customer'
  const ticketIds = () => app.texts().filter((text) => /^T\d{3}$/.test(text))
  expect(app.accessibility(sort)?.name).toBe('客户排序，当前未排序')
  await app.press(sort)
  expect(app.accessibility(sort)?.name).toBe('客户排序，当前升序')
  await idle()
  const ascending = ticketIds()
  await app.press(sort)
  expect(app.accessibility(sort)?.name).toBe('客户排序，当前降序')
  await idle()
  expect(ticketIds().join(',') === ascending.join(',')).toBe(false)
  await app.press(sort)
  expect(app.accessibility(sort)?.name).toBe('客户排序，当前未排序')
  await app.press('id:gallery-table-loading')
  await app.waitUntil(() => app.accessibility('id:demo-table')?.busy === true)
  await app.waitUntil(() => app.texts().includes('更新中…'))
})
