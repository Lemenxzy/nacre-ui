// covers: Alert
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre-ui/testing'

test('Alert：五种语气都渲染；destructive 默认 role=alert，其余不打断；有标题时标题与正文分开', async () => {
  const app = await openPage('alert')
  await app.waitFor('id:example-AlertTones')
  expect(app.shows('id:alert-inverse >> text:暂时无法接听来电')).toBe(true)
  const inverse = app.spanStyle('id:alert-inverse >> text:暂时无法接听来电').color
  const warning = app.spanStyle('id:alert-usage >> text:未匹配到客户档案，可手动关联客户').color
  expect(inverse).not.toBe(warning)
  for (const tone of ['neutral', 'info', 'success', 'warning', 'destructive']) {
    expect(app.shows(`id:example-AlertTones >> id:alert-${tone}`)).toBe(true)
  }
  expect(app.accessibility('id:example-AlertTones >> id:alert-destructive')?.role).toBe('alert')
  expect(app.accessibility('id:example-AlertTones >> id:alert-warning')?.role ?? null).not.toBe('alert')
  expect(app.texts()).toContain('智能回答失败')
  expect(app.shows('id:example-AlertTitled >> id:alert-titled-title')).toBe(true)
  expect(app.shows('id:example-AlertTitled >> id:alert-titled-text')).toBe(true)
  // 滚到示例区，截五种语气、标题、小号与可关闭
  await app.scroll('id:example-AlertTones', 560)
  await shot(app, '.nsh/shots/alert-tones-light.png')
  await shot(app, '.nsh/shots/alert-tones-dark.png')
  await app.scroll('id:example-AlertTones', 700)
  await shot(app, '.nsh/shots/alert-compact-light.png')
  await shot(app, '.nsh/shots/alert-compact-dark.png')
})

test('Alert：操作按钮可点；关闭钮有读屏名，点了交给调用方收起', async () => {
  const app = await openPage('alert')
  await app.waitFor('id:example-AlertRetry')
  await app.press('id:example-AlertRetry >> id:alert-retry-button')
  expect(app.texts()).toContain('重试次数：1')
  expect(app.shows('id:example-AlertRetry >> id:alert-retry')).toBe(false)
  expect(app.accessibility('id:example-AlertCompact >> id:alert-compact-dismiss')?.label).toBe('关闭')
  expect(app.accessibility('id:example-AlertCompact >> id:alert-compact')?.role ?? null).not.toBe('alert')
  await app.press('id:example-AlertCompact >> id:alert-compact-dismiss')
  expect(app.shows('id:example-AlertCompact >> id:alert-compact')).toBe(false)
  await app.press('id:example-AlertCompact >> id:alert-compact-reset')
  expect(app.shows('id:example-AlertCompact >> id:alert-compact')).toBe(true)
})

test('Alert：inline 在手机上也把按钮放在正文右侧，整条一行', async () => {
  const app = await openPage('alert')
  await app.waitFor('id:example-AlertInline')
  const text = app.layout('id:example-AlertInline >> id:alert-inline-text')
  const button = app.layout('id:example-AlertInline >> id:alert-inline-button')
  expect(text).not.toBe(null)
  expect(button).not.toBe(null)
  if (!text || !button) return
  // 按钮在正文右边、和正文同一行（垂直方向有重叠），不是排在正文下面
  expect(button.x).toBeGreaterThan(text.x + text.width - 1)
  expect(button.y).toBeLessThan(text.y + text.height)
})

test('Alert：有标题时，关闭钮和标题在同一条线上', async () => {
  const app = await openPage('alert')
  await app.waitFor('id:alert-long-titled')
  const middle = (sel: string) => { const box = app.layout(sel)!; return box.y + box.height / 2 }
  expect(Math.abs(middle('id:alert-long-titled-dismiss') - middle('id:alert-long-titled-title'))).toBeLessThan(0.5)
})
