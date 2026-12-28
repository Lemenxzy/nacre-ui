// 插槽只建一次：`<If when={props.x}>{props.x}</If>` 对 JSX 插槽读两次，每读一次建一份，白建的那份连同里面的 effect 都是浪费（看板进入那一帧多建了一个时段切换）
import { expect, open, test } from 'nsh/test'

test('插槽内容只建一次：SectionHeader、ListRow、StatStrip、EmptyState、Disclosure、Tabs、StatCard、Alert、Avatar、MediaButton、Button、ToolbarButton、SelectTrigger、CallPanelHeader、ComposerFrame、ChatMessage、ChatBubble、TextField、Pager、PageIntro、Sidebar', async () => {
  const app = await open('./fixtures/slot-once.tsx', { platform: 'macos', width: 600, height: 1800 })
  await app.waitFor('id:counts')
  const counts = JSON.parse(app.texts().find((t) => t.startsWith('{'))!) as Record<string, number>
  const names = ['section-icon', 'section-extra', 'section-action', 'intro-leading', 'intro-aside', 'intro-children', 'row-leading', 'row-trailing', 'row-actions', 'strip-trailing', 'empty-illustration', 'empty-action',
    'disc-leading', 'disc-suffix', 'disc-trailing', 'disc-actions', 'tabs-trailing', 'stat-viz', 'alert-children', 'alert-actions', 'avatar-badge', 'media-overlay',
    'button-children', 'toolbar-children', 'select-trailing', 'call-actions', 'composer-footer', 'composer-children', 'popover-trigger', 'menu-trigger', 'filter-leading', 'text-trailing', 'text-m-trailing', 'text-m-footer', 'pager-leading',
    'sidebar-header', 'sidebar-item-trailing', 'status-action', 'status-leading',
    'chat-avatar', 'chat-leading', 'chat-actions', 'chat-below', 'chat-footer', 'bubble-status', 'bubble-quote', 'bubble-children']
  expect(Object.fromEntries(names.map((n) => [n, counts[n]]))).toEqual(Object.fromEntries(names.map((n) => [n, 1])))
  // 没渲染的分支里的插槽一份都不建（slot 的 computed 读到才算）
  expect(counts['inline-illustration']).toBeUndefined()
  // 输入区横排没有底栏、单行输入框没有 footer、展开的状态入口不用 leading 代替图标：这些插槽也不建
  expect(counts['composer-inline-footer']).toBeUndefined()
  expect(counts['text-single-footer']).toBeUndefined()
  expect(counts['status-leading-expanded']).toBeUndefined()
})

test('标题插槽内的条件切换时保留原来的组件实例', async () => {
  const app = await open('./fixtures/slot-once.tsx', { platform: 'macos', width: 600, height: 1800 })
  expect(app.shows('id:conditional-action')).toBe(false)
  await app.press('id:toggle-action')
  expect(app.texts()).toContain('instance 1')
  await app.press('id:toggle-action')
  expect(app.shows('id:conditional-action')).toBe(false)
  await app.press('id:toggle-action')
  expect(app.texts()).toContain('instance 1')
})

test('侧栏收起 / 展开：角标在行尾与图标角之间挪动，只建一次，叠角时缩成点、展开回到数字', async () => {
  const app = await open('./fixtures/slot-once-sidebar.tsx', { platform: 'macos', width: 400, height: 300 })
  await app.waitFor('id:item-badge')
  expect(app.texts()).toContain('3')
  const expanded = app.layout('id:item-badge')!
  await app.press('id:toggle-collapse')
  await app.wait(400)
  // 收起：角标挪到图标右上角，只亮一个点，数字进读屏名
  const corner = app.layout('id:item-badge')!
  expect(corner.x).toBeLessThan(expanded.x)
  expect([corner.width, corner.height]).toEqual([8, 8])
  expect(app.accessibility('id:item-badge')?.label).toBe('3 条未读')
  await app.press('id:toggle-collapse')
  await app.wait(400)
  expect(app.texts()).toContain('3')
  expect(Math.round(app.layout('id:item-badge')!.x)).toBe(Math.round(expanded.x))
  await app.press('id:toggle-collapse')
  await app.wait(400)
  await app.press('id:toggle-collapse')
  await app.wait(400)
  expect(app.texts()).toContain('made 1')
})

test('浮层的插槽也只建一次：Dialog 的标题行、正文、按钮行，Drawer 的正文和头部操作', async () => {
  const app = await open('./fixtures/slot-once-overlays.tsx', { platform: 'macos', width: 800, height: 600 })
  await app.waitFor('text:dialog-body')
  await app.keyboard.press('escape')
  await app.waitFor('text:dialog-header')
  const counts = JSON.parse(app.texts('id:counts').join('')) as Record<string, number>
  expect(counts).toEqual({ 'drawer-actions': 1, 'drawer-body': 1, 'dialog-footer': 1, 'dialog-body': 1, 'dialog-header': 1 })
})

test('转手的插槽：旁边的条件变了，正文不重建，输入框里的字和焦点都在', async () => {
  const app = await open('./fixtures/slot-keep.tsx', { platform: 'macos', width: 800, height: 600 })
  // 打第一个字时下面冒出字数，正文要是跟着重建，后面的字就没地方去了
  await app.type('id:title', 'a')
  await app.waitFor('text:1 个字')
  for (const key of ['b', 'c']) await app.keyboard.press(key)
  await app.waitFor('text:3 个字')
  // 勾上以后上面多一句说明，焦点还在这一行，空格能取消
  await app.press('id:urgent')
  await app.waitFor('text:加急的工单 30 分钟内要有人接')
  await app.keyboard.press('space')
  await app.waitFor('text:加急的工单 30 分钟内要有人接', { state: 'gone' })
  expect(app.texts('id:made')).toEqual(['第 1 份'])
})

test('手机上 DropdownMenu 的触发器、LongPressMenu 的内容也只建一次', async () => {
  const app = await open('./fixtures/slot-once-touch.tsx', { platform: 'ios', width: 402, height: 874 })
  await app.waitFor('id:counts')
  expect(JSON.parse(app.texts('id:counts').join(''))).toEqual({ trigger: 1, content: 1 })
})
