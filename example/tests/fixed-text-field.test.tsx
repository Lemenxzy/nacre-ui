// covers: FixedTextField
import { expect, open, test } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'
import { openPage } from './gallery'

const openFields = () => open('./fixtures/fixed-text-field.tsx', { platform: 'macos', width: 640, height: 640, colorScheme: 'light', clipboard: '' })
type App = Awaited<ReturnType<typeof openFields>>
/** 当前内容，写成「前段|后段」 */
const read = (app: App, id = 'value') => app.accessibility(`id:${id}`)?.name ?? ''
const press = async (app: App, ...keys: string[]) => {
  for (const key of keys) await app.keyboard.press(key)
}

test('接在句末打字，字数只算前后两段、到上限就不再收，回车提交', async () => {
  const app = await openFields()
  await app.waitFor('text:11/20')
  await app.type('id:field', '😀')
  await app.waitFor('text:您可以点击 | 联系客服😀')
  await app.waitFor('text:12/20')
  await app.type('id:field', '一二三四五六七八九十')
  await app.waitFor('text:您可以点击 | 联系客服😀一二三四五六七八')
  await app.waitFor('text:20/20')
  await press(app, 'enter')
  expect(read(app, 'submitted')).toBe('您可以点击 | 联系客服😀一二三四五六七八')
})

test('固定文字删不掉：全选后打字、删除、剪切只动前后两段，都能撤销', async () => {
  const app = await openFields()
  const original = '您可以点击 | 联系客服'
  await app.type('id:field', '好')
  await press(app, 'backspace')
  await app.waitFor(`text:${original}`)
  await press(app, 'mod+a', 'backspace')
  await app.waitFor('text:0/20')
  expect(read(app)).toBe('|')
  expect(app.accessibility('id:field-box')?.children?.[0]?.value).toBe('转人工')
  await press(app, 'mod+z')
  await app.waitFor(`text:${original}`)
  await press(app, 'mod+a', 'x')
  await app.waitFor('text:x|')
  await press(app, 'mod+z', 'mod+a', 'mod+x')
  await app.waitFor('text:0/20')
  expect(app.clipboard()).toBe('您可以点击 转人工 联系客服')
})

test('光标贴着固定文字退格会越过它，接着删前面的字', async () => {
  const app = await openFields()
  await app.type('id:field', '好')
  for (let i = 0; i < 6; i++) await press(app, 'backspace')
  await app.waitFor('text:您可以点击 |')
  await press(app, 'backspace')
  expect(read(app)).toBe('您可以点击 |')
  await press(app, 'backspace', 'backspace')
  await app.waitFor('text:您可以点|')
})

test('粘贴整句按固定文字分到前后，换行收成空格', async () => {
  const app = await openFields()
  await app.paste('id:empty', { text: '请点\n转人工 找我们\n' })
  await app.waitFor('text:请点 | 找我们')
  expect(app.accessibility('id:empty-box')?.children?.[0]?.value).toBe('请点 转人工 找我们')
})

test('占位只在两段都空时出现；外部改值、换语言、切换禁用后内容跟着变', async () => {
  const app = await openFields()
  await app.waitFor('text:在前后写')
  await app.type('id:empty', '字')
  await app.waitFor('text:|字')
  expect(app.texts()).not.toContain('在前后写')

  await app.press('id:set')
  await app.waitFor('text:外部|改值')
  const spoken = () => app.accessibility('id:field-box')?.children?.[0]
  expect(spoken()?.value).toBe('外部转人工改值')
  await app.press('id:locale')
  expect(spoken()?.value).toBe('外部Live agent改值')
  await app.press('id:set-long')
  await app.waitFor('text:23/20')
  await app.type('id:field', '再加')
  expect(read(app)).toBe('一二三四五六七八九十一二三四五六七八九十|多出来')
  await app.press('id:set')
  await app.press('id:toggle')
  expect(app.enabled('id:field')).toBe(false)
  expect(spoken()?.value).toBe('外部Live agent改值')
  await app.press('id:toggle')
  await app.type('id:field', '好')
  await app.waitFor('text:外部|改值好')
})

test('只读：⌘Delete 不删字', async () => {
  const app = await openFields()
  await app.type('id:readonly', '').catch(() => {})
  for (const key of ['cmd+left', 'cmd+delete']) await app.keyboard.press(key)
  expect(app.accessibility('id:readonly-box')?.children?.[0]?.value).toBe('点击 转人工 联系')
})

test('读屏：名称、说明取自 Field，只读不能改、禁用报禁用', async () => {
  const app = await openFields()
  const field = app.accessibility('id:field-box')?.children?.[0]
  expect(field?.name).toBe('引导语')
  expect(app.enabled('id:disabled')).toBe(false)
  await app.type('id:readonly', '好').catch(() => {})
  expect(app.accessibility('id:readonly-box')?.children?.[0]?.value).toBe('点击 转人工 联系')
})

test('打出、组出和固定文字一样的字：是普通字，不会消失', async () => {
  const app = await openFields()
  await app.type('id:empty', '甲转人工乙')
  await app.waitFor('text:|甲转人工乙')
  await press(app, 'mod+a', 'backspace')
  await app.waitFor('text:|')
  // 测试在 web 上还不能模拟组字，只跳过这一种；别的错误照样报
  const composed = await app.compose('id:empty', '转人工').then(() => true, (error: Error) => {
    if (error.message.startsWith('`compose` runs headless')) return false
    throw error
  })
  if (!composed) return
  await press(app, 'enter')
  await app.waitFor('text:|转人工')
})

test('到了字数上限再打字：光标不动，接着退格也不会误删前面的字', async () => {
  const app = await openFields()
  await app.type('id:tiny', 'x')
  await press(app, 'backspace')
  await app.wait(100)
  expect(read(app, 'tiny-value')).toBe('A|')
  await press(app, 'backspace')
  await app.waitFor('id:tiny-value')
  expect(read(app, 'tiny-value')).toBe('|')
})

test('Tab 依次经过，跳过禁用的（真窗口；无头不移焦点）', async () => {
  const app = await openFields()
  if (!(await realPlatform(app))) return
  await app.type('id:before', '1')
  await press(app, 'tab', 'a', 'tab', 'b', 'tab', 'tab', 'c')
  expect(read(app)).toBe('您可以点击 | 联系客服a')
  expect(read(app, 'other')).toBe('|b')
  expect(app.value('id:after')).toBe('c')
  await press(app, 'shift+tab', 'shift+tab', 'd')
  expect(read(app, 'other')).toBe('|bd')
})

test('四档高度和 TextField 相同；文档页里写满一行后框长高', async () => {
  const app = await openPage('fixed-text-field')
  await app.waitFor('id:example-FixedTextFieldSizes')
  const heights = ['xs', 'sm', 'md', 'lg'].map((size) => app.layout(`id:example-fixed-${size}-box`)!.height)
  expect(heights).toEqual([24, 28, 32, 36])
  expect(app.layout('id:example-fixed-long-box')!.height > 50).toBe(true)
})
