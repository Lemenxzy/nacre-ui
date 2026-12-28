// covers: TreeEditor, RangeEditor, DateRangeEditor, SkinnedCalendar, FilterBar
// 编辑器不在浮层里、直接摆在页面上：键盘、读屏名、出错提示和对齐
import { expect, open, test } from 'nsh/test'
import { ratio, rgba } from './contrast'

const openCase = (kind: string, width = 900) => open('./fixtures/filter-editors-direct.tsx', { platform: 'macos', colorScheme: 'light', width, height: 720, storage: { case: kind } })
type App = Awaited<ReturnType<typeof openCase>>
const value = (app: App) => app.texts('id:value').join('')
const did = (app: App) => app.texts('id:did').join('')
const checked = (app: App, id: string) => app.accessibility(`id:filter-tree-${id}`)?.checked
const center = (box: { x: number; width: number }) => box.x + box.width / 2

test('树形：整棵只占一站 Tab，方向键换行、空格勾选，← → 收起展开再进出上下级', async () => {
  const app = await openCase('tree')
  await app.waitFor('id:filter-tree-cs')
  // 先到「前」，再进树
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  // 从键盘进来，第一行「全选」就是当前行
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  await app.keyboard.press('space')
  await app.waitUntil(() => value(app) === 'hk')
  expect(checked(app, 'cs')).toBe('mixed')
  // 子节点按 ← 回到上级；再按收起；→ 展开；再按进到第一个下级
  await app.keyboard.press('left')
  await app.keyboard.press('left')
  await app.waitFor('id:filter-tree-hk', { state: 'gone' })
  await app.keyboard.press('right')
  await app.waitFor('id:filter-tree-hk')
  await app.keyboard.press('right')
  await app.keyboard.press('space')
  await app.waitUntil(() => value(app) === '空')
  await app.keyboard.press('end')
  await app.keyboard.press('enter')
  await app.waitUntil(() => checked(app, 'aml') === 'true')
  await app.keyboard.press('home')
  await app.keyboard.press('space')
  await app.waitUntil(() => app.accessibility('id:filter-tree-all-team')?.checked === 'true')
  // 再按一次 Tab 就离开整棵树
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitUntil(() => did(app) === '后')
})

test('树形带搜索框：焦点一直在框里，打了字先停在第一个对得上的行，回车勾它；框空着时才接管 Home / End', async () => {
  const app = await openCase('search')
  await app.waitFor('id:filter-search-team')
  expect(app.accessibility('id:filter-search-team')?.label).toBe('搜索 所属团队')
  await app.type('id:filter-search-team', '新加坡')
  await app.waitFor('id:filter-tree-hk', { state: 'gone' })
  await app.keyboard.press('enter')
  await app.waitUntil(() => value(app) === 'sg')
  await app.clear('id:filter-search-team')
  await app.waitFor('id:filter-tree-hk')
  // 最后一行在可视区外，End 滚过去再勾
  await app.keyboard.press('end')
  await app.waitFor('id:filter-tree-t23')
  await app.keyboard.press('enter')
  await app.waitUntil(() => value(app).split(',').includes('t23'))
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitUntil(() => did(app) === '后')
})

test('树形：用指针点开时没有行先亮，按了方向键才亮；行尾折叠钮和勾选框都不单独占一站', async () => {
  const app = await openCase('tree')
  await app.waitFor('id:filter-tree-cs')
  const lit = (id: string) => (app.viewStyle(`id:filter-tree-${id}-row`)?.backgroundColor ?? null) !== null
  await app.press('id:filter-tree-hk')
  await app.waitUntil(() => value(app) === 'hk')
  expect(['cs', 'sg', 'risk', 'aml'].some(lit)).toBe(false)
  await app.press('id:filter-tree-fold-cs')
  await app.waitFor('id:filter-tree-hk', { state: 'gone' })
  expect(app.accessibility('id:filter-tree-fold-cs')?.label).toBe('展开 客服中心')
})

