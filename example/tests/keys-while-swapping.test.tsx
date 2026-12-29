// covers: QueryTable
// 组件标准 3.25：换数据时表格分几帧换行，这几帧里按的方向键和回车不能丢，也不能打开别的行
import { expect, open, test } from './app'

const read = (app: Table, id: string) => app.accessibility(`id:${id}`)?.label ?? ''
const busy = (app: Table) => app.accessibility('id:table-table')?.busy === true
/** 停在谁上面、在第几行；打开了谁 */
const result = (app: Table) => {
  const at = Number(/当前第 (\d+) 行/.exec(app.accessibility('id:table-data-table')?.label ?? '')?.[1] ?? 0)
  return `${at ? `${read(app, 'names').split(' ')[at - 1]}@${at}` : 'none'} / ${read(app, 'opened')}`
}

/** a、b、c 三行的表，先往下走 `steps` 行 */
async function start(steps: number) {
  const app = await open('./fixtures/moving-rows.tsx', { platform: 'macos', colorScheme: 'light', width: 420, height: 420 })
  await app.keyboard.press('f9')
  for (let i = 0; i < steps; i++) await app.keyboard.press('down')
  return app
}
type Table = Awaited<ReturnType<typeof start>>

/** 停住时钟，按 `refresh` 换数据，趁行还没换完按下 `keys`，再放开时钟等它换完 */
async function during(app: Table, refresh: string, ...keys: string[]) {
  app.clock!.pause()
  await app.keyboard.press(refresh)
  expect(busy(app)).toBe(true)
  for (const key of keys) await app.keyboard.press(key)
  expect(busy(app)).toBe(true)
  app.clock!.resume()
  await app.waitUntil(() => !busy(app))
  await app.wait(100)
  return result(app)
}

test('按的 ↓ 补上：停在 a，上面来了一条新的，按两下走到 c', async () => {
  expect(await during(await start(1), 'f1', 'down', 'down')).toBe('c@4 / none')
})
test('还没有当前行时按 ↓，换完停在新的第一行', async () => {
  expect(await during(await start(0), 'f5', 'down')).toBe('x@1 / none')
})
test('回车：换完还是原来那条就打开它', async () => {
  expect(await during(await start(2), 'f1', 'enter')).toBe('b@3 / b')
})
test('回车：原来那条没了，落到下一条，不打开', async () => {
  expect(await during(await start(2), 'f3', 'enter')).toBe('c@2 / none')
})
test('回车：整份换掉，不打开', async () => {
  expect(await during(await start(2), 'f5', 'enter')).toBe('none / none')
})
test('先 ↓ 再回车：走到的还是按键时以为的那条才打开', async () => {
  expect(await during(await start(1), 'f1', 'down', 'enter')).toBe('b@3 / b')
  // 停在 a 按 ↓，以为是 b；b 刚好没了，走到的是 c
  expect(await during(await start(1), 'f3', 'down', 'enter')).toBe('c@2 / none')
  // 整份换掉以后 ↓ 停在 x，不是原来的任何一条
  expect(await during(await start(1), 'f5', 'down', 'enter')).toBe('x@1 / none')
})
test('打开一次就停：连按两下回车只打开一次，回车以后的键也不要了', async () => {
  const twice = await start(2)
  expect(await during(twice, 'f1', 'enter', 'enter')).toBe('b@3 / b')
  expect(read(twice, 'openings')).toBe('b')
  const further = await start(1)
  expect(await during(further, 'f1', 'enter', 'down', 'enter')).toBe('a@2 / a')
  expect(read(further, 'openings')).toBe('a')
})
test('焦点在表格里时按的回车也补', async () => {
  const app = await start(0)
  await app.keyboard.press('f10')
  await app.press('text:cell a')
  await app.keyboard.press('down')
  expect(result(app)).toBe('b@2 / a')
  expect(await during(app, 'f1', 'enter')).toBe('b@3 / b')
})
test('补过的键不留到下一次：再换一批数据，当前行还跟着原来那条', async () => {
  const app = await start(1)
  expect(await during(app, 'f1', 'down')).toBe('b@3 / none')
  expect(await during(app, 'f1')).toBe('b@4 / none')
})
test('回车：两条编号一样、又都换了新对象，分不清就不打开', async () => {
  const app = await start(0)
  await app.keyboard.press('f7')
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  expect(result(app)).toBe('a2@2 / none')
  // 两份里按着走都停在第 2 行、编号都是 a，还是不能认定是同一条
  expect(await during(app, 'f6', 'up', 'down', 'enter')).toBe('a2@2 / none')
})
test('换到一半又来一批：键还是对着最早那份算', async () => {
  const app = await start(1)
  app.clock!.pause()
  await app.keyboard.press('f1')
  await app.keyboard.press('down')
  expect(await during(app, 'f1', 'enter')).toBe('b@4 / b')
})
test('在等请求时按的键照旧不理，请求回来也不补', async () => {
  const app = await start(1)
  await app.keyboard.press('f11')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.keyboard.press('f11')
  expect(result(app)).toBe('a@1 / none')
})
test('边换行边等请求（切到有缓存的结果）：这时按的键也不理', async () => {
  // 请求在换完之前就回来了，也不补
  expect(await during(await start(1), 'f1', 'f11', 'down', 'enter', 'f11')).toBe('a@2 / none')
})
test('换行途中又开始等请求：记下的键也不要了', async () => {
  const app = await start(1)
  app.clock!.pause()
  for (const key of ['f1', 'down', 'enter', 'f11']) await app.keyboard.press(key)
  app.clock!.resume()
  await app.wait(300)
  await app.keyboard.press('f11')
  expect(result(app)).toBe('a@2 / none')
})
test('整页都归表格（arrowKeys="page"）：换完之前焦点进了输入框，也不补', async () => {
  const app = await start(1)
  app.clock!.pause()
  for (const key of ['f1', 'down', 'enter']) await app.keyboard.press(key)
  await app.type('id:elsewhere', '字')
  expect(busy(app)).toBe(true)
  app.clock!.resume()
  await app.waitUntil(() => !busy(app))
  expect(result(app)).toBe('a@2 / none')
  expect(read(app, 'elsewhere')).toBe('在')
})
test('换完之前弹出了对话框：键盘归它，不补', async () => {
  const app = await start(1)
  app.clock!.pause()
  for (const key of ['f1', 'down', 'enter', 'f12']) await app.keyboard.press(key)
  expect(app.shows('id:cover')).toBe(true)
  expect(busy(app)).toBe(true)
  app.clock!.resume()
  await app.waitUntil(() => !busy(app))
  expect(result(app)).toBe('a@2 / none')
})
test('换完之前焦点已经去了别处：不补，也不把焦点抢回来', async () => {
  const app = await start(0)
  await app.keyboard.press('f10')
  await app.press('text:cell a')
  expect(result(app)).toBe('a@1 / a')
  app.clock!.pause()
  for (const key of ['f1', 'down', 'enter']) await app.keyboard.press(key)
  await app.type('id:elsewhere', '字')
  expect(busy(app)).toBe(true)
  app.clock!.resume()
  await app.waitUntil(() => !busy(app))
  expect(result(app)).toBe('a@2 / a')
  expect(read(app, 'elsewhere')).toBe('在')
})
