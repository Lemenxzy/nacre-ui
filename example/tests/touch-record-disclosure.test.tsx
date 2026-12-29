// covers: RecordDisclosure
// 手机上主行放不下时只截最后一段：时间、类型完整，渠道名截断（各段等比收会成「12-09…·呼…」）
import { expect, open, test } from './app'

test('手机 RecordDisclosure：主行放不下时时间、类型保持完整，只截最后一段', async () => {
  const app = await open('./fixtures/touch-record.tsx', { platform: 'ios', width: 320, height: 480, colorScheme: 'light' })
  await app.waitFor('id:part-time')
  expect(app.layout('id:part-time')!.width).toBeGreaterThanOrEqual(app.layout('id:ref-time')!.width - 0.5)
  expect(app.layout('id:part-kind')!.width).toBeGreaterThanOrEqual(app.layout('id:ref-kind')!.width - 0.5)
  expect(app.texts()).toContain('香港热线（港股开户与转仓专线）')
})
