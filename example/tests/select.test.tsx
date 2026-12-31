// covers: SelectTrigger, SelectMenu, Combobox
import type { LayoutTreeNode } from 'nsh/test'
import { expect, open, test } from './app'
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

for (const platform of ['macos', 'ios'] as const) {
  test(`${platform} SelectMenu 没选时读屏念得到占位字，选了以后念选中的那一项`, async () => {
    const app = await open('./fixtures/select-triggers.tsx', { platform, width: 420, height: 640 })
    const heard = () => {
      if (platform === 'ios') return ['技能组：请选择', '技能组：A'].filter((name) => app.shows(`label:${name}`))
      const box = app.accessibility('id:blank-list')?.children.find((c) => c.role === 'combobox')
      return [`${box?.name}：${box?.value}`]
    }
    expect(heard()).toEqual(['技能组：请选择'])
    await app.press(platform === 'ios' ? 'label:技能组：请选择' : 'id:blank-list')
    await app.waitFor('id:blank-list-option-a')
    await app.press('id:blank-list-option-a')
    await app.waitUntil(() => heard()[0] === '技能组：A')
    expect(heard()).toEqual(['技能组：A'])
  })
}

test('SelectTrigger：占位、出错、禁用；尺寸档高度跟 control-h-*', async () => {
  const app = await openPage('select')
  await app.waitFor('id:example-SelectSizes')
  expect(app.shows('label:分类：请选择')).toBe(true)
  // 出错：红边之外，字段下面写一句
  expect(app.shows('label:状态：请选择')).toBe(true)
  expect(app.texts()).toContain('选好状态才能保存')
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
  // 对齐：选项文字与触发器里的值同一条左缘；行尾勾的中线离浮层右沿 21（浮层与触发器同宽），触发器箭头的中线离触发器右沿 16
  expect(app.layout('id:demo-select-lang-list-option-zh >> text:简体中文')?.x).toBe(app.layout(`${trigger} >> text:简体中文`)?.x)
  const mark = app.layout('id:demo-select-lang-list-check-zh')!
  expect(mark.x + mark.width / 2).toBe(box.x + box.width - 21)
  const all = (nodes: LayoutTreeNode[]): LayoutTreeNode[] => nodes.flatMap((node) => [node, ...all(node.children)])
  const node = all(app.layoutTree()).find((node) => node.testID === 'demo-select-lang-list')!
  const arrow = all(node.children).filter((child) => child.type === 'image').at(-1)!
  expect(node.frame.x + node.frame.width - (arrow.frame.x + arrow.frame.width / 2)).toBe(16)
  // cover={false}：第一行在触发器下沿之下（ADR 0026、FINDINGS 35）
  expect(row.y).toBeGreaterThanOrEqual(box.y + box.height + 4)
  const label = app.layout('id:demo-select-lang-list-option-zh >> text:简体中文')!
  const check = app.layout('id:demo-select-lang-list-check-zh')!
  expect(check.x).toBeGreaterThan(label.x + label.width)
})

test('触发器自己写了 block：不用在 SelectMenu 上再写一遍，也撑满所在的那一行；都不写时按内容定宽', async () => {
  const app = await open('./fixtures/select-block.tsx', { platform: 'macos', width: 600, height: 400 } as Parameters<typeof open>[1])
  await app.waitFor('id:both')
  const width = (id: string) => app.layout(`id:${id}`)!.width
  expect(width('both')).toBe(248)
  expect(width('inner')).toBe(248)
  expect(width('none')).toBeLessThan(120)
  // 菜单跟着触发器一样宽。行宽 = 浮层宽 − 边 2 − 行左右 mx-1 + px-2（共 26）
  await app.press('id:inner')
  await app.waitFor('id:inner-menu-list-option-a')
  expect(app.layout('id:inner-menu-list-option-a')!.width).toBe(248 - 26)
})

test('SelectMenu 宽度：有放不下的长选项时浮层按内容加宽，选项读得全；触发器不跟着撑长', async () => {
  const app = await openPage('combobox')
  await app.waitFor('id:example-ComboboxUsage')
  const trigger = 'id:demo-combo-list'
  await app.press(trigger)
  await app.waitFor('id:demo-combo-list-option-a')
  expect(app.layout(trigger)!.width).toBeLessThan(320)
  // 最长的「欧阳晓晴（香港机构客户服务部，高净值专属通道）」23 个字，行里还有间距 8 和勾 16
  expect(app.layout('id:demo-combo-list-option-a')!.width).toBeGreaterThanOrEqual(23 * 13 + 24)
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

test('SelectTrigger opens="panel"：点开是日历，报展开；选一天写回触发器并收起，焦点回到触发器', async () => {
  const app = await openPage('select')
  const trigger = 'id:demo-select-panel'
  await app.waitFor(trigger)
  expect(app.accessibility(trigger)).toMatchObject({ name: '回访日期：2026-11-12', expanded: false })
  await app.press(trigger)
  await app.waitFor('id:demo-select-panel-calendar')
  expect(app.accessibility(trigger)?.expanded).toBe(true)
  await app.press('id:demo-select-panel-calendar >> text:18')
  await app.waitFor('id:demo-select-panel-calendar', { state: 'gone' })
  expect(app.accessibility(trigger)).toMatchObject({ name: '回访日期：2026-11-18', expanded: false })
})

test('SelectTrigger 出错：那圈边换成危险色，改对了变回来，框不变大', async () => {
  const app = await open('./fixtures/field-states.tsx', { platform: 'macos', width: 480, height: 900 })
  await app.waitFor('id:pick')
  const edge = () => app.viewStyle('id:pick-edge')?.borderColors?.[0]
  const box = () => app.layout('id:pick')!
  const [plain, size] = [edge(), box()]
  await app.press('id:pick-toggle')
  await app.waitUntil(() => edge() !== plain)
  expect(box()).toEqual(size)
  await app.press('id:pick-toggle')
  await app.waitUntil(() => edge() === plain)
})

// 原来连「有错误」和不能选的原因一起搜，搜出名字里没有这两个字的
test('SelectMenu：能搜的下拉只按选项的名字搜；每次打开都从全部选项开始', async () => {
  const app = await open('./fixtures/select-search.tsx', { platform: 'macos', width: 420, height: 360 })
  const rows = () => ['plain', 'wealth', 'corp'].filter((value) => app.shows(`id:kind-list-option-${value}`))
  for (const [word, found] of [['错误', []], ['额度', []], ['净值', ['wealth']]] as const) {
    await app.press('id:kind-field')
    await app.waitFor('id:kind-list-search')
    expect([app.value('id:kind-list-search'), rows()]).toEqual(['', ['plain', 'wealth', 'corp']])
    await app.type('id:kind-list-search', word)
    await app.wait(80)
    expect([word, rows()]).toEqual([word, [...found]])
    if (!found.length) await app.keyboard.press('escape')
    else await app.press('id:kind-list-option-wealth')
    await app.waitFor('id:kind-list-search', { state: 'gone' })
  }
  expect(app.shows('id:kind-field >> text:高净值客户')).toBe(true)
})
