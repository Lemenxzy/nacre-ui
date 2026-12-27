// covers: SelectTrigger, SelectMenu, Combobox
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('SelectMenu + SelectTrigger：触发器是 combobox，名称是字段名、值是当前项；点开选一项写回值并收起，expanded 跟着变', async () => {
  const app = await openPage('select')
  await app.waitFor('id:example-SelectUsage')
  const trigger = 'id:demo-select-lang-list'
  // testID 落在 Select 的宿主上，combobox 是它里面的触发器
  const node = () => app.accessibility(trigger)?.children.find((c) => c.role === 'combobox')
  expect(node()?.role).toBe('combobox')
  expect(node()?.name).toBe('语言')
  expect(node()?.value).toBe('简体中文')
  expect(node()?.expanded).toBe(false)
  const fill = () => app.viewStyle('id:demo-select-lang-trigger')?.backgroundColor
  const closed = fill()
  expect(typeof closed).toBe('string')
  await app.press(trigger)
  await app.waitUntil(() => node()?.expanded === true)
  await app.waitUntil(() => fill() !== closed)
  await app.press('id:demo-select-lang-list-option-en')
  await app.waitUntil(() => node()?.value === 'English')
  expect(node()?.expanded).toBe(false)
  await app.waitUntil(() => fill() === closed)
})

test('SelectMenu：自定义触发器仍收到开合状态，显式 expanded 可覆盖默认外观', async () => {
  const app = await open('./fixtures/select-triggers.tsx', { platform: 'macos', width: 420, height: 320 })
  await app.press('id:custom-list')
  await app.waitFor('id:custom-state >> text:open')
  await app.keyboard.press('escape')
  await app.waitFor('id:custom-state >> text:closed')

  const field = 'id:override-field'
  const closed = app.viewStyle(field)?.backgroundColor
  await app.press('id:override-list')
  await app.waitFor('id:override-list-option-a')
  expect(app.viewStyle(field)?.backgroundColor).toBe(closed)
})

test('SelectTrigger：占位、出错、禁用；尺寸档高度跟 control-h-*', async () => {
  const app = await openPage('select')
  await app.waitFor('id:example-SelectSizes')
  expect(app.shows('label:分类：请选择')).toBe(true)
  expect(app.shows('label:状态：必填未选')).toBe(true)
  expect(app.enabled('label:结果：已解决')).toBe(false)
  const heights = ['xs', 'sm', 'md', 'lg'].map((size) => app.layout(`id:demo-select-size-${size}-list`)!.height)
  expect(heights).toEqual([24, 28, 32, 36])
})

test('SelectMenu 带搜索（组合框页）：选项多时出搜索行，输入过滤，回车选第一项', async () => {
  const app = await openPage('combobox')
  await app.waitFor('id:example-ComboboxUsage')
  const trigger = 'id:demo-combo-list'
  await app.press(trigger)
  await app.waitFor('id:demo-combo-list-search')
  await app.type('id:demo-combo-list-search', '陈')
  await app.keyboard.press('enter')
  const node = () => app.accessibility(trigger)?.children.find((c) => c.role === 'combobox')
  await app.waitUntil(() => node()?.expanded === false)
  expect(node()?.value).toMatch(/陈/)
})

test('SelectMenu 宽度：内容放得下时与触发器同宽；弹在触发器下方 4pt，不盖住触发器；勾在行尾', async () => {
  const app = await openPage('select')
  await app.waitFor('id:example-SelectUsage')
  const trigger = 'id:demo-select-lang-list'
  await app.press(trigger)
  await app.waitFor('id:demo-select-lang-list-option-zh')
  const box = app.layout(trigger)!
  const row = app.layout('id:demo-select-lang-list-option-zh')!
  // 行宽 = 浮层宽 − 边 2 − 行左右 mx-1 + px-2（共 26）
  expect(row.width).toBe(box.width - 26)
  // 对齐：选项文字与触发器里的值同一条左缘；行尾勾的中线对着触发器箭头的中线（离右沿 21）
  expect(app.layout('id:demo-select-lang-list-option-zh >> text:简体中文')?.x).toBe(app.layout(`${trigger} >> text:简体中文`)?.x)
  const mark = app.layout('id:demo-select-lang-list-check-zh')!
  expect(mark.x + mark.width / 2).toBe(box.x + box.width - 21)
  // cover={false}：第一行在触发器下沿之下（ADR 0026、FINDINGS 35）
  expect(row.y).toBeGreaterThanOrEqual(box.y + box.height + 4)
  const label = app.layout('id:demo-select-lang-list-option-zh >> text:简体中文')!
  const check = app.layout('id:demo-select-lang-list-check-zh')!
  expect(check.x).toBeGreaterThan(label.x + label.width)
})

