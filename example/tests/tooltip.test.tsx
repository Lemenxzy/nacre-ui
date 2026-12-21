// covers: HelpTip, TooltipLabel
import { expect, open, test } from 'nsh/test'
import { shot } from 'nacre-ui/testing'
import { openPage } from './gallery'

test('HelpTip：读屏名就是提示文字；悬停出提示', async () => {
  const app = await openPage('tooltip')
  await app.waitFor('id:example-TooltipHelpTip')
  const label = '从客户第一条消息到坐席首次回复，不含排队'
  expect(app.accessibility(`label:${label}`)?.role).toBe('button')
  await app.hover(`label:${label}`)
  await app.waitUntil(() => app.texts().includes(label))
  await app.hover(`text:${label}`)
  await app.wait(600)
  expect(app.texts().includes(label)).toBe(true)
  await app.keyboard.press('escape')
  await app.waitUntil(() => !app.texts().includes(label))
})

// 照 NSH 官方的 Tooltip：停留后出现，移开收起；提示不参与按键（Esc 留给输入框、浮层，同 AppKit 的 toolTip），也从不接指针，指针移到提示所在处就是离开了触发器
test('文字提示：悬停出现，移开收起；提示不接指针', async () => {
  const app = await openPage('tooltip')
  const example = 'id:example-TooltipPlacement'
  const trigger = example + ' >> text:已同步'
  const hint = 'text:最后同步：今天 14:05'
  await app.hover(trigger)
  await app.waitFor(hint)
  await app.hover(example + ' >> text:下一个会话')
  await app.waitFor(hint, { state: 'gone' })
  await app.hover(trigger)
  await app.waitFor(hint)
  await app.hover(hint)
  await app.waitFor(hint, { state: 'gone' })
})

test('tooltip 按动作分行展示快捷键，保留触发器的读屏名', async () => {
  const app = await openPage('tooltip')
  const button = 'id:demo-tip-shortcuts'
  await app.waitFor(button)
  await app.scroll('id:gallery-scroll', Math.max(0, app.layout(button)!.y - 320))
  await app.hover(button)
  await app.waitFor('text:⌥T')
  expect(app.accessibility(button)?.label).toBe('写作助手')
  expect(app.layout('text:⌥P')!.y).toBeGreaterThan(app.layout('text:⌥T')!.y)
  expect(app.layout('text:翻译')!.y).toBe(app.layout('text:⌥T')!.y)
  expect(app.layout('text:润色')!.y).toBe(app.layout('text:⌥P')!.y)
  await shot(app, '.nsh/shots/writing-shortcuts-light.png')
  await shot(app, '.nsh/shots/writing-shortcuts-dark.png')
})

test('独立文字提示的焦点框左右留 8pt、上下留 4pt', async () => {
  const app = await openPage('tooltip')
  const id = 'id:demo-tooltip-label-1'
  await app.waitFor(id)
  expect(app.accessibility(id)?.description).toBe('最后同步：今天 14:05')
  expect(app.accessibility('id:demo-tooltip-label-3')?.description).toBe('切到下一个会话 ⌘]')
  const outer = app.layout(id)!
  const inner = app.layout(id + '-label')!
  expect(inner.x - outer.x).toBe(8)
  expect(outer.width - inner.width).toBe(16)
  expect(inner.y - outer.y).toBe(4)
  expect(outer.height - inner.height).toBe(8)
  await app.hover(id)
  await app.waitFor('text:最后同步：今天 14:05')
  await shot(app, '.nsh/shots/tooltip-label-light.png')
  await shot(app, '.nsh/shots/tooltip-label-dark.png')
})

test('Tab 聚焦文字只画焦点框、不出提示（macOS 平台规则），悬停照常出', async () => {
  const app = await open('./fixtures/tooltip-label.tsx', { platform: 'macos', colorScheme: 'light', width: 520, height: 200 })
  const hint = 'text:最后同步：今天 14:05'
  await app.waitFor('id:sync-label')
  await app.keyboard.press('tab')
  await app.wait(700)
  expect(app.shows(hint)).toBe(false)
  await shot(app, '.nsh/shots/tooltip-label-keyboard-light.png')
  await shot(app, '.nsh/shots/tooltip-label-keyboard-dark.png')
  await app.hover('id:sync-label')
  await app.waitFor(hint)
})

test('画廊三段文字提示：Tab 进出与方向键不出提示（macOS 平台规则），离开后方向键交还', async () => {
  const app = await openPage('tooltip')
  const hints = ['text:最后同步：今天 14:05', 'text:切到下一个会话']
  const noHint = () => hints.every((hint) => !app.shows(hint))
  await app.press('id:example-TooltipPlacement-tab-code')
  await app.keyboard.press('left')
  await app.waitFor('id:demo-tooltip-label-1')
  await app.keyboard.press('tab') // 示例的第一段
  await app.keyboard.press('right')
  await app.keyboard.press('right')
  await app.keyboard.press('left')
  await app.keyboard.press('tab')
  await app.keyboard.press('shift+tab')
  await app.wait(700)
  expect(noHint()).toBe(true)
  await app.keyboard.press('left') // 第一段
  await app.keyboard.press('shift+tab') // 回到示例页签
  await app.keyboard.press('right')
  await app.waitFor('id:example-TooltipPlacement-code')
})
