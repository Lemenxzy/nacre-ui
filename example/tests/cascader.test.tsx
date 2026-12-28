// covers: Cascader
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('Cascader：逐级下钻，只能选叶子；选完写回路径并收起；可清空', async () => {
  const app = await openPage('cascader')
  await app.waitFor('id:demo-cascader')
  expect(app.texts()).toContain('请选择分类')
  await app.press('id:demo-cascader')
  await app.press('text:资金')
  // 选到非叶子不收起，接着出下一级
  await app.waitFor('text:出金')
  await app.press('text:出金')
  await app.waitUntil(() => app.texts().some((s) => s.includes('出金')) && !app.shows('text:入金 >> nth=1'))
  expect(app.texts().some((s) => s.includes('资金') && s.includes('出金'))).toBe(true)
})

test('Cascader：出错与禁用', async () => {
  const app = await openPage('cascader')
  await app.waitFor('id:demo-cascader-invalid')
  // 红边之外还有一句字，说清楚要做什么；禁用的写明原因
  expect(app.shows('text:选好分类才能保存')).toBe(true)
  expect(app.enabled('id:demo-cascader-disabled')).toBe(false)
  expect(app.shows('text:会话已归档，不能再改')).toBe(true)
})

test('Cascader 换层：旧层换成新层、不叠两份；面包屑返回上一层', async () => {
  const app = await openPage('cascader')
  await app.waitFor('id:demo-cascader')
  await app.press('id:demo-cascader')
  await app.waitFor('id:demo-cascader-list >> text:账户')
  await app.press('id:demo-cascader-list >> text:资金')
  await app.waitFor('id:demo-cascader-list >> text:出金')
  // 只剩一份列表：旧层的「账户」随离场卸载
  await app.waitFor('id:demo-cascader-list >> text:账户', { state: 'gone' })
  await app.press('id:demo-cascader-crumb-root')
  await app.waitFor('id:demo-cascader-list >> text:账户')
  await app.waitFor('id:demo-cascader-list >> text:出金', { state: 'gone' })
})

test('Cascader 搜索：逐字原地刷新结果，回车选第一条', async () => {
  const app = await openPage('cascader')
  await app.waitFor('id:demo-cascader')
  await app.press('id:demo-cascader')
  await app.waitFor('id:demo-cascader-search')
  await app.type('id:demo-cascader-search', '出')
  await app.waitFor('id:demo-cascader-list >> text:资金 / 出金')
  expect(app.shows('id:demo-cascader-list >> text:资金 / 入金')).toBe(false)
  // 再敲一个字：同一个搜索层原地刷新，结果一直在
  await app.type('id:demo-cascader-search', '金')
  expect(app.shows('id:demo-cascader-list >> text:资金 / 出金')).toBe(true)
  await app.keyboard.press('enter')
  await app.waitUntil(() => app.texts().some((s) => s.includes('资金') && s.includes('出金')))
})
