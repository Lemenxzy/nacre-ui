// covers: ChatSystemLine
import { expect, test } from 'nsh/test'
import { chooseContextMenuItem, rightClickMenu } from 'nacre-ui/testing'
import { openPage } from './gallery'

test('ChatSystemLine：在消息流里居中；定位时文字外画描边、整行不铺底，右键打开应用给的菜单', async () => {
  const app = await openPage('chat-system-line')
  await app.waitFor('id:demo-system-line')
  const thread = app.layout('id:demo-system-thread')!
  const text = app.layout('id:demo-system-line >> text:09:40 服务时间为工作日 9:00–18:00，非服务时间的留言次日回复')!
  // 居中：文字中线与消息流中线重合，最宽不超过约七成
  expect(Math.abs(text.x + text.width / 2 - (thread.x + thread.width / 2))).toBeLessThan(1)
  expect(text.width).toBeLessThanOrEqual(thread.width * 0.7 + 1)
  const before = app.viewStyle('id:demo-system-line')?.backgroundColor
  await app.press('id:demo-system-locate')
  await app.waitFor('id:demo-system-line-locate')
  expect(app.viewStyle('id:demo-system-line')?.backgroundColor).toEqual(before)
  // 圈离字左右各至少 6，圆角不贴着头尾两个字
  const ring = app.layout('id:demo-system-line-locate')!
  expect(text.x - ring.x).toBeGreaterThanOrEqual(6)
  expect(ring.x + ring.width - text.x - text.width).toBeGreaterThanOrEqual(6)
  await rightClickMenu(app, 'id:demo-system-line')
  await chooseContextMenuItem(app, '复制')
  await app.waitUntil(() => app.texts().includes('已复制'))
  // 撤回提示：点「重新编辑」把撤回的字放回输入框
  await app.press('id:demo-system-edit')
  await app.waitFor('id:demo-system-draft')
  expect(app.value('id:demo-system-draft')).toBe('资料收到了，明天回复您')
})

test('ChatSystemLine：连着的第二条贴近上一条；搜索命中整行铺底，两档深浅不同；很长的一句换行、不超过七成', async () => {
  const app = await openPage('chat-system-line')
  await app.waitFor('id:demo-record-long')
  const row = (id: string) => app.layout(`id:demo-record-${id}`)!
  const text = (id: string, words: string) => app.layout(`id:demo-record-${id} >> text:${words}`)!
  const first = text('first', '09:12 会话已分配给林嘉怡')
  const second = text('second', '09:13 林嘉怡 已接入')
  const current = text('current', '09:26 已转接给二线支持')
  expect(second.y - first.y - first.height).toBeLessThan(current.y - second.y - second.height)
  const fill = (id: string) => app.viewStyle(`id:demo-record-${id}`)?.backgroundColor
  expect(fill('first')).toBeUndefined()
  expect(fill('current')).toBeTruthy()
  expect(fill('hit')).toBeTruthy()
  expect(fill('current')).not.toEqual(fill('hit'))
  expect(row('current').width).toBe(app.layout('id:demo-system-records')!.width)
  expect(row('long').height).toBeGreaterThan(row('hit').height + 10)
})
