// covers: SkinnedCalendar, DateRangeEditor
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

const EDITOR = 'id:filter-date-createdRange'

test('日期编辑器：打开时不建焦点环，键盘进了日历才补上，再移动不重建', async () => {
  const app = await openPage('filter', { width: 1100, height: 900, clock: { time: Date.parse('2026-12-26T12:00:00+08:00') } })
  const itemsOf = async (act: () => Promise<unknown>) => {
    const before = app.workCounts().mountItems
    await act()
    return app.workCounts().mountItems - before
  }
  const opened = await itemsOf(async () => {
    await app.press('id:filter-chip-createdRange')
    await app.waitFor(EDITOR)
  })
  // 两个月一共约 2300 项，每格多一层就多两百多项
  expect(opened).toBeLessThan(2450)
  expect(app.count(`${EDITOR}-calendar >> text:15`)).toBe(2)
  // 开始 → 结束 → 前月，焦点到「前月」就算进了日历；七十格各补两层环
  await app.keyboard.press('tab')
  expect(await itemsOf(() => app.keyboard.press('tab'))).toBeGreaterThan(280)
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  expect(await itemsOf(() => app.keyboard.press('right'))).toBeLessThan(20)
})
