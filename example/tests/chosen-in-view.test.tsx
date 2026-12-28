// covers: SelectMenu, ComboboxPopover, Combobox, DropdownMenu, Cascader, FilterBar, TouchComboboxSheet, TouchCascaderSheet
// 组件标准 9.12、9.13：打开时已选的那一行就在眼前，键盘从它起；没选过的从头起
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'

const KINDS = [
  ['open-search', 'SelectMenu 带搜索'],
  ['open-plain', 'SelectMenu 不带搜索'],
  ['open-several', 'ComboboxPopover 选了几个'],
  ['open-menu', 'DropdownMenu'],
  ['cascader', 'Cascader'],
  ['filter', '筛选的树'],
] as const

const launch = (platform: 'macos' | 'ios') =>
  open('./fixtures/chosen-in-view.tsx', platform === 'macos' ? { platform, width: 900, height: 700 } : { platform })

/** 眼下看得见的是第几项到第几项 */
function seen(app: App): number[] {
  return Array.from({ length: 30 }, (_, i) => i + 1).filter((n) =>
    Array.from({ length: app.count(`text:第 ${n} 项`) }, (_, k) => app.layout(`text:第 ${n} 项 >> nth=${k}`)).some((at) => at && !at.clipped && !at.hidden),
  )
}

async function openList(app: App, id: string): Promise<void> {
  await app.press(id === 'filter' ? 'text:第 20 项' : `id:${id}`)
  await app.waitUntil(() => seen(app).length > 3)
  await app.wait(200)
}

for (const platform of ['macos', 'ios'] as const) {
  for (const [id, name] of KINDS) {
    test(`${platform === 'ios' ? '手机 ' : ''}${name}：打开就看得见已选的第 20 项，页面不动`, async () => {
      const app = await launch(platform)
      const top = () => app.layout('id:picked')?.y
      const before = top()
      await openList(app, id)
      const rows = seen(app)
      expect(rows).toContain(20)
      expect(rows).toContain(19)
      expect(rows).not.toContain(1)
      expect(top()).toBe(before)
    })
  }

  test(`${platform === 'ios' ? '手机 ' : ''}没选过的从头起`, async () => {
    const app = await launch(platform)
    await openList(app, 'open-empty')
    expect(seen(app)[0]).toBe(1)
  })
}

test('手机上开着的时候再勾别的，列表不跟着滚；关掉再开，又停在已选的那一行', async () => {
  const app = await launch('ios')
  await openList(app, 'open-several')
  const before = seen(app)
  await app.press(`text:第 ${before[1]} 项`)
  await app.wait(300)
  expect(seen(app)).toEqual(before)
  await app.press('id:several-cancel')
  await app.waitFor('id:several-cancel', { state: 'gone' })
  await openList(app, 'open-several')
  expect(seen(app)).toEqual(before)
})

test('打开时选项还在加载：到了以后停在已选的那一行，第一下 ↓ 是它的下一项', async () => {
  const app = await launch('macos')
  await openList(app, 'open-late')
  expect(seen(app)).toContain(20)
  expect(seen(app)).not.toContain(1)
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor('text:picked v21')
})

test('筛选的树：第一下 ↓ 是已选的下一行，↑ 是上一行', async () => {
  const app = await launch('macos')
  const first = async (key: string) => {
    await app.press('id:filter-chip-team')
    await app.waitUntil(() => seen(app).length > 3)
    await app.wait(200)
    await app.keyboard.press(key)
    await app.keyboard.press('enter')
    await app.wait(100)
    await app.keyboard.press('escape')
    await app.waitUntil(() => seen(app).length <= 3)
    return app.texts('id:filters')[0].replace('filters ', '')
  }
  expect(await first('down')).toBe('v20,v21')
  expect(await first('up')).toBe('v20,v21,v19')
})

for (const [id, name] of KINDS.slice(0, 2)) {
  test(`${name}：第一下 ↓ 是已选的下一项，↑ 是上一项；键盘打开直接回车，值不变`, async () => {
    const app = await launch('macos')
    for (const [key, expected] of [['down', 'v21'], ['up', 'v19']] as const) {
      await openList(app, id)
      await app.keyboard.press(key)
      await app.keyboard.press('enter')
      await app.waitFor(`text:picked ${expected}`)
      await app.wait(200)
    }
    // 关上以后焦点回到触发器
    await app.keyboard.press('enter')
    await app.waitUntil(() => seen(app).includes(19))
    await app.wait(200)
    await app.keyboard.press('enter')
    await app.waitUntil(() => !seen(app).includes(19))
    // 选的还是原来那个，不报改动
    expect(app.texts('id:picked')).toEqual(['picked v19'])
  })
}
