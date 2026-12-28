// covers: Segmented
// 单项禁用和原因、标错、放不下先去掉计数。不传这些参数时和以前一样，由各页面的用例守着
import { expect, open, test } from 'nsh/test'

type Params = { fill?: boolean; tabs?: boolean; marked?: boolean; narrow?: number }
const page = (params: Params = {}, platform: 'macos' | 'ios' = 'macos') =>
  open('./fixtures/segmented-options.tsx', { platform, colorScheme: 'light', width: 460, height: 420, host: { params } })
type App = Awaited<ReturnType<typeof page>>
const log = (app: App) => app.texts('id:log')[0]
const label = (app: App, id: string) => app.accessibility(`id:${id}`)?.label
/** 三段各画了什么 */
const drawn = (app: App) => ['open', 'pending', 'closed'].map((key) => app.texts(`id:status-${key}`).join(''))
const COUNTED = ['处理中12', '待客户回复5', '已关闭3']
const PLAIN = ['处理中', '待客户回复', '已关闭']

/** 打开时带上「收窄」要用的宽：计数放不下、名称放得下。字有多宽各平台不一样，先打开一次量出排开要多宽 */
const narrowable = async (params: Params = {}, platform: 'macos' | 'ios' = 'macos') => {
  // 手机上分段总是铺满，量不出排开要多宽；只在无窗口里跑，宽是定的
  if (platform === 'ios') return page({ ...params, narrow: params.marked ? 215 : 190 }, platform)
  const free = await page({ marked: params.marked })
  const full = free.layout('id:after')!.x + free.layout('id:after')!.width - free.layout('id:box')!.x
  // 铺满时每段两侧的留白先从 10 缩到 6，一共 24
  return page({ ...params, narrow: Math.floor(full - (params.fill ? 24 : 0) - 12) }, platform)
}

for (const tabs of [false, true]) {
  const kind = tabs ? '页签' : '单选'
  test(`${kind}：禁用的一段按不动，方向键跳过它，悬停和读屏都有原因`, async () => {
    const app = await page({ tabs })
    expect(app.accessibility('id:lang-en')?.disabled).toBe(true)
    expect(label(app, 'lang-en')).toBe('English，这篇文章没有英文版')
    await app.drag('id:lang-en', { x: 1, y: 0 })
    expect(log(app)).toBe('-')
    await app.hover('id:lang-en')
    await app.waitFor('text:这篇文章没有英文版')
    // 按过的那一段拿到焦点，左右键从它走
    await app.press('id:lang-ja')
    await app.keyboard.press('left')
    await app.waitUntil(() => log(app) === 'ja zh')
    await app.keyboard.press('right')
    await app.waitUntil(() => log(app) === 'ja zh ja')
  })
}

for (const platform of ['macos', 'ios'] as const) {
  test(`${platform} 可按的卡片里：按在禁用的一段上不打开卡片，按别的段只切换`, async () => {
    const app = await page({}, platform)
    await (platform === 'ios' ? app.drag('id:inner-en', { x: 1, y: 0 }, { hold: 200 }) : app.drag('id:inner-en', { x: 1, y: 0 }))
    await app.wait(40)
    expect(log(app)).toBe('-')
    await app.press('id:inner-ja')
    expect(log(app)).toBe('ja')
  })
}

test('标错：读屏念「有错误」，切到别的段还在，改好就没有', async () => {
  const app = await page()
  expect(label(app, 'lang-zh')).toBe('中文，有错误')
  const marked = app.layout('id:lang-zh')!.width
  await app.press('id:lang-ja')
  expect(label(app, 'lang-zh')).toBe('中文，有错误')
  expect(app.layout('id:lang-zh')!.width).toBe(marked)
  await app.press('id:fix')
  await app.waitUntil(() => label(app, 'lang-zh') === '中文')
  expect(app.layout('id:lang-zh')!.width).toBeLessThan(marked)
})

for (const [platform, fill] of [['macos', false], ['macos', true], ['ios', false]] as const) {
  test(`${platform}${fill ? ' 铺满' : ''}：放不下先去掉计数，读屏照念，放宽了计数回来`, async () => {
    const app = await narrowable({ fill }, platform)
    expect(drawn(app)).toEqual(COUNTED)
    await app.press('id:narrow')
    await app.waitUntil(() => drawn(app).join() === PLAIN.join())
    expect(label(app, 'status-open')).toBe('处理中 12')
    await app.press('id:wide')
    await app.waitUntil(() => drawn(app).join() === COUNTED.join())
  })
}

