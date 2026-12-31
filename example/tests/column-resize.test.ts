// covers: QueryTable
import { signal } from 'nsh'
import { expect, test } from 'nsh/test'
import { createColumnResize } from '../../src/table/columnResize'

test('调宽事件逐步交出，结束或取消只接回最新受控列，未按住的适配立即生效', () => {
  const columns = signal([{ key: 'amount', width: 100 }])
  const calls: number[] = []
  const drag = createColumnResize(columns, (key, width) => {
    expect(key).toBe('amount')
    calls.push(width)
    columns.set([{ key, width }])
  })
  const start = drag.columns()
  drag.start()
  for (const width of [120, 134, 141]) {
    drag.resize('amount', width)
    expect(calls.at(-1)).toBe(width)
    expect(drag.columns()).toBe(start)
  }
  expect(calls).toEqual([120, 134, 141])
  drag.release()
  expect(calls).toEqual([120, 134, 141])
  expect(drag.columns()[0].width).toBe(141)

  // 取消与松手都走 release。取消前应用已写回另一个值，以它为准。
  drag.start()
  drag.resize('amount', 130)
  columns.set([{ key: 'amount', width: 132 }])
  drag.release()
  expect(drag.columns()[0].width).toBe(132)
  expect(calls).toEqual([120, 134, 141, 130])
  drag.resize('amount', 90)
  expect(calls).toEqual([120, 134, 141, 130, 90])
  expect(drag.columns()[0].width).toBe(90)
})
