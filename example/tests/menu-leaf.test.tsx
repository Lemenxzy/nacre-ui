// covers: GrowMenu, DropdownMenu
// 没有 onSelect 的叶子菜单项：两套菜单同一条规则（component-standard §1），键盘跳过、读屏报禁用、不可点
import { expect, open, test } from 'nsh/test'

const fixture = () => open('./fixtures/menu-leaf.tsx', { platform: 'macos', colorScheme: 'light', width: 440, height: 360 })

test('GrowMenu：没有 onSelect 的叶子项是禁用行，不可点、方向键跳过；有子菜单的项照常可用', async () => {
  const app = await fixture()
  await app.press('id:grow')
  await app.waitFor('id:menu >> label:没有动作')
  expect(app.accessibility('id:menu >> label:没有动作')?.disabled).toBe(true)
  expect(app.accessibility('id:menu >> label:展开')?.disabled).not.toBe(true)
  // 禁用行点不了（nsh/test 的 press 对禁用元素直接报错，见上一行断言）
  expect(app.enabled('id:menu >> label:没有动作')).toBe(false)
  await app.keyboard.press('home')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor('text:选择最后一项')
})

test('DropdownMenu：没有 onSelect 的叶子项同样禁用，方向键跳过', async () => {
  const app = await fixture()
  await app.press('id:dropdown')
  await app.waitFor('label:没有动作')
  expect(app.accessibility('label:没有动作')?.disabled).toBe(true)
  await app.keyboard.press('home')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor('text:选择最后一项')
})

test('DropdownMenu：禁用的子菜单行指上去不变底色，也不展开', async () => {
  const app = await fixture()
  await app.press('id:dropdown')
  await app.waitFor('id:sub-off')
  const ground = (row: string) => JSON.stringify(app.viewStyle(`id:${row}`)?.backgroundColor ?? null)
  const rest = ground('sub-off')
  await app.hover('id:sub-on')
  await app.waitUntil(() => ground('sub-on') !== rest)
  await app.hover('id:sub-off')
  // 上一行的底退掉，说明指针已经到了这一行
  await app.waitUntil(() => ground('sub-on') === rest)
  expect(ground('sub-off')).toBe(rest)
  expect(app.shows('label:按渠道')).toBe(false)
})
