// covers: FilterChip
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre-ui/testing'
import theme from 'nacre-ui/theme.json'

const label = (app: Awaited<ReturnType<typeof openPage>>, id: string) => app.accessibility(`id:${id}`)?.label ?? ''

test('FilterChip：Tab 从芯片进清空按钮时仍可见，Enter 清除客户名', async () => {
  const app = await openPage('filter', { width: 1100 })
  await app.press('id:example-FilterChipEditors-tab-preview')
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.wait(180)
  expect(app.viewStyle('id:filter-clear-customerName')?.effectiveOpacity).toBe(1)
  await app.keyboard.press('enter')
  await app.waitUntil(() => label(app, 'filter-chip-customerName') === '客户名')
})

test('FilterChip size="xs"：高 20，testID 落在芯片上、编辑器是 `${testID}-options`', async () => {
  const app = await openPage('filter')
  await app.waitFor('id:filter-compact-channel')
  expect(app.layout('id:filter-compact-channel')?.height).toBe(20)
  expect(app.layout('id:filter-chip-channelType')?.height).toBe(28)
  expect(app.accessibility('id:filter-compact-channel')?.role).toBe('button')
  await app.press('id:filter-compact-status')
  await app.waitFor('id:filter-compact-status-options')
  expect(app.accessibility('id:filter-compact-status')?.expanded).toBe(true)
  await app.press('id:filter-compact-status-options >> text:未解决')
  // 多选勾一下就生效（ADR 0036），浮层不关
  expect(label(app, 'filter-compact-status')).toBe('状态：未解决')
  expect(app.shows('id:filter-compact-status-options')).toBe(true)
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-compact-status-options', { state: 'gone' })
})

test('FilterChip clearOnReselect：单选再点已选项清空，点别的项换值', async () => {
  const app = await openPage('filter')
  await app.waitFor('id:filter-compact-channel')
  expect(label(app, 'filter-compact-channel')).toBe('渠道：App')
  await app.press('id:filter-compact-channel')
  await app.waitFor('id:filter-compact-channel-options')
  await app.press('id:filter-compact-channel-options >> text:网页')
  await app.waitFor('id:filter-compact-channel-options', { state: 'gone' })
  expect(label(app, 'filter-compact-channel')).toBe('渠道：网页')
  await app.press('id:filter-compact-channel')
  await app.waitFor('id:filter-compact-channel-options')
  await app.press('id:filter-compact-channel-options >> text:网页')
  await app.waitFor('id:filter-compact-channel-options', { state: 'gone' })
  expect(label(app, 'filter-compact-channel')).toBe('渠道')
})

test('FilterChip：不给 clearOnReselect 时再点已选项保持不变', async () => {
  const app = await openPage('filter')
  await app.waitFor('id:filter-chip-channelType')
  await app.press('id:filter-chip-channelType')
  await app.press('id:filter-editor-channelType >> text:App')
  await app.waitUntil(() => label(app, 'filter-chip-channelType') === '渠道：App')
  await app.press('id:filter-chip-channelType')
  await app.waitFor('id:filter-editor-channelType')
  await app.press('id:filter-editor-channelType >> text:App')
  await app.waitFor('id:filter-editor-channelType', { state: 'gone' })
  expect(label(app, 'filter-chip-channelType')).toBe('渠道：App')
})

test('FilterChip disabledReason：禁用的芯片读 disabled、点不开', async () => {
  const app = await openPage('filter')
  await app.waitFor('id:filter-compact-locked')
  expect(app.enabled('id:filter-compact-locked')).toBe(false)
  expect(app.accessibility('id:filter-compact-locked')?.disabled).toBe(true)
  await app.hover('id:filter-compact-locked')
  expect(app.shows('id:filter-compact-locked-options')).toBe(false)
})

test('FilterChip：紧凑尺寸截图（浅 / 深）', async () => {
  const app = await openPage('filter')
  await app.waitFor('id:example-FilterChipCompact')
  await app.scroll('id:example-FilterChipStates', 400)
  await app.hover('id:filter-compact-locked')
  await app.wait(1200)
  await shot(app, '.nsh/shots/filter-chip-compact-light.png')
  await shot(app, '.nsh/shots/filter-chip-compact-dark.png')
})

test('状态筛选：已完结保留勾，指针和方向键只移动一行淡底', async () => {
  const app = await openPage('filter', { colorScheme: 'light' })
  await app.press('id:gallery-preset-olo')
  const chip = 'id:example-FilterBarUsage >> id:filter-chip-status'
  const open = 'id:filter-editor-status >> label:处理中'
  const closed = 'id:filter-editor-status >> label:已完结'
  const bg = (row: string) => app.viewStyle(row)?.backgroundColor
  await app.press(chip)
  await app.press(closed)
  await app.waitFor(closed, { state: 'gone' })
  await app.press(chip)
  await app.waitFor(closed)
  for (const mode of ['light', 'dark'] as const) {
    await app.setColorScheme(mode)
    await app.hover(closed)
    await app.hover(open)
    const tint = theme.cssVars[mode]['menu-current'] + 'ff'
    await app.waitUntil(() => bg(open) === tint)
    expect(bg(closed)).not.toBe(tint)
    expect(app.accessibility(closed)?.checked).toBe('true')
    await shot(app, `.nsh/shots/filter-status-hover-${mode}.png`)
    await app.keyboard.press('down')
    await app.waitUntil(() => bg(closed) === tint)
    expect(bg(open)).not.toBe(tint)
    expect(app.accessibility(closed)?.checked).toBe('true')
    await shot(app, `.nsh/shots/filter-status-keyboard-${mode}.png`)
  }
})
