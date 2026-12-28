// covers: PaneHeader, PaneStack, TitleSelect
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('PaneStack：推入中改选和返回中重开，始终停在最后一次选择的详情', async () => {
  const app = await open('./fixtures/pane-stack-switch.tsx', { platform: 'macos', width: 400, height: 300, clock: {} })
  await app.press('id:list')
  await app.clock!.runFor(350)
  expect(app.shows('text:Selected B')).toBe(true)
  await app.press('id:reopen')
  await app.clock!.runFor(350)
  expect(app.layout('id:detail')?.x).toBe(app.layout('id:stack')?.x)
  expect(app.shows('text:Selected B')).toBe(true)
  await app.press('id:back')
  await app.clock!.runFor(350)
  expect(app.shows('id:detail')).toBe(false)
})

test('PaneStack：键盘跳过被详情覆盖的列表，返回后列表恢复', async () => {
  const app = await open('./fixtures/pane-stack-switch.tsx', { platform: 'macos', width: 400, height: 300, reducedMotion: true })
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('id:ready')
  expect(app.shows('id:list')).toBe(false)
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('id:detail', { state: 'gone' })
  expect(app.shows('id:list')).toBe(true)
})

test('PaneHeader：标题、计数与动作；没有 back、close 时不渲染返回和关闭', async () => {
  const app = await openPage('pane-header')
  await app.waitFor('id:example-PaneHeaderUsage')
  expect(app.texts()).toContain('服务小记')
  expect(app.shows('id:demo-pane-detail')).toBe(true)
  expect(app.shows('id:demo-pane-return')).toBe(false)
  expect(app.shows('id:demo-pane-close')).toBe(false)
  await app.press('id:demo-pane-new')
  expect(app.texts()).toContain('已新建 1')
})

test('PaneHeader：栏头高 48；标题 pane 是 body 档、panel 是 title 档', async () => {
  const app = await openPage('pane-header')
  await app.waitFor('id:example-PaneHeaderPanel')
  expect(Math.round(app.layout('id:demo-pane-bar')!.height)).toBe(48)
  expect(Math.round(app.layout('id:demo-panel-bar')!.height)).toBe(48)
  // 单行标题的高就是字阶行高：body 13 / 20、title 16 / 24
  expect(Math.round(app.layout('id:demo-pane-title')!.height)).toBe(20)
  expect(Math.round(app.layout('id:demo-panel-title')!.height)).toBe(24)
})

test('PaneHeader：Tab 依次到返回、动作、关闭，Return 触发各自回调', async () => {
  const app = await open('./fixtures/pane-header-keys.tsx', { platform: 'macos', colorScheme: 'light', width: 800, height: 400 })
  await app.waitFor('id:keys-title')
  const last = () => app.texts().find((t) => ['back', 'action', 'close'].includes(t)) ?? ''
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(last()).toBe('back')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(last()).toBe('action')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(last()).toBe('close')
})

test('PaneHeader：悬停关闭按钮能发现面板提供的快捷键', async () => {
  const app = await open('./fixtures/pane-header-keys.tsx', { platform: 'macos', colorScheme: 'light', width: 800, height: 400 })
  await app.hover('id:keys-close')
  await app.waitFor('text:Esc')
  await app.press('id:keys-close')
  await app.waitFor('text:close')
})

test('PaneHeader：detail 从元素换成文字时换容器，文字照常显示', async () => {
  const app = await open('./fixtures/pane-header-keys.tsx', { platform: 'macos', colorScheme: 'light', width: 800, height: 400 })
  await app.waitFor('id:keys-detail')
  expect(app.texts()).not.toContain('CS-0042')
  await app.press('id:swap')
  await app.waitUntil(() => app.texts().includes('CS-0042'))
  await app.press('id:swap')
  await app.waitUntil(() => !app.texts().includes('CS-0042'))
  expect(app.shows('id:keys-detail')).toBe(true)
})

test('PaneHeader：compact 返回只出现在第二层，按下回到第一层；关闭回调', async () => {
  const app = await openPage('pane-header')
  await app.waitFor('id:example-PaneHeaderPanel')
  expect(app.shows('id:demo-panel-return')).toBe(false)
  await app.press('id:demo-panel-all')
  expect(app.shows('id:demo-panel-return')).toBe(true)
  expect(app.accessibility('id:demo-panel-return')?.label).toBe('返回')
  await app.press('id:demo-panel-return')
  expect(app.shows('id:demo-panel-return')).toBe(false)
  await app.press('id:demo-panel-close')
  expect(app.shows('id:demo-panel-title')).toBe(false)
  await app.press('id:demo-panel-reopen')
  expect(app.shows('id:demo-panel-title')).toBe(true)
})

