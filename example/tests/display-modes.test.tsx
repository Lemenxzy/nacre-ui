// 显示形态与尺寸改用 variant / size / display（component-standard §1），旧的布尔参数标弃用但仍生效；两者都给时以新参数为准
import { expect, open, test } from 'nsh/test'

const desktop = () => open('./fixtures/display-modes.tsx', { platform: 'macos', width: 800, height: 900 })

test('Tabs rail：size="sm" 是 28 见方、不显示短名；旧 compact 同样；size="default" 压过 compact', async () => {
  const app = await desktop()
  await app.waitFor('id:rail-both-info')
  for (const id of ['rail-new', 'rail-legacy']) {
    const tab = app.layout(`id:${id}-info`)!
    expect([tab.width, tab.height]).toEqual([28, 28])
    expect(app.shows(`id:${id}-info >> text:资料`)).toBe(false)
    expect(app.accessibility(`id:${id}-info`)?.label).toBe('客户资料')
  }
  const both = app.layout('id:rail-both-info')!
  expect([both.width, both.height]).toEqual([52, 46])
  expect(app.shows('id:rail-both-info >> text:资料')).toBe(true)
})

test('ToolbarButton：display="icon" 只留图标、宽 = 高；旧 compact 同样；display="labeled" 压过 compact', async () => {
  const app = await desktop()
  await app.waitFor('id:tool-both')
  for (const [id, label] of [['tool-new', '编辑甲'], ['tool-legacy', '编辑乙']] as const) {
    const box = app.layout(`id:${id}`)!
    expect([box.width, box.height]).toEqual([28, 28])
    expect(app.texts()).not.toContain(label)
    expect(app.accessibility(`id:${id}`)?.label).toBe(label)
  }
  expect(app.texts()).toContain('编辑丙')
  expect(app.layout('id:tool-both')!.width).toBeGreaterThan(28)
})

test('Pager：variant="minimal" 在宽处也只留翻页；旧 compact 同样；variant="default" 压过 compact', async () => {
  const app = await desktop()
  await app.waitFor('id:pager-both-pager')
  for (const id of ['pager-new', 'pager-legacy']) {
    expect(app.shows(`id:${id}-range`)).toBe(false)
    expect(app.shows(`id:${id}-total`)).toBe(false)
    expect(app.shows(`id:${id}-next`)).toBe(true)
  }
  expect(app.shows('id:pager-both-range')).toBe(true)
  expect(app.shows('id:pager-both-total')).toBe(true)
})

test('PaneHeader back：variant "icon" 只有箭头钮、读屏名是 label；旧 compact 同样；variant "labeled" 压过 compact', async () => {
  const app = await desktop()
  await app.waitFor('id:back-both-return')
  for (const [id, label] of [['back-new', '返回甲'], ['back-legacy', '返回乙']] as const) {
    expect(app.texts()).not.toContain(label)
    expect(app.accessibility(`id:${id}-return`)?.label).toBe(label)
    expect(app.layout(`id:${id}-return`)!.width).toBe(28)
  }
  expect(app.texts()).toContain('返回丙')
})

test('RadioRow：variant="inline" 点击区 24 高；旧 inline 同样；variant="default" 压过 inline', async () => {
  const app = await desktop()
  await app.waitFor('id:radio-both')
  const fresh = app.layout('id:radio-new')!
  const legacy = app.layout('id:radio-legacy')!
  const both = app.layout('id:radio-both')!
  expect(fresh.height).toBe(legacy.height)
  expect(fresh.height).toBe(24)
  // 整行：文字 16 加上下各 6
  expect(both.height).toBe(28)
  expect(app.accessibility('id:radio-legacy')?.label).toBe('否')
})

test('Alert（手机）：variant="inline" 把操作留在正文右侧一行；旧 inline 同样；variant="default" 压过 inline，操作排到正文下面', async () => {
  const app = await open('./fixtures/display-modes.tsx', { platform: 'ios', width: 390, height: 844 })
  await app.waitFor('id:alert-both-button')
  const beside = (id: string) => {
    const text = app.layout(`id:${id}-text`)!
    const button = app.layout(`id:${id}-button`)!
    return button.x >= text.x + text.width - 1 && button.y < text.y + text.height
  }
  expect(beside('alert-new')).toBe(true)
  expect(beside('alert-legacy')).toBe(true)
  expect(beside('alert-both')).toBe(false)
  const text = app.layout('id:alert-both-text')!
  expect(app.layout('id:alert-both-button')!.y).toBeGreaterThanOrEqual(text.y + text.height)
})
