// covers: StatCard, StatCardGroup
import { expect, open, test } from './app'

// 同窗切换可用宽度。默认组始终一排，允许折行的组按标题和小号数字决定何时分行。
for (const fontScale of [1, 1.2]) {
  test(`触控指标卡缩放 ${fontScale}，同排等宽不把第二张挤出，单卡仍按内容撑高`, async () => {
    const app = await open('./fixtures/stat-card-touch-group.tsx', { width: 600, height: 860, host: {}, fontScale })
    await app.waitFor('id:first-value')
    const box = (id: string) => app.layout('id:' + id)!
    const title = () => box('first-head >> text:Messages to date')
    const full = title().width
    for (const width of [254, 294, 324, 364, 560, 254]) {
      await app.host.send('width', width)
      await app.waitUntil(() => box('row').width === width)
      expect(title().width).toBeGreaterThanOrEqual(full)
      expect(title().x + title().width).toBeLessThanOrEqual(box('first-trend').x)
      expect(box('left').y).toBe(box('right').y)
      expect(Math.abs(box('left').width - box('right').width)).toBeLessThanOrEqual(1)
      expect(box('right').x + box('right').width).toBeLessThanOrEqual(width)
      expect(box('next').x + box('next').width).toBeLessThanOrEqual(width)
      expect(box('single').height).toBeGreaterThanOrEqual(box('single-value').height)
      if (width === 254) expect(box('next').y).toBeGreaterThanOrEqual(box('first').y + box('first').height)
      if (width === 560) expect(box('next').y).toBe(box('first').y)
    }
  })
}