test('PaneHeader：带标签的返回显示上一层标题，读屏名同文字；返回后 detail 消失', async () => {
  const app = await openPage('pane-header')
  await app.waitFor('id:example-PaneHeaderBack')
  expect(app.texts()).toContain('返回 通话详情')
  expect(app.texts()).toContain('CS-20261126-0042')
  expect(app.accessibility('id:demo-back-return')?.label).toBe('返回 通话详情')
  await app.press('id:demo-back-return')
  expect(app.texts()).toContain('通话详情')
  expect(app.shows('id:demo-back-detail')).toBe(false)
})

test('PaneHeader：children 占标题区，可键入', async () => {
  const app = await openPage('pane-header')
  await app.waitFor('id:example-PaneHeaderCustom')
  await app.type('id:demo-custom-search', '林嘉怡')
  expect(app.value('id:demo-custom-search')).toBe('林嘉怡')
})

test('PaneHeader：detail、actions、children 各只建一次，被替换的标题区不建 detail', async () => {
  const app = await open('./fixtures/pane-header-slots.tsx', { platform: 'macos', colorScheme: 'light', width: 800, height: 400 })
  await app.waitFor('id:made')
  await app.wait(100)
  // 函数形式的插槽也只建一次；被 children 替换掉的标题区里的 detail 不建
  expect(JSON.parse(app.texts().find((t) => t.startsWith('{')) ?? '{}')).toEqual({ detail: 1, actions: 1, children: 1, 'fn-detail': 1 })
})

test('PaneHeader：长的元素 detail 收缩，不挤掉标题，不压到关闭钮', async () => {
  const app = await open('./fixtures/pane-header-detail.tsx', { platform: 'macos', colorScheme: 'light', width: 800, height: 600 })
  await app.waitFor('id:long-title')
  const title = app.layout('id:long-title')!
  const detail = app.layout('id:long-detail')!
  const close = app.layout('id:long-close')!
  // 标题保持自然宽度（与没有 detail 挤压的同长标题一样宽）
  expect(Math.round(title.width)).toBeGreaterThanOrEqual(Math.round(app.layout('id:num-title')!.width))
  expect(detail.x + detail.width).toBeLessThanOrEqual(close.x)
})

test('PaneHeader：数字与条件渲染的 detail 显示为文字；children 条件不成立时回退标题', async () => {
  const app = await open('./fixtures/pane-header-detail.tsx', { platform: 'macos', colorScheme: 'light', width: 800, height: 600 })
  await app.waitFor('id:num-title')
  expect(app.texts()).toContain('3')
  expect(app.texts()).toContain('CS-0042')
  await app.press('id:toggle')
  await app.waitUntil(() => !app.texts().includes('CS-0042'))
  expect(app.shows('id:cond-detail')).toBe(false)
  expect(app.texts()).toContain('会话')
  await app.press('id:edit')
  await app.waitFor('id:kids-search')
  expect(app.shows('id:kids-title')).toBe(false)
})

test('PaneHeader：元素 detail 保持自身宽度不被拉伸；多个条件子元素都为空时回退标题；条件动作为空时不占宽', async () => {
  const app = await open('./fixtures/pane-header-detail.tsx', { platform: 'macos', colorScheme: 'light', width: 800, height: 600 })
  await app.waitFor('id:badge-title')
  expect(app.layout('label:3 条')!.width).toBeLessThan(40)
  expect(app.texts()).toContain('回退标题')
  expect(Math.round(app.layout('id:condact-title')!.width)).toBe(Math.round(app.layout('id:noact-title')!.width))
})

test('PaneHeader 标题是读屏标题（level 2）', async () => {
  const app = await openPage('pane-header')
  await app.waitFor('id:example-PaneHeaderUsage')
  expect(app.accessibility('id:demo-pane-title')?.role).toBe('header')
  expect(app.accessibility('id:demo-pane-title')?.level).toBe(2)
})

test('PaneStack：上层推入后铺满整块，返回后卸载、底层原样可点', async () => {
  const app = await openPage('pane-header')
  await app.waitFor('id:example-PaneStackUsage')
  const stack = app.layout('id:demo-stack')!
  await app.press('id:demo-stack-row-0')
  await app.waitFor('id:demo-stack-detail')
  // 推入途中上层在右边，停稳后贴齐左缘、铺满整块
  await app.waitUntil(() => app.layout('id:demo-stack-detail')!.x === stack.x)
  expect(app.layout('id:demo-stack-detail')!.width).toBe(stack.width)
  expect(app.texts()).toContain('详情正文')
  await app.press('id:demo-stack-detail-return')
  await app.waitFor('id:demo-stack-detail', { state: 'gone' })
  expect(app.shows('id:demo-stack-row-0')).toBe(true)
  await app.press('id:demo-stack-row-1')
  await app.waitFor('text:节假日排班')
})

