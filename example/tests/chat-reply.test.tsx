// covers: ChatReplyReference
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('ChatReplyReference：引用块在正文之上，点了定位原消息；只读内容与已撤回引用均不触发', async () => {
  const app = await openPage('chat-reply', { clock: {} })
  await app.waitFor('id:demo-reply')
  // 引用块（名字 + 原文）排在回复正文之上
  expect(app.shows('id:demo-reply-author')).toBe(true)
  expect(app.layout('id:demo-reply')!.y).toBeLessThan(app.layout('id:demo-reply-outgoing >> text:改完之后新成交按港币结算')!.y)
  app.clock?.pause()
  await app.press('id:demo-reply')
  await app.waitFor('id:demo-reply-original-row-locate')
  expect(app.accessibility('id:demo-reply-audio')?.role).not.toBe('button')
  expect(app.enabled('id:demo-reply-disabled')).toBe(false)
})

test('ChatReplyReference：浅深色都直接排在气泡底上，悬停不移动正文，键盘可定位', async () => {
  const app = await open('./fixtures/chat-reply-usage.tsx', { platform: 'macos', width: 640, height: 640, clock: {} })
  const quote = 'id:demo-reply'
  await app.waitFor(quote)
  const author = app.layout('id:demo-reply-author')!
  const excerpt = app.layout('id:demo-reply-text')!
  expect(Math.abs(author.y - excerpt.y)).toBeLessThan(1)
  expect(author.x + author.width).toBeLessThan(excerpt.x)
  expect(excerpt.width).toBeGreaterThan(author.width)
  const body = 'id:demo-reply-outgoing >> text:改完之后新成交按港币结算'
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    const before = app.layout(body)!
    expect(app.viewStyle(quote)?.backgroundColor).toBeUndefined()
    expect(app.spanStyle('id:demo-reply >> text:结算币种在「资产 › 现金 › 结算币种」里改').color).not.toBe(app.spanStyle(body).color)
    await app.hover(quote)
    expect(app.layout(body)).toEqual(before)
    await app.hover(body)
  }
  app.clock?.pause()
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('id:demo-reply-original-row-locate')
  // 描边淡入、停、淡出一共 1920 毫秒，放完才收回；早收会从淡出中间断掉
  await app.clock?.runFor(1600)
  expect(app.shows('id:demo-reply-original-row-locate')).toBe(true)
  await app.clock?.runFor(400)
  expect(app.shows('id:demo-reply-original-row-locate')).toBe(false)
  await app.press(quote)
  await app.waitFor('id:demo-reply-original-row-locate')
})

test('ChatReplyReference composer：「回复 作者：」+ 摘要，× 取消', async () => {
  const app = await openPage('chat-reply', { clock: {} })
  await app.waitFor('id:demo-reply-bar')
  expect(app.texts()).toContain('回复 陈智源：')
  expect(app.accessibility('id:demo-reply-bar-open')?.label).toBe('回复 陈智源')
  app.clock?.pause()
  await app.press('id:demo-reply-bar-open')
  await app.waitFor('id:demo-reply-original-locate')
  expect(app.shows('id:demo-reply-bar')).toBe(true)
  await app.press('id:demo-reply-bar-dismiss')
  await app.waitFor('id:demo-reply-bar', { state: 'gone' })
  await app.press('id:demo-reply-again')
  await app.waitFor('id:demo-reply-bar')
})

test('ChatReplyReference：输入区上方的「回复某人」，名字很长时留在条里，不盖住取消钮', async () => {
  const app = await open('./fixtures/narrow-text.tsx', { platform: 'macos', width: 400, height: 300 })
  await app.waitFor('id:reply')
  const who = app.layout('id:reply-open >> text:回复 回复得又快又准确而且很有耐心：')!
  expect(who.x + who.width).toBeLessThanOrEqual(app.layout('id:reply-dismiss')!.x)
})
