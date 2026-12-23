import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { splitActions } from 'nacre-ui'
import { separatedTextContent } from 'nacre-ui/testing'

test('自带 render 的格子读本行其他字段：翻页后换成新一页的行（FINDINGS 136）', async () => {
  const app = await openPage('table')
  await app.waitFor('id:doc-table-paged-data-table')
  expect(app.texts()).toContain(separatedTextContent(['T001', '已完结']))
  await app.press('id:doc-table-paged-next')
  await app.waitUntil(() => app.texts().includes(separatedTextContent(['T011', '处理中'])))
  expect(app.texts()).not.toContain(separatedTextContent(['T001', '已完结']))
})

/** 页面上几张示例表有相同的文字：取落在指定表格里的那一个 */
const within = (app: Awaited<ReturnType<typeof openPage>>, table: string, text: string) => {
  const box = app.layout(table)!
  for (let n = 0; n < 8; n++) {
    const hit = app.layout(`text:${text} >> nth=${n}`)
    if (!hit) break
    if (hit.y >= box.y && hit.y < box.y + box.height) return hit
  }
  throw new Error(`${text} is not in ${table}`)
}

test('合计行：排在最后一行数据之后，数字与本列右缘对齐，不算进记录数', async () => {
  const app = await openPage('table')
  const table = 'id:doc-table-footer-data-table'
  await app.waitFor(table)
  await app.waitFor('text:合计')
  expect(app.accessibility(table)?.name).toBe('数据表，本页 4 条记录，4 个数据列')
  const total = within(app, table, '70')
  const last = within(app, table, '28')
  expect(Math.round(total.x + total.width)).toBe(Math.round(last.x + last.width))
  expect(total.y).toBeGreaterThan(last.y)
  expect(total.y - last.y).toBeLessThanOrEqual(32)
})

test('行内展开：内容在该行正下方、铺满表格宽，后面的行下移；收起后复位', async () => {
  const app = await openPage('table')
  const name = 'id:doc-table-expanded-data-table'
  await app.waitFor(name)
  // 真窗口只给可视区里的行建原生视图，不滚过去按不到行操作
  await app.scroll('id:gallery-scroll', app.layout(name)!.y - 200)
  await app.wait(100)
  const table = app.layout(name)!
  const before = within(app, name, 'T003')
  await app.press('id:doc-table-expanded-action-1-detail')
  await app.waitFor('id:doc-table-expanded-body')
  await app.wait(100)
  const body = app.layout('id:doc-table-expanded-expanded')!
  const row = within(app, name, 'T002')
  const after = within(app, name, 'T003')
  expect(Math.round(body.x)).toBe(Math.round(table.x))
  expect(Math.round(body.width)).toBe(Math.round(table.width))
  expect(body.y).toBeGreaterThan(row.y)
  expect(body.y - row.y).toBeLessThan(32)
  expect(Math.round(after.y - before.y)).toBe(Math.round(body.height))
  expect(app.texts()).toContain(separatedTextContent(['T002', '客户 2']))
  await app.press('id:doc-table-expanded-action-1-detail')
  await app.waitFor('id:doc-table-expanded-body', { state: 'gone' })
  expect(Math.round(within(app, name, 'T003').y)).toBe(Math.round(before.y))
})

const CELL_PADDING = 12
// 操作列：左内边距 8，只有一个文字按钮时取最小宽 72
const ACTION_PADDING = 8
const ACTION_COLUMN = 72

test('按内容定宽：最长的名称没有被省略，文字右缘不出列的内边距', async () => {
  const app = await openPage('table')
  const table = 'id:doc-table-fit-data-table'
  await app.waitFor(table)
  await app.waitFor('id:doc-table-fit-name-BRK.B')
  await app.wait(100)
  const name = app.layout('id:doc-table-fit-name-BRK.B')!
  const shorter = app.layout('id:doc-table-fit-name-AAPL.US')!
  const quantity = within(app, table, '35')
  const nextColumn = quantity.x + quantity.width + CELL_PADDING - 120
  expect(name.width).toBeGreaterThan(shorter.width)
  expect(name.x + name.width).toBeLessThanOrEqual(nextColumn - CELL_PADDING)
})

test('按内容定宽：最后一个滚动列按内容定宽时仍补满剩余宽度，操作列贴着表格右缘', async () => {
  const app = await openPage('table')
  const table = 'id:doc-table-fit-data-table'
  await app.waitFor(table)
  await app.waitFor('id:doc-table-fit-action-0-detail')
  await app.wait(100)
  const box = app.layout(table)!
  const action = app.layout('id:doc-table-fit-action-0-detail')!
  const quantity = within(app, table, '1,200')
  const exchange = within(app, table, 'HKEX')
  expect(Math.round(exchange.x)).toBe(Math.round(quantity.x + quantity.width + CELL_PADDING * 2))
  expect(Math.round(action.x - ACTION_PADDING + ACTION_COLUMN)).toBe(Math.round(box.x + box.width))
})

test('splitActions：只多出 1 个操作时全部内联，不出只有一项的「…」；多出 2 个以上才收起', () => {
  const act = (key: string) => ({ key, label: key, run: () => {} })
  const keys = (list: { key: string }[]) => list.map((a) => a.key)
  const two = splitActions([act('detail'), act('chat')], 1)
  expect(keys(two.shown)).toEqual(['detail', 'chat'])
  expect(two.more).toEqual([])
  const three = splitActions([act('detail'), act('assign'), act('chat')], 1)
  expect(keys(three.shown)).toEqual(['detail'])
  expect(keys(three.more)).toEqual(['assign', 'chat'])
  // 不给个数：3 个内联，4 个也全部内联，5 个才收
  expect(splitActions(['a', 'b', 'c', 'd'].map(act)).more).toEqual([])
  expect(keys(splitActions(['a', 'b', 'c', 'd', 'e'].map(act)).more)).toEqual(['d', 'e'])
})

test('splitActions 的 strict：上限就是上限，多出 1 个也收进「…」；不超过上限时没有「…」', () => {
  const act = (key: string) => ({ key, label: key, run: () => {} })
  const split = (names: string[], inline: number) => {
    const { shown, more } = splitActions(names.map(act), inline, 'strict')
    return [shown.map((a) => a.key), more.map((a) => a.key)]
  }
  expect(split(['edit'], 1)).toEqual([['edit'], []])
  expect(split(['edit', 'delete'], 1)).toEqual([['edit'], ['delete']])
  expect(split(['edit', 'delete'], 2)).toEqual([['edit', 'delete'], []])
  expect(split(['edit', 'copy', 'delete'], 2)).toEqual([['edit', 'copy'], ['delete']])
})

test('单击一行就打开（onOpen），不用双击；再单击同一行收起', async () => {
  const app = await openPage('table')
  const name = 'id:doc-table-expanded-data-table'
  await app.waitFor(name)
  await app.scroll('id:gallery-scroll', app.layout(name)!.y - 200)
  await app.wait(100)
  await app.press(`${name} >> text:T003`)
  await app.waitFor('id:doc-table-expanded-body')
  expect(app.texts()).toContain(separatedTextContent(['T003', '客户 3']))
  await app.press(`${name} >> text:T003`)
  await app.waitFor('id:doc-table-expanded-body', { state: 'gone' })
})
