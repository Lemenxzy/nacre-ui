// covers: Timeline
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('Timeline：容器是 list，按顺序渲染时间与正文', async () => {
  const app = await openPage('timeline')
  await app.waitFor('id:example-TimelineUsage')
  expect(app.accessibility('id:timeline-usage')?.role).toBe('list')
  const texts = app.texts()
  const a = texts.indexOf('林嘉怡 将工单标记为已完结')
  const b = texts.indexOf('客户创建工单')
  expect(a).toBeGreaterThan(-1)
  expect(b).toBeGreaterThan(a)
  expect(texts).toContain('2026-11-05 14:20')
})

test('Timeline：非末项底部留间距接连线，末项不留；当前节点渲染', async () => {
  const app = await openPage('timeline')
  await app.waitFor('id:example-TimelineUsage')
  const first = app.layout('id:timeline-usage-first')!
  const last = app.layout('id:timeline-usage-last')!
  // 时间 16 + 2 + 正文 16 = 34；非末项再加 10
  expect(first.height).toBe(44)
  expect(last.height).toBe(34)
  // 当前节点圆点外有光晕层（测试树不报 accessibilityState.current，看截图）
  expect(app.shows('id:timeline-current-node')).toBe(true)
})

test('Timeline continues：长列表一行放一个时，和写成一整条一样，连线接到下一行', async () => {
  const app = await open('./fixtures/timeline-rows.tsx', { platform: 'macos', width: 600, height: 300 })
  await app.waitFor('id:row-b')
  type Node = ReturnType<typeof app.layoutTree>[number]
  const all = (nodes: readonly Node[]): Node[] => nodes.flatMap((node) => [node, ...all(node.children)])
  // 连线是圆点列里 1 宽、比 1 高的那一块
  const lines = (id: string) => all(all(app.layoutTree()).filter((node) => node.testID === id)).filter((node) => node.frame.width === 1 && node.frame.height > 1).map((node) => [node.frame.y, node.frame.height])
  for (const id of ['a', 'b']) {
    expect(app.layout(`id:row-${id}`)!.y).toBe(app.layout(`id:whole-${id}`)!.y)
    expect(app.layout(`id:row-${id}`)!.height).toBe(app.layout(`id:whole-${id}`)!.height)
    expect(lines(`row-${id}`)).toEqual(lines(`whole-${id}`))
  }
  expect([lines('row-a').length, lines('row-b').length]).toEqual([1, 0])
})

test('Timeline 时间在上方：圆点和时间同一条中线；只有一条时没有给连线留的底距', async () => {
  const app = await openPage('timeline')
  await app.waitFor('id:example-TimelineFewItems')
  const dot = app.layout('id:timeline-single-node-dot')!
  const time = app.layout('id:timeline-single >> text:2026-11-04 18:45')!
  expect(Math.abs(dot.y + dot.height / 2 - (time.y + time.height / 2))).toBeLessThanOrEqual(0.5)
  expect(app.layout('id:timeline-single-node')!.height).toBe(34)
  // 没有记录时由外面换成空态
  expect(app.shows('id:timeline-none')).toBe(true)
})

test('Timeline timePlacement=start：时间右缘在圆点左侧、各行右缘与圆点对齐，圆点与时间、正文首行同一条中线', async () => {
  const app = await openPage('timeline')
  await app.waitFor('id:example-TimelineTimeStart')
  await app.wait(250)
  const rows = [0, 1, 2].map((i) => ({
    time: app.layout(`id:timeline-start-${i}-time`)!,
    dot: app.layout(`id:timeline-start-${i}-dot`)!,
  }))
  const body = ['登录 App', '查看持仓', '提交入金申请'].map((text) => app.layout(`text:${text}`)!)
  const centerY = (box: { y: number; height: number }) => box.y + box.height / 2
  rows.forEach((row, i) => {
    expect(row.time.x + row.time.width).toBeLessThan(row.dot.x)
    expect(Math.abs(centerY(row.dot) - centerY(row.time))).toBeLessThanOrEqual(1)
    expect(Math.abs(centerY(row.dot) - centerY(body[i]!))).toBeLessThanOrEqual(1)
    expect(body[i]!.x).toBeGreaterThan(row.dot.x + row.dot.width)
    expect(Math.abs(row.time.x + row.time.width - (rows[0]!.time.x + rows[0]!.time.width))).toBeLessThanOrEqual(0.5)
    expect(row.dot.x).toBe(rows[0]!.dot.x)
  })
  const widest = app.layout('id:timeline-start-2-time')!
  expect(rows[0]!.time.width).toBeLessThan(widest.width)
  expect(rows[2]!.dot.x - (widest.x + widest.width)).toBe(8)
})

