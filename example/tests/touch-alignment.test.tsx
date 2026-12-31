// covers: DisclosureContent
import { expect, open, test } from './app'
import type { App } from 'nsh/test'

// 手机端对齐与层级（fixtures/touch-align.tsx）：模拟卡内容左缘 x=32、右缘 x=358。
// 无底色的文字类控件静止时用户看到的边就是文字，要和内容边对齐；命中区由 hitSlop 补（nsh/test 量不到 hitSlop，只钉可见尺寸）
const openAlign = () => open('./fixtures/touch-align.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'macos', width: 390, height: 4200 })

const L = (app: App, selector: string) => {
  const box = app.layout(selector)
  if (!box) throw new Error(`没有找到 ${selector}`)
  return box
}
const left = (app: App, box: string) => L(app, `id:${box}`).x + 16
const right = (app: App, box: string) => { const b = L(app, `id:${box}`); return b.x + b.width - 16 }
const midY = (app: App, selector: string) => { const b = L(app, selector); return b.y + b.height / 2 }
const near = (a: number, b: number, tolerance = 1) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tolerance)

test('1 标签：能点的平时就有底，底对齐内容左缘；可选的纯文字标签文字对齐，选中出现底色不挪位', async () => {
  const app = await openAlign()
  near(L(app, 'id:tag-text').x, left(app, 'box-tag'))
  near(L(app, 'id:tag-pick >> text:需回电').x, left(app, 'box-tag'))
  const next = L(app, 'id:tag-next')
  await app.press('id:tag-pick')
  expect(app.accessibility('id:tag-pick')?.selected).toBe(true)
  near(L(app, 'id:tag-pick >> text:需回电').x, left(app, 'box-tag'))
  near(L(app, 'id:tag-next').x, next.x)
})

test('2 卡片上的多行输入框：和单行框同一种实底，文字左缘对齐', async () => {
  const app = await openAlign()
  near(L(app, 'id:tf-multi').x, L(app, 'id:tf-single').x)
  near(L(app, 'id:tf-multi-box').x, L(app, 'id:tf-single-box').x)
  expect(app.viewStyle('id:tf-multi-box')?.backgroundColor).toBe(app.viewStyle('id:tf-single-box')?.backgroundColor)
})

test('3 折线图横轴：首个刻度贴左、末个贴右，相邻刻度之间留空不相撞', async () => {
  const app = await openAlign()
  const plot = L(app, 'id:lc-labels')
  const shown: { x: number; right: number; i: number }[] = []
  for (let i = 0; i < 13; i++) {
    const id = `id:lc-label-${i}`
    if ((app.viewStyle(id)?.opacity ?? 0) < 0.5) continue
    const b = L(app, id)
    shown.push({ x: b.x, right: b.x + b.width, i })
  }
  expect(shown.length).toBeGreaterThanOrEqual(3)
  expect(shown[0]!.i).toBe(0)
  near(shown[0]!.x, plot.x)
  expect(shown.at(-1)!.i).toBe(12)
  near(shown.at(-1)!.right, plot.x + plot.width)
  // 当前格（14:00）总显示
  expect(shown.some((s) => s.i === 6)).toBe(true)
  for (let k = 1; k < shown.length; k++) expect(shown[k]!.x - shown[k - 1]!.right).toBeGreaterThanOrEqual(4)
})

test('4 横排步骤条在手机宽度里不溢出；22 没有间隔说明时连线是一整段', async () => {
  const app = await openAlign()
  const edge = right(app, 'box-timeline')
  for (const id of ['tl-a', 'tl-b', 'tl-c']) {
    const b = L(app, `id:${id}`)
    expect(b.x + b.width).toBeLessThanOrEqual(edge + 1)
  }
  // 放得下的一条：间隔说明两侧各留至少 8 的线
  expect(L(app, 'id:tl2-line-1-a').width).toBeGreaterThanOrEqual(8)
  expect(L(app, 'id:tl2-line-1-b').width).toBeGreaterThanOrEqual(8)
  // 没有说明的连线：一段线占满连线区，不在中间断开
  near(L(app, 'id:tl2-line-2-a').width, L(app, 'id:tl2-connector-2').width)
})

test('5 卡片标题行尾的 ghost 按钮：文字右缘对齐内容右缘', async () => {
  const app = await openAlign()
  const label = L(app, 'id:sh-edit >> text:编辑')
  const card = L(app, 'id:card-section')
  near(label.x + label.width, card.x + card.width - 16)
})

