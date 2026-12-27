// covers: FixedTextField
import { expect, open, test } from 'nsh/test'

const openField = (params: Record<string, string | boolean> = {}) =>
  open('./fixtures/fixed-text-disable.tsx', { platform: 'macos', width: 420, height: 320, colorScheme: 'light', clipboard: '', host: { params } })
type App = Awaited<ReturnType<typeof openField>>
const read = (app: App) => app.accessibility('id:value')?.name
const node = (app: App) => app.accessibility('id:field-box')?.children?.[0]

/** 组字还没上屏。测试在 web 上还不能模拟组字，返回 false；别的错误照样报 */
const composing = (app: App) => app.compose('id:field', 'ni').then(() => true, (error: Error) => {
  if (error.message.startsWith('`compose` runs headless')) return false
  throw error
})

for (const order of [['set', 'toggle'], ['toggle', 'set']]) {
  test(`组字打到一半被禁用：外部的新值照常显示，接着打字不会用旧内容盖掉（${order.join('、')}）`, async () => {
    const app = await openField()
    await app.type('id:field', 'a')
    await app.waitFor('text:A|Ba')
    if (!(await composing(app))) return
    await app.press('id:toggle')
    for (const step of order) await app.press(`id:${step}`)
    await app.waitFor('text:外|部')
    expect(node(app)?.value).toBe('外转人工部')
    await app.type('id:field', 'z')
    await app.waitFor('text:外|部z')
  })
}

test('autoFocus 只在第一次出现时聚焦：从禁用恢复不抢别处的焦点', async () => {
  const app = await openField()
  await app.keyboard.press('x')
  await app.waitFor('text:A|Bx')
  await app.type('id:note', '1')
  await app.wait(100)
  expect(app.enabled('id:field')).toBe(false)
  for (const key of ['2', 'q']) await app.keyboard.press(key)
  await app.wait(200)
  expect(app.enabled('id:field')).toBe(true)
  expect([app.value('id:note'), read(app)]).toEqual(['12q', 'A|Bx'])
})

test('一开始就禁用的，恢复时也不抢焦点', async () => {
  const app = await openField({ disabled: true })
  await app.type('id:note', '2')
  await app.wait(200)
  await app.keyboard.press('q')
  expect([app.value('id:note'), read(app)]).toEqual(['2q', 'A|B'])
})

test('禁用的空框也显示占位，和启用时在同一处', async () => {
  const app = await openField({ empty: true })
  await app.waitFor('text:在前后写')
  const place = app.layout('text:在前后写')!
  await app.press('id:toggle')
  expect(app.enabled('id:field')).toBe(false)
  await app.waitFor('text:在前后写')
  expect(app.layout('text:在前后写')).toEqual(place)
})

test('正在编辑时被禁用、恢复后重新编辑再离开：每次离开各报一次失焦', async () => {
  const app = await openField({ disabled: true })
  const reports = () => app.accessibility('id:focus')?.name ?? ''
  await app.press('id:toggle')
  await app.type('id:field', 'x')
  expect(reports()).toBe('得')
  await app.keyboard.press('enter')
  await app.wait(100)
  expect(app.enabled('id:field')).toBe(false)
  expect(reports()).toBe('得失')
  await app.press('id:toggle')
  await app.wait(100)
  await app.type('id:field', 'y')
  await app.type('id:note', 'q')
  await app.wait(100)
  expect(reports()).toBe('得失得失')
})

test('正在编辑时按 Esc 关掉对话框：报一次失焦', async () => {
  const app = await openField({ disabled: true })
  await app.press('id:open-dialog')
  await app.waitFor('id:in-dialog')
  await app.type('id:in-dialog', 'x')
  expect(app.accessibility('id:focus')?.name).toBe('进')
  await app.keyboard.press('escape')
  await app.wait(500)
  expect(app.layout('id:in-dialog') ?? null).toBe(null)
  expect(app.accessibility('id:focus')?.name).toBe('进出')
})
