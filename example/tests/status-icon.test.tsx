// covers: StatusIcon, StatusText
// 状态图标的读屏名与首行对齐；字段报错只剩文字以后，里面的控件自己变红，不用每处再写 invalid（ADR 0121）
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'

const start = () => open('./fixtures/status-icon.tsx', { platform: 'macos', width: 900, height: 1000 })
const middle = (app: App, id: string) => app.layout(id)!.y + app.layout(id)!.height / 2
const edge = (app: App, id: string) => app.viewStyle(`id:${id}`)?.borderColors?.[0]

test('StatusIcon：单独用时念 label，旁边有文字时不进读屏树', async () => {
  const app = await start()
  await app.waitFor('id:icon-alone')
  expect(app.accessibility('id:icon-alone')?.label).toBe('发送失败')
  expect(app.accessibility('id:icon-alone')?.role).toBe('image')
  expect(app.texts('id:icon-beside')).toEqual(['排队超过 5 分钟'])
})

test('StatusText：折行时图标留在首行中线上；一行时和文字同一条中线', async () => {
  const app = await start()
  await app.waitFor('id:status-long')
  const text = app.layout('id:status-long')!
  // small 字一行 16 高：折了行才算测到
  expect(text.height).toBeGreaterThan(16)
  expect(Math.abs(middle(app, 'id:status-long-icon') - (text.y + 8))).toBeLessThan(0.5)
  expect(Math.abs(middle(app, 'id:status-short-icon') - middle(app, 'id:status-short'))).toBeLessThan(0.5)
  expect(app.accessibility('id:status-long')?.label ?? app.texts('id:status-long')[0]).toContain('附件超过 20 MB')
})

test('Alert：语气不同，正文颜色一样，都是中性色', async () => {
  const app = await start()
  await app.waitFor('id:alert-neutral')
  const colors = ['neutral', 'info', 'success', 'warning', 'destructive'].map((tone) => app.spanStyle(`id:alert-${tone} >> text:工单同步`).color)
  expect(new Set(colors).size).toBe(1)
})

test('Field 有 error：里面的控件没写 invalid 也描红边；写了 false 的不变；改对以后一起恢复', async () => {
  const app = await start()
  await app.waitFor('id:error')
  const wrong = edge(app, 'ref-wrong-box')
  const fine = edge(app, 'ref-fine-box')
  expect(wrong).not.toBe(fine)
  const followers = ['text-box', 'fixed-box', 'search-frame', 'time', 'composer']
  for (const id of followers) expect({ id, edge: edge(app, id) }).toEqual({ id, edge: wrong })
  expect(edge(app, 'select-edge')).toBe(edge(app, 'ref-select-wrong-edge'))
  expect(edge(app, 'text-fine-box')).toBe(fine)
  // 设置行（FormRow）的报错也一样
  expect(edge(app, 'row-text-box')).toBe(wrong)
  await app.press('id:fix')
  await app.waitFor('id:error', { state: 'gone' })
  for (const id of followers) expect({ id, wrong: edge(app, id) === wrong }).toEqual({ id, wrong: false })
  expect(edge(app, 'text-box')).toBe(fine)
})

test('从报错的字段里打开的浮层、对话框和抽屉，里面的输入框不跟着变红', async () => {
  for (const layer of ['pop', 'dialog', 'drawer']) {
    const app = await start()
    await app.waitFor('id:error')
    const wrong = edge(app, 'text-box')
    expect(wrong).toBe(edge(app, 'ref-wrong-box'))
    await app.press(`id:${layer}-open`)
    await app.waitFor(`id:${layer}-text`)
    expect({ layer, wrong: edge(app, `${layer}-text-box`) === wrong }).toEqual({ layer, wrong: false })
  }
})

for (const platform of ['ios', 'android'] as const) {
  test(`${platform}：从报错的字段里拉起的面板，里面的输入框不跟着变红`, async () => {
    for (const layer of ['sheet', 'page']) {
      const app = await open('./fixtures/status-icon-touch.tsx', { platform })
      await app.waitFor('id:error')
      const wrong = edge(app, 'text-box')
      expect(wrong).toBe(edge(app, 'ref-wrong-box'))
      await app.press(`id:${layer}-open`)
      await app.waitFor(`id:${layer}-text`)
      expect({ layer, wrong: edge(app, `${layer}-text-box`) === wrong }).toEqual({ layer, wrong: false })
    }
  })
}

test('字段的错误文字和控件左边对齐；RetryRow 的一句话从行首开始', async () => {
  const app = await start()
  await app.waitFor('id:error')
  expect(app.layout('id:error')!.x).toBe(app.layout('id:text-box')!.x)
  expect(app.layout('id:retry >> text:客户资料没有加载出来')!.x).toBe(app.layout('id:retry')!.x)
})
