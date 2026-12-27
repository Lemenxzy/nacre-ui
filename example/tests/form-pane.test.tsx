// covers: FormPane
// 抽屉表单与整页表单共用的版面：正文滚动、操作行固定、下面还有内容时出分隔线、左侧提示、保存中关不掉
import type { App } from 'nsh/test'
import { expect, open, test } from 'nsh/test'

const fixture = () => open('./fixtures/form-pane.tsx', { platform: 'macos', width: 760, height: 480 })
const log = (app: App, text: string) => app.waitFor(`text:${text}`, { timeout: 1500 })
const divider = (app: App) => JSON.stringify(app.viewStyle('id:form-bar')!.borderColors)
const reply = (app: App) => app.host.send('reply', {})
const bottom = (app: App, id: string) => {
  const box = app.layout(`id:${id}`)!
  return box.y + box.height
}

test('抽屉：字段滚动时操作行不动、贴着底；下面还有内容时有分隔线，滚到底就没有', async () => {
  const app = await fixture()
  await app.waitFor('id:form-bar')
  const bar = app.layout('id:form-bar')!
  expect(bottom(app, 'form-bar')).toBe(480)
  const shown = divider(app)
  await app.scroll('id:form-scroll', 5000)
  await app.waitUntil(() => divider(app) !== shown, { timeout: 1500 })
  // 出现、消失都不挪按钮
  expect(app.layout('id:form-bar')!.y).toBe(bar.y)
  // 最后一个字段露全了，没被操作行盖住
  expect(bottom(app, 'field-11')).toBeLessThanOrEqual(bar.y)
  await app.scroll('id:form-scroll', -5000)
  await app.waitUntil(() => divider(app) === shown, { timeout: 1500 })
  await app.host.send('few', {})
  await app.waitUntil(() => divider(app) !== shown, { timeout: 1500 })
  expect(app.shows('text:保存后立即对所有会话生效')).toBe(true)
})

test('抽屉保存中：Esc、点外面、返回、下一条、关闭、取消都不生效，连点只存一次；存完恢复', async () => {
  const app = await fixture()
  await app.press('id:save')
  await log(app, 'saves 1 closes ')
  await app.press('id:save').catch(() => {})
  await app.keyboard.press('escape')
  // 焦点在输入框里时也一样
  await app.type('id:field-0', '保存中还在写')
  await app.keyboard.press('escape')
  await app.press('id:open')
  for (const id of ['cancel', 'drawer-return', 'drawer-next', 'drawer-close']) expect(app.enabled(`id:${id}`)).toBe(false)
  await app.wait(300)
  await log(app, 'saves 1 closes ')
  expect(app.shows('id:form')).toBe(true)
  await reply(app)
  await app.waitUntil(() => app.enabled('id:drawer-close'), { timeout: 1500 })
  // 本来就没有上一条的，存完仍是禁用
  expect(app.enabled('id:drawer-prev')).toBe(false)
  await app.keyboard.press('escape')
  await log(app, 'saves 1 closes cancel')
})

test('整页：字段和按钮行收成同一列居中；改过之后左侧出提示，按钮不动', async () => {
  const app = await fixture()
  await app.press('id:mode')
  await app.waitFor('id:field-0')
  const save = app.layout('id:save')!
  // 窗口 760 宽，列 576 宽居中：字段名贴列的左缘，保存钮贴右缘
  const label = app.layout('text:字段 1')!
  expect(label.x).toBe(92)
  expect(save.x + save.width).toBe(668)
  expect(app.shows('id:actions-hint')).toBe(false)
  await app.type('id:field-0', '新名字')
  await app.waitFor('text:有未保存的修改')
  expect(app.layout('id:actions-hint')!.x).toBe(label.x)
  expect(app.layout('id:save')!.x).toBe(save.x)
  await app.press('id:save')
  // 切到整页时点在抽屉外面，抽屉先报过一次关闭
  await log(app, 'saves 1 closes pressOutside')
  expect(app.enabled('id:cancel')).toBe(false)
  await reply(app)
  await app.waitUntil(() => app.enabled('id:cancel'), { timeout: 1500 })
})
