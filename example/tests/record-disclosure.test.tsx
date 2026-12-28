// covers: RecordDisclosure
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { separatedTextContent } from 'nacre-ui/testing'

test('RecordDisclosure：点头部展开收起，内容第一次展开才挂载，收起后留着；一次只展开一条', async () => {
  const app = await openPage('record-disclosure')
  await app.waitFor('id:example-RecordDisclosureUsage')
  expect(app.texts()).toContain('香港热线')
  expect(app.texts()).toContain(separatedTextContent(['3 分 12 秒', '林嘉怡']))
  expect(app.accessibility('id:record-toggle-c1')?.expanded).toBe(false)
  expect(app.accessibility('id:record-toggle-c1')?.name).toBe('12-09 18:05，呼入，香港热线，已接通')
  expect(app.shows('id:record-detail-c1')).toBe(false)
  expect(app.shows('id:record-detail-c2')).toBe(false)

  await app.press('id:record-toggle-c1')
  await app.waitFor('id:record-detail-c1')
  expect(app.accessibility('id:record-toggle-c1')?.expanded).toBe(true)
  expect(app.shows('id:record-detail-c2')).toBe(false)

  await app.press('id:record-toggle-c2')
  await app.waitFor('id:record-detail-c2')
  expect(app.accessibility('id:record-toggle-c1')?.expanded).toBe(false)
  await app.waitUntil(() => !app.shows('id:record-detail-c1'))
})

test('RecordDisclosure loading：等数据时保持收起并报忙、箭头换加载图标，到了再展开', async () => {
  const app = await openPage('record-disclosure')
  await app.waitFor('id:example-RecordDisclosurePending')
  expect(app.shows('id:record-pending-loader')).toBe(false)
  await app.press('id:record-pending-toggle')
  const row = () => app.accessibility('id:record-pending-toggle')
  expect(row()?.busy).toBe(true)
  expect(row()?.expanded).toBe(false)
  expect(app.shows('id:record-pending-loader')).toBe(true)
  expect(app.shows('id:record-pending-detail')).toBe(false)
  await app.waitFor('id:record-pending-detail')
  expect(row()?.busy).toBe(false)
  expect(row()?.expanded).toBe(true)
  expect(app.shows('id:record-pending-loader')).toBe(false)
})