test('数值区间：填反了写明原因、不能应用，改对立刻恢复；两个框的读屏名带字段名', async () => {
  const app = await openCase('range')
  await app.waitFor('id:filter-min-wait')
  expect(app.accessibility('id:filter-min-wait')?.label).toBe('排队时长 最小值')
  expect(app.accessibility('id:filter-max-wait')?.label).toBe('排队时长 最大值')
  await app.type('id:filter-min-wait', '30')
  await app.type('id:filter-max-wait', '1')
  // 打到一半不跳出来，停下来才说
  expect(app.shows('id:filter-error-wait')).toBe(false)
  await app.waitFor('id:filter-error-wait')
  expect(app.texts('id:filter-error-wait')).toEqual(['最小值不能大于最大值'])
  expect(app.enabled('id:filter-apply-wait')).toBe(false)
  await app.type('id:filter-max-wait', '20')
  await app.waitFor('id:filter-error-wait', { state: 'gone' })
  await app.press('id:filter-apply-wait')
  await app.waitUntil(() => did(app) === '区间 30,120')
})

test('数值区间：填反了直接按回车也不提交，马上说明原因', async () => {
  const app = await openCase('range')
  await app.waitFor('id:filter-min-wait')
  await app.type('id:filter-min-wait', '9')
  await app.type('id:filter-max-wait', '3')
  await app.submit('id:filter-max-wait')
  await app.waitFor('id:filter-error-wait')
  expect(did(app)).toBe('没动作')
})

test('数值区间：打开时就是反的，说明原因的那行一开始就在，下面的内容不会晚一拍往下跳', async () => {
  const app = await openCase('rangeReversed')
  await app.waitFor('id:filter-min-wait')
  expect(app.shows('id:filter-error-wait')).toBe(true)
  const below = app.layout('id:after')!.y
  await app.wait(800)
  expect(app.layout('id:after')!.y).toBe(below)
})

test('日期区间：打开时翻到开始日那个月，两个标题各对着自己的月份；快捷区间和「共 N 天」左对齐', async () => {
  const app = await openCase('dates')
  await app.waitFor('id:dates-calendar')
  const calendar = 'id:dates-calendar'
  await app.waitFor(`${calendar} >> text:2026年3月`)
  const title = (text: string) => center(app.layout(`${calendar} >> text:${text}`)!)
  // 每个月 7 列 28 宽、间距 4，两个月之间 16
  const left = app.layout(calendar)!.x
  expect(Math.abs(title('2026年3月') - (left + 110))).toBeLessThanOrEqual(0.5)
  expect(Math.abs(title('2026年4月') - (left + 220 + 16 + 110))).toBeLessThanOrEqual(0.5)
  expect(app.layout('id:dates-same >> text:这一段')!.x).toBe(app.layout('id:dates-days')!.x)
  expect(app.accessibility('id:dates-same')?.pressed).toBe('true')
  expect(app.accessibility('id:dates-march')?.pressed).toBe('false')
  // 时间框的名字说清是时间，不和日期框重名
  const names = app.accessibility('id:dates')!.children.slice(0, 7).map((node) => node.name)
  expect(names).toContain('开始 时间')
  expect(names).toContain('结束 时间')
  expect(new Set(names).size).toBe(names.length)
})

for (const [key, panel] of [['created', 'filter-date-created'], ['wait', 'filter-editor-wait'], ['name', 'filter-editor-name']] as const) {
  test(`芯片靠着窗口右边：${key} 的浮层右沿对齐芯片右沿，不伸出窗口`, async () => {
    const app = await openCase('edge')
    const chip = `id:filter-chip-${key}`
    await app.waitFor(chip)
    await app.press(chip)
    await app.waitFor(`id:${panel}`)
    const box = app.layout(chip)!
    const content = app.layout(`id:${panel}`)!
    // 内缩 12 加描边 1
    expect(content.x + content.width + 13).toBe(box.x + box.width)
  })
}

const pickHour = async (app: App, side: 'start' | 'end', hour: string) => {
  await app.press(`id:dates-${side}-time`)
  await app.waitFor(`id:dates-${side}-time-list-option-${hour}`)
  await app.press(`id:dates-${side}-time-list-option-${hour}`)
  await app.waitFor(`id:dates-${side}-time-list-option-${hour}`, { state: 'gone' })
}

