// covers: TextField
import { expect, open, test } from './app'
import theme from '../../theme.json'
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

test('单行输入显示默认值，从它开始计数，编辑、清空后同步更新', async () => {
  const app = await openPage('text-field')
  const field = 'id:example-counted-name'
  await app.waitFor('text:3/12')
  expect(app.value(field)).toBe('Sam')
  await app.clear(field)
  await app.waitFor('text:0/12')
  await app.type(field, '😀'.repeat(12))
  await app.waitFor('text:12/12')
  expect(app.value(field)).toBe('😀'.repeat(12))
})

test('value 一开始没有：打字再重置，框里是空的，接着打不带上以前的字；从不给 value 的照样留着', async () => {
  const app = await open('./fixtures/text-field-reset.tsx', { width: 400, height: 480 })
  await app.type('id:own', '自己的字')
  for (const field of ['name', 'notes']) for (const typed of ['zhao', 'qian']) {
    for (const letter of typed) await app.type(`id:${field}`, letter)
    expect(app.value(`id:${field}`)).toBe(typed)
    expect(app.accessibility(`id:${field}-value`)?.name).toBe(typed)
    await app.press('id:reset')
    expect(app.accessibility(`id:${field}-value`)?.name).toBe('没有')
    expect(app.value(`id:${field}`)).toBe('')
  }
  await app.waitFor('text:0/12')
  expect(app.value('id:own')).toBe('自己的字')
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

for (const colorScheme of ['light', 'dark'] as const) {
  test(`灰底输入框（${colorScheme}）：没有描边，聚焦才出描边；能输入，禁用的不能`, async () => {
    const app = await openPage('text-field', { colorScheme })
    const field = 'id:example-filled'
    await app.waitFor(field)
    const border = () => app.viewStyle(`${field}-box`)?.borderColors?.[0]
    expect(border()).toBe('#00000000')
    await app.type(field, '怎么重置交易密码')
    await app.waitUntil(() => border() !== '#00000000')
    expect(app.value(field)).toBe('怎么重置交易密码')
    expect(app.enabled(`${field}-disabled`)).toBe(false)
  })
}

for (const platform of ['ios', 'android'] as const) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`手机 ${platform} ${colorScheme}：灰底多行框的底是卡片，聚焦时描边换点缀色，出错的留红边，禁用的不变`, async () => {
      const app = await open('./fixtures/text-field-focus.tsx', { platform, colorScheme, width: 390, height: 700 })
      await app.waitFor('id:multi')
      const colors = theme.cssVars[colorScheme]
      const box = (id: string) => app.viewStyle(`id:${id}-box`)
      const edge = (id: string) => box(id)?.borderColors?.[0]
      for (const id of ['multi', 'filled', 'filled-invalid', 'filled-off']) expect([id, box(id)?.backgroundColor]).toEqual([id, `${colors.card}ff`])
      expect([edge('filled'), edge('filled-invalid'), edge('filled-off')]).toEqual(['#00000000', `${colors.destructive}ff`, '#00000000'])
      await app.type('id:filled', 'a')
      await app.wait(250)
      expect(edge('filled')).toBe(`${colors.ring}ff`)
      await app.type('id:filled-invalid', 'a')
      await app.wait(250)
      expect([edge('filled'), edge('filled-invalid')]).toEqual(['#00000000', `${colors.destructive}ff`])
      expect(app.enabled('id:filled-off')).toBe(false)
    })
  }
}
