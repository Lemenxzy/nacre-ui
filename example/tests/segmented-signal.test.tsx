// covers: Segmented, Disclosure
import { expect, test } from './app'
import { openPage } from './gallery'

test('Segmented：别的段来了新内容亮圆点，读屏念得到，切过去就没有；分段的宽不变', async () => {
  const app = await openPage('segmented')
  await app.waitFor('id:seg-signals-open')
  const width = app.layout('id:seg-signals-open')!.width
  expect(app.shows('id:seg-signals-open-dot')).toBe(false)
  await app.press('id:seg-signals-arrive')
  await app.waitFor('id:seg-signals-open-dot')
  expect(app.accessibility('id:seg-signals-open')?.label).toBe('处理中，有新内容')
  expect(app.layout('id:seg-signals-open')!.width).toBe(width)
  await app.press('id:seg-signals-open')
  await app.waitFor('id:seg-signals-open-dot', { state: 'gone' })
  expect(app.accessibility('id:seg-signals-open')?.label).toBe('处理中')
})

test('Segmented：东西归到某一段，亮一下不改选中，也不改读屏名', async () => {
  const app = await openPage('segmented')
  await app.waitFor('id:seg-signals-closed')
  await app.press('id:seg-signals-close')
  await app.press('id:seg-signals-close')
  expect(app.accessibility('id:seg-signals-closed')?.label).toBe('已关闭')
  expect(app.accessibility('id:seg-signals-waiting')?.checked).toBe('true')
})
