// covers: FilterBar
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre-ui/testing'

const SCOPE = 'id:filter-collapsed'

test('手机「列表与数据」提供筛选栏和独立条件，桌面查询表格只在桌面目录出现', async () => {
  const app = await open('../App.tsx', { platform: 'ios', width: 390, height: 844, colorScheme: 'light' })
  await app.press('id:touch-tab-catalog')
  await app.press('id:touch-category-data')
  expect(app.shows('id:touch-go-list')).toBe(true)
  expect(app.shows('id:touch-go-table')).toBe(false)
  await app.press('id:touch-go-filter')
  await app.waitFor(`${SCOPE} >> id:filter-search`)
  expect(app.shows('id:example-FilterChipCompact')).toBe(true)
})

for (const width of [320, 414]) {
  test(`英文筛选栏在 ${width} 宽切换长字段后仍可输入和清空`, async () => {
    const app = await open('../App.tsx', { platform: 'ios', width, height: 844 })
    await app.press('id:touch-tab-catalog')
    await app.press('id:touch-category-data')
    await app.press('id:touch-go-filter')
    await app.press(`${SCOPE} >> id:filter-search-field`)
    await app.press('id:filter-search-field-select-list-option-account')
    await app.waitFor(`${SCOPE} >> id:filter-search-field >> text:Account ID`)
    const input = `${SCOPE} >> id:filter-search`
    await app.type(input, '1234')
    await app.waitFor(`${input}-clear`)
    expect(app.shows(input)).toBe(true)
    expect(app.value(input)).toBe('1234')
    await app.press(`${input}-clear`)
    await app.waitUntil(() => app.value(input) === '')
  })
}

test('手机筛选：切换关键词字段，多选勾一下就生效，返回和取消日期都保留已提交的条件', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'ios', width: 390, height: 844, colorScheme: 'light' })
  await app.press('id:touch-tab-catalog')
  await app.press('id:touch-category-data')
  await app.press('id:touch-go-filter')
  await app.press(`${SCOPE} >> id:filter-search-field`)
  const account = 'id:filter-search-field-select-list-option-account'
  await app.waitFor(account)
  expect(app.viewStyle(account)?.backgroundColor ?? null).toBeNull()
  await app.press(account)
  await app.waitFor(account, { state: 'gone' })
  await app.type(`${SCOPE} >> id:filter-search`, '42')
  await app.waitFor(`${SCOPE} >> id:filter-search-clear`)
  await app.press(`${SCOPE} >> id:filter-menu`)
  await app.waitFor('id:filter-field-issue')
  await app.press('id:filter-field-issue')
  await app.press('id:filter-editor-issue >> text:入金')
  // 勾一下就生效（ADR 0036），面板不关；Esc 收起
  await app.waitFor(`${SCOPE} >> id:filter-chip-issue`)
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-editor-issue', { state: 'gone' })
  await app.press(`${SCOPE} >> id:filter-menu`)
  await app.waitFor('id:filter-field-createdOn')
  await app.press('id:filter-field-createdOn')
  await app.press('id:filter-step-back')
  await app.waitFor('id:filter-fields')
  await app.waitFor('id:filter-field-createdOn')
  await app.press('id:filter-field-createdOn')
  await app.waitFor('id:filter-step-createdOn')
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-step-createdOn', { state: 'gone' })
  expect(app.shows(`${SCOPE} >> id:filter-chip-createdOn`)).toBe(false)
  expect(app.accessibility(`${SCOPE} >> id:filter-chip-issue`)?.label).toBe('问题类型：入金')
})

test('FilterBar 平铺档：单行高 48，与栏头同高', async () => {
  const app = await openPage('filter')
  await app.waitFor('id:filter-chip-channelType')
  expect(app.layout('id:example-FilterBarUsage >> id:record-filter-bar')?.height).toBe(48)
})