test('5 行尾操作里带面板：面板关着时「编辑」挂到内容右缘，打开后不跳；面板里的「完成」按面板自己的排版', async () => {
  const app = await openAlign()
  const card = L(app, 'id:card-sh-sheet')
  const edge = card.x + card.width - 16
  const before = L(app, 'id:shs-edit >> text:编辑')
  near(before.x + before.width, edge)
  await app.press('id:shs-edit')
  await app.waitFor('id:shs-done')
  const after = L(app, 'id:shs-edit >> text:编辑')
  near(after.x + after.width, edge)
  // 面板顶栏左右各留 16：「完成」按钮右缘在 390 - 16
  const done = L(app, 'id:shs-done')
  near(done.x + done.width, 374)
})

test('5 行尾操作是「按钮 + 选择框」：贴边的是选择框，前面的按钮不挂、选择框不往按钮里伸', async () => {
  const app = await openAlign()
  const edit = L(app, 'id:shc-edit')
  const sel = L(app, 'id:shc-sel')
  // 按钮不挂：右缘离选择框还隔着 gap-2；选择框没往左挂进这段间距
  near(sel.x - (edit.x + edit.width), 8)
})

test('5 标题行尾 ghost IconButton：图标对齐内容右缘', async () => {
  const app = await openAlign()
  const card = L(app, 'id:card-sh-icon')
  const glyph = L(app, 'id:shi-add-glyph')
  near(glyph.x + glyph.width, card.x + card.width - 16)
})

test('6 重试行：「重试」文字右缘对齐内容右缘，按钮可见高度不撑到 44', async () => {
  const app = await openAlign()
  const label = L(app, 'id:retry-retry >> text:重试')
  near(label.x + label.width, right(app, 'box-retry'))
  expect(L(app, 'id:retry-retry').height).toBeLessThan(44)
})

test('7 折叠标题行：不撑到 44，行尾操作和标题同一中线；8 展开内容与标题文字左缘对齐', async () => {
  const app = await openAlign()
  expect(L(app, 'id:dc').height).toBeLessThan(44)
  near(midY(app, 'id:dc-clear >> text:清空'), midY(app, 'id:dc >> text:质检结果'))
  near(L(app, 'id:dc-body').x, L(app, 'id:dc >> text:质检结果').x)
})

test('9 详情列表的行内按钮不撑高行：标签与值同一中线；可复制的值不额外下沉', async () => {
  const app = await openAlign()
  near(midY(app, 'id:desc-link >> text:T20261101002'), midY(app, 'text:合并的工单'))
  expect(L(app, 'id:desc-link').height).toBeLessThan(44)
  near(L(app, 'text:会话编号').y, L(app, 'id:desc-copy').y)
  expect(L(app, 'text:会话编号').y - L(app, 'id:desc-link').y).toBeLessThan(40)
})

test('11 手机说明 ⓘ 可见约 20，不是 44 的实体盒', async () => {
  const app = await openAlign()
  expect(L(app, 'id:help').width).toBeLessThanOrEqual(24)
  expect(L(app, 'id:help').height).toBeLessThanOrEqual(24)
})

test('12 同排指标卡的大数对齐；拼接组在手机上分开不互顶；统计横条用卡片内边距', async () => {
  const app = await openAlign()
  near(L(app, 'id:stat-a >> text:128').y, L(app, 'id:stat-b >> text:38s').y)
  const a = L(app, 'id:join-a')
  expect(L(app, 'id:join-b').x - (a.x + a.width)).toBeGreaterThanOrEqual(8)
  near(L(app, 'id:strip >> text:首次在线').x - L(app, 'id:strip').x, 16)
})

test('12 同组指标卡去掉小图后标题行跟着变矮，和没有小图的一组同高', async () => {
  const app = await openAlign()
  expect(L(app, 'id:stat-a').height).toBeGreaterThan(L(app, 'id:stat-ref-a').height + 4)
  await app.press('id:stat-spark')
  near(L(app, 'id:stat-a').height, L(app, 'id:stat-ref-a').height)
  near(L(app, 'id:stat-b').height, L(app, 'id:stat-ref-b').height)
})

test('13 没有操作的手机提示条不竖排；关闭钮对齐首行中线', async () => {
  const app = await openAlign()
  const text = L(app, 'id:alert-text')
  near(midY(app, 'id:alert-dismiss'), text.y + 11)
  // 横排：上下内边距 8
  near(text.y - L(app, 'id:alert').y, 8 + 2, 2)
})

