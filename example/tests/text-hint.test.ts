// 悬停提示的断行：气泡按单行量高，长文字要自己折好（FINDINGS 64）
import { expect, test } from 'nsh/test'
import { estimateTextWidth } from '../../src/HelpTip'
import { wrapTipText } from '../../src/textHint'

/** 气泡里一行放得下的宽；纯逻辑用例按触屏字号算，和 textHint 一致 */
const LINE = 264
const wide = (line: string) => estimateTextWidth(line, 14)
const bare = (text: string) => text.replace(/\s/g, '')

test('英文按词断行：单词和数字不拆开，行首不留空格，内容一个字不少', () => {
  const text = 'The account application lacks proof of address; the customer received a text message at 2026-12-28 09:30 and will upload it tonight.'
  const lines = wrapTipText(text).split('\n')
  expect(lines.length).toBeGreaterThan(2)
  expect(lines.join(' ')).toBe(text)
  for (const line of lines) {
    expect(line).toBe(line.trim())
    expect(wide(line)).toBeLessThanOrEqual(LINE)
  }
})

test('中文逐字断行：句读和后括号不到行首，前括号不留在行尾', () => {
  const text = '客户反映入金未到账（银行回执已上传），请核对流水后回复。若超过两个工作日仍未到账，转交资金组处理，并在工单里写明「已转交」。'
  const lines = wrapTipText(text).split('\n')
  expect(lines.length).toBeGreaterThan(2)
  expect(lines.join('')).toBe(text)
  expect(lines.filter((line) => /^[，。、）」]/.test(line))).toEqual([])
  expect(lines.filter((line) => /[（「]$/.test(line))).toEqual([])
  expect(lines.every((line) => wide(line) <= LINE)).toBe(true)
})

test('一个词比一行还长时从中间断，不撑破气泡；自己写的换行照留', () => {
  const url = `https://example.com/${'a1b2c3'.repeat(20)}`
  const text = `会话 ID\n打开 ${url} 查看`
  const lines = wrapTipText(text).split('\n')
  expect(lines[0]).toBe('会话 ID')
  expect(bare(lines.join(''))).toBe(bare(text))
  expect(lines.every((line) => wide(line) <= LINE)).toBe(true)
})
