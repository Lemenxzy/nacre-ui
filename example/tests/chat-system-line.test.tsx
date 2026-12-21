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
  expect(app.layout('id:demo-system-line-locate')!.width).toBeGreaterThan(text.width)
  await rightClickMenu(app, 'id:demo-system-line')
  await chooseContextMenuItem(app, '复制')
  await app.waitUntil(() => app.texts().includes('已复制'))
  // 撤回提示：行内操作照常可点
  expect(app.shows('id:demo-system-revoked >> text:重新编辑')).toBe(true)
})