for (const platform of ['macos', 'ios'] as const) {
  test(`${platform}：去掉计数以后名称也放不下，换成下拉；计数、标错和不能选的原因都还在，放宽了一步步换回来`, async () => {
    const app = await narrowable({ marked: true }, platform)
    await app.press('id:narrow')
    await app.waitUntil(() => drawn(app).join() === PLAIN.join())
    await app.press('id:tiny')
    await app.waitFor('id:status-open', { state: 'gone' })
    expect(app.texts('id:status').join('')).toBe('处理中 12')
    const heard = () => JSON.stringify(app.accessibility())
    expect(heard()).toContain(platform === 'ios' ? '状态，有错误：处理中 12' : '状态，有错误')
    await app.press('id:status')
    await app.waitFor('id:status-list-option-pending')
    expect(app.texts('id:status-list-option-pending').join('')).toBe('待客户回复 5')
    expect(heard()).toContain('待客户回复 5，有错误')
    expect(heard()).toContain('已关闭 3，还有没处理完的')
    // 面板的标题是字段名，不带「有错误」
    if (platform === 'ios') expect(app.shows('text:状态')).toBe(true)
    await app.press('id:status-list-option-pending')
    await app.waitUntil(() => app.texts('id:status').join('') === '待客户回复 5')
    await app.press('id:narrow')
    await app.waitUntil(() => drawn(app).join() === PLAIN.join())
    await app.press('id:wide')
    await app.waitUntil(() => drawn(app).join() === COUNTED.join())
    expect(app.accessibility('id:status-pending')?.checked).toBe('true')
  })
}

test('换成下拉、菜单开着时外面变宽：不会一直重排，收起菜单换回分段', async () => {
  const app = await narrowable()
  await app.press('id:tiny')
  await app.waitFor('id:status-open', { state: 'gone' })
  await app.press('id:wide-soon')
  await app.press('id:status')
  await app.waitFor('id:status-list-option-pending')
  await app.wait(900)
  expect(app.shows('id:status-list-option-pending')).toBe(true)
  // 放宽只排一两次；来回跳的时候一秒几百次
  expect(Number(app.texts('id:placed')[0])).toBeLessThan(5)
  await app.keyboard.press('escape')
  await app.waitUntil(() => drawn(app).join() === COUNTED.join())
})

test('计数从 3 变 128 再变 7：宽度只加不减，后面的东西不来回挪', async () => {
  const app = await narrowable()
  const after = () => app.layout('id:after')!.x
  const first = after()
  await app.press('id:grow')
  await app.waitUntil(() => after() > first)
  const wide = after()
  await app.press('id:less')
  await app.waitUntil(() => drawn(app)[2] === '已关闭7')
  expect(after()).toBe(wide)
  // 去掉又回来，留的宽还在
  await app.press('id:narrow')
  await app.waitUntil(() => drawn(app)[2] === '已关闭')
  await app.press('id:wide')
  await app.waitUntil(() => after() === wide)
})

// 下面几条要在真窗口里跑才抓得住：nsh test --target macos。无窗口的字宽是估的，数字、标点都一样宽
const STATUS = {
  简中: ['待分配', '待处理', '等客户回复', '已解决', '全部'],
  带标点: ['待分配', '「待处理」：', '等客户回复', '已解决（近 30 天）', '全部'],
  英文: ['Unassigned', 'Pending', 'Waiting for customer', 'Resolved', 'All'],
  日文: ['未割り当て', '対応中', 'お客様の返信待ち', '解決済み（直近30日）', 'すべて'],
}
const counted = (params: Record<string, unknown>, platform: 'macos' | 'ios' = 'macos') => open('./fixtures/segmented-counts.tsx', { platform, colorScheme: 'light', width: 1000, height: 200, host: { params: { width: 900, ...params } } })
type Counted = Awaited<ReturnType<typeof counted>>
const nameWidths = (app: Counted, labels: string[]) => labels.map((name, i) => app.layout(`id:s-${i} >> text:${name}`)!.width)
const hasCounts = (app: Counted, count: string) => app.texts('id:s-1').join('').endsWith(count)

