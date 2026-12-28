// covers: FormGroup, FormRow
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('FormRow：相邻两行之间一条线，末行下面看不到线；线左右各缩进一个内边距：左端对着标签，右端对着控件右缘', async () => {
  const app = await openPage('form-group')
  await app.waitFor('id:form-group-basic')
  const card = app.layout('id:form-group-basic-card')!
  const label = app.layout('id:form-row-a >> text:接收桌面通知')!
  const sw = app.layout('id:form-switch-a')!
  const switchRight = sw.x + sw.width
  for (const id of ['form-row-a-line', 'form-row-b-line']) {
    const line = app.layout(`id:${id}`)!
    expect(line.x).toBe(label.x)
    expect(line.x + line.width).toBe(switchRight)
    expect(line.height).toBe(1)
  }
  const last = app.layout('id:form-row-c-line')
  expect(last === null || last.y >= card.y + card.height - 1).toBe(true)
})

test('FormRow：说明在标签下面；长标签换行，行尾开关仍贴右', async () => {
  const app = await openPage('form-group')
  await app.waitFor('id:form-group-layout')
  const right = (id: string) => { const b = app.layout(`id:${id}`)!; return b.x + b.width }
  expect(right('form-switch-plain')).toBe(right('form-switch-note'))
  expect(right('form-switch-long')).toBe(right('form-switch-note'))
  expect(app.layout('id:form-row-long')!.height).toBeGreaterThan(app.layout('id:form-row-plain')!.height)
  const label = app.layout('id:form-row-note >> text:通知权限')!
  const desc = app.layout('id:form-row-note >> text:会弹出一次系统授权，之后可随时在系统设置里关闭。')!
  expect(desc.y).toBeGreaterThanOrEqual(label.y + label.height)
  expect(desc.x).toBe(label.x)
})

test('FormRow：error 替换 description', async () => {
  const app = await openPage('form-group')
  await app.waitFor('id:form-row-error-msg')
  expect(app.texts('id:form-row-error').join()).toContain('请输入昵称')
  expect(app.texts('id:form-row-error').join()).not.toContain('客户看到的名字')
})

test('FormRow 整行内容：给 label 时标签在内容上方；不给时读屏名是 accessibilityLabel', async () => {
  const app = await openPage('form-group')
  await app.waitFor('id:form-group-content')
  const label = app.layout('id:form-row-content-labeled >> text:主题色')!
  const content = app.layout('id:form-content-labeled')!
  expect(label.y + label.height).toBeLessThanOrEqual(content.y)
  expect(app.accessibility('id:form-row-content-bare')?.label).toBe('外观')
})

test('FormRow highlighted：为真时出现高亮层，去掉后高亮层卸载', async () => {
  const app = await openPage('form-group')
  await app.waitFor('id:form-row-flash-toggle')
  expect(app.shows('id:form-row-content-labeled-highlight')).toBe(false)
  await app.press('id:form-row-flash-toggle')
  await app.waitFor('id:form-row-content-labeled-highlight')
  await app.press('id:form-row-flash-toggle')
  await app.waitFor('id:form-row-content-labeled-highlight', { state: 'gone' })
})

// 原来控件宽到只比整行窄一点（或者更宽）时量不到它，照样并排摆，标签被挤成 0 宽、看不见
test('FormRow：240 宽时开关仍在行尾，输入框换到标签下面、不伸出卡片', async () => {
  const app = await openPage('form-group')
  await app.waitFor('id:form-group-narrow')
  await app.waitUntil(() => (app.layout('id:form-narrow-name >> text:昵称')?.width ?? 0) > 10)
  const card = app.layout('id:form-group-narrow-card')!
  const beside = app.layout('id:form-narrow-switch')!
  const soundLabel = app.layout('id:form-group-narrow >> text:新消息提示音')!
  expect(Math.abs(beside.y + beside.height / 2 - (soundLabel.y + soundLabel.height / 2))).toBeLessThanOrEqual(1)
  const nickname = app.layout('id:form-narrow-name >> text:昵称')!
  const input = app.layout('id:form-narrow-input-box')!
  expect(input.y).toBeGreaterThanOrEqual(nickname.y + nickname.height)
  expect(input.x + input.width).toBeLessThanOrEqual(card.x + card.width - 1)
})

// 原来开关的读屏名是「note」「plain」，听不出是哪一项；行尾的 TextField 也没读到这一行的标签
test('FormGroup 示例：行尾控件的读屏名和这一行的标签一样', async () => {
  const app = await openPage('form-group')
  await app.waitFor('id:form-switch-note')
  expect(app.accessibility('id:form-switch-note')?.label).toBe('通知权限')
  expect(app.accessibility('id:form-switch-plain')?.label).toBe('声音提醒')
  expect(app.accessibility('id:form-nickname')?.label).toBe('昵称')
})
