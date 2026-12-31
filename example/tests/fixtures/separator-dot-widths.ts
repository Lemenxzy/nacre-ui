// 折行用例扫一遍宽度：不加断行控制符时，有的宽度会让圆点落到行首
export const WRAP_WIDTHS = Array.from({ length: 36 }, (_, i) => 64 + i * 4)

/** 按内容宽排的三段混排文字能重现行首圆点的宽度（FINDINGS 496） */
export const HUG_WIDTHS = Array.from({ length: 13 }, (_, i) => 70 + i * 3)
export const FIT_ROWS = {
  account: ['融资融券权限', 'HKD 1,234,567.89', 'Waiting for agent'],
  punctuation: ['账户，已激活', 'HKD 1,234,567.89', 'Waiting for agent'],
  kana: ['口座のご案内', 'HKD 1,234,567.89', 'Waiting for agent'],
  mixed: ['融资权限A股', 'HKD 1,234,567.89', 'Waiting for agent'],
  han: ['会话详情', '昵称很长很长很长的客户', '中文'],
  short: ['1', '昵称很长很长很长的客户', '中文'],
  money: ['客户', 'HKD 1,234,567.89', '已处理'],
  phone: ['客户', '+852 6123 4567', '已处理'],
  time: ['张三', '2026-12-16 10:23', '已处理'],
  words: ['A', 'Waiting for agent reply', 'Closed'],
  mark: ['客户', '备用联系人的称呼（重要）', '已处理'],
} as const
/** 段是元素（`<Text>`）的，各段的字：`element` 只有第一段是，`elements` 全是 */
export const FIT_ELEMENT = ['港股', '融资融券权限', '美股期权'] as const
export const FIT_WIDTHS = Array.from({ length: 27 }, (_, i) => 80 + i * 4)
/** 中间那段比框宽 1 到 10、和刚好放得下的宽度：比框宽的这一段只能从中间断 */
export const TIGHT_ROWS = { digits: ['客户', '12345678', '已处理'], elements: FIT_ELEMENT } as const
const from = (start: number) => Array.from({ length: 13 }, (_, i) => start + i * 2)
export const TIGHT_WIDTHS = { digits: from(46), elements: from(60) } as const
