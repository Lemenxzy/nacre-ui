// covers: ScrollArea
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('ScrollArea：内容超出时能滚，滚到底露出最后一行', async () => {
  const app = await openPage('scroll-area')
  await app.waitFor('id:example-ScrollAreaUsage')
  const last = () => app.layout('id:demo-scrollarea-v >> text:注销账户')!
  expect(last().clipped).toBe(true)
  await app.scroll('id:demo-scrollarea-v', 400)
  await app.waitUntil(() => last().clipped === false)
})

test('ScrollArea：打开时能停在上次读到的地方；已经在顶部时「回到顶部」不可点', async () => {
  const app = await openPage('scroll-area')
  await app.waitFor('id:demo-scroll-middle')
  const first = () => app.layout('id:demo-scroll-middle >> text:开户进度查询')!
  await app.waitUntil(() => first().clipped === true)
  expect(app.enabled('id:demo-scroll-top')).toBe(false)
  await app.scroll('id:demo-offset-list', 140)
  await app.waitUntil(() => app.enabled('id:demo-scroll-top') === true)
})

test('滚动事件与原生句柄指向同一个区域，回顶后通知调用方', async () => {
  const app = await openPage('scroll-area')
  await app.waitFor('id:demo-offset-list')
  await app.scroll('id:demo-offset-list', 140)
  await app.waitUntil(() => app.texts().some((text) => text.startsWith('已向下滚动')))
  await app.press('id:demo-scroll-top')
  await app.waitUntil(() => app.accessibility('id:demo-scroll-offset')?.name === '在顶部')
})

test('切换渐隐时保留滚动区里原生输入框的草稿', async () => {
  const app = await open('./fixtures/scroll-draft.tsx', { width: 320, height: 340 })
  await app.type('id:draft', '待提交')
  await app.press('id:toggle-fade')
  expect(app.value('id:draft')).toBe('待提交')
  await app.press('id:toggle-fade')
  expect(app.value('id:draft')).toBe('待提交')
})

test('普通滚动区和渐隐滚动区均通知调用方视口的首次布局和尺寸变化', async () => {
  const app = await open('./fixtures/scroll-draft.tsx', { width: 320, height: 340 })
  const heights = () => app.accessibility('id:heights')?.name
  await app.waitUntil(() => heights() === '32 / 96')
  await app.press('id:toggle-fade')
  await app.waitUntil(() => heights() === '40 / 112')
})

test('滚动区改成能不能停，里面的内容不重建：输入框的草稿还在', async () => {
  const app = await open('./fixtures/scroll-draft.tsx', { width: 320, height: 340 })
  await app.type('id:note', '待提交')
  for (const _ of [1, 2]) {
    await app.press('id:toggle-stop')
    expect(app.value('id:note')).toBe('待提交')
  }
})