test('日期区间：同一天里结束早于开始，不能应用，在「共 N 天」的位置写明原因，两个时间框的边变红；改对就恢复', async () => {
  const app = await openCase('datesHour')
  await app.waitFor('id:dates')
  const edges = () => (['start', 'end'] as const).map((side) => app.viewStyle(`id:dates-${side}-time-edge`)?.borderColors?.[0])
  const height = () => app.layout('id:dates')!.height
  const calm = { edges: edges(), height: height() }
  await pickHour(app, 'end', '08:00')
  expect(app.enabled('id:dates-apply')).toBe(false)
  await app.waitUntil(() => app.texts('id:dates-days').join('') === '结束时间不能早于开始时间')
  const wrong = edges()
  expect(wrong[0]).toBe(wrong[1])
  expect(wrong[0]).not.toBe(calm.edges[0])
  expect(app.accessibility('id:dates-end-time')?.label).toBe('结束 时间')
  expect(height()).toBe(calm.height)
  await pickHour(app, 'start', '08:00')
  await app.waitUntil(() => app.texts('id:dates-days').join('') === '共 1 天')
  expect(edges()).toEqual(calm.edges)
  await app.press('id:dates-apply')
  await app.waitUntil(() => did(app) === '日期 2026-03-12 08:00,2026-03-12 08:00')
})

test('日期区间：窗口窄到只放得下一个月时，原因折行，不把浮层撑宽', async () => {
  const app = await openCase('datesHour', 360)
  await app.waitFor('id:dates')
  const width = app.layout('id:dates')!.width
  expect(width).toBeLessThan(260)
  await pickHour(app, 'end', '08:00')
  await app.waitUntil(() => app.texts('id:dates-days').join('') === '结束时间不能早于开始时间')
  expect(app.layout('id:dates')!.width).toBe(width)
})

test('日期区间：打开时就是反的，原因一开始就在；按分钟填时打到一半不跳出来，停下来才说', async () => {
  const app = await openCase('datesReversed')
  await app.waitFor('id:dates')
  const why = () => app.texts('id:dates-days').join('')
  expect(why()).toBe('结束时间不能早于开始时间')
  expect(app.enabled('id:dates-apply')).toBe(false)
  await app.press('id:dates-end-time >> text:09')
  for (const key of ['2', '0', '0', '0']) await app.keyboard.press(key)
  await app.waitUntil(() => why() === '共 1 天')
  expect(app.enabled('id:dates-apply')).toBe(true)
  await app.press('id:dates-end-time >> text:20')
  for (const key of ['0', '7']) await app.keyboard.press(key)
  expect(app.enabled('id:dates-apply')).toBe(false)
  expect(why()).toBe('共 1 天')
  await app.waitUntil(() => why() === '结束时间不能早于开始时间')
})

test('条件胶囊：两段各有 24 高的命中区，压着胶囊上下边也点得到', async () => {
  const app = await openCase('bars')
  const chip = 'id:bar-new >> id:filter-chip-issue'
  await app.waitFor(chip)
  await app.press(chip, { position: { x: 20, y: -0.5 } })
  await app.waitFor('id:filter-editor-issue')
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-editor-issue', { state: 'gone' })
  const cross = 'id:bar-new >> id:filter-clear-issue'
  await app.press(cross, { position: { x: 12, y: app.layout(cross)!.height + 0.5 } })
  await app.waitFor(chip, { state: 'gone' })
})

test('日历单独用：defaultMonth 决定没选时先看哪个月', async () => {
  const app = await openCase('month')
  await app.waitFor('id:month >> text:3月')
  expect(app.shows('id:month >> text:2026年')).toBe(true)
})

/** 日历里的一天：格子的读屏名是完整日期，底画在数字自己身上 */
const dayOf = (calendar: string, date: string) => `id:${calendar} >> label:${date} >> text:${Number(date.slice(8))}`

/** 字和它自己的底的对比度。两个都要是不透明的实色：半透明的底不能当实色算，5% 的黑会被算成纯黑 */
function contrast(app: App, ground: string, ink = ground) {
  const solid = (hex: string) => {
    expect(hex.slice(7)).toMatch(/^(ff)?$/i)
    return rgba(hex)
  }
  return ratio(solid(app.spanStyle(ink).color), solid(app.viewStyle(ground)!.backgroundColor!))
}

// 选中的日子是反色的白字：悬停的淡底把实色换掉，或者邻月的灰字盖过反色，数字就看不见了
test('日历：鼠标停在选中的那天上，数字照样看得清；停在别的日子上铺淡底；星期不能点，指上去不变', async () => {
  const app = await openCase('picked')
  const day = dayOf('day', '2026-03-12')
  await app.waitFor(day)
  await app.hover(day)
  await app.wait(200)
  expect(contrast(app, day)).toBeGreaterThanOrEqual(4.5)
  const other = dayOf('day', '2026-03-11')
  await app.hover(other)
  await app.waitUntil(() => (app.viewStyle(other)?.backgroundColor ?? null) !== null)
  const weekday = 'id:day >> role:columnheader[1]'
  await app.hover(weekday)
  await app.wait(200)
  expect(app.viewStyle(weekday)?.backgroundColor ?? null).toBeNull()
})