test('SelectMenu 宽度：有放不下的长选项时按内容加宽，320 封顶', async () => {
  const app = await openPage('combobox')
  await app.waitFor('id:example-ComboboxUsage')
  const trigger = 'id:demo-combo-list'
  await app.press(trigger)
  await app.waitFor('id:demo-combo-list-option-a')
  expect(app.layout(trigger)!.width).toBeLessThan(320)
  // 浮层 320：行宽 320 − 28，列表会滚时再让出滚动条 10
  expect(app.layout('id:demo-combo-list-option-a')!.width).toBeGreaterThanOrEqual(320 - 28 - 10)
})

test('SelectMenu：方向键移动到第二项，Esc 取消后能用回车从原入口重开', async () => {
  const app = await openPage('combobox')
  const trigger = 'id:demo-combo-list'
  const list = 'id:demo-combo-list-search'
  await app.press(trigger)
  await app.waitFor(list)
  await app.keyboard.press('down')
  await app.keyboard.press('escape')
  await app.waitFor(list, { state: 'gone' })
  await app.keyboard.press('enter')
  await app.waitFor(list)
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor(list, { state: 'gone' })
  await app.waitUntil(() => app.accessibility(trigger)?.children.find((c) => c.role === 'combobox')?.value === '陈智源')
  await app.keyboard.press('enter')
  await app.waitFor(list)
})

test('Combobox 异步模式：没输入列最近，输入后不本地过滤、先出「正在搜索」再出结果，自定义行带行尾勾；失败行回车重试', async () => {
  const app = await openPage('combobox')
  await app.waitFor('id:example-ComboboxAsync')
  const list = 'id:demo-combo-async'
  await app.press('id:demo-combo-async-trigger')
  await app.waitFor(list)
  expect(app.texts()).toContain('最近')
  expect(app.shows(`${list} >> text:Michael Wong`)).toBe(true)
  await app.type(list, '陈')
  expect(app.shows(`${list} >> text:正在搜索…`)).toBe(true)
  await app.waitFor(`${list} >> text:陈嘉怡`)
  expect(app.shows(`${list} >> text:Michael Wong`)).toBe(false)
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor(list, { state: 'gone' })
  await app.waitFor('id:example-ComboboxAsync >> label:客户：陈嘉怡')

  await app.press('id:demo-combo-async-trigger')
  await app.waitFor(list)
  expect(app.shows(`${list} >> text:陈嘉怡`)).toBe(true)
  expect(app.count(`${list} >> id:menu-check`)).toBe(1)
  await app.type(list, '500')
  await app.waitFor('id:demo-combo-async-retry')
  await app.keyboard.press('enter')
  expect(app.shows(list)).toBe(true)
  expect(app.shows(`${list} >> text:正在搜索…`)).toBe(true)
  await app.waitFor('id:demo-combo-async-retry')
})

test('下拉点开时没有当前行：第一下 ↓ 才亮出第一行，不跳过；回车不会选中没亮出来的行', async () => {
  const app = await open('./fixtures/menu-open-highlight.tsx', { platform: 'macos', width: 480, height: 520 })
  const values = () => app.texts('id:values').join('')
  const pick = async (trigger: string, row: string, keys: string[]) => {
    await app.press(trigger)
    await app.waitFor(row)
    await app.wait(150)
    for (const key of keys) await app.keyboard.press(key)
    await app.waitFor(row, { state: 'gone' })
  }
  await pick('id:empty-trigger', 'id:empty-list-option-0', ['enter', 'down', 'enter'])
  expect(values()).toBe('0,1,-')
  await pick('id:combo-trigger', 'text:选项 11', ['enter', 'down', 'enter'])
  expect(values()).toBe('0,1,m1')
  // 选过值的从选中的那行起，↓ 直接到下一项
  await pick('id:chosen-trigger', 'id:chosen-list-option-0', ['down', 'enter'])
  expect(values()).toBe('0,2,m1')
})