test('FilterBar 收起档（ADR 0036）：按钮带生效数，「筛选」选择器选字段再选值（勾一下就生效），生效条件在第二行成胶囊、以「且」相连；胶囊就地改值，× 移除，删掉最后一个条件第二行收起', async () => {
  const app = await openPage('filter')
  await app.waitFor(`${SCOPE} >> id:filter-menu`)
  expect(app.accessibility(`${SCOPE} >> id:filter-menu`)?.label).toBe('筛选, 1 项已生效')
  expect(app.shows(`${SCOPE} >> id:filter-chip-status`)).toBe(true)
  expect(app.shows(`${SCOPE} >> id:filter-chip-issue`)).toBe(false)
  await app.press(`${SCOPE} >> id:filter-menu`)
  await app.waitFor('id:filter-fields')
  await app.waitFor('id:filter-field-issue')
  await app.press('id:filter-field-issue')
  await app.waitFor('id:filter-step-issue')
  await app.waitFor('id:filter-editor-issue')
  await app.press('id:filter-editor-issue >> text:入金')
  await app.waitFor(`${SCOPE} >> id:filter-chip-issue`)
  // 多选勾一下就生效，第二步留着接着勾；Esc 收起
  expect(app.shows('id:filter-editor-issue')).toBe(true)
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-editor-issue', { state: 'gone' })
  expect(app.accessibility(`${SCOPE} >> id:filter-chip-issue`)?.label).toBe('问题类型：入金')
  expect(app.accessibility(`${SCOPE} >> id:filter-menu`)?.label).toBe('筛选, 2 项已生效')
  // 生效条件在「筛选」按钮下面的第二行，条件之间读成「且」
  expect(app.layout(`${SCOPE} >> id:filter-chip-issue`)!.y).toBeGreaterThanOrEqual(app.layout(`${SCOPE} >> id:filter-menu`)!.y + app.layout(`${SCOPE} >> id:filter-menu`)!.height)
  expect(app.shows(`${SCOPE} >> id:filter-chips >> text:且`)).toBe(true)
  // 添加和清空是一组；窗口放宽后也要从条件末尾直接操作。
  const add = app.layout(`${SCOPE} >> id:filter-add`)!
  const clear = app.layout(`${SCOPE} >> id:filter-clear-all`)!
  expect(clear.y).toBe(add.y)
  expect(clear.x).toBeGreaterThanOrEqual(add.x + add.width)
  expect(clear.x - add.x - add.width).toBeLessThan(add.width)
  await shot(app, '.nsh/shots/filter-collapsed-light.png')
  await app.press(`${SCOPE} >> id:filter-chip-issue`)
  await app.waitFor('id:filter-editor-issue')
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-editor-issue', { state: 'gone' })
  // 胶囊的 × 常驻，不靠悬停
  await app.press(`${SCOPE} >> id:filter-clear-status`)
  await app.press(`${SCOPE} >> id:filter-clear-issue`)
  await app.waitFor(`${SCOPE} >> id:filter-chip-issue`, { state: 'gone' })
  expect(app.shows(`${SCOPE} >> id:filter-chip-status`)).toBe(false)
  expect(app.shows(`${SCOPE} >> id:filter-chips`)).toBe(false)
  expect(app.accessibility(`${SCOPE} >> id:filter-menu`)?.label).toBe('筛选')
})

test('FilterBar 收起档：在胶囊里把多选的最后一项取消，浮层留着接着改；收起后没有值，胶囊才从条件行拿走', async () => {
  const app = await openPage('filter')
  await app.waitFor(`${SCOPE} >> id:filter-menu`)
  await app.press(`${SCOPE} >> id:filter-menu`)
  await app.waitFor('id:filter-field-issue')
  await app.press('id:filter-field-issue')
  await app.press('id:filter-editor-issue >> text:入金')
  await app.waitFor(`${SCOPE} >> id:filter-chip-issue`)
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-editor-issue', { state: 'gone' })
  await app.press(`${SCOPE} >> id:filter-chip-issue`)
  await app.waitFor('id:filter-editor-issue')
  // 取消唯一的一项：值已清空（勾一下就生效），胶囊和浮层都还在，可以接着勾别的
  await app.press('id:filter-editor-issue >> text:入金')
  await app.wait(200)
  expect(app.shows('id:filter-editor-issue')).toBe(true)
  expect(app.shows(`${SCOPE} >> id:filter-chip-issue`)).toBe(true)
  await app.keyboard.press('escape')
  await app.waitFor(`${SCOPE} >> id:filter-chip-issue`, { state: 'gone' })
  // 再从选择器加回来，胶囊不会自己弹开
  await app.press(`${SCOPE} >> id:filter-menu`)
  await app.waitFor('id:filter-field-issue')
  await app.press('id:filter-field-issue')
  await app.press('id:filter-editor-issue >> text:入金')
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-editor-issue', { state: 'gone' })
  await app.wait(200)
  expect(app.shows('id:filter-editor-issue')).toBe(false)
  expect(app.shows(`${SCOPE} >> id:filter-chip-issue`)).toBe(true)
})

test('FilterBar 收起档：挑了字段又没选值就关掉，什么都不留下（第二步在浮层里）', async () => {
  const app = await openPage('filter')
  await app.waitFor(`${SCOPE} >> id:filter-menu`)
  await app.press(`${SCOPE} >> id:filter-menu`)
  await app.waitFor('id:filter-fields')
  await app.waitFor('id:filter-field-createdOn')
  await app.press('id:filter-field-createdOn')
  await app.waitFor('id:filter-step-createdOn')
  await app.wait(200)
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-step-createdOn', { state: 'gone' })
  expect(app.shows(`${SCOPE} >> id:filter-chip-createdOn`)).toBe(false)
})

test('FilterBar 收起档：字段全进了关键词框时没有「筛选」按钮', async () => {
  const app = await open('./fixtures/filter-text-only.tsx', { platform: 'macos', width: 640, height: 320 })
  await app.waitFor('id:filter-search')
  expect(app.shows('id:filter-menu')).toBe(false)
})
