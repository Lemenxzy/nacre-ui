// covers: ListRow, SectionList, TreeEditor
// 当前项跟着指针走的列表：只认真的移动。方向键把列表滚起来以后，行会挪到不动的指针下面，那不算用户指的。
// 无头测试里指针不动就不会重新判断，抢不走；要看出这个毛病得跑真窗口：nsh test tests/pointer-current.test.tsx --target macos --headless
import { expect, open, test } from 'nsh/test'

const openList = () => open('./fixtures/suggest-list.tsx', { platform: 'macos', colorScheme: 'light', width: 420, height: 560 })

test('建议列表：指针指到哪行，当前项跟到哪行；停着不动时，方向键把列表滚起来也不会被它抢回去', async () => {
  const app = await openList()
  const at = () => app.texts('id:at').join('')
  await app.type('id:word', 'a')
  await app.hover('id:row-2')
  await app.waitUntil(() => at() === '2')
  for (let i = 0; i < 6; i++) await app.keyboard.press('down')
  await app.wait(400)
  expect(at()).toBe('8')
  await app.hover('id:row-7')
  await app.waitUntil(() => at() === '7')
})

test('树形筛选：指针停着不动，方向键走到列表滚起来，回车勾的是亮着的那一行', async () => {
  const app = await open('./fixtures/filter-editors-direct.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 720, storage: { case: 'search' } })
  const value = () => app.texts('id:value').join('')
  await app.waitFor('id:filter-search-team')
  await app.type('id:filter-search-team', 'a')
  await app.clear('id:filter-search-team')
  await app.waitFor('id:filter-tree-hk')
  await app.hover('id:filter-tree-hk')
  await app.wait(50)
  // 从指着的「香港团队」往下：新加坡、合规部、反洗钱组，再到小组 8
  for (let i = 0; i < 12; i++) await app.keyboard.press('down')
  await app.wait(400)
  await app.keyboard.press('enter')
  await app.waitUntil(() => value() === 't8')
})

test('SectionList：停在第一行还往上按，onMovePastStart 把焦点交还给上面的搜索框；不在第一行时照常往上走', async () => {
  const app = await openList()
  const word = () => app.texts('id:word-now').join('')
  await app.type('id:search', 'a')
  await app.keyboard.press('down')
  await app.wait(50)
  await app.keyboard.press('down')
  await app.wait(50)
  await app.keyboard.press('up')
  await app.wait(50)
  await app.keyboard.press('enter')
  await app.waitUntil(() => app.texts('id:picked').join('') === 'r0')
  await app.keyboard.press('up')
  await app.wait(50)
  await app.keyboard.press('b')
  await app.waitUntil(() => word() === 'ab')
})
