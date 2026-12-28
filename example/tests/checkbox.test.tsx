// covers: CheckBox, CheckRow, CheckMark
import { expect, open, test } from 'nsh/test'
import { checkedOf, openPage } from './gallery'

test('CheckBox：点击走 onChange(checked)，受控值回写；半选读作 mixed；禁用的都不可点', async () => {
  const app = await openPage('checkbox')
  await app.waitFor('id:example-CheckboxStates')
  expect(checkedOf(app, 'label:只有框 勾上')).toBe('true')
  expect(checkedOf(app, 'label:只有框 没勾')).toBe('false')
  expect(checkedOf(app, 'label:只有框 半选')).toBe('mixed')
  await app.press('label:只有框 没勾')
  expect(checkedOf(app, 'label:只有框 没勾')).toBe('true')
  await app.press('label:只有框 没勾')
  expect(checkedOf(app, 'label:只有框 没勾')).toBe('false')
  for (const state of ['没勾', '勾上', '半选']) {
    expect(app.enabled(`label:只有框 ${state} 禁用`)).toBe(false)
    expect(app.enabled(`label:${state} 禁用`)).toBe(false)
  }
})

test('CheckRow：整行可点；用法示例切换勾选；CheckMark 画出勾', async () => {
  const app = await openPage('checkbox')
  await app.waitFor('id:example-CheckboxUsage')
  expect(checkedOf(app, 'label:同时通知协作人')).toBe('true')
  await app.press('text:同时通知协作人')
  expect(checkedOf(app, 'label:同时通知协作人')).toBe('false')
  expect(app.enabled('label:由管理员统一设置')).toBe(false)
})

test('全选与半选：父项按子项算 mixed，点父项全选 / 全清，子项回写父项', async () => {
  const app = await openPage('checkbox')
  await app.waitFor('id:example-CheckboxIndeterminate')
  expect(checkedOf(app, 'label:全部团队')).toBe('mixed')
  await app.press('label:全部团队')
  for (const team of ['香港团队', '新加坡团队', '高净值专线']) expect(checkedOf(app, `label:${team}`)).toBe('true')
  expect(checkedOf(app, 'label:全部团队')).toBe('true')
  await app.press('label:新加坡团队')
  expect(checkedOf(app, 'label:全部团队')).toBe('mixed')
  await app.press('label:全部团队')
  await app.press('label:全部团队')
  for (const team of ['香港团队', '新加坡团队', '高净值专线']) expect(checkedOf(app, `label:${team}`)).toBe('false')
})

// 勾选行原来停上去、按下去都没有反应，看不出整行能点；浅底伸出去的 6 也不能把框推离左缘
test('CheckRow：悬停整行铺底，禁用的不铺；框和同一列的标签左对齐', async () => {
  const app = await open('./fixtures/choice-names.tsx', { platform: 'macos', width: 480, height: 640 })
  await app.waitFor('id:check-row')
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor ?? null
  for (const id of ['check-row', 'check-row-off']) expect(fill(id)).toBeNull()
  await app.hover('id:check-row')
  await app.waitUntil(() => fill('check-row') !== null)
  await app.hover('id:check-row-off')
  await app.waitUntil(() => fill('check-row') === null)
  expect(fill('check-row-off')).toBeNull()
  const row = app.layout('id:check-row')!
  expect(row.height).toBeGreaterThanOrEqual(24)
  // 框 16 加间距 8：字离标签左缘 24
  expect(app.layout('text:同时通知协作人')!.x - app.layout('id:column')!.x).toBe(24)
})

test('CheckBox：读屏名改叫 accessibilityLabel，旧名 label 仍读得到；两个都给时新名为准', async () => {
  const app = await open('./fixtures/choice-names.tsx', { platform: 'macos', width: 480, height: 640 })
  await app.waitFor('id:box-new')
  for (const id of ['box-new', 'box-old', 'box-both']) expect(app.accessibility(`id:${id}`)?.label).toBe('选择第 2 行')
})
