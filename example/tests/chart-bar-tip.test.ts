// covers: BarList, ColumnChart
import { expect, test } from 'nsh/test'
import { barTipRadius } from '../../src/chartKit'

test('很短的条：末端圆角不超过露出长度的一半，两头不会夹成尖角', () => {
  // 露出 3：圆角 8 会和另一头的圆角相交，收到 1.5
  expect(barTipRadius(3, 8)).toBe(1.5)
  expect(barTipRadius(16, 8)).toBe(8)
  expect(barTipRadius(200, 8)).toBe(8)
  // 还没量到长度、没有量的那一条
  expect(barTipRadius(0, 8)).toBe(0)
  expect(barTipRadius(-1, 8)).toBe(0)
})
