// 按了自己就消失的钮：键盘焦点交给接替它的那个，下一次按键还落在原处（组件标准 3.17）。
// 每条都是按完接着再按一下，看按到了谁；焦点丢了的话，回车没反应、Tab 回到最前面
import { expect, open, test } from './app'
import { windowTest } from './window'

const start = async (kind: string) => {
  const app = await open('./fixtures/focus-handoff.tsx', { platform: 'macos', width: 900, height: 640, reducedMotion: true, storage: { case: kind } })
  await app.waitFor('id:after')
  await app.wait(150)
  return app
}
type App = Awaited<ReturnType<typeof start>>
const text = (app: App, id: string) => app.texts(`id:${id}`).join('')
const press = async (app: App, ...keys: string[]) => {
  for (const key of keys) {
    await app.keyboard.press(key)
    await app.wait(80)
  }
}
/** 从头按 Tab，按到 `done` 成立为止：不同控件前面有几个停靠点不写死 */
const tabUntil = async (app: App, act: string, done: () => boolean) => {
  for (let i = 0; i < 12 && !done(); i++) {
    await press(app, 'tab', act)
  }
  expect(done()).toBe(true)
}

test('筛选栏清掉一个条件：芯片还在，焦点留在这颗芯片上，回车打开它的编辑器', async () => {
  const app = await start('bar')
  // 前 → 状态 → 状态的清除钮
  await press(app, 'tab', 'tab', 'tab', 'space')
  expect(text(app, 'values')).toBe('team')
  await press(app, 'enter')
  await app.waitFor('id:filter-editor-status')
})

test('收起式筛选栏移走一个条件：焦点落到顶上来的那个，一个都不剩回到「筛选」', async () => {
  const app = await start('collapsed')
  // 前 → 筛选 → 状态的值 → 状态的移除钮
  await press(app, 'tab', 'tab', 'tab', 'tab', 'space')
  expect(text(app, 'values')).toBe('team')
  await press(app, 'enter')
  await app.waitFor('id:filter-editor-team')
  await press(app, 'escape', 'tab', 'space')
  expect(text(app, 'values')).toBe('')
  await press(app, 'enter')
  await app.waitFor('id:filter-overview')
})

test('平铺筛选栏清空一枚，它被收进「更多」：焦点落到顶上来的那枚，按 × 和在日期面板里按「清空」都一样', async () => {
  const app = await start('narrow')
  await tabUntil(app, 'enter', () => app.shows('id:filter-editor-kind'))
  await press(app, 'escape', 'tab', 'space')
  await app.waitFor('id:filter-more')
  expect(text(app, 'filled')).toBe('day wait due')
  expect(app.shows('id:filter-chip-kind')).toBe(false)
  // 顶上来的是「创建日期」
  await press(app, 'enter')
  await app.waitFor('id:filter-date-day-clear')
  await tabUntil(app, 'space', () => text(app, 'filled') === 'wait due')
  await app.wait(400)
  expect(app.shows('id:filter-chip-day')).toBe(false)
  await press(app, 'enter')
  await app.waitFor('id:filter-editor-wait')
})

test('收起式筛选栏在日期胶囊里按「清空」：焦点落到顶上来的那枚', async () => {
  const app = await start('dated')
  await app.press('id:filter-chip-day')
  await app.waitFor('id:filter-date-day-clear')
  await app.wait(400)
  await tabUntil(app, 'space', () => text(app, 'filled') === 'kind wait due')
  await app.wait(400)
  expect(app.shows('id:filter-chip-day')).toBe(false)
  await press(app, 'enter')
  await app.waitFor('id:filter-editor-wait')
})

test('必填的日期：面板里没有「清空」，Tab 仍在里面转', async () => {
  const app = await start('dated')
  await app.press('id:filter-chip-due')
  await app.waitFor('id:filter-date-due-apply')
  expect(app.shows('id:filter-date-due-clear')).toBe(false)
  await press(app, 'shift+tab', 'shift+tab', 'shift+tab', 'shift+tab', 'shift+tab')
  expect(app.shows('id:filter-date-due-apply')).toBe(true)
})

