// covers: SegmentBar
// 分段条：段宽按值占合计的比例，0 值的段不画条、图例照列；合计为 0 只画空轨
import { expect, open, test } from './app'

test('SegmentBar：段宽按比例，0 值的段只在图例里', async () => {
  const app = await open('./fixtures/segment-bar.tsx', { platform: 'macos', width: 600, height: 300 })
  await app.waitFor('id:seg-a-bar')
  const a = app.layout('id:seg-a-bar')!
  const b = app.layout('id:seg-b-bar')!
  // 3 : 1（段间 2pt 缝）
  expect(Math.abs(a.width / b.width - 3)).toBeLessThan(0.1)
  expect(app.shows('id:seg-c-bar')).toBe(false)
  expect(app.shows('id:seg-c >> text:0s')).toBe(true)
  expect(app.shows('id:seg-empty-a-bar')).toBe(false)
  expect(app.shows('id:seg-empty-a')).toBe(true)
})
