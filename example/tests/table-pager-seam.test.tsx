import { expect, open, test } from './app'

test('分页栏顶线压住表格底边 1pt：滚到底时最后一行的下分隔线与它重成一条，不叠成 2pt', async () => {
  const app = await open('./fixtures/table-pager-seam.tsx', { platform: 'macos', width: 1200, height: 500 })
  await app.waitFor('id:many-pager')
  for (const name of ['many', 'wide']) {
    await app.scroll(`id:${name}-data-table`, 9000)
    await app.wait(200)
    const body = app.layout(`id:${name}-data-table`)!
    const pager = app.layout(`id:${name}-pager`)!
    expect(pager.y).toBe(body.y + body.height - 1)
    const last = app.layout('text:客户 40 >> nth=0')!
    expect(last.y + last.height).toBeLessThan(body.y + body.height)
    expect(body.y + body.height - (last.y + last.height)).toBeLessThan(44)
  }
})

test('不满一屏：行与分页栏之间是垫行空白，分页栏顶线仍只压 1pt', async () => {
  const app = await open('./fixtures/table-pager-seam.tsx', { platform: 'macos', width: 1200, height: 500 })
  await app.waitFor('id:few-pager')
  const body = app.layout('id:few-data-table')!
  const pager = app.layout('id:few-pager')!
  const last = app.layout('text:客户 3 >> nth=0')!
  expect(pager.y).toBe(body.y + body.height - 1)
  expect(pager.y - (last.y + last.height)).toBeGreaterThan(44)
})
