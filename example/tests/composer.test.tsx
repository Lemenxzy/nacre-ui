// covers: ComposerFrame
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('ComposerFrame：chip 可删；有内容才可发，Return 与发送钮都提交并清空', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer-frame-input')
  expect(app.count('id:demo-composer-frame-chip')).toBe(1)
  expect(app.accessibility('id:demo-composer-frame-chip-remove')?.label).toBe('移除')
  await app.press('id:demo-composer-frame-chip-remove')
  await app.waitUntil(() => app.count('id:demo-composer-frame-chip') === 0)
  expect(app.enabled('id:demo-composer-frame-send')).toBe(false)
  await app.type('id:demo-composer-frame-input', '中签率')
  expect(app.enabled('id:demo-composer-frame-send')).toBe(true)
  await app.submit('id:demo-composer-frame-input')
  await app.waitUntil(() => app.texts().includes('已发送 1'))
  expect(app.value('id:demo-composer-frame-input')).toBe('')
  await app.type('id:demo-composer-frame-input', '再问')
  await app.press('id:demo-composer-frame-send')
  await app.waitUntil(() => app.texts().includes('已发送 2'))
})

test('ComposerFrame：输入随内容长高', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer-frame-input')
  const one = app.layout('id:demo-composer-frame')!.height
  expect(one).toBeGreaterThan(30)
  await app.type('id:demo-composer-frame-input', '第一行\n第二行\n第三行')
  await app.waitUntil(() => app.layout('id:demo-composer-frame')!.height > one + 10)
})

test('ComposerFrame：生成中行尾是停止钮，停下后换回发送', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer-streaming-stop')
  expect(app.accessibility('id:demo-composer-streaming-stop')?.label).toBe('停止')
  expect(app.shows('id:demo-composer-streaming-send')).toBe(false)
  await app.press('id:demo-composer-streaming-stop')
  await app.waitFor('id:demo-composer-streaming-send')
})

// 原来「会话已结束」和「可以打字」两种排法不一样高，按下按钮整页往上跳；按钮没了以后焦点也丢了，还得再点一下才能打字
test('ComposerFrame：disabled 只禁输入区，footer 里的按钮照常可点；重新发起后外框不变高，接着就能打字', async () => {
  const app = await openPage('composer')
  await app.waitFor('id:demo-composer-disabled-input')
  expect(app.enabled('id:demo-composer-disabled-input')).toBe(false)
  expect(app.enabled('id:demo-composer-start')).toBe(true)
  const before = app.layout('id:demo-composer-disabled')!
  await app.press('id:demo-composer-start')
  await app.waitUntil(() => app.enabled('id:demo-composer-disabled-input') === true)
  expect(app.shows('id:demo-composer-start')).toBe(false)
  expect(app.layout('id:demo-composer-disabled')!.height).toBe(before.height)
  expect(app.enabled('id:demo-composer-disabled-send')).toBe(false)
  await app.wait(50)
  for (const key of ['h', 'i']) await app.keyboard.press(key)
  await app.waitUntil(() => app.value('id:demo-composer-disabled-input') === 'hi')
  await app.press('id:demo-composer-disabled-send')
  expect(app.value('id:demo-composer-disabled-input')).toBe('')
})

const modes = () => open('./fixtures/composer-modes.tsx', { platform: 'macos', width: 560, height: 720 })

test('ComposerFrame：stacked 改叫 orientation，旧写法排出来一样；两个都给时 orientation 为准', async () => {
  const app = await modes()
  await app.waitFor('id:vertical-old')
  for (const name of ['new', 'old']) {
    expect(app.shows(`id:${name}-footer`)).toBe(true)
    expect(app.shows(`id:${name}-leading`)).toBe(false)
  }
  expect(app.shows('id:both-footer')).toBe(false)
  expect(app.shows('id:both-leading')).toBe(true)
  expect(app.layout('id:vertical-old')!.height).toBe(app.layout('id:vertical-new')!.height)
})

test('ComposerFrame：只读时没有引用删除钮、不能发，内容还在', async () => {
  const app = await modes()
  await app.waitFor('id:locked-input')
  expect(app.value('id:locked-input')).toBe('明天上午十点前答复')
  expect(app.shows('id:locked-chip')).toBe(true)
  expect(app.shows('id:locked-chip-remove')).toBe(false)
  expect(app.enabled('id:locked-send')).toBe(false)
  expect(app.enabled('id:locked-empty-send')).toBe(false)
})

test('ComposerFrame：放进 Field 时读它的标签；没给名字时不拿占位字顶替', async () => {
  const app = await modes()
  await app.waitFor('id:wrong-input')
  expect(app.accessibility('id:wrong-input')?.label).toBe('回复内容')
  expect(app.accessibility('id:unnamed-input')?.label ?? '').not.toBe('问点什么')
})
