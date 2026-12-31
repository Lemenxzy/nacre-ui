import { expect, open, test } from './app'

// 不开窗口时，模拟的手势不看坐标，按在边上按不按得到量不出来；这里核接手势的那一块有多大
test('拖动把手：接手势的那一块 24 见方，占的地方还是 20，旁边的东西不挪（标准 2.2）', async () => {
  const app = await open('./fixtures/drag-handle.tsx', { platform: 'macos', width: 200, height: 160 })
  const handle = app.layout('id:handle')!
  const frame = app.layout('id:frame')!
  expect([handle.width, handle.height]).toEqual([24, 24])
  expect([frame.width, frame.height]).toEqual([20, 20])
  expect([frame.x - handle.x, frame.y - handle.y]).toEqual([2, 2])
  await app.drag('id:handle', { x: 5, y: 0 })
  expect(app.texts('id:starts')).toEqual(['1'])
})
