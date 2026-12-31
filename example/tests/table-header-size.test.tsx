// covers: QueryTable, SelectionBar
import { expect, open, test } from './app'
import theme from 'nacre-ui/theme.json'

const fixture = (platform: 'macos' | 'ios' = 'macos') => open('./fixtures/table-header-size.tsx', { platform, colorScheme: 'light', width: 720, height: 360 })

test('桌面列名和单元格同一档字号，紧凑时一起变小；排序箭头对着列名的中线', async () => {
  const app = await fixture()
  await app.waitFor('text:客户昵称')
  const sizes = () => ['客户昵称', '创建时间', '进线次数', '林'].map((text) => app.spanStyle(`text:${text}`).fontSize)
  expect(sizes()).toEqual([13, 13, 13, 13])
  const middle = (selector: string) => {
    const box = app.layout(selector)!
    return box.y + box.height / 2
  }
  expect(middle('id:sort:created >> text:创建时间')).toBe(middle('text:客户昵称'))
  expect(middle('id:sort:created')).toBe(middle('text:客户昵称'))
  await app.press('id:compact')
  await app.waitUntil(() => app.spanStyle('text:林').fontSize === 12)
  expect(sizes()).toEqual([12, 12, 12, 12])
})

test('手机列名保持小一档', async () => {
  const app = await fixture('ios')
  await app.waitFor('text:客户昵称')
  expect(app.spanStyle('text:客户昵称').fontSize < app.spanStyle('text:林').fontSize).toBe(true)
})

test('批量栏里的危险操作和行尾的同一种红；其余操作行尾用主色字，批量栏仍是正文色', async () => {
  const app = await fixture()
  await app.press('id:sized-select-0')
  await app.waitFor('id:record-batch-delete')
  const look = (id: string) => [app.viewStyle(`id:${id}`)?.backgroundColor ?? null, app.spanStyle(`id:${id} >> text:${id.endsWith('delete') ? '删除' : '分配'}`).color]
  expect(look('record-batch-delete')).toEqual(look('sized-action-0-delete'))
  expect(look('record-batch-assign')).toEqual([null, app.spanStyle('text:林').color])
  expect(look('sized-action-0-assign')).toEqual([null, theme.cssVars.light['brand-text-selected'] + 'ff'])
  expect(look('record-batch-delete')).not.toEqual(look('record-batch-assign'))
})
