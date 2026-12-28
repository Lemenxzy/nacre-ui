// covers: TimeField
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('时间分段输入：从小时移动到分钟，调整值，禁用字段不可编辑', async () => {
  const app = await openPage('time-field')
  await app.waitFor('id:demo-time')
  expect(app.enabled('id:demo-time-disabled')).toBe(false)
  await app.press('id:demo-time >> text:09')
  await app.keyboard.press('right')
  await app.keyboard.press('up')
  await app.waitFor('id:demo-time >> text:31')
  expect(app.shows('id:demo-time >> text:09')).toBe(true)
  await shotOf(app, '.nsh/time-field-light.png')
  await app.setColorScheme('dark')
  await shotOf(app, '.nsh/time-field-dark.png')
})

const states = () => open('./fixtures/field-states.tsx', { platform: 'macos', width: 480, height: 900 })
const value = (app: Awaited<ReturnType<typeof states>>) => app.texts('id:time-value').join()

// 原来不能是空值；原生只在时间变了才报，从空着敲 00 收不到，0 点永远填不进去
test('没填时显示「--:--」，读屏名后面写未填写；敲 0 也填得进去，冒号不挪位置', async () => {
  const app = await states()
  await app.waitFor('id:time')
  expect(app.texts('id:time').join('')).toContain('--')
  expect(app.accessibility('id:time')?.children?.[0]?.label).toBe('提醒时间：未填写，必填，要晚于 09:00')
  const at = () => app.layout('id:time >> text:: >> nth=0')!.x
  const before = at()
  await app.press('id:time >> text:-- >> nth=0')
  await app.keyboard.press('0')
  await app.waitUntil(() => value(app) === '00:00')
  for (const key of ['right', '3', '0']) await app.keyboard.press(key)
  await app.waitUntil(() => value(app) === '00:30')
  expect(app.texts('id:time').join('')).not.toContain('--')
  expect(app.layout('id:time')!.width).toBe(96)
  // 填上以后冒号不挪位置
  expect(at()).toBe(before)
  expect(app.accessibility('id:time')?.children?.[0]?.label).toBe('提醒时间，必填，要晚于 09:00')
  await app.press('id:time-reset')
  await app.waitUntil(() => app.texts('id:time').join('').includes('--'))
  await app.press('id:time >> text:-- >> nth=0')
  for (const key of ['1', '5', '4', '5']) await app.keyboard.press(key)
  await app.waitUntil(() => value(app) === '15:45')
})

test('焦点不在没填的时间框里时，0 不会被它收走', async () => {
  const app = await states()
  await app.waitFor('id:time')
  await app.press('id:time >> text:-- >> nth=0')
  await app.type('id:text-unnamed', '1')
  await app.keyboard.press('0')
  await app.waitUntil(() => app.value('id:text-unnamed') === '10')
  expect(value(app)).toBe('没填')
})

test('数字离框边 13、字和同档的 TextField 一样大；只读是能选中的文字', async () => {
  const app = await openPage('time-field')
  await app.waitFor('id:demo-time')
  const box = app.layout('id:demo-time')!
  expect(app.layout('id:demo-time >> text:09')!.x - box.x).toBe(13)
  expect(app.spanStyle('id:demo-time >> text:09').fontSize).toBe(13)
  expect(app.spanStyle('id:demo-time-disabled >> text:12').fontSize).toBe(14)
  expect(app.layout('id:demo-time-disabled')!.height).toBe(32)
  expect(app.value('id:demo-time-readonly')).toBe('09:00')
  expect(app.accessibility('id:demo-time-readonly')?.label).toBe('上班时间')
})
