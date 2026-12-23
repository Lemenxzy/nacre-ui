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