test('筛选面板：Tab 在里面走到「清空筛选」、每行的 ×、「返回」；移除一条焦点给顶上来的那条', async () => {
  const app = await start('dated')
  await tabUntil(app, 'enter', () => app.shows('id:filter-overview'))
  // 打开时在搜索框：往回一站是末一行（必填，没有 ×），再往回是「排队时长」的 ×
  await press(app, 'shift+tab', 'shift+tab', 'space')
  expect(text(app, 'filled')).toBe('kind day due')
  expect(app.shows('id:filter-overview')).toBe(true)
  // 焦点在顶上来的「统计周期」那一行：回车进它的编辑器
  await press(app, 'enter')
  await app.waitFor('id:filter-step-due')
  await app.wait(300)
  // 换步后焦点在「开始」：往后一站是「结束」
  await press(app, 'tab', 'enter')
  expect(app.accessibility('id:filter-date-due-end')?.selected).toBe(true)
  // 「返回」在最前面：开始 → 三个快捷区间 → 返回
  await press(app, 'shift+tab', 'shift+tab', 'shift+tab', 'shift+tab', 'shift+tab', 'enter')
  await app.waitFor('id:filter-overview')
  await app.wait(300)
  // 回到概览在搜索框，一路往回走到「清空筛选」
  await press(app, 'shift+tab', 'shift+tab', 'shift+tab', 'shift+tab', 'shift+tab', 'shift+tab', 'space')
  expect(text(app, 'filled')).toBe('due')
  // 必填的那条还在，钮也还在：往后一站是它
  await press(app, 'tab', 'enter')
  await app.waitFor('id:filter-step-due')
})

// 从上面那一行进第二步时，真窗口里新换上来的列表头一拍接不住焦点
for (const [name, back, want] of [['多选', 4, 'a,b/p1'], ['树形', 2, 'a/p1,p2']] as const) test(`筛选面板从生效的那一行按回车进${name}：方向键接着换行，回车勾上`, async () => {
  const app = await start('lists')
  await tabUntil(app, 'enter', () => app.shows('id:filter-overview'))
  await app.wait(300)
  // 打开时在搜索框：往回依次是「分类」的 ×、「分类」、「问题类型」的 ×、「问题类型」
  await press(app, ...Array<string>(back).fill('shift+tab'), 'enter')
  await app.waitFor('id:filter-step-back')
  await app.wait(300)
  // 停在已选的那一项上：往下一项，勾上
  await press(app, 'down', 'enter')
  expect(text(app, 'listed')).toBe(want)
})

// 第二步没有输入框，也没有一列选项：原来焦点丢了，Tab 从页面最前面重来
test('筛选面板从搜索框下面的清单走进日期：焦点跟到「开始」，往后一站是「结束」', async () => {
  const app = await start('dated')
  await tabUntil(app, 'enter', () => app.shows('id:filter-overview'))
  await app.wait(300)
  await press(app, 'down', 'enter')
  await app.waitFor('id:filter-step-day')
  await app.wait(300)
  await press(app, 'tab', 'enter')
  expect(app.accessibility('id:filter-date-day-end')?.selected).toBe(true)
})

test('筛选面板按「清空筛选」，条件一条都不剩：焦点在搜索框，接着打字', async () => {
  const app = await start('collapsed')
  await tabUntil(app, 'enter', () => app.shows('id:filter-overview'))
  await press(app, 'shift+tab', 'shift+tab', 'shift+tab', 'shift+tab', 'shift+tab', 'space')
  expect(text(app, 'values')).toBe('')
  await press(app, 'x')
  expect(app.shows('id:filter-field-status')).toBe(false)
  expect(app.shows('id:filter-overview')).toBe(true)
})

test('输入区删引用：焦点落到顶上来的那枚，删完回到输入框接着打字', async () => {
  const app = await start('composer')
  await press(app, 'tab', 'tab', 'space')
  expect(app.shows('text:第一句')).toBe(false)
  expect(app.shows('text:第二句')).toBe(true)
  await press(app, 'space')
  expect(app.shows('text:第二句')).toBe(false)
  await press(app, 'x')
  expect(app.value('id:c-input')).toBe('x')
})

test('标签按了 × 过一会儿才删掉：没了那一刻焦点给顶上来的那枚，删完给「添加」', async () => {
  const app = await start('tags')
  await press(app, 'tab', 'tab', 'space')
  await app.waitFor('id:word-甲', { state: 'gone' })
  await press(app, 'space')
  await app.waitFor('id:word-乙', { state: 'gone' })
  await press(app, 'space')
  expect(text(app, 'did')).toBe('添加')
})

test('标签移除失败后，键盘移除前一枚，空格能按到重新出现的 ×', async () => {
  const app = await start('retry-tags')
  await press(app, 'tab', 'tab', 'tab', 'space')
  await app.waitFor('id:retry-乙-remove', { state: 'gone' })
  expect(app.shows('id:retry-乙')).toBe(true)
  expect(text(app, 'did')).toBe('乙')
  await app.host.send('reject', {})
  await app.waitFor('id:retry-乙-remove')
  await press(app, 'space')
  await app.waitFor('id:retry-甲', { state: 'gone' })
  await press(app, 'space')
  await app.waitFor('id:retry-乙', { state: 'gone' })
  expect(text(app, 'did')).toBe('乙 甲 乙')
})