test('14 柱图横轴首末刻度不越出图的左右边', async () => {
  const app = await openAlign()
  const chart = L(app, 'id:cc')
  const first = L(app, 'id:cc-label-0')
  const last = L(app, 'id:cc-label-9')
  near(first.x, chart.x)
  near(last.x + last.width, chart.x + chart.width)
})

test('15 返回态标题栏放不下时先把返回换成短写法，标题不截断；返回的字是次级色', async () => {
  const app = await openAlign()
  near(L(app, 'id:ph-title').width, L(app, 'id:ph-ref-title').width)
  // text: 按包含找，写全名带省略号也算找到，先确认整段字就是短写法
  expect(app.texts('id:ph-return')).toEqual(['返回'])
  expect(app.spanStyle('id:ph-return >> text:返回').color).toBe(app.spanStyle('text:muted').color)
})

test('16 横排字段：定宽和 flex 标签同色；19 错误文字和控件左缘对齐', async () => {
  const app = await openAlign()
  expect(app.spanStyle('id:box-field >> text:自动回复').color).toBe(app.spanStyle('id:box-field >> text:昵称').color)
  near(L(app, 'id:field-error').x, L(app, 'id:field-error-input-box').x)
})

test('17 列表行各模式的左缘一致', async () => {
  const app = await openAlign()
  const plain = L(app, 'id:lr-plain >> text:普通行').x
  near(L(app, 'id:lr-compound-text').x, plain)
  near(L(app, 'id:lr-compact >> text:紧凑行').x, plain)
})

test('18 行首 ghost 选择框：值文字对齐内容左缘', async () => {
  const app = await openAlign()
  near(L(app, 'id:sel-ghost-value').x, left(app, 'box-select'))
})

test('20 输入区单行时发送钮与输入行同一中线', async () => {
  const app = await openAlign()
  near(midY(app, 'id:composer-send'), midY(app, 'id:composer-input'))
})

test('20 输入区多行时发送钮底边贴输入框底：钮的中线对着最后一行', async () => {
  const app = await openAlign()
  const frame = L(app, 'id:composer-multi')
  const input = L(app, 'id:composer-multi-input')
  const send = L(app, 'id:composer-multi-send')
  expect(input.height).toBeGreaterThan(40)
  // 钮在输入框里贴底，不跟着多行居中：底边和单行时一样离框底（框的上下内边距 + 单行对中的抬起），中线对着最后一行（行高 24）
  const single = L(app, 'id:composer')
  const singleSend = L(app, 'id:composer-send')
  near(frame.y + frame.height - (send.y + send.height), single.y + single.height - (singleSend.y + singleSend.height))
  expect(send.y).toBeGreaterThan(input.y + input.height / 2)
  near(send.y + send.height / 2, input.y + input.height - 12, 1.5)
})

test('23 横排单选：项与项的间距明显大于圆点到文字', async () => {
  const app = await openAlign()
  const a = L(app, 'id:radio-a')
  // 项间 24，两块点击区各向外伸 4
  expect(L(app, 'id:radio-b').x - (a.x + a.width)).toBeGreaterThanOrEqual(16)
})

test('24 分组末行后面跟着不渲染的面板：末行下面不多一条线', async () => {
  const app = await openAlign()
  const last = L(app, 'id:tg-last')
  const group = L(app, 'id:tg-body')
  expect(group.y + group.height).toBeLessThanOrEqual(last.y + last.height + 0.1)
})

test('25 通话面板表头两行字上下留出内边距', async () => {
  const app = await openAlign()
  const head = L(app, 'id:call')
  const title = L(app, 'id:call >> text:陈智源')
  const sub = L(app, 'id:call >> text:138 0000 1234')
  expect(title.y - head.y).toBeGreaterThanOrEqual(6)
  expect(head.y + head.height - (sub.y + sub.height)).toBeGreaterThanOrEqual(6)
})

test('26 记录行：主行前景色，摘要比主行浅', async () => {
  const app = await openAlign()
  const main = app.spanStyle('id:record-time >> text:11-05 10:02')
  expect(main.color).toBe(app.spanStyle('text:fg').color)
  expect(main.fontWeight).toBe(400)
  expect(app.spanStyle('id:record >> text:客户询问打新中签').color).not.toBe(main.color)
})

test('27 小头像的两个字母不溢出圆形', async () => {
  const app = await openAlign()
  expect(L(app, 'id:av-text').width).toBeLessThanOrEqual(24 * 0.7)
})

test('28 行内动作：文字对齐内容左缘', async () => {
  const app = await openAlign()
  near(L(app, 'id:ia-text').x, left(app, 'box-inline'))
})
