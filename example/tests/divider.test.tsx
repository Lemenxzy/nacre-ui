// covers: Divider
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('Divider：横向 1pt 高、撑满宽；竖向 1pt 宽', async () => {
  const app = await openPage('divider')
  await app.waitFor('id:example-DividerUsage')
  const h = app.layout('id:demo-divider-h')!
  expect(h.height).toBe(1)
  expect(h.width).toBe(320)
  expect(app.layout('id:demo-divider-v')!.width).toBe(1)
})

test('Divider：给了 length 的竖线定长，并在父行里垂直居中；不给时撑满父行', async () => {
  const app = await openPage('divider')
  await app.waitFor('id:example-DividerFixed')
  const line = app.layout('id:demo-divider-fixed')!
  const button = app.layout('id:example-DividerFixed >> label:删除')!
  expect(line.height).toBe(16)
  expect(Math.abs(line.y + line.height / 2 - (button.y + button.height / 2))).toBeLessThanOrEqual(0.5)
  expect(app.layout('id:demo-divider-v')!.height).toBe(28)
})

test('Divider：length="sm" 的竖线 12 高，和一行小字居中；卡片标题行的「编辑」右缘和分隔线对齐', async () => {
  const app = await openPage('divider')
  await app.waitFor('id:demo-divider-meta')
  const line = app.layout('id:demo-divider-meta')!
  const text = app.layout('id:example-DividerMeta >> text:网页')!
  expect(line.height).toBe(12)
  expect(Math.abs(line.y + line.height / 2 - (text.y + text.height / 2))).toBeLessThanOrEqual(0.5)
  const edit = app.layout('id:demo-divider-edit')!
  const card = app.layout('id:demo-divider-card')!
  expect(edit.x + edit.width).toBe(card.x + card.width)
})