test('键盘按「发送」「停止」：两次都回到输入框接着打字', async () => {
  const app = await start('composer')
  await app.type('id:c-input', '新问题')
  await press(app, 'tab', 'enter')
  expect(text(app, 'did')).toBe('发送')
  await press(app, 'a')
  expect(app.value('id:c-input')).toBe('a')
  await press(app, 'tab', 'enter')
  expect(text(app, 'did')).toBe('发送 停止')
  await press(app, 'b')
  expect(app.value('id:c-input')).toBe('ab')
})

// 无头测试不数连击（nsh 0.11.0）
for (const gap of [0, 120, 250]) windowTest(`双击「发送」（隔 ${gap} 毫秒）只发送，第二下落在「停止」上不算；过一会儿再按才停`, async () => {
  const app = await start('composer')
  await app.type('id:c-input', '新问题')
  await app.wait(150)
  // 停住时钟：平时每一步做完会多走 100 毫秒，两下就不止隔这么久
  app.clock!.pause()
  await app.press('id:c-send')
  if (gap) await app.clock!.runFor(gap)
  await app.press('id:c-stop')
  app.clock!.resume()
  await app.wait(150)
  expect(text(app, 'did')).toBe('发送')
  await app.wait(800)
  await app.press('id:c-stop')
  expect(text(app, 'did')).toBe('发送 停止')
})

test('关掉当前文档：焦点落到换上来的那一页，方向键接着换页', async () => {
  const app = await start('tabs')
  await tabUntil(app, 'space', () => text(app, 'tab').endsWith('/一三'))
  expect(text(app, 'tab')).toBe('一/一三')
  await press(app, 'right')
  expect(text(app, 'tab')).toBe('三/一三')
})

test('级联清空以后焦点回到触发器，回车打开列表', async () => {
  const app = await start('cascader')
  await press(app, 'tab', 'tab', 'tab', 'space')
  await app.waitFor('id:k-clear', { state: 'gone' })
  await press(app, 'enter')
  await app.waitFor('text:乙')
})

test('批量栏取消选择：焦点回到表格，方向键接着换行', async () => {
  const app = await start('batch')
  await app.press('id:t-select-all')
  await app.waitFor('id:record-batch-clear')
  for (let i = 0; i < 12 && app.shows('id:record-batch-clear'); i++) await press(app, 'tab', 'space')
  expect(app.shows('id:record-batch-clear')).toBe(false)
  await press(app, 'down', 'enter')
  expect(text(app, 'did')).toContain('打开 T')
})

for (const how of ['鼠标', '键盘']) {
  test(`搜索框用${how}清空以后，接着打的字进输入框`, async () => {
    const app = await start('search')
    await app.type('id:s', '客户')
    await app.wait(100)
    if (how === '鼠标') await app.press('id:s-clear')
    else await press(app, 'tab', 'space')
    await app.waitUntil(() => app.value('id:s') === '')
    await press(app, 'a', 'b')
    expect(app.value('id:s')).toBe('ab')
  })
}

// 换上来的东西只有页面知道：页面写 returnFocus，组件在焦点还在里面时交出去
for (const [kind, name, gone] of [['alert', 'Alert 关闭', 'id:alert'], ['empty', 'EmptyState 的动作换走', 'id:empty-clear'], ['quote', '取消引用', 'id:r'], ['jump', '回到底部', 'id:j'], ['call', '收起来电面板', 'id:call-hide']] as const) {
  test(`${name}：焦点交给 returnFocus`, async () => {
    const app = await start(kind)
    for (let i = 0; i < 4 && app.shows(gone); i++) await press(app, 'tab', 'space')
    await app.waitFor(gone, { state: 'gone' })
    await app.wait(150)
    const before = text(app, 'did')
    await press(app, 'enter')
    expect(text(app, 'did')).toBe(`${before} 后`.trim())
  })
}

test('提示条按「重试」：只重试一次，焦点交给 ToastHost 的 returnFocus', async () => {
  const app = await start('toast')
  await app.press('id:fire')
  await app.waitFor('id:toast-action')
  for (let i = 0; i < 8 && !text(app, 'did').includes('重试'); i++) await press(app, 'tab', 'enter')
  await app.waitFor('id:toast-action', { state: 'gone' })
  expect(text(app, 'did').match(/重试/g)?.length).toBe(1)
  const before = text(app, 'did')
  await press(app, 'enter')
  expect(text(app, 'did')).toBe(`${before} 后`)
})

test('ToastHost 没写 returnFocus：焦点回到刚才所在区域的入口', async () => {
  const app = await start('toast-region')
  await app.press('id:fire')
  await app.waitFor('id:toast-action')
  for (let i = 0; i < 8 && !text(app, 'did').includes('重试'); i++) await press(app, 'tab', 'enter')
  await app.waitFor('id:toast-action', { state: 'gone' })
  await press(app, 'z')
  expect(app.value('id:s')).toBe('z')
})