test('Timeline：长正文折行时节点跟着变高；浅深截图', async () => {
  const app = await openPage('timeline')
  await app.waitFor('id:example-TimelineRich')
  expect(app.layout('id:timeline-rich-long')!.height).toBeGreaterThan(60)
  await app.scroll('id:example-TimelineCurrent', app.layout('id:example-TimelineCurrent')!.y - 200)
  await shotOf(app, '.nsh/shots/timeline-desc-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '.nsh/shots/timeline-desc-dark.png')
})

test('Timeline collapseAfter：只排前 N 条，展开其余后能再收起；切换行和正文左缘对齐', async () => {
  const app = await openPage('timeline')
  await app.waitFor('id:example-TimelineCollapse')
  expect(app.shows('id:timeline-collapse-2')).toBe(true)
  expect(app.shows('id:timeline-collapse-3')).toBe(false)
  expect(app.texts()).toContain('展开其余 2 条')
  // 折起时第 N 条是末项：不留接连线的底距（时间 16 + 2 + 正文 16）
  expect(app.layout('id:timeline-collapse-2')!.height).toBe(34)
  const toggle = app.layout('id:timeline-collapse-toggle')!
  const body = app.layout('text:分配给 周雅')!
  expect(toggle.x).toBe(body.x)
  await app.press('id:timeline-collapse-toggle')
  await app.waitFor('id:timeline-collapse-4')
  expect(app.accessibility('id:timeline-collapse-toggle')?.expanded).toBe(true)
  expect(app.texts()).toContain('收起')
  await app.press('id:timeline-collapse-toggle')
  await app.waitUntil(() => !app.shows('id:timeline-collapse-3'))
  // 展开后切到横排再切回竖排：仍是展开的
  await app.press('id:timeline-collapse-toggle')
  await app.waitFor('id:timeline-collapse-4')
  await app.press('id:timeline-collapse-orientation')
  await app.waitUntil(() => !app.shows('id:timeline-collapse-toggle'))
  await app.press('id:timeline-collapse-orientation')
  await app.waitFor('id:timeline-collapse-toggle')
  expect(app.shows('id:timeline-collapse-4')).toBe(true)
  expect(app.accessibility('id:timeline-collapse-toggle')?.expanded).toBe(true)
})

test('Timeline 步骤节点：done / current / end / failed 都是 14 见方、同一竖线居中；tag 紧跟标题、与首行同一中线', async () => {
  const app = await openPage('timeline')
  await app.waitFor('id:example-TimelineSteps')
  await app.wait(250)
  const dots = ['done', 'current', 'end'].map((k) => app.layout(`id:timeline-steps-${k}-dot`)!)
  for (const dot of dots) {
    expect(dot.width).toBe(14)
    expect(dot.height).toBe(14)
    expect(dot.x).toBe(dots[0]!.x)
  }
  const failed = app.layout('id:timeline-steps-failed-dot')!
  expect(failed.width).toBe(14)
  expect(failed.height).toBe(14)
  const tag = app.layout('id:timeline-steps-tag')!
  const title = app.layout('text:一级审批')!
  // 紧跟标题：间距 8，不推到行尾
  expect(tag.x - (title.x + title.width)).toBe(8)
  const centerY = (box: { y: number; height: number }) => box.y + box.height / 2
  expect(Math.abs(centerY(tag) - centerY(title))).toBeLessThanOrEqual(1)
  expect(Math.abs(centerY(dots[1]!) - centerY(title))).toBeLessThanOrEqual(1)
  expect(app.texts()).toContain('已等待 3 小时')
})

test('Timeline 横排：各步在一行，content 和标题左缘对齐，gap 写在两步之间；compact 也在一行', async () => {
  const app = await openPage('timeline')
  await app.waitFor('id:timeline-horizontal-submitted')
  const a = app.layout('id:timeline-horizontal-submitted-dot')!
  const b = app.layout('id:timeline-horizontal-reviewed-dot')!
  const c = app.layout('id:timeline-horizontal-opened-dot')!
  expect(b.y).toBe(a.y)
  expect(c.y).toBe(a.y)
  expect(b.x).toBeGreaterThan(a.x)
  expect(c.x).toBeGreaterThan(b.x)
  const title = app.layout('id:timeline-horizontal >> text:提交申请')!
  const time = app.layout('id:timeline-horizontal >> text:2026-11-05 10:02')!
  expect(time.x).toBe(title.x)
  expect(time.y).toBeGreaterThan(title.y)
  // 两步相隔的时长画在第一、二步之间
  const gap = app.layout('id:timeline-horizontal >> text:2 小时')!
  expect(gap.x).toBeGreaterThan(title.x + title.width)
  expect(gap.x + gap.width).toBeLessThan(b.x)
  expect(app.accessibility('id:timeline-horizontal')?.role).toBe('list')
  const first = app.layout('id:timeline-compact >> text:已受理')!
  const last = app.layout('id:timeline-compact >> text:已完成')!
  expect(last.y).toBe(first.y)
  expect(last.x).toBeGreaterThan(first.x)
  // 横排也显示 tag（步骤上的状态标签），和标题同一行
  const tag = app.layout('id:timeline-horizontal-opened-tag')!
  expect(Math.abs(tag.y + tag.height / 2 - (c.y + c.height / 2))).toBeLessThan(1)
  // 不给标题时标签跟在正文后面、同一条中线，不排在正文前头
  const body = app.layout('id:timeline-horizontal-untitled >> text:审核中')!
  const untitledTag = app.layout('id:timeline-untitled-tag')!
  expect(untitledTag.x).toBeGreaterThan(body.x + body.width)
  expect(Math.abs(untitledTag.y + untitledTag.height / 2 - (body.y + body.height / 2))).toBeLessThanOrEqual(1)
  // 不给标题时正文就在圆点这一行，不掉到下一行：同一条中线，连线紧接着正文
  const submitted = app.layout('id:timeline-horizontal-untitled >> text:已提交')!
  const submittedDot = app.layout('id:timeline-untitled-a-dot')!
  expect(Math.abs(submitted.y + submitted.height / 2 - (submittedDot.y + submittedDot.height / 2))).toBeLessThanOrEqual(0.5)
  expect(submitted.x - (submittedDot.x + submittedDot.width)).toBe(8)
  expect(app.layout('id:timeline-horizontal-untitled-connector-1')!.x - (submitted.x + submitted.width)).toBeLessThanOrEqual(12.5)
  // 窄到放不下两步：第二步连同它前面的连线一起换到下一行，连线不留在第一行末尾
  const a1 = app.layout('id:timeline-narrow-a-dot')!
  const b1 = app.layout('id:timeline-narrow-b-dot')!
  expect(b1.y).toBeGreaterThan(a1.y)
  expect(b1.x).toBeGreaterThan(a1.x + 20)
  // 换行后独占一行仍放不下：标题收窄截断，不越出 80 宽的容器（headless 的字宽是估的，要 --target macos 才量得出越界）
  const narrow = app.layout('id:timeline-compact-narrow')!
  const bTitle = app.layout('id:timeline-compact-narrow >> text:转入中')!
  expect(bTitle.x + bTitle.width).toBeLessThanOrEqual(narrow.x + narrow.width)
})