for (const [name, labels] of Object.entries(STATUS)) {
  test(`${name}：地方富余时，数量写成什么样名称都完整`, async () => {
    const rows = ['sm', 'md'].flatMap((size) => [['3', '12', '128', '1,024', '1,167'], ['11', '1,111', '99+', '—', '31,117']].map((counts) => ({ size, counts })))
    const app = await open('./fixtures/segmented-counts.tsx', { platform: 'macos', colorScheme: 'light', width: 1640, height: 240, host: { params: { labels, rows } } })
    await app.wait(100)
    const drawn = (id: string) => labels.map((label, n) => ({ label, name: app.layout(`id:${id}-${n} >> text:${label}`)!.width, text: app.texts(`id:${id}-${n}`).join(' ') }))
    rows.forEach(({ counts }, i) => {
      expect(drawn(`drop-${i}`)).toEqual(drawn(`plain-${i}`))
      expect(drawn(`drop-${i}`)[3]!.text).toBe(`${labels[3]}${counts[3]}`)
      expect(app.layout(`id:drop-${i}`)!.width).toBe(app.layout(`id:plain-${i}`)!.width)
    })
  })
}

for (const [name, labels] of Object.entries({ 简中: STATUS.简中, 带标点: STATUS.带标点 })) {
  test(`${name}铺满：刚好放得下时名称完整、数字和下一段分得开，再窄一点就去掉计数`, async () => {
    const counts = ['3', '12', '128', '1,024', '15,924']
    const plain = await counted({ labels, counts: [counts] })
    const names = nameWidths(plain, labels)
    // 铺满又带计数时，每段两侧留白能从 10 缩到 6；先放宽 3，再一点一点往窄里收
    const width = Math.ceil(plain.layout('id:s')!.width) - 8 * labels.length + 3
    const app = await counted({ labels, counts: [counts], fill: true, dropCounts: true, width })
    await app.wait(100)
    expect(hasCounts(app, '12')).toBe(true)
    for (let i = 0; i < 8 && hasCounts(app, '12'); i++) {
      expect(nameWidths(app, labels)).toEqual(names)
      const count = app.layout('id:s-3 >> text:1,024')!
      expect(app.layout(`id:s-4 >> text:${labels[4]}`)!.x - count.x - count.width).toBeGreaterThanOrEqual(15)
      await app.press('id:tighter')
      await app.wait(20)
    }
    expect(hasCounts(app, '12')).toBe(false)
    expect(nameWidths(app, labels)).toEqual(names)
  })
}

for (const fill of [false, true]) {
  test(`${fill ? '铺满' : '按内容'}：冒出一次大数放不下，变回小数计数跟着回来`, async () => {
    const labels = STATUS.简中
    const small = ['3', '12', '28', '40', '83']
    const app = await counted({ labels, fill, dropCounts: true, counts: [small, ['3', '123,456,789,012', '28', '40', '123,456,789,095'], small], width: fill ? 390 : 440 })
    await app.waitUntil(() => hasCounts(app, '12'))
    await app.press('id:next')
    await app.waitUntil(() => app.texts('id:s-1').join('') === '待处理')
    await app.press('id:next')
    await app.waitUntil(() => hasCounts(app, '12'))
  })
}

for (const platform of ['macos', 'ios'] as const) {
  test(`${platform}：一个计数变长、另一个变短，后面的段只会往右让，不往左缩`, async () => {
    const app = await counted({ labels: ['待分配', '待处理', '全部'], dropCounts: true, counts: [['1,000', '99', '5'], ['999', '100', '5'], ['7', '100', '5']] }, platform)
    await app.waitUntil(() => hasCounts(app, '99'))
    const last = () => app.layout('id:s-2')!.x
    const before = last()
    await app.press('id:next')
    await app.waitUntil(() => hasCounts(app, '100'))
    await app.wait(60)
    const wider = last()
    expect(wider).toBeGreaterThanOrEqual(before)
    await app.press('id:next')
    await app.waitUntil(() => app.texts('id:s-0').join('').endsWith('7'))
    await app.wait(60)
    expect(last()).toBe(wider)
  })
}

test('选中的那段正好禁用：交焦点时落到第一个能选的', async () => {
  for (const tabs of [false, true]) {
    const app = await counted({ labels: STATUS.简中, counts: [], tabs, off: 0 })
    await app.press('id:focus')
    await app.keyboard.press('right')
    await app.waitUntil(() => app.texts('id:value')[0] === '当前 2')
  }
})
