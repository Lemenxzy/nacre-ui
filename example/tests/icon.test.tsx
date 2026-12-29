// covers: Icon, IconBadge
import { expect, test } from 'nsh/test'
import { filledIcon } from 'nacre-ui'
import { openPage } from './gallery'

test('Icon：图标全集每个名字都画出一格；常用图标在列', async () => {
  const app = await openPage('icon')
  await app.waitFor('id:example-IconCatalog')
  const title = app.texts().find((s) => s.startsWith('图标全集（'))!
  const n = Number(/（(\d+)）/.exec(title)?.[1])
  expect(n).toBeGreaterThan(50)
  for (const name of ['bell', 'check', 'search', 'warning', 'sparkles', 'mars', 'venus', 'shield', 'book']) expect(app.texts()).toContain(name)
})

test('IconBadge：通知、转接与资质徽记分别使用 32、24、36pt 底座', async () => {
  const app = await openPage('icon')
  await app.waitFor('id:icon-badge-alert')
  expect(app.accessibility('id:icon-badge-alert')?.label).toBe('告警')
  expect(app.layout('id:icon-badge-alert')?.width).toBe(32)
  expect(app.layout('id:icon-badge-target')?.width).toBe(24)
  expect(app.layout('id:icon-badge-certificate')?.width).toBe(36)
})

test('filledIcon：有实心版的换成实心，没有的原样返回（图标栏当前页）', () => {
  expect(filledIcon('mail')).toBe('mail-filled')
  expect(filledIcon('file')).toBe('file-filled')
  expect(filledIcon('book')).toBe('book-filled')
  expect(filledIcon('sliders-horizontal')).toBe('sliders-horizontal-filled')
  expect(filledIcon('globe')).toBe('globe')
  // 已经是实心的不再叠一层
  expect(filledIcon('mail-filled')).toBe('mail-filled')
})
