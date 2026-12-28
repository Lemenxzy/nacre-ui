// covers: ComposerFrame
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('聊天目录的输入区按导出名可以查到，自带编辑器与内置输入在同一页', async () => {
  const app = await openPage('overview')
  for (const name of ['ComposerFrame']) {
    await app.type('id:gallery-nav-search', name)
    expect(app.count('id:gallery-go-composer')).toBe(1)
    expect(app.count('id:gallery-go-chat-composer')).toBe(0)
    await app.press('id:gallery-go-composer')
    await app.waitFor('id:example-ComposerEditorUsage')
    expect(app.shows('id:example-ComposerUsage')).toBe(true)
    await app.press('id:gallery-nav-search-clear')
  }
})

test('ComposerFrame 自带编辑器：按钮和键盘都能发送，发送后清掉引用', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer')
  expect(app.texts()).toContain('回复 陈智源：')
  expect(app.enabled('id:demo-composer-send')).toBe(false)
  await app.type('id:demo-composer-input', '好的')
  expect(app.enabled('id:demo-composer-send')).toBe(true)
  await app.press('id:demo-composer-send')
  await app.waitUntil(() => app.enabled('id:demo-composer-send') === false)
  expect(app.value('id:demo-composer-input')).toBe('')
  await app.press('label:引用上一条消息')
  await app.type('id:demo-composer-input', '再回复')
  await app.submit('id:demo-composer-input')
  await app.waitUntil(() => app.value('id:demo-composer-input') === '')
  expect(app.shows('text:回复 陈智源：')).toBe(false)

})

test('消息输入区在浅色与深色外观下显示会话编辑器、引用和发送', async () => {
  const app = await openPage('composer')
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    await app.waitFor('id:demo-composer-send')
    await shotOf(app, `.nsh/shots/chat-composer-${scheme}.png`)
  }
})
