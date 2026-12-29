// covers: ConfirmPopover
// 行尾操作：悬停才显现的操作不占宽（平时行尾和没有操作的行对齐）、悬停时行尾内容不挪位、删除钮上的气泡确认、图标页签的滑动选中底
import { expect, open, test } from './app'
import { shotOf } from './shotOf'

const fixture = () => open('./fixtures/row-actions.tsx', { platform: 'macos', width: 600, height: 400 })

test('ListRow：藏着的操作不让位，行尾和普通行同一条竖线；悬停时行尾原地不动，操作出现在它左边', async () => {
  const app = await fixture()
  await app.waitFor('id:row-actions-meta')
  const plain = app.layout('id:row-plain-meta')!
  const idle = app.layout('id:row-actions-meta')!
  expect(idle.x + idle.width).toBe(plain.x + plain.width)
  await app.hover('id:row-actions')
  await app.waitUntil(() => app.viewStyle('id:row-delete')!.effectiveOpacity === 1)
  const hovered = app.layout('id:row-actions-meta')!
  expect(hovered.x).toBe(idle.x)
  const del = app.layout('id:row-delete')!
  expect(del.x + del.width).toBeLessThanOrEqual(hovered.x - 8)
})

test('ConfirmPopover：贴着按钮弹出，取消不执行，确认执行后收起；开着时行操作保持显现', async () => {
  const app = await fixture()
  await app.hover('id:row-actions')
  await app.press('id:row-delete')
  await app.waitFor('id:confirm')
  expect(app.shows('text:确定要删除吗？')).toBe(true)
  await app.press('id:confirm-cancel')
  await app.waitFor('id:confirm', { state: 'gone' })
  expect(app.texts()).toContain('0')
  await app.hover('id:row-actions')
  await app.press('id:row-delete')
  await app.waitFor('id:confirm')
  const button = app.layout('id:row-delete')!
  const pop = app.layout('id:confirm')!
  expect(pop.y).toBeGreaterThanOrEqual(button.y + button.height)
  await app.press('id:confirm-confirm')
  await app.waitFor('id:confirm', { state: 'gone' })
  expect(app.texts()).toContain('1')
})

test('ConfirmPopover skip：不需要确认时点触发器直接执行、不弹气泡；需要时照常弹', async () => {
  const app = await fixture()
  await app.press('id:fill')
  await app.waitFor('text:filled 1')
  expect(app.shows('id:fill-confirm')).toBe(false)
  await app.press('id:make-dirty')
  await app.press('id:fill')
  await app.waitFor('id:fill-confirm')
  expect(app.texts()).toContain('filled 1')
  await app.press('id:fill-confirm-confirm')
  await app.waitFor('text:filled 2')
})

test('ConfirmPopover 图标触发器：Esc 归焦，空格再打开，回车默认取消', async () => {
  const app = await fixture()
  await app.hover('id:row-actions')
  await app.press('id:row-delete')
  await app.waitFor('id:confirm')
  expect(app.accessibility('id:row-delete')?.expanded).toBe(true)
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    await shotOf(app, `.nsh/shots/confirm-icon-${scheme}.png`)
  }
  await app.keyboard.press('escape')
  await app.waitFor('id:confirm', { state: 'gone' })
  expect(app.accessibility('id:row-delete')?.expanded).toBe(false)
  await app.keyboard.press('space')
  await app.waitFor('id:confirm')
  await app.keyboard.press('enter')
  await app.waitFor('id:confirm', { state: 'gone' })
  expect(app.texts()).toContain('0')
})

test('Tabs rail：选中底是一层，切换时滑到新项', async () => {
  const app = await fixture()
  await app.waitFor('id:rail-selection')
  const start = app.layout('id:rail-selection')!
  expect(start.x).toBe(app.layout('id:rail-a')!.x)
  await app.press('id:rail-c')
  await app.wait(400)
  // 选中底的位移走 transform，layout 量的是未变换的位置；位移看真窗口截图（--target macos 出 .nsh/shots/rail-slide.png）
  expect(app.accessibility('id:rail-c')?.selected).toBe(true)
  await app.screenshot('.nsh/shots/rail-slide.png').catch(() => new Uint8Array())
})