test('日期区间：结束日在下个月的头几天时，月末露出来的那一格看得清', async () => {
  // 窄窗口只放一个月，4 月 2 日就是 3 月末尾露出来的那一格
  const app = await openCase('acrossMonths', 480)
  const end = dayOf('dates-calendar', '2026-04-02')
  await app.waitFor(end)
  expect(app.texts('id:dates-calendar-month')).toEqual(['3月'])
  expect(contrast(app, end)).toBeGreaterThanOrEqual(4.5)
})

test('日历选一段：点了第一下，那天就亮着；指针走过的日子先铺底，还没到的不铺', async () => {
  const app = await openCase('picked')
  const day = (date: string) => dayOf('span', date)
  const ground = (date: string) => app.viewStyle(day(date))?.backgroundColor ?? null
  await app.waitFor(day('2026-03-16'))
  await app.press(day('2026-03-16'))
  await app.hover(day('2026-03-19'))
  await app.waitUntil(() => ground('2026-03-18') !== null)
  expect(contrast(app, day('2026-03-16'))).toBeGreaterThanOrEqual(4.5)
  expect(contrast(app, day('2026-03-19'))).toBeGreaterThanOrEqual(4.5)
  expect(ground('2026-03-20')).toBeNull()
})

// 原来 12 个月挤成一行，日历被撑到两倍宽，有的月份只剩「…」
test('日历：标题里的月份、年份点开是 4 行的表，整块宽高不变；选中的那格看得清，点一格回到日期', async () => {
  const app = await openCase('picked')
  await app.waitFor('id:day-month')
  const box = () => app.layout('id:day')!
  const before = box()
  const rows = (part: string, values: number[]) => new Set(values.map((n) => app.layout(`id:day-${part}-${n}`)!.y)).size
  await app.press('id:day-month')
  await app.waitFor('id:day-month-12')
  expect(box()).toEqual(before)
  expect(rows('month', Array.from({ length: 12 }, (_, i) => i + 1))).toBe(4)
  expect(app.layout('id:day-month-1')!.x).toBe(before.x)
  expect(contrast(app, 'id:day-month-3', 'id:day-month-3 >> text:3月')).toBeGreaterThanOrEqual(4.5)
  await app.press('id:day-year')
  await app.waitFor('id:day-year-2035')
  expect(box()).toEqual(before)
  expect(rows('year', Array.from({ length: 20 }, (_, i) => 2016 + i))).toBe(4)
  expect(contrast(app, 'id:day-year-2026', 'id:day-year-2026 >> text:2026')).toBeGreaterThanOrEqual(4.5)
  await app.press('id:day-year-2027')
  await app.waitFor(dayOf('day', '2027-03-12'))
  expect(box()).toEqual(before)
})

test('筛选栏：variant、loading 和弃用的 mode、refreshing 效果一样；行尾控件贴着内边', async () => {
  const app = await openCase('bars')
  for (const side of ['new', 'old']) {
    const bar = `id:bar-${side}`
    await app.waitFor(`${bar} >> id:filter-menu`)
    const refresh = `${bar} >> id:filter-refresh`
    expect(app.accessibility(refresh)?.busy).toBe(true)
    await app.press(refresh)
    // 右边没有别的内容时不留空位：离边只剩版面内边距 16
    const box = app.layout(bar)!
    const button = app.layout(refresh)!
    expect(box.x + box.width - (button.x + button.width)).toBe(16)
  }
  expect(did(app)).toBe('没动作')
  await app.press('id:bar-idle >> id:filter-refresh')
  await app.waitUntil(() => did(app) === '刷新')
})

// 真窗口里浮层进场时放进去的焦点拿不到键盘（FINDINGS 451），无头测试里都正常，要带 --target macos 才测得出
test('筛选芯片里的数字区间、文字：点开后直接打字，字进输入框', async () => {
  const app = await openCase('edge')
  for (const [key, input] of [['wait', 'filter-min-wait'], ['name', 'filter-editor-name']]) {
    await app.press(`id:filter-chip-${key}`)
    await app.waitFor(`id:${input}`)
    await app.wait(300)
    await app.keyboard.press('7')
    await app.waitUntil(() => app.value(`id:${input}`) === '7')
    await app.keyboard.press('escape')
    await app.waitFor(`id:${input}`, { state: 'gone' })
    await app.wait(200)
  }
})