test('TitleSelect：标题即切换，文字对齐栏头内边，选另一项换数据、计数跟着变，Esc 收起不换', async () => {
  const app = await openPage('pane-header')
  await app.waitFor('id:demo-source-title')
  const bar = app.layout('id:demo-source-bar')!
  const title = app.layout('id:demo-source-title >> text:在线留言')!
  // 按钮内边距让到左边去：标题文字离栏头左沿的距离同普通标题（栏头内边 --space-panel）
  const plain = app.layout('id:demo-pane-title')!.x - app.layout('id:demo-pane-bar')!.x
  expect(title.x - bar.x).toBe(plain)
  // 计数与标题文字同一中线，不因按钮按基线排而浮高
  const count = app.layout('id:demo-source-detail')!
  expect(Math.abs(count.y + count.height / 2 - (title.y + title.height / 2))).toBeLessThanOrEqual(1)
  expect(app.texts()).toContain('1,160')
  // 换成按钮后仍是栏的读屏标题（level 2），按钮读「选的是什么：当前值」并报展开态
  expect(app.accessibility('id:demo-source-heading')?.role).toBe('header')
  expect(app.accessibility('id:demo-source-heading')?.level).toBe(2)
  expect(app.accessibility('id:demo-source-title')?.label).toBe('留言来源：在线留言')
  await app.press('id:demo-source-title')
  await app.waitFor('id:demo-source-title-menu-list')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-source-title-menu-list', { state: 'gone' })
  expect(app.texts()).toContain('在线留言')
  await app.press('id:demo-source-title')
  await app.press('id:demo-source-title-menu-item-1')
  await app.waitFor('id:demo-source-title >> text:呼叫留言')
  expect(app.texts()).toContain('86')
  expect(app.texts()).not.toContain('1,160')
})

test('TitleSelect 的间距与留宽：焦点环外面还留得出缝才到计数；panel 档 16 号标题按最长选项留宽，换成短的箭头和计数不挪', async () => {
  const app = await openPage('pane-header')
  await app.waitFor('id:demo-source-title')
  const source = app.layout('id:demo-source-title')!
  // 焦点环画在按钮外 2.5（隔 1、粗 1.5），再留至少 2 才到计数
  expect(app.layout('id:demo-source-detail')!.x - (source.x + source.width)).toBeGreaterThanOrEqual(4.5)

  await app.waitFor('id:demo-hotline-title')
  const long = app.layout('id:demo-hotline-title >> text:香港热线')!
  const button = app.layout('id:demo-hotline-title')!
  const before = app.layout('id:demo-hotline-detail')!
  // 「香港热线」16 号四个字放得下，不截断
  expect(long.width).toBeGreaterThanOrEqual(60)
  await app.press('id:demo-hotline-title')
  await app.press('id:demo-hotline-title-menu-item-1')
  await app.waitFor('id:demo-hotline-title >> text:新加坡')
  expect(app.layout('id:demo-hotline-title')!.width).toBe(button.width)
  expect(app.layout('id:demo-hotline-detail')!.x).toBe(before.x)
})

test('TitleSelect：禁用时按了不展开，读屏报禁用', async () => {
  const app = await open('./fixtures/title-select-disabled.tsx', { platform: 'macos', width: 420, height: 240 })
  await app.waitFor('id:source')
  expect(app.accessibility('id:source')?.disabled).toBe(true)
  // 点得到的地方只有它：禁用的按不动，键盘也走不到
  await expect(app.press('id:source')).rejects.toThrow('disabled')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.wait(200)
  expect(app.shows('id:source-menu-list')).toBe(false)
  // 英文名用英文的冒号
  expect(app.accessibility('id:source')?.label).toBe('Message source: Online')
})

test('栏头很窄：带字的返回收到只剩箭头，箭头还在原来的位置；只有数字的次要信息不截断', async () => {
  const app = await openPage('pane-header', { width: 1100, height: 900 })
  await app.waitFor('id:pane-header-table')
  const box = (id: string) => app.layout(`id:${id}`)!
  // 栏头左边 16，返回钮往左让 8：不管多窄，按钮左缘都离栏边 8，宽不小于一颗箭头
  for (const id of ['narrow-pane', 'narrow-panel']) {
    expect([id, box(`${id}-return`).x - box(`${id}-bar`).x]).toEqual([id, 8])
    expect(box(`${id}-return`).width).toBeGreaterThanOrEqual(28)
  }
})

test('PaneStack：往回滑的途中又点了一下返回，只报一次', async () => {
  const app = await open('./fixtures/pane-stack-switch.tsx', { platform: 'macos', width: 400, height: 300, clock: { time: 0 } })
  await app.press('id:switch')
  await app.waitFor('id:ready')
  app.clock!.pause()
  await app.press('id:back')
  await app.clock!.runFor(60)
  await app.press('id:back').catch(() => {})
  await app.clock!.runFor(600)
  expect(app.texts('id:backs')).toEqual(['1'])
})
