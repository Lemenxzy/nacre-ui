import { expect, open, test } from './app'

test('content 档表格的横向滚动条让位只看列宽与视口：略宽于视口时也留，不够宽时不留', async () => {
  const app = await open('./fixtures/table-gutter.tsx', { platform: 'macos', width: 800, height: 600 })
  await app.waitFor('id:wide-table')
  await app.wait(300)
  const wide = app.layout('id:wide-table')!.height
  const fit = app.layout('id:fit-table')!.height
  expect(wide - fit).toBe(12)
})
