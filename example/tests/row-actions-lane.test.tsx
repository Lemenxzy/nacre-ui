// covers: QueryTable, SectionList
import { expect, open, test } from 'nsh/test'

const fixture = () => open('./fixtures/row-actions-lane.tsx', { platform: 'macos', colorScheme: 'light', width: 480, height: 600 })

test('QueryTable actionsOverflow="strict"：两个操作的行也只直接显示一个，各行按钮左缘对齐', async () => {
  const app = await fixture()
  await app.waitFor('id:strict-action-0-edit')
  expect([0, 1, 2].map((row) => app.shows(`id:strict-action-${row}-more`))).toEqual([true, true, false])
  expect(app.shows('id:strict-action-1-delete')).toBe(false)
  const lefts = [0, 1, 2].map((row) => app.layout(`id:strict-action-${row}-edit`)!.x)
  expect(new Set(lefts).size).toBe(1)
})

test('行操作的读屏名带上是哪一行：同一列里几个「edit」念出来不重名', async () => {
  const app = await fixture()
  await app.waitFor('id:strict-action-0-edit')
  const names = [0, 1, 2].map((row) => app.accessibility(`id:strict-action-${row}-edit`)?.name)
  expect(names).toEqual(['三个操作 edit', '两个操作 edit', '一个操作 edit'])
  expect(app.accessibility('id:strict-action-0-more')?.name).toContain('三个操作')
})

test('SectionList revealActions="always"：没有悬停时内容就给操作让出宽度；不给时内容不让位', async () => {
  const app = await fixture()
  await app.waitFor('id:always-more-1')
  const contentRight = (id: string) => {
    const box = app.layout(`id:${id}-text-1`)!
    return box.x + box.width
  }
  expect(contentRight('always')).toBeLessThanOrEqual(app.layout('id:always-more-1')!.x)
  expect(contentRight('hover')).toBeGreaterThan(app.layout('id:hover-more-1')!.x)
})
