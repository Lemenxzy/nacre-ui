// covers: SearchField
import { expect, open, test } from './app'
import { openPage } from './gallery'

test('SearchField onArrowDown：焦点在框里按 ↓ 调用一次；没给时按 ↓ 什么也不做', async () => {
  const app = await openPage('search-field')
  await app.waitFor('id:search-arrow')
  const downs = () => app.accessibility('id:search-arrow-count')?.name
  expect(downs()).toBe('↓ 交出去 0 次')
  await app.type('id:search-arrow', 'a')
  await app.keyboard.press('down')
  await app.waitUntil(() => downs() === '↓ 交出去 1 次')
  await app.type('id:search-field-usage', 'a')
  await app.keyboard.press('down')
  await app.wait(100)
  expect(downs()).toBe('↓ 交出去 1 次')
})

const states = () => open('./fixtures/field-states.tsx', { platform: 'macos', width: 480, height: 900 })

test('SearchField：放大镜和字号跟着尺寸走，字离框边 13 加放大镜', async () => {
  const app = await states()
  await app.waitFor('id:search-xs')
  const icons = ['xs', 'sm', 'md', 'lg'].map((size) => {
    const box = app.layout(`id:search-${size}-frame`)!
    const text = app.layout(`id:search-${size}-input-box`)!
    // 左内边距 13（含 1 的边），放大镜后面隔 6
    return text.x - box.x - 13 - 6
  })
  expect(icons).toEqual([12, 14, 16, 16])
  // 原来 xs 的字是 13，和旁边 xs 的 TextField 对不上
  // 量占位宽用的那行字和输入框同一个字号，差一号就会以为放得下、直接切掉
  // 量宽的那行字藏着，读不到字号，按宽分：12、13 号一档比一档宽，后两档都是 14 号
  const widths = new Map<string, number>()
  const walk = (node: ReturnType<typeof app.layoutTree>[number]) => {
    if (node.testID) widths.set(node.testID, node.frame.width)
    node.children.forEach(walk)
  }
  app.layoutTree().forEach(walk)
  const [xs, sm, md, lg] = ['xs', 'sm', 'md', 'lg'].map((size) => widths.get(`search-${size}-placeholder-size`)!)
  expect([xs > 0 && xs < sm, sm < md, md === lg]).toEqual([true, true, true])
})

// 原来给输入框多留了 4：和框一样宽的占位字也被截成「…」，还盖上一层悬停看全文的提示
test('SearchField：占位字放得下就不截，放不下才截、悬停看全文', async () => {
  const app = await open('./fixtures/search-field-fit.tsx', { platform: 'macos', width: 480, height: 200, host: {} })
  await app.waitFor('id:fit')
  const natural = app.layout('id:natural')!.width
  /** 框里除了字还占多宽 */
  const chrome = 400 - app.layout('id:fit-input-box')!.width
  const full = app.texts('id:natural')[0]
  /** 停上去，屏上多出一份全文，就是截了、提示出来了 */
  const cut = async (room: number) => {
    await app.host.send('width', chrome + room)
    await app.waitUntil(() => Math.abs(app.layout('id:fit-input-box')!.width - room) < 0.5)
    await app.hover('id:natural')
    await app.wait(300)
    await app.hover('id:fit')
    await app.wait(800)
    return app.texts().filter((text) => text === full).length === 2
  }
  expect(await cut(natural)).toBe(false)
  expect(await cut(natural - 1)).toBe(true)
  expect(await cut(natural + 20)).toBe(false)
})

// 原来是 32、36、40、44，和同一行的按钮、输入框差 4 到 6
test('SearchField：手机四档和同档输入框一样高', async () => {
  const app = await open('./fixtures/field-states-touch.tsx', { platform: 'macos', width: 390, height: 844 })
  await app.waitFor('id:search-xs')
  const heights = (part: string) => ['xs', 'sm', 'md', 'lg'].map((size) => app.layout(`id:${part.replace('*', size)}`)!.height)
  expect(heights('search-*-frame')).toEqual([28, 36, 44, 50])
  expect(heights('text-*-box')).toEqual([28, 36, 44, 50])
})

test('SearchField：只读不能改也不能清空，Esc 不会清掉它；禁用、出错报给读屏', async () => {
  const app = await states()
  await app.waitFor('id:search-readonly')
  expect(app.value('id:search-readonly')).toBe('林嘉怡')
  expect(app.shows('id:search-readonly-clear')).toBe(false)
  expect(app.shows('id:search-disabled-clear')).toBe(false)
  expect(app.shows('id:search-invalid-clear')).toBe(true)
  expect(app.enabled('id:search-disabled')).toBe(false)
  await app.press('id:search-readonly').catch(() => {})
  await app.keyboard.press('escape')
  expect(app.value('id:search-readonly')).toBe('林嘉怡')
  expect(app.texts('id:search-commits')).toEqual(['提交 0 次'])
  // 放在 Field 里读它的标签
  expect(app.accessibility('id:search-invalid')?.label).toBe('客户姓名')
  const line = (id: string) => app.viewStyle(`id:search-${id}-frame`)?.borderColors?.[0]
  expect(line('invalid')).not.toBe(line('disabled'))
  expect(line('readonly')).not.toBe(line('disabled'))
})

test('SearchField 示例：查询写成「客户 ID：…」，不把 JSON 摆给人看', async () => {
  const app = await openPage('search-field')
  const scope = 'id:example-SearchFieldKeyword'
  await app.waitFor(`${scope} >> id:search-keyword-query`)
  await app.type(`${scope} >> id:filter-search`, 'C1024')
  await app.keyboard.press('enter')
  await app.waitUntil(() => app.texts('id:search-keyword-query').join() === '客户 ID：C1024')
})
