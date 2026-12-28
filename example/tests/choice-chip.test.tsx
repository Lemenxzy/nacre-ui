// covers: ChoiceChip
import { expect, open, test } from 'nsh/test'
import { checkedOf, openPage } from './gallery'
import { shot } from 'nacre-ui/testing'
import theme from 'nacre-ui/theme.json'

test('ChoiceChip：读作 checkbox、读屏名是 label，点了切换 checked', async () => {
  const app = await openPage('choice-chip')
  await app.waitFor('id:choice-usage-incomplete')
  const node = app.accessibility('id:choice-usage-incomplete')
  expect(node?.role).toBe('checkbox')
  expect(node?.label).toBe('不够完整')
  expect(checkedOf(app, 'id:choice-usage-incomplete')).toBe('true')
  expect(checkedOf(app, 'id:choice-usage-inaccurate')).toBe('false')
  await app.press('id:choice-usage-inaccurate')
  expect(checkedOf(app, 'id:choice-usage-inaccurate')).toBe('true')
  expect(app.texts()).toContain('已选 2')
  await app.press('id:choice-usage-incomplete')
  expect(checkedOf(app, 'id:choice-usage-incomplete')).toBe('false')
  expect(app.texts()).toContain('已选 1')
})

test('ChoiceChip：xs 24、sm 28；选中用淡底，切换时相邻选项保持原位；禁用不响应', async () => {
  const app = await openPage('choice-chip')
  await app.waitFor('id:choice-sm-on')
  expect(app.layout('id:choice-usage-tone')?.height).toBe(24)
  expect(app.layout('id:choice-sm-on')?.height).toBe(28)
  await app.press('id:gallery-preset-olo')
  const chip = 'id:choice-sm-on'
  const neighbor = 'id:choice-sm-off'
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    await app.waitUntil(() => app.viewStyle(chip)?.backgroundColor === theme.cssVars[scheme].selection + 'ff')
    const width = app.layout(chip)?.width
    const nextX = app.layout(neighbor)?.x
    await app.press(chip)
    await app.waitUntil(() => checkedOf(app, chip) === 'false')
    expect(app.layout(chip)?.width).toBe(width)
    expect(app.layout(neighbor)?.x).toBe(nextX)
    await app.press(chip)
  }
  expect(app.viewStyle('id:choice-sm-off')?.backgroundColor).toBeFalsy()
  expect(app.enabled('id:choice-sm-disabled')).toBe(false)
  expect(app.accessibility('id:choice-sm-disabled')?.disabled).toBe(true)
  expect(checkedOf(app, 'id:choice-sm-disabled-on')).toBe('true')
})

test('ChoiceChip：Tab 停在每一枚，空格切换', async () => {
  const app = await openPage('choice-chip')
  await app.waitFor('id:choice-usage-inaccurate')
  // F6 到正文：落在「用法」的预览 / 代码页签；Tab 一次进到第一枚
  for (let i = 0; i < 3; i++) await app.keyboard.press('f6')
  await app.keyboard.press('tab')
  await app.keyboard.press('space')
  await app.waitUntil(() => checkedOf(app, 'id:choice-usage-inaccurate') === 'true')
  await app.keyboard.press('tab')
  await app.keyboard.press('space')
  await app.waitUntil(() => checkedOf(app, 'id:choice-usage-incomplete') === 'false')
})

test('ChoiceChip：容器比文字窄，字留在芯片里面，短的那枚不受影响', async () => {
  const app = await open('./fixtures/narrow-text.tsx', { platform: 'macos', width: 400, height: 300 })
  await app.waitFor('id:chip')
  for (const id of ['chip', 'chip-wrap']) {
    const chip = app.layout(`id:${id}`)!
    const text = app.layout(`id:${id} >> text:回复得又快又准确而且很有耐心`)!
    expect(chip.width).toBeLessThanOrEqual(128)
    expect(text.x).toBeGreaterThan(chip.x)
    expect(text.x + text.width).toBeLessThan(chip.x + chip.width)
  }
  const short = app.layout('id:chip-short')!
  expect(app.layout('id:chip-short >> text:短')!.x + app.layout('id:chip-short >> text:短')!.width).toBeLessThan(short.x + short.width)
})

test('ChoiceChip：截图（浅 / 深）', async () => {
  const app = await openPage('choice-chip')
  await app.waitFor('id:choice-sm-on')
  await app.scroll('id:example-ChoiceChipUsage', 500)
  await shot(app, '.nsh/shots/choice-chip-light.png')
  await shot(app, '.nsh/shots/choice-chip-dark.png')
})
