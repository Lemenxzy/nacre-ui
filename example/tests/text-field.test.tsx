// covers: TextField
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('TextField：输入走 onChange，受控值回写；禁用不渲染可聚焦的输入', async () => {
  const app = await openPage('text-field')
  await app.waitFor('id:example-TextFieldStates')
  const field = (label: string) => `id:example-TextFieldStates >> label:${label}`
  await app.type(field('客户姓名'), '林嘉怡')
  expect(app.value(field('客户姓名'))).toBe('林嘉怡')
  await app.clear(field('客户姓名'))
  expect(app.value(field('客户姓名'))).toBe('')
  // 禁用：不可编辑（nsh #3038 起也不进 Tab 序列）
  expect(app.enabled(field('推荐人'))).toBe(false)
})

test('TextField：多行带计数；尺寸档高度跟 control-h-*', async () => {
  const app = await openPage('text-field')
  await app.waitFor('id:example-TextFieldSizes')
  expect(app.texts().some((s) => /^5\s*\/\s*200$/.test(s))).toBe(true)
  const heights = ['xs', 'sm', 'md', 'lg'].map((size) => app.layout(`id:demo-textfield-${size}-box`)!.height)
  expect(heights).toEqual([24, 28, 32, 36])
})

test('字数达到阈值时警示，清空后恢复普通颜色', async () => {
  const app = await openPage('text-field')
  const field = 'label:会话小记'
  await app.clear(field)
  const neutral = app.spanStyle('id:example-notes-field-box >> text:0/200').color
  await app.type(field, '字'.repeat(179))
  expect(app.spanStyle('id:example-notes-field-box >> text:179/200').color).toBe(neutral)
  await app.type(field, '😀')
  expect(app.spanStyle('id:example-notes-field-box >> text:180/200').color === neutral).toBe(false)
  await app.clear(field)
  expect(app.spanStyle('id:example-notes-field-box >> text:0/200').color).toBe(neutral)
})

test('单行输入从默认值开始计数，编辑、清空后同步更新', async () => {
  const app = await openPage('text-field')
  const field = 'id:example-counted-name'
  await app.waitFor('text:3/12')
  await app.clear(field)
  await app.waitFor('text:0/12')
  await app.type(field, '😀'.repeat(12))
  await app.waitFor('text:12/12')
  expect(app.value(field)).toBe('😀'.repeat(12))
})

test('组件基线输入的读屏名称在输入和清空后保持稳定', async () => {
  const app = await openPage('baseline')
  const name = () => app.accessibility('id:field-live')?.name
  expect(name()).toBe('客户姓名')
  await app.type('id:field-live', '林嘉怡')
  expect(name()).toBe('客户姓名')
  await app.clear('id:field-live')
  expect(name()).toBe('客户姓名')
  expect(app.enabled('label:只读编号')).toBe(false)
})

// 手机多行的占位是自己叠的一行字，和原生占位走两条路；只读时两边都要换成「未填写」
test('手机多行只读：空值写「未填写」，不留填写提示', async () => {
  const app = await open('./fixtures/text-field-readonly.tsx', { platform: 'ios', width: 390, height: 300 })
  await app.waitFor('text:未填写')
  expect(app.texts()).not.toContain('请输入备注')
})
