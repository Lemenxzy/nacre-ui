// covers: Dialog, Timeline, TextField
// 另有 chartClass（函数，不是组件）
import { expect, open, test } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

type Params = { show: 'dialog' | 'timeline' | 'selection' | 'tones'; [key: string]: unknown }
const page = (params: Params, platform: 'macos' | 'ios' = 'macos', colorScheme: 'light' | 'dark' = 'light') =>
  open('./fixtures/small-gaps.tsx', { platform, colorScheme, width: 720, height: 560, host: { params } })
type App = Awaited<ReturnType<typeof page>>
const json = (app: App, id: string) => JSON.parse(app.texts(`id:${id}`)[0]!) as Record<string, number>

// 桌面表单那一种在 slot-once.test.tsx
for (const [name, platform, alert] of [['macos 确认', 'macos', true], ['ios 表单', 'ios', false], ['ios 确认', 'ios', true]] as const) {
  test(`${name}对话框：标题行、正文、按钮行里的组件只建一份，关掉就没了`, async () => {
    const app = await page({ show: 'dialog', alert }, platform)
    await app.press('id:open')
    await app.waitFor('text:body')
    const once = { ...(alert ? {} : { header: 1 }), body: 1, footer: 1, steady: 1 }
    expect(json(app, 'made')).toEqual(once)
    expect(json(app, 'alive')).toEqual(once)
    // 正文里一段变了，别的段不重建
    await app.press('id:more')
    await app.waitFor('text:more')
    expect(json(app, 'made')).toEqual({ ...once, more: 1 })
    await app.press('id:more')
    await app.waitFor('text:more', { state: 'gone' })
    expect(json(app, 'made')).toEqual({ ...once, more: 1 })
    await (platform === 'ios' ? app.press('id:dialog-backdrop').catch(() => app.keyboard.press('escape')) : app.keyboard.press('escape'))
    await app.waitFor('id:dialog', { state: 'gone' })
    expect(Object.values(json(app, 'alive')).every((count) => count === 0)).toBe(true)
  })
}

for (const size of ['sm', 'md'] as const) for (const start of [false, true]) {
  test(`时间轴 ${size}${start ? ' 时间在左' : ''}：一行一个 Timeline 给 continues，和一个 Timeline 排出来一样`, async () => {
    const app = await page({ show: 'timeline', size, start })
    const box = (id: string) => app.layout(`id:${id}`)!
    const shift = box('row-a').x - box('a').x
    for (const id of ['a', 'b', 'c']) for (const part of ['', '-dot', ...(id === 'c' ? [] : ['-line'])]) {
      const whole = box(id + part)
      expect(box(`row-${id}${part}`)).toEqual({ ...whole, x: whole.x + shift })
    }
    // 连线画到下一行的顶
    expect(box('row-a-line').y + box('row-a-line').height).toBe(box('row-b').y)
    expect(app.shows('id:row-c-line')).toBe(false)
    // 下面是「展开其余」时不画
    expect(app.shows('id:fold-a-line')).toBe(true)
    expect(app.shows('id:fold-b-line')).toBe(false)
  })
}

for (const multiline of [false, true]) {
  test(`${multiline ? '多行' : '单行'}输入框：选区变了就报，失焦后按按钮插在离开时的位置`, async () => {
    const app = await page({ show: 'selection', multiline })
    const at = () => app.texts('id:log')[0]
    await app.press('id:select')
    await app.waitUntil(() => at() === '1-3')
    // 焦点走到「插入变量」上，macOS 会清掉输入框的选区：记下的位置不变
    await app.press('id:away')
    await app.waitFor('text:已离开')
    await app.wait(100)
    expect(at()).toBe('1-3')
    await app.press('id:insert')
    await app.waitUntil(() => app.value('id:field') === '你{name}户')
    await app.waitUntil(() => at() === '7-7')
    await app.type('id:field', '好')
    await app.waitUntil(() => app.value('id:field')!.includes('好'))
  })
}

test('输入框没有焦点时外面改值、挪光标都不报，回到输入框时补报一次', async () => {
  const app = await page({ show: 'selection' })
  const at = () => app.texts('id:log')[0]
  await app.press('id:reset')
  await app.waitUntil(() => app.value('id:field') === '外面改的一句很长的话')
  await app.press('id:park')
  await app.wait(50)
  expect(at()).toBe('-')
  await app.press('id:focus')
  await app.waitUntil(() => at() === '2-2')
})

for (const closed of [false, true]) {
  test(`第二个窗口里的输入框拿过焦点，${closed ? '关掉它' : '切回来'}以后：光标照样报，变量插在光标处`, async () => {
    const app = await open('./fixtures/text-field-windows.tsx', { platform: 'macos', width: 560, height: 320 })
    const at = () => app.texts('id:log')[0]
    await app.press('id:start')
    await app.waitUntil(() => at() === '3-3')
    await app.host.send('second', {})
    await app.waitFor('text:第二个窗口在输入')
    if (closed) await app.host.send('close', {})
    await app.host.send('back', {})
    await app.waitUntil(() => app.window('main').state()?.focused === true)
    // 普通无头里几个窗口共用一个焦点，主窗口的输入框已经失焦（FINDINGS 339）；要用 --target macos --headless 跑
    if (!(await realPlatform(app))) return
    for (const left of ['2-2', '1-1', '0-0']) {
      await app.keyboard.press('left')
      await app.waitUntil(() => at() === left)
    }
    await app.press('id:insert')
    await app.waitUntil(() => app.value('id:field') === '{name}你好，订单已发货')
  })
}

test('自己画图的颜色：语义色、系列色的实色和淡一档，节点、连线、折线都有自己的 class', async () => {
  const app = await page({ show: 'tones' })
  const rows = JSON.parse(app.texts('id:classes')[0]!) as string[][]
  expect(rows.length).toBe(20)
  for (const [fill, link, line] of rows) {
    expect(fill).toMatch(/^fill-/)
    expect(link).toMatch(/^fill-.+\/\d+$/)
    expect(line).toMatch(/^stroke-/)
  }
  for (const part of [0, 1, 2]) expect(new Set(rows.map((row) => row[part])).size).toBe(20)
})
