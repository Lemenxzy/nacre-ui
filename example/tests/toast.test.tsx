// covers: ToastHost, ToastLayer
import { expect, open, test } from 'nsh/test'
import type { App, OpenOptions } from 'nsh/test'
import { openPage } from './gallery'

const start = async (options: Partial<OpenOptions> = {}) => {
  const app = await open('./fixtures/toast-layer.tsx', { platform: 'macos', width: 900, height: 600, ...options })
  await app.waitFor('id:say')
  return app
}
const messages = (app: App) => app.texts().filter((text) => /^第 \d+ 条$/.test(text))

test('提示默认停 4 秒；鼠标停在上面时不收走，移开后再停 1 秒', async () => {
  const app = await start({ clock: {} })
  await app.clock?.pause()
  await app.press('id:say')
  await app.clock?.runFor(3800)
  expect(app.count('id:toast')).toBe(1)
  await app.clock?.runFor(700)
  expect(app.count('id:toast')).toBe(0)

  await app.press('id:say')
  await app.clock?.runFor(3800)
  await app.hover('id:toast')
  await app.clock?.runFor(5000)
  expect(app.count('id:toast')).toBe(1)
  await app.hover('id:say')
  await app.clock?.runFor(800)
  expect(app.count('id:toast')).toBe(1)
  await app.clock?.runFor(700)
  expect(app.count('id:toast')).toBe(0)
})

test('最多叠 3 条：新的一条挤掉最早的，正停着鼠标的那条留下', async () => {
  const app = await start({ clock: {} })
  await app.clock?.pause()
  for (let i = 0; i < 4; i++) await app.press('id:say')
  await app.clock?.runFor(100)
  expect(messages(app)).toEqual(['第 2 条', '第 3 条', '第 4 条'])
  await app.press('id:say-later')
  await app.hover('id:toast >> nth=0')
  await app.clock?.runFor(400)
  expect(messages(app)).toEqual(['第 2 条', '第 4 条', '第 5 条'])
})

test('自己搭的弹层里放了 ToastLayer：提示画在弹层上面，点它的关闭钮不关弹层；弹层关了，没收的提示回到页面上', async () => {
  const app = await start()
  await app.press('id:open-layer')
  await app.waitFor('id:layer')
  await app.press('id:layer-fail')
  await app.waitFor('id:toast')
  expect(app.count('id:toast')).toBe(1)
  await app.press('id:toast-close')
  await app.waitFor('id:toast', { state: 'gone' })
  expect(app.shows('id:layer')).toBe(true)
  await app.press('id:layer-fail')
  await app.waitFor('id:toast')
  await app.press('id:layer-close')
  await app.waitFor('id:layer', { state: 'gone' })
  expect(app.count('id:toast')).toBe(1)
  await app.press('id:toast-close')
  await app.waitFor('id:toast', { state: 'gone' })
})

test('手机上带说明和动作的提示：图标、首行字、关闭钮在同一条中线上', async () => {
  const app = await start({ platform: 'ios', width: undefined, height: undefined })
  await app.press('id:fail-long')
  await app.waitFor('id:toast')
  const middle = (id: string) => app.layout(id)!.y + app.layout(id)!.height / 2
  expect(Math.abs(middle('id:toast-icon') - middle('id:toast-message'))).toBeLessThan(0.5)
  expect(Math.abs(middle('id:toast-close') - middle('id:toast-message'))).toBeLessThan(0.5)
  expect(app.layout('id:toast-description')!.y).toBeGreaterThan(middle('id:toast-message'))
})

test('Toast 文档页：三条叠着，关闭钮念得出是哪一条；点「重试」收起失败的那条，换上结果', async () => {
  const app = await openPage('toast')
  await app.press('id:demo-toast-stacked')
  await app.waitUntil(() => app.count('id:toast') === 3)
  const names = [0, 1].map((i) => app.accessibility(`id:toast-close >> nth=${i}`)?.label)
  expect(names).toEqual(['关闭：周可欣已离线，上线后再转接', '关闭：李文静的会话没有转出'])
  await app.press('id:toast-action')
  await app.waitUntil(() => app.texts().includes('李文静的会话已转接给港股开户组'))
  await app.waitUntil(() => !app.texts().includes('李文静的会话没有转出'))
})

test('ToastHost：窗口里挂了自己的一份，提示只画一次', async () => {
  const app = await openPage('toast')
  await app.press('id:demo-toast-host')
  await app.waitFor('text:已复制工单号')
  expect(app.count('id:toast')).toBe(1)
})
