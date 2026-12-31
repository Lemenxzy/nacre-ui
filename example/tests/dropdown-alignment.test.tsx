// covers: ToneDot, SortMenu, DropdownMenu, ComboboxPopover, TitleSelect
// 铁规（2026-12-02 定，2026-12-09 改）：凡是「触发器 + 展开的列表」，选项一律从菜单左边排——选项文字（或行首的状态点、图标）离浮层左缘 13
// （边 1 + 行区内缩 4 + 行内边距 8），勾在行尾；浮层左缘贴着触发器左缘，放不下先收窄、收不动改右沿对齐；行尾勾的中线离浮层右沿 21，字段式触发器的箭头中线离触发器右沿 16，两者不对齐。
// 浮层里不为对齐触发器里的值加缩进（前缀、字段名、状态点、行首图标都一样）；没有前缀的选择框，值离外缘也是 13，自然与选项同一竖线。
// 差 1 个渲染像素就是缺陷（NSH Design Guides「Inputs and lists share padding」）。新增任何下拉、选择、组合框、级联、字段切换，都要在这里加一条。
import { expect, open, test } from './app'
import type { LayoutTreeNode } from 'nsh/test'
import { realPlatform, shot } from 'nacre-ui/testing'
import { openPage } from './gallery'
import type { GalleryApp } from './gallery'
import { labelWidth, readableWidth } from '../../src/dropdownFit'
import { estimateTextWidth } from '../../src/HelpTip'
import { headlessTest, windowTest } from './window'

/** 行尾勾的中线离浮层右缘：边 1 + 行区内缩 4 + 行内边距 8 + 半个勾位 8 */
const CHECK_CENTER_FROM_RIGHT = 21
/** SelectTrigger 上下箭头（和可清除时的清除钮）的中线离触发器右缘：右内边距 10 + 半个箭头 6 */
const ARROW_CENTER_FROM_RIGHT = 16

/** 触发器里行尾那枚箭头图标的中线离触发器右缘多远 */
function arrowFromRight(app: GalleryApp, testID: string) {
  const all = (nodes: LayoutTreeNode[]): LayoutTreeNode[] => nodes.flatMap((node) => [node, ...all(node.children)])
  const trigger = all(app.layoutTree()).find((node) => node.testID === testID)!
  const arrow = all(trigger.children).filter((node) => node.type === 'image').at(-1)!
  return trigger.frame.x + trigger.frame.width - (arrow.frame.x + arrow.frame.width / 2)
}

async function reveal(app: GalleryApp, selector: string) {
  await app.waitFor(selector)
  await app.scroll('id:gallery-scroll', app.layout(selector)!.y - 200)
}

/**
 * SelectMenu 浮层的外框：原生列表（role listbox）在 1pt 描边里面，外框 = 它 ± 1。
 * 直接量浮层，不从选项行的宽倒推（行宽由组件按浮层宽算出来，倒推量不出浮层外壳本身变宽）
 */
function popupBox(app: { layout: GalleryApp['layout'] }) {
  const list = app.layout('role:listbox')
  expect(list).not.toBe(null)
  return { x: list!.x - 1, width: list!.width + 2 }
}

/** 按内容定的宽：最少要多少才读得全，最多留到多少 */
type Span = { least: number; most: number }

/**
 * 组件自己量字宽再定浮层的宽。无头的引擎量不出真字宽，组件和这里都退回估宽 `estimate`，一点不差；真窗口里测试进程算不出组件量到的数，
 * 改成另开一页把字排出来量：浮层放得下最长的那段加 `rest`，又不多留（组件给每段多留 1，再取整）
 */
async function contentSpan(texts: string[], rest: number, estimate: number): Promise<Span> {
  await using app = await open('./fixtures/text-ruler.tsx', { platform: 'macos', colorScheme: 'light', width: 480, height: 200, host: { params: { texts } } } as never)
  await app.waitFor('id:text-0')
  if (!(await realPlatform(app))) return { least: estimate, most: estimate }
  const least = Math.ceil(Math.max(...texts.map((_, index) => app.layout(`id:text-${index}`)!.width))) + rest
  return { least, most: least + 2 }
}

function expectSpan(width: number, { least, most }: Span) {
  expect(width).toBeGreaterThanOrEqual(least)
  expect(width).toBeLessThanOrEqual(most)
}

/** 选项行里文字之外的宽：行内边距 24 + 行尾勾 24 */
const ROW_REST = 48
const optionSpan = (options: { label: string }[]) => contentSpan(options.map((option) => option.label), ROW_REST, readableWidth(options))

/** 触发器里的值与浮层里同一项的文字：左缘相同（只用于没有前缀的触发器：值离外缘 13，选项文字离浮层左缘 13） */
function expectTextAligned(app: GalleryApp, triggerText: string, optionText: string) {
  const value = app.layout(triggerText)
  const option = app.layout(optionText)
  expect(value).not.toBe(null)
  expect(option).not.toBe(null)
  expect(option!.x).toBe(value!.x)
}

test('SelectMenu（字段式）：选项文字对齐触发器的值，勾离浮层右沿 21', async () => {
  const app = await openPage('select')
  const trigger = 'id:demo-select-lang-list'
  await reveal(app, trigger)
  const closed = app.layout('id:demo-select-lang-trigger')!
  await app.press(trigger)
  await app.waitFor('id:demo-select-lang-list-option-zh')
  expectTextAligned(app, `${trigger} >> text:简体中文`, 'id:demo-select-lang-list-option-zh >> text:简体中文')
  const box = app.layout(trigger)!
  expect(box.x).toBe(closed.x)
  expect(box.width).toBe(closed.width)
  expect(app.layout('id:demo-select-lang-list-option-zh')!.x).toBe(closed.x + 13)
  const mark = app.layout('id:demo-select-lang-list-check-zh')!
  expect(mark.x + mark.width / 2).toBe(box.x + box.width - CHECK_CENTER_FROM_RIGHT)
})

for (const [page, id, selected, label] of [
  ['select', 'invite-team', 'support', '客户支持'],
  ['segmented', 'report-channel', 'all', '全部渠道'],
]) {
  test(`首页示例 ${id}：下拉左缘贴合触发器，选项和选中值对齐`, async () => {
    const app = await openPage(page)
    const trigger = `id:${id}-list`
    const option = `${trigger}-option-${selected}`
    await reveal(app, trigger)
    await app.press(trigger)
    await app.waitFor(option)
    expect(popupBox(app).x).toBe(app.layout(trigger)!.x)
    expectTextAligned(app, `${trigger} >> text:${label}`, `${option} >> text:${label}`)
  })
}

test('替换字段内边距后，SelectMenu 的搜索、选项和已选值仍对齐，勾固定在离浮层右沿 21', async () => {
  const app = await open('./fixtures/control-tokens.tsx', { platform: 'macos', width: 420, height: 720 })
  for (const [action, inset] of [['grow', 24], ['shrink', 6]] as const) {
    await app.press('id:' + action)
    await app.press('id:team-list')
    await app.waitFor('id:team-list-option-one')
    const box = app.layout('id:team-field')!
    expect(popupBox(app).x).toBe(box.x)
    expect(app.layout('id:team-value')!.x).toBe(box.x + inset)
    expect(app.layout('id:team-list-option-one')!.x).toBe(box.x + inset)
    const mark = app.layout('id:team-list-check-one')!
    expect(mark.x + mark.width / 2).toBe(box.x + box.width - CHECK_CENTER_FROM_RIGHT)
    await app.press('id:team-list-option-one')
    await app.waitFor('id:team-list-option-one', { state: 'gone' })
  }
})

test('组合框按主题重排文字和选项，切换密度后勾仍离浮层右沿 21', async () => {
  const app = await open('./fixtures/control-tokens.tsx', { platform: 'macos', width: 420, height: 720 })
  for (const [action, inset, height] of [['grow', 24, 44], ['shrink', 6, 36]] as const) {
    await app.press('id:' + action)
    const box = app.layout('id:combo-field')!
    await app.press('id:combo-field')
    await app.waitFor('id:combo')
    const first = app.layout('id:combo >> text:设计')!
    const second = app.layout('id:combo >> text:开发')!
    expect(first.x).toBe(box.x + inset)
    expect(second.x).toBe(app.layout('id:combo-value')!.x)
    expect(second.y - first.y).toBe(height)
    const mark = app.layout('id:combo >> id:menu-check')!
    expect(mark.x + mark.width / 2).toBe(box.x + box.width - CHECK_CENTER_FROM_RIGHT)
    await app.keyboard.press('escape')
    await app.waitFor('id:combo', { state: 'gone' })
  }
})

test('SelectMenu（选项带状态色）：状态点在文字前面、各行同一列，选项文字对齐触发器的值；选中后触发器的值前面也有同色的点', async () => {
  const app = await openPage('select')
  const trigger = 'id:demo-select-status-list'
  await reveal(app, trigger)
  const closed = app.layout('id:demo-select-status-trigger')!
  await app.press(trigger)
  await app.waitFor('id:demo-select-status-list-option-unresolved')
  const box = app.layout(trigger)!
  expect(box.x).toBe(closed.x)
  // 点在行首（离浮层左沿 13），文字在点后 6 + 8
  const dot = app.layout('id:demo-select-status-list-dot-unresolved')!
  expect(dot.x).toBe(closed.x + 13)
  const option = app.layout('id:demo-select-status-list-option-unresolved >> text:未解决')!
  expect(option.x).toBe(dot.x + dot.width + 8)
  await app.press('id:demo-select-status-list-option-unresolved')
  await app.waitFor('id:demo-select-status-value-dot')
  // 触发器：点、值的左缘与菜单行里的点、文字分别相同
  expect(app.layout('id:demo-select-status-value-dot')!.x).toBe(dot.x)
  expect(app.layout('id:demo-select-status-value')!.x).toBe(option.x)
})

test('SelectMenu 各尺寸与外观（xs / sm / md / lg、filled、ghost）：选项文字对齐触发器的值', async () => {
  const app = await openPage('select')
  for (const id of ['size-xs', 'size-sm', 'size-md', 'size-lg', 'filled', 'ghost']) {
    const trigger = `id:demo-select-${id}-list`
    await reveal(app, trigger)
    const closed = app.layout(trigger)!
    await app.press(trigger)
    await app.waitFor(`id:demo-select-${id}-list-option-zh`)
    expectTextAligned(app, `${trigger} >> text:简体中文`, `id:demo-select-${id}-list-option-zh >> text:简体中文`)
    // 浮层与触发器同宽（量浮层外框）：触发器按最长选项留足了宽，浮层不会比它宽出去、在窗口边上被挤偏
    const popup = popupBox(app)
    expect(popup.x).toBe(closed.x)
    expect(popup.width).toBe(closed.width)
    // 浮层外缘贴着触发器外缘（行 = 浮层左沿 + 13）；勾的中线离浮层右沿 21，箭头中线离触发器右沿 16
    // ghost 的箭头紧跟着值（9.6），不贴右沿
    if (id !== 'ghost') expect(arrowFromRight(app, `demo-select-${id}-list`)).toBe(ARROW_CENTER_FROM_RIGHT)
    expect(app.layout(`id:demo-select-${id}-list-option-zh`)!.x).toBe(closed.x + 13)
    const mark = app.layout(`id:demo-select-${id}-list-check-zh`)!
    expect(mark.x + mark.width / 2).toBe(closed.x + closed.width - CHECK_CENTER_FROM_RIGHT)
    if (id === 'filled' || id === 'ghost') {
      // 语言切到不同字宽的选项后，重新打开仍贴住触发器，勾的位置不动。
      await app.press(`${trigger}-option-en`)
      await app.waitFor(`${trigger} >> text:English`)
      await app.press(trigger)
      await app.waitFor(`${trigger}-option-en`)
      expectTextAligned(app, `${trigger} >> text:English`, `${trigger}-option-en >> text:English`)
      expect(popupBox(app).x).toBe(closed.x)
      expect(popupBox(app).width).toBe(closed.width)
      expect(app.layout(`${trigger}-check-en`)!.x).toBe(mark.x)
    }
    await app.keyboard.press('escape')
    await app.waitFor(`id:demo-select-${id}-list-option-zh`, { state: 'gone' })
  }
})

test('SelectMenu（带搜索，触发器定宽 w-48 窄于内容）：选项文字对齐触发器的值，浮层比触发器宽、左沿贴着触发器', async () => {
  const app = await openPage('combobox')
  const trigger = 'id:demo-combo-list'
  await reveal(app, trigger)
  const closed = app.layout(trigger)!
  await app.press(trigger)
  await app.waitFor('id:demo-combo-list-search')
  expectTextAligned(app, `${trigger} >> text:林嘉怡`, 'id:demo-combo-list-option-a >> text:林嘉怡')
  const row = app.layout('id:demo-combo-list-option-a')!
  expect(row.x).toBe(closed.x + 13)
  // 会滚的列表行宽再让 10 给滚动条：浮层宽 = 行宽 + 26 + 10，按最长选项比 192 的触发器宽，宽出去的在右边
  expect(row.width + 26 + 10).toBeGreaterThan(closed.width)
  await app.keyboard.press('escape')
})

test('Cascader：选项文字对齐触发器里的文字（占位）', async () => {
  const app = await openPage('cascader')
  const trigger = 'id:demo-cascader'
  await reveal(app, trigger)
  const closed = app.layout(trigger)!
  const placeholder = app.layout(`${trigger} >> text:请选择分类`)!
  await app.press(trigger)
  await app.waitFor('id:demo-cascader-list')
  const row = app.layout('id:demo-cascader-list >> text:账户')!
  expect(row.x).toBe(placeholder.x)
  // 浮层外缘贴着触发器外缘：文字离触发器左沿 13 = 边 1 + 行区内缩 4 + 行内边距 8
  expect(row.x).toBe(closed.x + 13)
})

test('Cascader（可清除）：清除钮的圆心离触发器右沿 16，和其他选择框的上下箭头中线同一条竖线', async () => {
  const app = await openPage('cascader')
  const trigger = 'id:example-cascader-trade'
  await reveal(app, trigger)
  await app.waitFor(`${trigger}-clear`)
  const box = app.layout(trigger)!
  const clear = app.layout(`${trigger}-clear`)!
  expect(clear.x + clear.width / 2).toBe(box.x + box.width - ARROW_CENTER_FROM_RIGHT)
  expect(clear.y + clear.height / 2).toBe(box.y + box.height / 2)
})

test('KeywordSearch 字段切换：字段名与选项文字对齐，弹层左缘贴着搜索框左缘', async () => {
  const app = await openPage('filter')
  const box = 'id:example-KeywordSearchUsage'
  await reveal(app, box)
  const trigger = `${box} >> id:filter-search-field`
  const frame = app.layout(`${box} >> id:filter-search-frame`)!
  await app.press(trigger)
  await app.waitFor('id:filter-search-field-select-list-option-nickname')
  expectTextAligned(app, `${trigger} >> text:客户昵称`, 'id:filter-search-field-select-list-option-nickname >> text:客户昵称')
  // 弹层外缘贴着搜索框外缘（不是里面那一段）：左边一样，下边离框 4（再加描边 1、上下内缩 4，32 高的行里字框 20 居中是 6）
  const first = app.layout('id:filter-search-field-select-list-option-nickname')!
  expect(first.x).toBe(frame.x + 13)
  expect(first.y).toBe(frame.y + frame.height + 4 + 1 + 4 + 6)
})

test('分页的每页条数：选项文字对齐触发器的值', async () => {
  const app = await openPage('table')
  const trigger = 'id:demo-page-size'
  await reveal(app, trigger)
  const value = app.texts().find((text) => /条\/页$/.test(text) && app.shows(`${trigger} >> text:${text}`))!
  await app.press(trigger)
  await app.waitFor('id:demo-page-size-select-list-option-10')
  const label = app.layout(`${trigger} >> text:${value}`)!
  const option = app.layout(`text:10 条/页 >> nth=0`)!
  expect(option.x).toBe(label.x)
  // 浮层外缘贴着触发器外缘，勾（当前项）离浮层右沿 21。「范围 / 总计」取整后触发器左沿在整点（FINDINGS 152：原生浮层只落在整点）
  expect(Number.isInteger(app.layout(trigger)!.x)).toBe(true)
  const box = app.layout(`${trigger}-select-list`)!
  const row = app.layout('id:demo-page-size-select-list-option-10')!
  expect(row.x).toBe(box.x + 13)
  const current = value.replace(/\D/g, '')
  const mark = app.layout(`id:demo-page-size-select-list-check-${current}`)!
  expect(mark.x + mark.width / 2).toBe(box.x + box.width - CHECK_CENTER_FROM_RIGHT)
})

test('窗口比最长的选项还窄：浮层占满窗口（两边各留 8），被窗口边推开也不停在触发器的宽上；选项仍从菜单左边排', async () => {
  const app = await openPage('combobox')
  const trigger = 'id:demo-combo-list'
  await reveal(app, trigger)
  // 「欧阳晓晴（…）」一项就要 349 宽。画廊窄了会换成单栏、触发器跟着挪位置：先收到窄布局，再按那时的位置把窗口右边收到触发器外 40
  await app.setViewport(520, 800)
  await reveal(app, trigger)
  const narrow = app.layout(trigger)!
  await app.setViewport(narrow.x + narrow.width + 40, 800)
  await reveal(app, trigger)
  const box = app.layout(trigger)!
  expect(box.x).toBe(narrow.x)
  await app.press(trigger)
  await app.waitFor('id:demo-combo-list-option-a')
  const popup = popupBox(app)
  // macOS 的浮层是单独的窗口，伸得出应用窗口，不用推：左沿仍贴着触发器
  expect(popup.x).toBe((await realPlatform(app)) ? box.x : 8)
  expect(popup.width).toBe(narrow.x + narrow.width + 40 - 16)
  const row = app.layout('id:demo-combo-list-option-a')!
  expect(row.x).toBe(popup.x + 13)
  expect(row.width).toBe(popup.width - 26)
  await app.keyboard.press('escape')
})

/** 夹具 dropdown-long 里最长的一项：23 个字，13 号字 */
const LONG_LABEL = 23 * 13

for (const { id, press, option, note } of [
  { id: 'long', press: 'id:long-list', option: 'id:long-list-option-long', note: 'SelectMenu，192 宽的字段' },
  { id: 'block', press: 'id:block-list', option: 'id:block-list-option-long', note: 'SelectMenu，240 宽的整行字段' },
  { id: 'right', press: 'id:right-list', option: 'id:right-list-option-long', note: 'SelectMenu，贴着窗口右缘' },
]) {
  test(`选项比 320 还长：浮层加宽到读得全，一条竖边仍贴着触发器（${note}）`, async () => {
    const app = await open('./fixtures/dropdown-long.tsx', { platform: 'macos', width: 720, height: 640 })
    await app.press(press)
    await app.waitFor(option)
    const box = app.layout(press)!
    const popup = popupBox(app)
    const row = app.layout(option)!
    // 行 = 文字 + 间距 8 + 勾 16
    expect(row.width - 24).toBeGreaterThanOrEqual(LONG_LABEL)
    expect(row.x).toBe(popup.x + 13)
    if (id === 'right') expect(popup.x + popup.width).toBe(box.x + box.width)
    else expect(popup.x).toBe(box.x)
    const mark = app.layout(option.replace('option', 'check'))!
    expect(mark.x + mark.width / 2).toBe(popup.x + popup.width - CHECK_CENTER_FROM_RIGHT)
  })
}

test('ComboboxPopover 选项比 320 还长：浮层加宽到读得全，左沿贴着触发器，勾仍离右沿 21', async () => {
  const app = await open('./fixtures/dropdown-long.tsx', { platform: 'macos', width: 720, height: 640 })
  await app.press('id:popover-trigger')
  await app.waitFor('id:popover')
  const box = app.layout('id:popover-trigger')!
  const popup = app.layout('id:popover')!
  // 组合框外面还有左右各 1 的描边
  expect(popup.x - 1).toBe(box.x)
  expect(popup.width - 24 - 24).toBeGreaterThanOrEqual(LONG_LABEL)
  expect(app.layout('id:popover >> text:林嘉怡')!.x).toBe(box.x + 13)
  const mark = app.layout('id:menu-check')!
  expect(mark.x + mark.width / 2).toBe(popup.x + popup.width + 1 - CHECK_CENTER_FROM_RIGHT)
})

test('Cascader（整行字段）：浮层与触发器两条竖边都对齐；名字比字段长时往右加宽，勾和箭头跟着浮层右沿', async () => {
  const app = await open('./fixtures/dropdown-long.tsx', { platform: 'macos', width: 720, height: 640 })
  await app.press('id:tree')
  await app.waitFor('id:tree-list >> text:资金与账户')
  const box = app.layout('id:tree')!
  const popup = app.layout('id:tree-popup')!
  expect(popup.x - 1).toBe(box.x)
  // 整棵树最长的名字 17 个字：下钻之前就按它定宽，换层不变宽
  const want = 17 * 13 + 24 + 24 + 2
  expect(popup.width + 2).toBeGreaterThanOrEqual(want)
  expect(popup.width + 2).toBeLessThanOrEqual(want + 2)
  expect(app.layout('id:tree-list >> text:资金与账户')!.x).toBe(box.x + 13)
  await app.press('id:tree-list >> text:资金与账户')
  await app.waitFor('id:tree-list >> text:入金')
  expect(app.layout('id:tree-popup')!.width).toBe(popup.width)
})

test('Cascader 搜到的路径比浮层长：往右加宽到读得全，左沿不动；接着打字不再变窄', async () => {
  const app = await open('./fixtures/dropdown-long.tsx', { platform: 'macos', width: 720, height: 640 })
  await app.press('id:tree')
  await app.waitFor('id:tree-search')
  const before = app.layout('id:tree-popup')!
  await app.type('id:tree-search', '到账')
  const path = '资金与账户 / 出金一直没有到账，客户要求加急处理'
  await app.waitFor(`id:tree-list >> text:${path}`)
  const after = app.layout('id:tree-popup')!
  expect(after.x).toBe(before.x)
  expect(after.width - 48).toBeGreaterThanOrEqual(22 * 13)
  await app.type('id:tree-search', '，客户')
  await app.waitFor(`id:tree-list >> text:${path}`)
  expect(app.layout('id:tree-popup')!.width).toBe(after.width)
})

test('Cascader ghost：按触发器自己量，浮层左沿贴着它；选择类都是上下双箭头', async () => {
  const app = await open('./fixtures/dropdown-long.tsx', { platform: 'macos', width: 720, height: 640 })
  const box = app.layout('id:ghost')!
  expect(box.width).toBeLessThan(200)
  await app.press('id:ghost')
  await app.waitFor('id:ghost-list >> text:资金与账户')
  const popup = app.layout('id:ghost-popup')!
  expect(popup.x - 1).toBe(box.x)
  expect(popup.width).toBeLessThan(400)
  expect(app.layout('id:ghost-list >> text:资金与账户')!.x).toBe(box.x + 13)
})

for (const { press, first, rows, note } of [
  { press: 'id:many-list', first: 'id:many-list-option-1 >> text:10 条', rows: 'SelectMenu', note: '没有搜索行' },
  { press: 'id:many-popover-trigger', first: 'id:many-popover >> text:10 条', rows: 'Combobox', note: '有搜索行' },
  { press: 'id:tree', first: 'id:tree-list >> text:资金与账户', rows: 'Cascader', note: '有搜索行' },
]) {
  test(`长列表停在露出半行字的地方，看得出下面还有（${rows}，${note}）`, async () => {
    const app = await open('./fixtures/dropdown-long.tsx', { platform: 'macos', width: 720, height: 900 })
    await app.press(press)
    await app.waitFor(first)
    await app.wait(300)
    const list = app.layout('role:listbox') ?? app.layout('id:tree-list')!
    const top = app.layout(first)!
    // 行高 32：第 1 行的中线到列表底正好 8 行，第 9 行露出上半截
    expect(list.y + list.height - (top.y + top.height / 2)).toBe(8 * 32)
  })
}

test('FilterChip（xs 空芯片，多选，选项带状态点）：字段名离芯片左沿 13，勾选框对着字段名；浮层外缘贴着芯片外缘、不平移', async () => {
  const app = await openPage('filter')
  await reveal(app, 'id:filter-compact-status')
  const chip = app.layout('id:filter-compact-status')!
  // 2026-12-09 用户定：芯片文字离左沿 13（描边 1 + 左内边距 12）= 菜单文字内缩，不再靠 translate 左移浮层
  const label = app.layout('id:filter-compact-status >> text:状态')!
  expect(label.x).toBe(chip.x + 13)
  await app.press('id:filter-compact-status')
  await app.waitFor('id:filter-compact-status-options')
  // 编辑器在浮层 1 描边里面：浮层外缘 = 编辑器 − 1
  expect(app.layout('id:filter-compact-status-options')!.x - 1).toBe(chip.x)
  // 空芯片只有字段名（同 SelectMenu 的占位，不留点列）：没勾的框也画，在 13；点在框后 16 + 8，文字在点后 6 + 8
  expect(app.layout('id:filter-compact-status-options >> id:menu-box >> nth=0')!.x).toBe(label.x)
  const dot = app.layout('id:filter-compact-status-options-dot-unresolved')!
  expect(dot.x).toBe(label.x + 16 + 8)
  expect(app.layout('id:filter-compact-status-options >> text:未解决')!.x).toBe(dot.x + 6 + 8)
  await app.keyboard.press('escape')
})

test('FilterChip（sm 空芯片，选项不带点）：选项文字对齐芯片里的字段名，浮层外缘贴着芯片外缘', async () => {
  const app = await openPage('filter', { width: 1100 })
  await reveal(app, 'id:filter-chip-channelType')
  const chip = app.layout('id:filter-chip-channelType')!
  const chipText = app.texts().find((text) => app.shows(`id:filter-chip-channelType >> text:${text}`))!
  const label = app.layout(`id:filter-chip-channelType >> text:${chipText}`)!
  expect(label.x).toBe(chip.x + 13)
  await app.press('id:filter-chip-channelType')
  await app.waitFor('id:filter-editor-channelType')
  expect(app.layout('id:filter-editor-channelType')!.x - 1).toBe(chip.x)
  expect(app.layout('id:filter-editor-channelType >> text:App')!.x).toBe(label.x)
  await app.keyboard.press('escape')
})

test('FilterChip 贴着窗口右缘：按选项定宽的菜单放得下就不收窄、外缘与点列对齐；放不下改成右沿对齐', async () => {
  const app = await openPage('filter')
  const chip = 'id:filter-compact-status'
  const openAt = async (width: number) => {
    await app.setViewport(width, 800)
    await reveal(app, chip)
    await app.press(chip)
    await app.waitFor(`${chip}-options`)
    return { box: app.layout(chip)!, label: app.layout(`${chip} >> text:状态`)!, editor: app.layout(`${chip}-options`)!, dot: app.layout(`${chip}-options-dot-unresolved`)! }
  }
  // 窗口 200：菜单按最长选项定宽（不再有 220 下限），右边放得下：左沿贴芯片、不收窄，勾选框对着字段名，点列在它后面 24
  const fits = await openAt(200)
  expect(fits.editor.x - 1).toBe(fits.box.x)
  expect(fits.editor.width + 2).toBeLessThan(220)
  expect(fits.box.x + fits.editor.width + 2).toBeLessThanOrEqual(200 - 8)
  expect(fits.dot.x).toBe(fits.label.x + 24)
  await app.keyboard.press('escape')
  // 窗口 150：这枚芯片的菜单宽就是选项读得全要的宽（不低于 120 的下限也是它），没有可收的那段，放不下改成右沿对齐：浮层右沿（编辑器外 1 描边）贴着芯片右沿。
  // 收窄只收触发器多给、搜索行多要的那段，最窄到选项读得全：见「FilterCapsule（多选有值）右沿正好在窗口边距上」与「固定出搜索行的自定义编辑器」
  const flipped = await openAt(150)
  expect(flipped.editor.x + flipped.editor.width + 1).toBe(flipped.box.x + flipped.box.width)
  await app.keyboard.press('escape')
})

/**
 * 筛选芯片、条件胶囊同所有下拉（2026-12-09 定）：选项一律从菜单左边排，浮层里不为对齐芯片里的值加缩进。
 * 选项（带色时是点列）离浮层左沿 13 = 触发器左沿 + 13；浮层左沿贴触发器左沿，放不下先收窄、收不动右沿对齐。
 * 浮层外宽：触发器外宽，与「最长选项读得全 + 描边」取大；不再有 220 / 256 的固定下限
 */
const menuOuter = (trigger: { width: number }, options: { label: string; tone?: string }[]) => Math.max(trigger.width, readableWidth(options) + 2)
/** 菜单行的头（点列或文字）离浮层左沿 */
const ROW_TEXT = 13
/** 点列（点 6 + 间距 8）之后的文字 */
const AFTER_DOT = 14
/** 能选多个的行：勾选框 16 + 间距 8 之后的点列或文字 */
const AFTER_CHECK = 24
/** 树形行：展开箭头 16 + 间距 4 之后的勾选框 */
const AFTER_FOLD = 20
const openChipMenus = (width = 640) => open('./fixtures/filter-chip-menus.tsx', { platform: 'macos', colorScheme: 'light', width, height: 720 })

test('FilterChip（有值，选项带状态点）：点列与选项文字一律从菜单左边排（离浮层左沿 13），勾在行尾，浮层外缘贴着芯片外缘', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:tone-value')
  const chip = app.layout('id:tone')!
  const valueDot = app.layout('id:tone-value-dot')!
  // 字段名在 13，值在字段名后面
  expect(app.layout('id:tone >> text:状态：')!.x).toBe(chip.x + 13)
  expect(valueDot.x).toBeGreaterThan(chip.x + 13)
  await app.press('id:tone')
  await app.waitFor('id:tone-options')
  const editor = app.layout('id:tone-options')!
  expect(editor.x - 1).toBe(chip.x)
  expect(app.layout('id:tone-options-dot-unresolved')!.x).toBe(chip.x + ROW_TEXT)
  expect(app.layout('id:tone-options >> text:未解决')!.x).toBe(chip.x + ROW_TEXT + AFTER_DOT)
  // 没色的行也留点列
  expect(app.layout('id:tone-options >> text:待跟进')!.x).toBe(chip.x + ROW_TEXT + AFTER_DOT)
  // 选项不往右缩去对齐值
  expect(app.layout('id:tone-options >> text:未解决')!.x).toBeLessThan(app.layout('id:tone-value')!.x)
  // 勾在行尾：中线离浮层右缘 21
  const check = app.layout('id:tone-options >> id:menu-check')!
  expect(check.x + check.width / 2).toBe(editor.x - 1 + editor.width + 2 - CHECK_CENTER_FROM_RIGHT)
  await app.keyboard.press('escape')
})

test('FilterChip（选项带色、选中项没色）：值前面留同宽的空点位；菜单的点列与文字从左边排', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:plain-value')
  const chip = app.layout('id:plain')!
  const value = app.layout('id:plain-value')!
  // 空点位与有色的点同宽同位：值文字离点位 6 + 8
  const slot = app.layout('id:plain-value-dot')!
  expect(value.x).toBe(slot.x + 6 + 8)
  await app.press('id:plain')
  await app.waitFor('id:plain-options')
  expect(app.layout('id:plain-options')!.x - 1).toBe(chip.x)
  expect(app.layout('id:plain-options-dot-unresolved')!.x).toBe(chip.x + ROW_TEXT)
  expect(app.layout('id:plain-options >> text:待跟进')!.x).toBe(chip.x + ROW_TEXT + AFTER_DOT)
  expect(app.layout('id:plain-options >> text:未解决')!.x).toBe(chip.x + ROW_TEXT + AFTER_DOT)
  await app.keyboard.press('escape')
})

test('FilterChip / FilterCapsule（很长的值）：值文字在点之后收缩、出省略号，不伸进箭头那一栏或 ×', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:long-value')
  const chip = app.layout('id:long')!
  const dot = app.layout('id:long-value-dot')!
  const text = app.layout('id:long-value')!
  // 芯片的值限宽 220：文字从点后 14 起，右缘不超过限宽，也在箭头那一栏（右内边距 4 + 20）左边
  expect(text.x).toBe(dot.x + 6 + 8)
  expect(text.x + text.width).toBeLessThanOrEqual(dot.x + 220)
  expect(text.x + text.width).toBeLessThanOrEqual(chip.x + chip.width - 4 - 20)
  const frame = app.layout('id:filter-chip-capLong-capsule')!
  const capDot = app.layout('id:filter-chip-capLong-value-dot')!
  const capText = app.layout('id:filter-chip-capLong-value')!
  expect(capText.x).toBe(capDot.x + 6 + 8)
  expect(capText.x + capText.width).toBeLessThanOrEqual(capDot.x + 220)
  // × 一栏宽 24，在外框描边里面
  expect(capText.x + capText.width).toBeLessThanOrEqual(frame.x + frame.width - 1 - 24)
})

test('FilterChip（xs 多选有值）：菜单的勾选框、点列与文字从左边排，行尾没有勾，浮层外缘贴着芯片外缘', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:xs-value')
  const chip = app.layout('id:xs')!
  await app.press('id:xs')
  await app.waitFor('id:xs-options')
  expect(app.layout('id:xs-options')!.x - 1).toBe(chip.x)
  // 勾上的和没勾的框在同一列，每行只有这一个标记
  for (const mark of ['menu-check', 'menu-box']) expect(app.layout(`id:xs-options >> id:${mark} >> nth=0`)!.x).toBe(chip.x + ROW_TEXT)
  expect(app.count('id:xs-options >> id:menu-check')).toBe(2)
  expect(app.layout('id:xs-options-dot-resolved')!.x).toBe(chip.x + ROW_TEXT + AFTER_CHECK)
  expect(app.layout('id:xs-options >> text:已解决')!.x).toBe(chip.x + ROW_TEXT + AFTER_CHECK + AFTER_DOT)
  await app.keyboard.press('escape')
})

test('FilterChip（树形有值）：展开箭头从菜单左边排（离浮层左沿 13），后面是勾选框、文字，没有下级的也留箭头的位，子级再缩 16；浮层外缘贴着芯片外缘', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:tree-value')
  const chip = app.layout('id:tree')!
  await app.press('id:tree')
  await app.waitFor('id:tree-options')
  expect(app.layout('id:tree-options')!.x - 1).toBe(chip.x)
  const box = chip.x + ROW_TEXT + AFTER_FOLD
  const root = box + AFTER_CHECK
  expect(app.layout('id:filter-tree-fold-cs')!.x).toBe(chip.x + ROW_TEXT)
  for (const [id, x] of [['cs', box], ['aml', box], ['cs-hk', box + 16]] as const) expect(app.layout(`id:filter-tree-${id}-box`)!.x).toBe(x)
  expect(app.layout('id:filter-tree-cs >> text:客服中心')!.x).toBe(root)
  expect(app.layout('id:filter-tree-aml >> text:反洗钱组')!.x).toBe(root)
  expect(app.layout('id:filter-tree-cs-hk >> text:香港团队')!.x).toBe(root + 16)
  await app.keyboard.press('escape')
})

test('FilterChip（自定义菜单编辑器，知识库分类的写法）：接上 fit，根选项文字从菜单左边排、子级缩 16，浮层外缘贴着芯片外缘', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:custom-value')
  const chip = app.layout('id:custom')!
  await app.press('id:custom')
  await app.waitFor('id:custom-options')
  const editor = app.layout('id:custom-options')!
  expect(editor.x - 1).toBe(chip.x)
  // 芯片定的宽（芯片外宽与选项读得全取大）交给了编辑器
  expect(editor.width + 2).toBeGreaterThanOrEqual(chip.width)
  expect(app.layout('id:custom-options >> text:开户')!.x).toBe(chip.x + ROW_TEXT)
  expect(app.layout('id:custom-options >> text:入金')!.x).toBe(chip.x + ROW_TEXT)
  expect(app.layout('id:custom-options >> text:资料补充')!.x).toBe(chip.x + ROW_TEXT + 16)
  await app.keyboard.press('escape')
})

test('FilterChip（自定义菜单编辑器）空芯片选中后立刻再打开：选项文字仍从菜单左边排、与空芯片时同一竖线', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:later')
  await app.press('id:later')
  await app.waitFor('id:custom-options')
  // 空芯片：字段名在 13，与选项文字同一竖线
  const left = app.layout('id:later >> text:分类')!.x
  expect(app.layout('id:custom-options >> text:开户')!.x).toBe(left)
  await app.press('id:custom-options >> text:入金')
  await app.waitFor('id:later-value')
  const trigger = app.layout('id:later')!
  // 不等退场结束就再开（交给编辑器的宽是读取器；回归见 app/chat/kb/kb.test.tsx）：有值后选项也不往右缩去对齐值
  await app.press('id:later')
  await app.waitFor('id:custom-options')
  expect(app.layout('id:custom-options')!.x - 1).toBe(trigger.x)
  expect(app.layout('id:custom-options >> text:开户')!.x).toBe(left)
  await app.keyboard.press('escape')
})

test('FilterChip（自定义宽菜单 360，选客户的写法）贴着窗口右缘：不收窄，改成右沿对齐保持整宽', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:edge')
  const chip = app.layout('id:edge')!
  expect(640 - chip.x - 8).toBeLessThan(362)
  await app.press('id:edge')
  await app.waitFor('id:wide-options')
  const editor = app.layout('id:wide-options')!
  expect(editor.width + 2).toBe(362)
  expect(editor.x + editor.width + 1).toBe(chip.x + chip.width)
  await app.keyboard.press('escape')
})

test('FilterCapsule（有值，选项带状态点）：浮层外缘贴着胶囊外框（不是框里的触发器），点列与选项文字从菜单左边排', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:filter-chip-capStatus-value')
  const capsule = app.layout('id:filter-chip-capStatus-capsule')!
  // 字段名离外框左沿 13（描边 1 + 左内边距 12）
  expect(app.layout('id:filter-chip-capStatus >> text:状态')!.x).toBe(capsule.x + 13)
  await app.press('id:filter-chip-capStatus')
  await app.waitFor('id:filter-editor-capStatus')
  expect(app.layout('id:filter-editor-capStatus')!.x - 1).toBe(capsule.x)
  expect(app.layout('id:filter-editor-capStatus-dot-unresolved')!.x).toBe(capsule.x + ROW_TEXT)
  expect(app.layout('id:filter-editor-capStatus >> text:未解决')!.x).toBe(capsule.x + ROW_TEXT + AFTER_DOT)
  await app.keyboard.press('escape')
})

test('FilterCapsule（自定义宽菜单 360，成员筛选的写法）：接上 fit，宽 360，行从菜单左边排（头像离浮层左沿 13，姓名在头像之后）', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:filter-chip-capMember-value')
  const capsule = app.layout('id:filter-chip-capMember-capsule')!
  await app.press('id:filter-chip-capMember')
  await app.waitFor('id:wide-options')
  const editor = app.layout('id:wide-options')!
  expect(editor.x - 1).toBe(capsule.x)
  expect(editor.width + 2).toBe(362)
  // 头像 24 + 间距 8 之后是姓名
  expect(app.layout('id:wide-name-app')!.x).toBe(capsule.x + ROW_TEXT + 32)
  await app.keyboard.press('escape')
})

test('FilterCapsule（成员筛选，字段名短「客户」）：字段名不再留头像那一栏，值紧跟字段名；行仍从菜单左边排', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:filter-chip-capMemberShort-value')
  const capsule = app.layout('id:filter-chip-capMemberShort-capsule')!
  const label = app.layout('id:filter-chip-capMemberShort >> text:客户')!
  const value = app.layout('id:filter-chip-capMemberShort-value')!
  // 字段名与值之间只有 gap-1，不再按头像栏撑宽（原先值退到 13 + 32）
  expect(value.x).toBe(label.x + label.width + 4)
  await app.press('id:filter-chip-capMemberShort')
  await app.waitFor('id:wide-options')
  expect(app.layout('id:wide-options')!.x - 1).toBe(capsule.x)
  expect(app.layout('id:wide-name-app')!.x).toBe(capsule.x + ROW_TEXT + 32)
  await app.keyboard.press('escape')
})

test('FilterCapsule 在窄窗口（240 宽）：菜单按胶囊与最长选项定宽、放得下不收窄，左沿贴胶囊，选项从菜单左边排', async () => {
  const app = await openChipMenus(240)
  await app.waitFor('id:filter-chip-capStatus-value')
  const capsule = app.layout('id:filter-chip-capStatus-capsule')!
  await app.press('id:filter-chip-capStatus')
  await app.waitFor('id:filter-editor-capStatus')
  const editor = app.layout('id:filter-editor-capStatus')!
  expect(editor.x - 1).toBe(capsule.x)
  // 不按固定下限（原先 256）撑宽，也不贴到窗口边距；不再为字段名那段加宽
  expect(editor.width + 2).toBe(menuOuter(capsule, [{ label: '已解决', tone: 'success' }, { label: '未解决' }, { label: '待跟进' }]))
  expect(editor.x + editor.width + 1).toBeLessThan(240 - 8)
  expect(app.layout('id:filter-editor-capStatus >> text:未解决')!.x).toBe(capsule.x + ROW_TEXT + AFTER_DOT)
  await app.keyboard.press('escape')
})

test('FilterChip 菜单开着时窗口缩窄：浮层随芯片重新定位，先收窄，左沿贴芯片、右边留 8', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:custom-value')
  await app.press('id:custom')
  await app.waitFor('id:custom-options')
  // 窄到芯片右边比菜单现在的外宽少 4：先收窄，左沿仍贴芯片、右边留 8（不改右沿对齐）
  const open0 = app.layout('id:custom-options')!
  const width = Math.ceil(open0.x - 1 + open0.width + 2 + 8) - 4
  await app.setViewport(width, 720)
  await app.wait(100)
  const chip = app.layout('id:custom')!
  const editor = app.layout('id:custom-options')!
  expect(editor.x - 1).toBe(chip.x)
  expect(editor.x + editor.width + 1).toBe(width - 8)
  await app.keyboard.press('escape')
})

test('FilterCapsule（定宽 360 的成员菜单）在 360 宽的窗口里两边都放不下：放右边（宽的一侧）、收到放得下，左沿贴胶囊，行从菜单左边排', async () => {
  const app = await openChipMenus(360)
  await app.waitFor('id:filter-chip-capMemberShort-value')
  const capsule = app.layout('id:filter-chip-capMemberShort-capsule')!
  await app.press('id:filter-chip-capMemberShort')
  await app.waitFor('id:wide-options')
  const editor = app.layout('id:wide-options')!
  expect(editor.x - 1).toBe(capsule.x)
  expect(editor.x + editor.width + 1).toBe(360 - 8)
  expect(app.layout('id:wide-name-app')!.x).toBe(capsule.x + ROW_TEXT + 32)
  await app.keyboard.press('escape')
})

test('FilterCapsule（多选有值）右沿正好在窗口边距上：浮层收到右边放得下的宽（描边不重复加），左沿贴胶囊，勾选框、点列与文字从菜单左边排', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:filter-chip-capMulti-value')
  // 夹具里这枚胶囊的外层向右多出 8（-mr-2），胶囊能一直排到窗口边距 8 处
  const wide = app.layout('id:filter-chip-capMulti-capsule')!
  // 窗口只能取整点：收到胶囊右沿（真窗口里字宽带小数）进位后 + 8
  const edge = Math.ceil(wide.x + wide.width) + 8
  await app.setViewport(edge, 720)
  const capsule = app.layout('id:filter-chip-capMulti-capsule')!
  // 前提：胶囊右沿就在浮层的窗口边距处（右边能放的宽 = 胶囊宽），这时 fit 给的宽正好扣掉描边
  expect(Math.ceil(capsule.x + capsule.width)).toBe(edge - 8)
  await app.press('id:filter-chip-capMulti')
  await app.waitFor('id:filter-editor-capMulti')
  const editor = app.layout('id:filter-editor-capMulti')!
  expect(editor.x - 1).toBe(capsule.x)
  // 胶囊比选项读得全要的宽更宽：菜单与胶囊同宽，右沿就是胶囊右沿、在窗口边距上（真窗口里胶囊宽带半点，右沿 211.5）；
  // 描边多算 2 时浮层会被原生定位往左挤 2
  expect(editor.x + editor.width + 1).toBe(capsule.x + capsule.width)
  expect(Math.ceil(editor.x + editor.width + 1)).toBe(edge - 8)
  expect(app.layout('id:filter-editor-capMulti-dot-resolved')!.x).toBe(capsule.x + ROW_TEXT + AFTER_CHECK)
  expect(app.layout('id:filter-editor-capMulti >> text:已解决')!.x).toBe(capsule.x + ROW_TEXT + AFTER_CHECK + AFTER_DOT)
  await app.keyboard.press('escape')
})

test('FilterChip（xs 多选）开着时把选中项全取消：芯片变空，选项文字不挪（一直从菜单左边排）', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:xs-value')
  const chip = app.layout('id:xs')!
  await app.press('id:xs')
  await app.waitFor('id:xs-options')
  expect(app.layout('id:xs-options >> text:已解决')!.x).toBe(chip.x + ROW_TEXT + AFTER_CHECK + AFTER_DOT)
  await app.press('id:xs-options >> text:已解决')
  await app.press('id:xs-options >> text:待跟进')
  await app.waitFor('id:xs-value', { state: 'gone' })
  await app.wait(100)
  expect(app.layout('id:xs-options >> text:已解决')!.x).toBe(chip.x + ROW_TEXT + AFTER_CHECK + AFTER_DOT)
  await app.keyboard.press('escape')
})

windowTest('芯片与胶囊的值：点列（有色的点、无色的空点位）占去 14 后放不下时截断，悬停出全文', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:mid-value')
  // 估宽 216 不到限宽 220，但点列占去 14、实际放不下：截断，悬停出全文（提示里是第二份同样的文字）。
  // 截断按实际排出来的文字判断，无头排版不截断（FINDINGS 153），只在真窗口验
  await app.hover('id:mid-value')
  await app.waitFor('text:转交二线专家团队跟进等待客户补充材料 >> nth=1')
  await app.hover('id:filter-chip-capMid-value')
  await app.waitFor('text:转交二线专家团队跟进等待客户补充材了 >> nth=1')
})

test('FilterChip（树形，定宽 280）两边都放不下：放宽的一侧、收到放得下，树按收窄的宽画，左沿贴芯片、根节点从菜单左边排', async () => {
  const app = await openChipMenus(260)
  await app.waitFor('id:tree-value')
  const chip = app.layout('id:tree')!
  await app.press('id:tree')
  await app.waitFor('id:tree-options')
  const editor = app.layout('id:tree-options')!
  expect(editor.x - 1).toBe(chip.x)
  expect(editor.x + editor.width + 1).toBe(260 - 8)
  expect(app.layout('id:tree-options >> text:客服中心')!.x).toBe(chip.x + ROW_TEXT + AFTER_FOLD + AFTER_CHECK)
  // 收窄后名称截断的那一行：悬停看全文。截断按实际排出来的文字判断（onTextLayout），无头运行排版不截断、报的是全文（FINDINGS 153），只在真窗口验
  if (await realPlatform(app)) {
    await app.hover('id:tree-options >> text:亚太区跨境业务客户服务与合规支持中心')
    await app.waitFor('text:亚太区跨境业务客户服务与合规支持中心 >> nth=1')
  }
  await app.keyboard.press('escape')
})

test('FilterChip（树形）：勾选框的点击区从行内边距 8 之后起，点它左端也勾上这一行', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:tree-value')
  await app.press('id:tree')
  await app.waitFor('id:tree-options')
  const row = app.layout('id:filter-tree-aml-row')!
  const box = app.layout('id:filter-tree-aml')!
  // 勾选框的点击区从行内边距 8 之后起（选项从菜单左边排，不再有让出的那段）
  expect(box.x).toBe(row.x + 8)
  expect(app.accessibility('id:filter-tree-aml')?.checked).toBe('false')
  // 保留坐标：测的就是点击区左端的命中（离左沿 5）
  await app.press('id:filter-tree-aml', { position: { x: 5, y: box.height / 2 } })
  expect(app.accessibility('id:filter-tree-aml')?.checked).toBe('true')
  await app.keyboard.press('escape')
})

test('紧凑密度：芯片与条件胶囊的字段名仍离左沿 13（菜单行左右内边距不随密度变），选项从菜单左边排、与字段名同一竖线', async () => {
  const app = await open('./fixtures/filter-chip-compact.tsx', { platform: 'macos', colorScheme: 'light', width: 480, height: 480 })
  await app.waitFor('id:compact-chip-value')
  const chip = app.layout('id:compact-chip')!
  const label = app.layout('id:compact-chip >> text:状态：')!
  expect(label.x).toBe(chip.x + 13)
  await app.press('id:compact-chip')
  await app.waitFor('id:compact-chip-options')
  expect(app.layout('id:compact-chip-options')!.x - 1).toBe(chip.x)
  expect(app.layout('id:compact-chip-options-dot-resolved')!.x).toBe(label.x)
  await app.keyboard.press('escape')
  await app.waitFor('id:compact-chip-options', { state: 'gone' })
  const capsule = app.layout('id:filter-chip-capStatus-capsule')!
  const capLabel = app.layout('id:filter-chip-capStatus >> text:状态')!
  expect(capLabel.x).toBe(capsule.x + 13)
  await app.press('id:filter-chip-capStatus')
  await app.waitFor('id:filter-editor-capStatus')
  expect(app.layout('id:filter-editor-capStatus')!.x - 1).toBe(capsule.x)
  expect(app.layout('id:filter-editor-capStatus-dot-resolved')!.x).toBe(capLabel.x)
  await app.keyboard.press('escape')
})

test('FilterChip 在默认 stretch 的列里：外层撑满列，浮层仍按能点的芯片面定宽与定位', async () => {
  const options = await optionSpan([{ label: 'App' }, { label: '网页' }])
  const app = await openChipMenus()
  await app.waitFor('id:stretch')
  const face = app.layout('id:stretch')!
  expect(app.layout('id:stretch-column')!.width).toBe(240)
  expect(face.width).toBeLessThan(240)
  await app.press('id:stretch')
  await app.waitFor('id:stretch-options')
  const editor = app.layout('id:stretch-options')!
  expect(editor.x - 1).toBe(face.x)
  // 空芯片不让：菜单按芯片面与选项读得全取大，不按被撑开的 240
  expectSpan(editor.width + 2, { least: Math.max(face.width, options.least + 2), most: Math.max(face.width, options.most + 2) })
  expect(editor.width + 2).toBeLessThan(240)
  await app.keyboard.press('escape')
})

const YES_NO = [{ label: '是' }, { label: '否' }]

test('短选项（是 / 否）的芯片与胶囊：菜单按触发器与选项定宽，不再撑到 220 / 256；选项从菜单左边排', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:yn-value')
  await app.waitFor('id:filter-chip-capYn-value')
  const chip = app.layout('id:yn')!
  await app.press('id:yn')
  await app.waitFor('id:yn-options')
  const chipMenu = app.layout('id:yn-options')!
  expect(chipMenu.x - 1).toBe(chip.x)
  expect(chipMenu.width + 2).toBe(menuOuter(chip, YES_NO))
  expect(chipMenu.width + 2).toBeLessThan(220)
  expect(app.layout('id:yn-options >> text:否')!.x).toBe(chip.x + ROW_TEXT)
  await app.wait(250)
  await shot(app, '.nsh/shots/align-chip-short-light.png')
  await shot(app, '.nsh/shots/align-chip-short-dark.png')
  await app.keyboard.press('escape')
  await app.waitUntil(() => !app.layout('id:yn-options'))
  // 胶囊：会话记录「是否有效会话 • 是」，原先被撑到 256
  const capsule = app.layout('id:filter-chip-capYn-capsule')!
  await app.press('id:filter-chip-capYn')
  await app.waitFor('id:filter-editor-capYn')
  const capMenu = app.layout('id:filter-editor-capYn')!
  // 真窗口里胶囊跟在芯片后面落在半点上（169.5），原生浮层落在整点：位置按 FINDINGS 152 放宽 0.5，宽度严格相等；无头运行全部严格相等
  const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(0.5)
  near(capMenu.x - 1, capsule.x)
  expect(capMenu.width + 2).toBe(menuOuter(capsule, YES_NO))
  expect(capMenu.width + 2).toBeLessThan(256)
  near(app.layout('id:filter-editor-capYn >> text:是')!.x, capsule.x + ROW_TEXT)
  near(app.layout('id:filter-editor-capYn >> text:否')!.x, capsule.x + ROW_TEXT)
  await app.keyboard.press('escape')
})

test('没带选项的菜单类自定义编辑器（选项异步拉取，呼入号码的写法）：宽量不到，芯片按 220..320、胶囊至少 256 起，不按触发器的窄宽截断选项', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:async')
  const chip = app.layout('id:async')!
  await app.press('id:async')
  await app.waitFor('id:async-options-asyncNumbers')
  const chipMenu = app.layout('id:async-options-asyncNumbers')!
  expect(chipMenu.x - 1).toBe(chip.x)
  expect(chip.width).toBeLessThan(220)
  expect(chipMenu.width).toBe(Math.min(320, Math.max(220, chip.width - 2)))
  await app.keyboard.press('escape')
  await app.waitUntil(() => !app.layout('id:async-options-asyncNumbers'))
  await app.waitFor('id:filter-chip-capAsync-capsule')
  const capsule = app.layout('id:filter-chip-capAsync-capsule')!
  await app.press('id:filter-chip-capAsync')
  await app.waitFor('id:async-options-capAsync')
  const capMenu = app.layout('id:async-options-capAsync')!
  expect(Math.abs(capMenu.x - 1 - capsule.x)).toBeLessThanOrEqual(0.5)
  expect(capsule.width).toBeLessThan(256)
  expect(capMenu.width).toBe(Math.max(256, capsule.width - 2))
  await app.keyboard.press('escape')
})

test('固定出搜索行的自定义编辑器（知识库分类的写法，字段声明 searchable / searchPlaceholder）：菜单放得下英文搜索提示；右边放不下时收窄到选项读得全，左沿仍贴芯片', async () => {
  const hint = 'Search category names'
  const search = await contentSpan([hint], 46 + 2, Math.ceil(labelWidth(hint)) + 46 + 2)
  const app = await openChipMenus()
  await app.waitFor('id:search')
  const chip = app.layout('id:search')!
  const options = [{ label: 'App' }, { label: '网页' }]
  // 前提：搜索提示比选项宽，也比芯片宽
  expect(search.least).toBeGreaterThan(Math.max(chip.width, readableWidth(options) + 2))
  await app.press('id:search')
  await app.waitFor('id:search-options')
  const wide = app.layout('id:search-options')!
  expect(wide.x - 1).toBe(chip.x)
  expectSpan(wide.width + 2, search)
  await app.keyboard.press('escape')
  await app.waitUntil(() => !app.layout('id:search-options'))
  // 右边只剩 150：比搜索提示要的窄、比选项读得全（不低于 120）宽，收窄到右边放得下，左沿仍贴芯片
  const edge = Math.ceil(chip.x) + 150 + 8
  await app.setViewport(edge, 720)
  await app.wait(100)
  const narrowChip = app.layout('id:search')!
  expect(narrowChip.x).toBe(chip.x)
  await app.press('id:search')
  await app.waitFor('id:search-options')
  const narrow = app.layout('id:search-options')!
  expect(narrow.x - 1).toBe(narrowChip.x)
  expect(narrow.x + narrow.width + 1).toBe(edge - 8)
  expect(narrow.width + 2).toBeGreaterThanOrEqual(Math.max(120, readableWidth(options) + 2))
  await app.keyboard.press('escape')
})

test('FilterChip 由父组件直接打开（受控 open，没点触发器）：打开时也量芯片的位置，浮层贴芯片、根节点从菜单左边排', async () => {
  const app = await openChipMenus()
  await app.waitFor('id:tree-value')
  const chip = app.layout('id:tree')!
  await app.press('id:open-tree')
  await app.waitFor('id:tree-options')
  await app.wait(100)
  expect(app.layout('id:tree-options')!.x - 1).toBe(chip.x)
  expect(app.layout('id:tree-options >> text:客服中心')!.x).toBe(chip.x + ROW_TEXT + AFTER_FOLD + AFTER_CHECK)
  await app.keyboard.press('escape')
})

test('Combobox 行首按层级缩进（leadingWidth）：截断判断按这一行实际的行首宽，第二层多出的 8 被截断也出全文，根节点没截断不出', async () => {
  const app = await open('./fixtures/combobox-leading-tip.tsx', { platform: 'macos', colorScheme: 'light', width: 400, height: 400 })
  await app.waitFor('id:leading-tip')
  // 第二层（行首 32）：估宽 163 放不下 192 − 32 = 160，截断，悬停出全文
  await app.hover('text:二级分类名称很长很长很长X')
  await app.waitFor('text:二级分类名称很长很长很长X >> nth=1')
  // 根节点（行首 0）：估宽 182 放得下 192，不出提示
  await app.hover('text:根分类名称很长很长很长很长很')
  await app.wait(1200)
  expect(app.shows('text:根分类名称很长很长很长很长很 >> nth=1')).toBe(false)
})

test('FilterChip 字段名很长、值很短：菜单不为字段名那段加宽，选项文字从菜单左边排、读得全', async () => {
  const app = await open('./fixtures/filter-chip-long-label.tsx', { platform: 'macos', colorScheme: 'light', width: 1100, height: 400 })
  await app.waitFor('id:long-label-value')
  const chip = app.layout('id:long-label')!
  await app.press('id:long-label')
  await app.waitFor('id:long-label-options')
  const editor = app.layout('id:long-label-options')!
  expect(editor.x - 1).toBe(chip.x)
  for (const label of ['1', '2']) {
    const text = app.layout(`id:long-label-options >> text:${label}`)!
    expect(text.width).toBeGreaterThan(0)
    expect(text.x + text.width).toBeLessThanOrEqual(editor.x + editor.width)
    expect(text.x).toBe(chip.x + ROW_TEXT)
  }
  await app.keyboard.press('escape')
})

test('FilterChip 字段名很长、窗口窄：选项文字仍有宽、读得全', async () => {
  const app = await open('./fixtures/filter-chip-long-label.tsx', { platform: 'macos', colorScheme: 'light', width: 520, height: 400 })
  await app.waitFor('id:long-label-value')
  await app.press('id:long-label')
  await app.waitFor('id:long-label-options')
  const editor = app.layout('id:long-label-options')!
  for (const label of ['1', '2']) {
    const text = app.layout(`id:long-label-options >> text:${label}`)!
    expect(text.width).toBeGreaterThan(0)
    expect(text.x + text.width).toBeLessThanOrEqual(editor.x + editor.width)
  }
  await app.keyboard.press('escape')
})

test('性能预算：字段 getter 每次新建 100 项的选项数组，芯片开合一次扫选项估宽的次数是常数', async () => {
  const app = await open('./fixtures/filter-chip-scans.tsx', { platform: 'macos', colorScheme: 'light', width: 600, height: 400 })
  const scans = () => Number(app.texts().find((t) => t.startsWith('scans '))!.slice(6))
  await app.waitFor('id:many')
  await app.wait(150)
  const before = scans()
  await app.press('id:many')
  await app.waitFor('id:many-options')
  await app.keyboard.press('escape')
  await app.waitFor('id:many-options', { state: 'gone' })
  await app.wait(150)
  expect(scans() - before).toBeLessThanOrEqual(4)
})

const openRound7 = (width = 640) => open('./fixtures/filter-chip-round7.tsx', { platform: 'macos', colorScheme: 'light', width, height: 720 })

test('FilterChip（平铺的短名称树，字段名长）：280 里放得下，根节点从菜单左边排', async () => {
  const app = await openRound7()
  await app.waitFor('id:flat-value')
  const chip = app.layout('id:flat')!
  await app.press('id:flat')
  await app.waitFor('id:flat-options')
  expect(app.layout('id:flat-options')!.x - 1).toBe(chip.x)
  expect(app.layout('id:flat-options >> text:A')!.x).toBe(chip.x + ROW_TEXT + AFTER_CHECK)
  expect(app.layout('id:flat-options >> text:B')!.x).toBe(chip.x + ROW_TEXT + AFTER_CHECK)
  await app.keyboard.press('escape')
})

test('FilterChip（按层级缩进的分类，字段给了 leadingWidth）：浮层按「文字 + 这一行行首」定宽，第二层的长分类放得下', async () => {
  // 第二层：13 个全角字 169 + 行首 32 + 行内边距 24 + 勾 24 = 249，比按文字算的下限 220 宽
  const width = await contentSpan(['香港银行账户资料补充与核验'], 32 + ROW_REST, 249)
  const app = await openRound7()
  await app.waitFor('id:deep')
  const chip = app.layout('id:deep')!
  await app.press('id:deep')
  await app.waitFor('id:deep-options')
  const editor = app.layout('id:deep-options')!
  expect(editor.x - 1).toBe(chip.x)
  expectSpan(editor.width, width)
  const deep = app.layout('id:deep-options >> text:香港银行账户资料补充与核验')!
  expect(deep.x + 13 * 13).toBeLessThanOrEqual(editor.x + editor.width - 24)
  await app.keyboard.press('escape')
})

windowTest('FilterChip / FilterCapsule 被挤得比限宽还窄：值截断时悬停看全文（按实际排出来的文字判断）', async () => {
  const app = await openRound7()
  await app.waitFor('id:squeezed-value')
  // 无头排版不截断、onTextLayout 报全文（FINDINGS 153）：只在真窗口验提示
  await app.hover('id:squeezed-value')
  await app.waitFor('text:等待客户补充材料 >> nth=2')
  await app.hover('id:filter-chip-capSqueezed-value')
  await app.waitFor('text:等待客户补充材料 >> nth=2')
})

test('分页（总页数很大 / 不知道总数，翻页段宽带小数）：每页条数右边整段（范围 + 翻页）的宽取到整点，触发器落在整点', async () => {
  const app = await openRound7(900)
  await app.waitFor('id:big-page-size')
  expect(app.layout('id:big-page')!.width).toBeGreaterThan(40)
  for (const id of ['big', 'unknown']) {
    expect(Number.isInteger(app.layout(`id:${id}-trailing`)!.width)).toBe(true)
    expect(Number.isInteger(app.layout(`id:${id}-page-size`)!.x)).toBe(true)
  }
})

test('SortMenu（排序：字段，ghost 带前缀）：选项文字一律从菜单左边排、与「排序：」同一竖线，浮层外缘贴着触发器外缘', async () => {
  const app = await openPage('table', { width: 1200 })
  const trigger = 'id:demo-table-sort-trigger'
  await reveal(app, trigger)
  const closed = app.layout(trigger)!
  await app.press(trigger)
  await app.waitFor('id:demo-table-sort-list-option-customer')
  const prefix = app.layout(`${trigger} >> text:排序：`)!
  expect(prefix.x).toBe(closed.x + 13)
  // 2026-12-09 定：选项一律从菜单左边排，带前缀也不为对齐值加缩进
  expect(app.layout('id:demo-table-sort-list-option-customer >> text:客户')!.x).toBe(prefix.x)
  expect(app.layout('id:demo-table-sort-list-option-customer')!.x).toBe(closed.x + 13)
  expect(popupBox(app).x).toBe(closed.x)
  await app.keyboard.press('escape')
})

test('SelectMenu（触发器带行首图标 / 前缀）：选项一律从菜单左边排（离浮层左沿 13），不为对齐值加缩进；浮层与触发器同宽、外缘对齐', async () => {
  const app = await openPage('select')
  // 两个触发器在同一行，滚一次
  await reveal(app, 'id:demo-select-globe-list')
  for (const id of ['globe', 'prefix']) {
    const trigger = `id:demo-select-${id}-list`
    const closed = app.layout(trigger)!
    const value = app.layout(`id:demo-select-${id}-value`)!
    // 值在前缀 / 图标右边，不在 13
    expect(value.x).toBeGreaterThan(closed.x + 13)
    await app.press(trigger)
    await app.waitFor(`id:demo-select-${id}-list-option-hk`)
    expect(app.layout(`id:demo-select-${id}-list-option-hk >> text:繁體中文`)!.x).toBe(closed.x + 13)
    expect(app.layout(`id:demo-select-${id}-list-option-hk`)!.x).toBe(closed.x + 13)
    expect(popupBox(app)).toEqual({ x: closed.x, width: closed.width })
    await app.keyboard.press('escape')
    await app.waitFor(`id:demo-select-${id}-list-option-hk`, { state: 'gone' })
  }
})

test('SelectMenu（触发器带行首图标 / 前缀）换值：触发器按最长选项加上前缀、图标留宽，从短值换到长值宽度与行尾（箭头）不动', async () => {
  const app = await openPage('select')
  await reveal(app, 'id:demo-select-globe-list')
  const pick = async (id: string, value: string) => {
    await app.press(`id:demo-select-${id}-list`)
    await app.waitFor(`id:demo-select-${id}-list-option-${value}`)
    await app.press(`id:demo-select-${id}-list-option-${value}`)
    await app.waitFor(`id:demo-select-${id}-list-option-${value}`, { state: 'gone' })
    await app.wait(100)
    return app.layout(`id:demo-select-${id}-list`)!
  }
  for (const id of ['globe', 'prefix']) {
    // English 最短、简体中文最长
    const short = await pick(id, 'en')
    const long = await pick(id, 'zh')
    expect(long.width).toBe(short.width)
    // 行尾（filled 的上下箭头离右沿固定）不挪
    expect(long.x + long.width).toBe(short.x + short.width)
  }
})

test('SortMenu（排序：字段，ghost 带前缀）换值：触发器按最长字段加上「排序：」留宽，从短字段换到长字段宽度不变、值后面容得下长字段，右边的方向钮不挪', async () => {
  const app = await open('./fixtures/sort-menu-width.tsx', { platform: 'macos', colorScheme: 'light', width: 640, height: 480 })
  const trigger = 'id:sort-trigger'
  await app.waitFor('id:sort-direction')
  const short = app.layout(trigger)!
  const direction = app.layout('id:sort-direction')!
  await app.press(trigger)
  await app.waitFor('id:sort-list-option-updated')
  await app.press('id:sort-list-option-updated')
  await app.waitFor('id:sort-list-option-updated', { state: 'gone' })
  await app.waitFor('text:最后更新时间')
  // 值右边留出的宽（值左缘到右沿，加左内边距 13）容得下最长字段（SelectMenu 的留宽：估宽 + 行内边距 26 + 勾位 24 + 余量 4）：
  // 前缀那段没算进留宽时只剩 132 − 28，真窗口里长字段被截断（无头排版不截断，FINDINGS 153，所以量留宽、不量文字宽）
  const box = app.layout(trigger)!
  const value = app.layout('id:sort-value')!
  expect(box.x + box.width - value.x + 13).toBeGreaterThanOrEqual(Math.ceil(estimateTextWidth('最后更新时间', 13) + 54))
  expect(app.layout(trigger)!.width).toBe(short.width)
  expect(app.layout('id:sort-direction')!.x).toBe(direction.x)
})

test('SortMenu（ghost，平时没有底）：留宽比值宽时，箭头紧跟在值后面，不停在留白的尽头', async () => {
  const app = await open('./fixtures/sort-menu-width.tsx', { platform: 'macos', colorScheme: 'light', width: 640, height: 480 })
  await app.waitFor('id:sort-trigger')
  const box = app.layout('id:sort-trigger')!
  const value = app.layout('id:sort-value')!
  const find = (nodes: LayoutTreeNode[], match: (node: LayoutTreeNode) => boolean): LayoutTreeNode | undefined => {
    for (const node of nodes) {
      const found = match(node) ? node : find(node.children, match)
      if (found) return found
    }
  }
  const trigger = find(app.layoutTree(), (node) => node.testID === 'sort-trigger')!
  const arrow = find(trigger.children, (node) => node.type === 'image')!.frame
  expect(box.x + box.width - (value.x + value.width)).toBeGreaterThan(60)
  expect(arrow.x - (value.x + value.width)).toBeLessThanOrEqual(8)
})

test('SelectMenu（行首图标宽带半点）：选项文字仍离浮层左沿 13，不跟着值落到半点', async () => {
  const app = await open('./fixtures/select-triggers.tsx', { platform: 'macos', width: 420, height: 320 })
  const closed = app.layout('id:half-list')!
  await app.press('id:half-list')
  await app.waitFor('id:half-list-option-a')
  expect(app.layout('id:half-list-option-a >> text:A')!.x).toBe(closed.x + 13)
  await app.keyboard.press('escape')
})

test('FilterCapsule（收起档的条件胶囊）：浮层外缘贴着胶囊外框，选项文字从菜单左边排、与字段名同一竖线', async () => {
  const app = await openPage('filter')
  const capsule = 'id:filter-collapsed >> id:filter-chip-status'
  await reveal(app, capsule)
  const frame = app.layout('id:filter-collapsed >> id:filter-chip-status-capsule')!
  await app.press(capsule)
  await app.waitFor('id:filter-editor-status')
  expect(app.layout('id:filter-editor-status')!.x - 1).toBe(frame.x)
  const text = app.layout('id:filter-editor-status >> text:已完结')!.x
  // 这组状态选项不带色：没有点列，文字离浮层左沿 13
  expect(text).toBe(frame.x + ROW_TEXT)
  await app.keyboard.press('escape')
})

test('日期筛选的整点下拉（触发器定宽 84、浮层 100）：浮层比触发器宽也左沿对齐，选项文字对齐值', async () => {
  const app = await open('./fixtures/date-hour-select.tsx', { platform: 'macos', colorScheme: 'light', width: 640, height: 640 })
  const trigger = 'id:range-start-time-list'
  await app.waitFor(trigger)
  const closed = app.layout(trigger)!
  expect(closed.width).toBe(84)
  const value = app.layout(`${trigger} >> text:08:00`)!
  await app.press(trigger)
  await app.waitFor('id:range-start-time-list-option-09:00')
  const row = app.layout('id:range-start-time-list-option-09:00')!
  expect(row.x).toBe(closed.x + 13)
  expect(app.layout('id:range-start-time-list-option-09:00 >> text:09:00')!.x).toBe(value.x)
  // fitTrigger={false}：浮层（行宽 + 26 + 滚动条 10）比触发器宽，宽出去的在右边
  expect(row.width + 26 + 10).toBeGreaterThan(closed.width)
  await app.keyboard.press('escape')
})

const VALUE_FIXTURE = './fixtures/dropdown-value.tsx'
const openValueFixture = () => open(VALUE_FIXTURE, { platform: 'macos', width: 600, height: 600 })
const WINDOW = 600

/** 打开某个触发器的菜单，返回触发器、值、行区的坐标 */
async function openValueMenu(app: Awaited<ReturnType<typeof openValueFixture>>, id: string) {
  await app.waitFor(`id:${id}-value`)
  const trigger = app.layout(`id:${id}`)!
  const value = app.layout(`id:${id}-value`)!
  await app.press(`id:${id}`)
  await app.waitFor(`id:${id}-menu-list`)
  return { trigger, value, list: app.layout(`id:${id}-menu-list`)! }
}

/** DropdownMenu 行的文字离浮层左沿：行首 13（边 1 + 行区内缩 4 + 行内边距 8），行首有状态点时再加点 8 + 间距 8 */
const menuTextX = (trigger: { x: number }, dots: boolean) => trigger.x + 13 + (dots ? 16 : 0)

test('Tabs rail 更多工具：菜单靠触发器右沿，文字从行首开始', async () => {
  const app = await open('./fixtures/rail-overflow.tsx', { platform: 'macos', width: 219, height: 320 })
  await app.waitFor('id:tools-more')
  await app.press('id:tools-more')
  await app.waitFor('id:tools-overflow-list')
  const button = app.layout('id:tools-more')!
  const list = app.layout('id:tools-overflow-list')!
  expect(list.x + list.width + 1).toBe(button.x + button.width)
  expect(app.layout('text:bell')!.x).toBe(menuTextX({ x: list.x - 1 }, false))
})

/**
 * 菜单行里的选项文字没被截断：行里的文字是 flex-1，排出来的宽不小于同一段文字在触发器里自然排开的宽（触发器按最长的可选项留宽，值不截断）。
 * 截断时文字被压到行里剩下的那点宽，比自然宽窄
 */
function expectFullLabel(app: Awaited<ReturnType<typeof openValueFixture>>, row: string, label: string, natural: number) {
  const text = app.layout(`${row} >> text:${label}`)
  expect(text).not.toBe(null)
  expect(text!.width).toBeGreaterThanOrEqual(natural)
}

async function closeValueMenu(app: Awaited<ReturnType<typeof openValueFixture>>, id: string) {
  await app.keyboard.press('escape')
  await app.waitFor(`id:${id}-menu-list`, { state: 'gone' })
}

test('DropdownMenu selectLike（显示当前值、选中写回，顶栏在线状态）：浮层左沿贴触发器左沿，选项从菜单左边排（状态点离浮层左沿 13），不为对齐值加缩进', async () => {
  const app = await openValueFixture()
  await app.waitFor('id:roomy-dot')
  const { trigger, list } = await openValueMenu(app, 'roomy')
  // 行区 = 浮层左沿 + 边 1
  expect(list.x).toBe(trigger.x + 1)
  for (const [index, id, label] of [[0, 'online', '在线'], [1, 'break', '小休'], [2, 'offline', '挂起']] as const) {
    expect(app.layout(`id:roomy-menu-item-${index} >> text:${label}`)!.x).toBe(menuTextX(trigger, true))
    // 状态点靠左：点的左缘就是选项的左缘，和选择框一样
    expect(app.layout(`id:roomy-menu-dot-${id}`)!.x).toBe(trigger.x + 13)
  }
  // 每个状态各一行、一个点（菜单项取一份、行与几何都从这一份画，不叠出重复的行）
  for (const id of ['online', 'break', 'offline']) expect(app.count(`id:roomy-menu-dot-${id}`)).toBe(1)
  await closeValueMenu(app, 'roomy')
})

test('DropdownMenu selectLike 贴着窗口右缘：右边放不下整宽就改成右沿对齐，不为贴左沿把选项收窄截断', async () => {
  const app = await openValueFixture()
  // 离右缘 172：菜单要 200 以上（摘要 + 状态点 + 文字 + 快捷键 + 勾），右边放不下——原先收窄到 172、选项被截成省略号（2026-12-09 用户反馈「不能隐藏」）
  for (const id of ['narrow', 'edge']) {
    const { trigger, value, list } = await openValueMenu(app, id)
    // 右沿贴着触发器右沿往左展开，浮层比触发器宽
    expect(list.x + list.width + 1).toBe(trigger.x + trigger.width)
    expect(list.width + 2).toBeGreaterThan(trigger.width)
    // 选项从菜单左边排：文字离浮层左沿 13 + 点位 22
    expect(app.layout(`id:${id}-menu-item-1 >> text:小休`)!.x).toBe(menuTextX({ x: list.x - 1 }, true))
    expectFullLabel(app, `id:${id}-menu-item-1`, '小休', value.width)
    // 摘要整行读全：组标题去掉左右内边距 16 后不比自然宽窄（app.shows 在文字被截断时照样为真，要量宽）
    const heading = app.layout(`id:${id}-menu-list >> text:小休，0 个会话，00:00:00`)!
    expect(heading.width - 16).toBeGreaterThanOrEqual(app.layout('id:heading-natural')!.width)
    await closeValueMenu(app, id)
  }
})

test('DropdownMenu selectLike 触发器比内容窄：浮层按内容留宽，最长选项读全，左沿贴触发器；挪到右边放不下的位置改右沿对齐、宽度不变', async () => {
  const app = await openValueFixture()
  // trunc：触发器只够放值（「这是一个特别特别特别长的状态名称」），菜单还要点位、快捷键、勾三列
  const left = await openValueMenu(app, 'trunc-roomy')
  expect(left.list.x).toBe(left.trigger.x + 1)
  expect(left.list.width + 2).toBeGreaterThan(left.trigger.width)
  const long = '这是一个特别特别特别长的状态名称'
  expectFullLabel(app, 'id:trunc-roomy-menu-item-1', long, left.value.width)
  // 快捷键与勾仍在文字之后，没有被挤出浮层
  const keys = app.layout('id:trunc-roomy-menu-item-1 >> text:⌃⌘1')!
  expect(keys.x).toBeGreaterThanOrEqual(app.layout(`id:trunc-roomy-menu-item-1 >> text:${long}`)!.x + left.value.width)
  expect(keys.x + keys.width).toBeLessThanOrEqual(left.list.x + left.list.width)
  await closeValueMenu(app, 'trunc-roomy')
  // 同样的菜单放在离右缘 280 的地方：右边放不下整宽，改右沿对齐，宽度与左沿对齐时一样，选项仍读全
  const right = await openValueMenu(app, 'trunc')
  expect(right.list.x + right.list.width + 1).toBe(right.trigger.x + right.trigger.width)
  expect(right.list.width).toBe(left.list.width)
  expectFullLabel(app, 'id:trunc-menu-item-1', long, right.value.width)
  await closeValueMenu(app, 'trunc')
})

test('DropdownMenu selectLike 在会拉伸子元素的列里：量的是按钮本身，浮层不跟着列变宽', async () => {
  const app = await openValueFixture()
  const { trigger, list } = await openValueMenu(app, 'stretch')
  expect(list.x).toBe(trigger.x + 1)
  expect(app.layout('id:stretch-menu-item-1 >> text:小休')!.x).toBe(menuTextX(trigger, true))
  // 列宽 384：浮层按内容定宽，比列窄得多；不小于按钮
  expect(list.width + 2).toBeLessThan(384)
  expect(list.width + 2).toBeGreaterThanOrEqual(trigger.width)
  await closeValueMenu(app, 'stretch')
})

test('DropdownMenu selectLike 按钮没有图标、菜单项有：按钮不再为对齐留图标位，选项从菜单左边排（图标位之后是文字）', async () => {
  const app = await openValueFixture()
  const { trigger, value } = await openValueMenu(app, 'plain')
  // 按钮左内边距 10 之后直接是值
  expect(value.x).toBe(trigger.x + 10)
  for (const [index, label] of [[0, '在线'], [1, '小休'], [2, '挂起']] as const) {
    expect(app.layout(`id:plain-menu-item-${index} >> text:${label}`)!.x).toBe(menuTextX(trigger, true))
  }
  await closeValueMenu(app, 'plain')
})

test('DropdownMenu selectLike 英文长短标签：从 Break 切到 Lunch break，按钮宽与值的位置不变', async () => {
  const app = await openValueFixture()
  const before = await openValueMenu(app, 'english')
  expect(app.layout('id:english-menu-item-1 >> text:Break')!.x).toBe(menuTextX(before.trigger, true))
  await app.press('id:english-menu-item-2')
  await app.waitFor('id:english-menu-list', { state: 'gone' })
  // 菜单已收起，屏上的 Lunch break 只在按钮里
  await app.waitFor('text:Lunch break')
  const after = app.layout('id:english')!
  expect(after.width).toBe(before.trigger.width)
  expect(app.layout('id:english-value')!.x).toBe(before.value.x)
  // 再开：浮层左沿与选项文字仍在原处
  await app.press('id:english')
  await app.waitFor('id:english-menu-list')
  expect(app.layout('id:english-menu-list')!.x).toBe(before.list.x)
  expect(app.layout('id:english-menu-item-2 >> text:Lunch break')!.x).toBe(menuTextX(before.trigger, true))
  await closeValueMenu(app, 'english')
})

test('DropdownMenu selectLike 宽字形（拉丁估宽偏窄的 W）：按保守估宽判断，右边放不下改右沿对齐，浮层不平移、不出窗口', async () => {
  const app = await openValueFixture()
  const { trigger, list } = await openValueMenu(app, 'wide')
  expect(list.x + list.width + 1).toBe(trigger.x + trigger.width)
  expect(list.x + list.width + 1).toBeLessThanOrEqual(WINDOW - 8)
  // 选项从菜单左边排（离浮层左沿 13 + 点位 22）
  expect(app.layout('id:wide-menu-item-1 >> text:Break')!.x).toBe(menuTextX({ x: list.x - 1 }, true))
  await closeValueMenu(app, 'wide')
})

test('DropdownMenu selectLike 每次打开重新取菜单项：items 里不是响应式的值（摘要里的时长）第二次打开是新的', async () => {
  const app = await openValueFixture()
  await openValueMenu(app, 'fresh')
  expect(app.shows('id:fresh-menu-list >> text:tick 0')).toBe(true)
  await closeValueMenu(app, 'fresh')
  await app.press('id:bump')
  await app.press('id:fresh')
  await app.waitFor('id:fresh-menu-list')
  expect(app.shows('id:fresh-menu-list >> text:tick 1')).toBe(true)
  await closeValueMenu(app, 'fresh')
})

test('DropdownMenu selectLike 开着时窗口变窄：重新量、重新放，右边放不下就改右沿对齐，宽度不变、不收窄截断', async () => {
  const app = await open(VALUE_FIXTURE, { platform: 'macos', width: 700, height: 600 })
  const { trigger, value, list } = await openValueMenu(app, 'narrow')
  // 700 宽时右边放得下：按内容定宽，左沿贴触发器
  expect(list.x).toBe(trigger.x + 1)
  expect(list.x + list.width + 1).toBeLessThan(700 - 8)
  await app.setViewport(565, 600)
  await app.waitUntil(() => {
    const now = app.layout('id:narrow-menu-list')
    return now !== null && now.x + now.width + 1 === trigger.x + trigger.width
  })
  expect(app.layout('id:narrow')!.x).toBe(trigger.x)
  expect(app.layout('id:narrow-menu-list')!.width).toBe(list.width)
  expectFullLabel(app, 'id:narrow-menu-item-1', '小休', value.width)
  await closeValueMenu(app, 'narrow')
})

test('DropdownMenu selectLike 窗口窄到两边都放不下：先截摘要，选项标签不截', async () => {
  // 240 宽：触发器在左边 16 处，右边放不下整宽，左边更放不下，只能左沿对齐、收到右边放得下的宽
  const app = await open(VALUE_FIXTURE, { platform: 'macos', width: 240, height: 600 })
  const { value, list } = await openValueMenu(app, 'squeeze')
  // 选项标签读全。摘要截断后悬停看全文，只有真窗量得到，在 full-text.test.tsx
  expectFullLabel(app, 'id:squeeze-menu-item-1', '小休', value.width)
  expect(list.width + 2).toBeLessThan(240)
  await closeValueMenu(app, 'squeeze')
})

test('DropdownMenu selectLike 触发器是 loading={false}、没有图标的按钮：选项从菜单左边排，换长标签按钮不变宽', async () => {
  const app = await openValueFixture()
  for (const id of ['busy', 'busy-dots']) {
    const before = await openValueMenu(app, id)
    expect(app.layout(`id:${id}-menu-item-1 >> text:Break`)!.x).toBe(menuTextX(before.trigger, id === 'busy-dots'))
    await app.press(`id:${id}-menu-item-2`)
    await app.waitFor(`id:${id}-menu-list`, { state: 'gone' })
    await app.waitUntil(() => app.texts().includes('Lunch break'))
    expect(app.layout(`id:${id}`)!.width).toBe(before.trigger.width)
    expect(app.layout(`id:${id}-value`)!.x).toBe(before.value.x)
    // 换回去，免得下一轮的 Lunch break 判断看到这一枚
    await app.press(`id:${id}`)
    await app.waitFor(`id:${id}-menu-list`)
    await app.press(`id:${id}-menu-item-1`)
    await app.waitFor(`id:${id}-menu-list`, { state: 'gone' })
  }
})

test('DropdownMenu selectLike 的触发器是 inline 按钮（不支持）：退回 align（默认 end，浮层右沿贴触发器右沿）', async () => {
  const app = await openValueFixture()
  const { trigger, list } = await openValueMenu(app, 'inline')
  // 退回的是原生 Menu 的 end 对齐（不经 createDropdownFit）：2× 屏真窗口里原生定位会把右沿取到整点，差半点（237.5 / 238，FINDINGS 152），无头运行相等。
  // 这条只钉「退回了 end」，不钉原生定位的取整
  expect(Math.abs(list.x + list.width + 1 - (trigger.x + trigger.width))).toBeLessThanOrEqual(0.5)
  await closeValueMenu(app, 'inline')
})

const openAlign = (options: { platform?: 'macos' | 'ios'; width?: number; height?: number; clock?: boolean } = {}) =>
  open('./fixtures/combobox-popover-align.tsx', {
    platform: options.platform ?? 'macos',
    colorScheme: 'light',
    width: options.width ?? 640,
    height: options.height ?? 900,
    ...(options.clock ? { clock: {} } : {}),
  })

test('ComboboxPopover（字段式触发器）：浮层与触发器同宽、外缘对齐，选项文字对齐触发器的值，勾离浮层右沿 21', async () => {
  const app = await openAlign()
  const trigger = 'id:align-trigger'
  await app.waitFor(trigger)
  const closed = app.layout(trigger)!
  await app.press(trigger)
  await app.waitFor('id:align-list')
  // 组合框在浮层的 1pt 描边里面：浮层外缘 = 组合框 ± 1
  const list = app.layout('id:align-list')!
  expect(list.x - 1).toBe(closed.x)
  expect(list.width + 2).toBe(closed.width)
  expect(app.accessibility(trigger)?.expanded).toBe(true)
  expectTextAligned(app, `${trigger} >> text:林嘉怡`, 'id:align-list >> text:林嘉怡')
  expect(app.layout('id:align-list >> text:林嘉怡')!.x).toBe(closed.x + 13)
  // 选中行的勾：中线离浮层右沿 21（描边只扣一次，此前偏左 2）
  const mark = app.layout('id:align-list >> id:menu-check')!
  expect(mark.x + mark.width / 2).toBe(closed.x + closed.width - CHECK_CENTER_FROM_RIGHT)
  await app.keyboard.press('escape')
  await app.waitFor('id:align-list', { state: 'gone' })
})

test('ComboboxPopover 开着时窗口变窄：整行字段跟着变窄，浮层重新量、仍与它同宽对齐', async () => {
  const app = await openAlign()
  const trigger = 'id:align-trigger'
  await app.waitFor(trigger)
  await app.press(trigger)
  await app.waitFor('id:align-list')
  const wide = app.layout(trigger)!
  expect(app.layout('id:align-list')!.width + 2).toBe(wide.width)
  await app.setViewport(560, 900)
  await app.waitUntil(() => app.layout(trigger)!.width < wide.width)
  const narrow = app.layout(trigger)!
  await app.waitUntil(() => app.layout('id:align-list')!.width + 2 === narrow.width)
  expect(app.layout('id:align-list')!.x - 1).toBe(narrow.x)
  await app.keyboard.press('escape')
})

test('ComboboxPopover 贴着窗口右缘：窄触发器右边放不下按选项定宽的浮层，改成右沿对齐、不停在两边都不齐的位置', async () => {
  const options = await optionSpan([{ label: '林嘉怡' }, { label: '王小明' }, { label: 'Chan Ka Yi' }])
  const app = await openAlign()
  const trigger = 'id:edge-trigger'
  await app.waitFor(trigger)
  const box = app.layout(trigger)!
  await app.press(trigger)
  await app.waitFor('id:edge-list')
  const list = app.layout('id:edge-list')!
  // 浮层右沿（组合框外 1pt 描边）贴着触发器右沿，宽度不缩（左边放得下）；宽按最长选项读得全定（不再有 222 下限）
  expect(list.x + list.width + 1).toBe(box.x + box.width)
  expectSpan(list.width, options)
  await app.keyboard.press('escape')
})

test('ComboboxPopover（选项带后缀）右边只剩 160：后缀的宽量不到，不收窄截断标签，改右沿对齐保持 222 整宽', async () => {
  const app = await openAlign()
  const trigger = 'id:suffix-trigger'
  await app.waitFor(trigger)
  const box = app.layout(trigger)!
  expect(640 - box.x - 8).toBeLessThan(222)
  expect(box.x + box.width - 8).toBeGreaterThanOrEqual(222)
  await app.press(trigger)
  await app.waitFor('id:suffix-list')
  const list = app.layout('id:suffix-list')!
  expect(list.width + 2).toBe(222)
  expect(list.x + list.width + 1).toBe(box.x + box.width)
  await app.keyboard.press('escape')
})

test('ComboboxPopover 换触发器：插槽跟着换，打开后浮层贴着新的触发器', async () => {
  const app = await openAlign()
  await app.waitFor('id:swap-a')
  await app.press('id:swap-toggle')
  await app.waitFor('id:swap-b')
  expect(app.shows('id:swap-a')).toBe(false)
  const box = app.layout('id:swap-b')!
  await app.press('id:swap-b')
  await app.waitFor('id:swap-list')
  expect(app.layout('id:swap-list')!.x - 1).toBe(box.x)
  await app.keyboard.press('escape')
})

test('ComboboxPopover 开着时换选项：触发器不重建、浮层不关，新选项出现', async () => {
  const app = await openAlign({ width: 900 })
  await app.waitFor('id:rebuild-trigger')
  // 「加一项」延后 800ms 才换选项：先按它、再打开浮层，换选项时浮层开着（真窗口里点浮层外面会关掉它）
  await app.press('id:grow-options')
  await app.press('id:rebuild-trigger')
  await app.waitFor('id:rebuild-list')
  expect(app.shows('id:rebuild-list >> text:新来的')).toBe(false)
  await app.waitFor('id:rebuild-list >> text:新来的')
  expect(app.shows('id:rebuild-list')).toBe(true)
  // 触发器没被换掉：浮层仍贴着同一枚按钮
  expect(app.layout('id:rebuild-list')!.x - 1).toBe(app.layout('id:rebuild-trigger')!.x)
  expect(app.count('id:rebuild-trigger')).toBe(1)
})

test('ComboboxPopover defaultOpen + disabled：桌面与触控端都不弹出、选不了', async () => {
  // 真窗口只能跑本机平台，触控端那一遍只在无头运行里跑
  const desktop = await openAlign()
  const platforms = (await realPlatform(desktop)) ? (['macos'] as const) : (['macos', 'ios'] as const)
  for (const platform of platforms) {
    const app = platform === 'macos' ? desktop : await openAlign({ platform, width: 402 })
    await app.waitFor('id:disabled-trigger')
    await app.wait(300)
    expect(app.shows('id:disabled-list')).toBe(false)
    expect(app.shows('id:disabled-list-option-a')).toBe(false)
  }
})

test('ComboboxPopover 开着时窗口来回缩放：每次重新量，浮层仍与 192 宽的字段同宽、外缘对齐，勾离浮层右沿 21', async () => {
  const app = await openAlign({ width: 900 })
  const trigger = 'id:narrow-trigger'
  await app.waitFor(trigger)
  await app.press(trigger)
  await app.waitFor('id:narrow-list')
  await app.setViewport(860, 900)
  await app.wait(300)
  await app.setViewport(900, 900)
  await app.wait(300)
  const closed = app.layout(trigger)!
  const list = app.layout('id:narrow-list')!
  expect(list.x - 1).toBe(closed.x)
  expect(list.width + 2).toBe(closed.width)
  const mark = app.layout('id:narrow-list >> id:menu-check')!
  expect(mark.x + mark.width / 2).toBe(closed.x + closed.width - CHECK_CENTER_FROM_RIGHT)
  await app.keyboard.press('escape')
})

test('ComboboxPopover 出滚动条的列表（10 项、288 宽字段）：勾仍离浮层右沿 21，浮层与字段同宽', async () => {
  const app = await openAlign()
  const trigger = 'id:scroll-trigger'
  await app.waitFor(trigger)
  const closed = app.layout(trigger)!
  expect(closed.width).toBe(288)
  await app.press(trigger)
  await app.waitFor('id:scroll-list')
  const list = app.layout('id:scroll-list')!
  expect(list.width + 2).toBe(closed.width)
  expect(list.x - 1).toBe(closed.x)
  expectTextAligned(app, `${trigger} >> text:第 1 项`, 'id:scroll-list >> text:第 1 项')
  const mark = app.layout('id:scroll-list >> id:menu-check')!
  expect(mark.x + mark.width / 2).toBe(closed.x + closed.width - CHECK_CENTER_FROM_RIGHT)
  await app.keyboard.press('escape')
})

test('ComboboxPopover（行首附加 48 宽、没给 leadingWidth）右边只剩 160：行首宽量不到，按 222 起、不收窄截断标签，改右沿对齐保持 222 整宽', async () => {
  const app = await openAlign()
  const trigger = 'id:leading-trigger'
  await app.waitFor(trigger)
  const box = app.layout(trigger)!
  expect(640 - box.x - 8).toBeLessThan(222)
  await app.press(trigger)
  await app.waitFor('id:leading-list')
  const list = app.layout('id:leading-list')!
  expect(list.width + 2).toBe(222)
  expect(list.x + list.width + 1).toBe(box.x + box.width)
  await app.keyboard.press('escape')
})

test('ComboboxPopover Esc 取消或键盘选中后焦点回触发器：空格能再打开列表', async () => {
  const app = await openAlign()
  const trigger = 'id:align-trigger'
  await app.waitFor(trigger)
  await app.press(trigger)
  await app.waitFor('id:align-list')
  await app.wait(200)
  await app.keyboard.press('escape')
  await app.waitFor('id:align-list', { state: 'gone' })
  await app.wait(200)
  await app.keyboard.press('space')
  await app.waitFor('id:align-list')
  // 键盘选中（↓ 到王小明、⏎）：NSH 的约定是键盘选的焦点回触发器
  await app.wait(200)
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor('id:align-list', { state: 'gone' })
  await app.waitFor(`${trigger} >> text:王小明`)
  await app.wait(200)
  await app.keyboard.press('space')
  await app.waitFor('id:align-list')
  await app.keyboard.press('escape')
})

test('ComboboxPopover（192 宽的字段，选项放得下）：浮层与字段同宽、外缘对齐，勾离浮层右沿 21', async () => {
  const app = await openAlign()
  const trigger = 'id:narrow-trigger'
  await app.waitFor(trigger)
  const closed = app.layout(trigger)!
  expect(closed.width).toBe(192)
  await app.press(trigger)
  await app.waitFor('id:narrow-list')
  const list = app.layout('id:narrow-list')!
  expect(list.x - 1).toBe(closed.x)
  expect(list.width + 2).toBe(closed.width)
  expectTextAligned(app, `${trigger} >> text:林嘉怡`, 'id:narrow-list >> text:林嘉怡')
  const mark = app.layout('id:narrow-list >> id:menu-check')!
  expect(mark.x + mark.width / 2).toBe(closed.x + closed.width - CHECK_CENTER_FROM_RIGHT)
  await app.keyboard.press('escape')
})

test('ComboboxPopover（按钮触发，只有是 / 否）：浮层宽 = 按钮外宽与选项读得全取大，不再撑到 222；左沿贴按钮', async () => {
  const app = await openAlign({ width: 900 })
  const trigger = 'id:yn-trigger'
  await app.waitFor(trigger)
  const box = app.layout(trigger)!
  await app.press(trigger)
  await app.waitFor('id:yn-list')
  const list = app.layout('id:yn-list')!
  expect(list.x - 1).toBe(box.x)
  expect(list.width + 2).toBe(Math.max(box.width, readableWidth([{ label: '是' }, { label: '否' }]) + 2))
  expect(list.width + 2).toBeLessThan(222)
  await app.wait(250)
  await shot(app, '.nsh/shots/align-popover-short-light.png')
  await shot(app, '.nsh/shots/align-popover-short-dark.png')
  await app.keyboard.press('escape')
})

test('性能预算：ComboboxPopover 挂载后都关着不估宽、不扫选项；打开过又关上的，换了选项也不扫（等下次打开前再估）', async () => {
  // 手动时钟：「加一项」的 800ms 延时只在读完 before 之后才走，换选项一定落在两次读数之间
  const app = await openAlign({ width: 900, clock: true })
  await app.waitFor('id:many-trigger')
  await app.clock!.runFor(300)
  expect(app.shows('text:scans 0')).toBe(true)
  const scans = () => Number(app.texts().find((t) => t.startsWith('scans '))!.slice(6))
  // 192 宽的字段：打开要估选项放不放得下
  await app.press('id:narrow-trigger')
  await app.waitFor('id:narrow-list')
  await app.keyboard.press('escape')
  await app.clock!.runFor(300)
  await app.waitFor('id:narrow-list', { state: 'gone' })
  // 打开过、关着的「换选项」字段：先打开一次（量过触发器），关上后再换选项
  await app.press('id:rebuild-trigger')
  await app.waitFor('id:rebuild-list')
  await app.keyboard.press('escape')
  await app.clock!.runFor(300)
  await app.waitFor('id:rebuild-list', { state: 'gone' })
  await app.press('id:grow-options')
  await app.clock!.runFor(100)
  const before = scans()
  // 800ms 后换进新选项：关着的不扫
  await app.clock!.runFor(900)
  expect(scans()).toBe(before)
  // 选项确实换了：再打开能看到新来的那一项
  await app.press('id:rebuild-trigger')
  await app.waitFor('id:rebuild-list >> text:新来的')
  await app.keyboard.press('escape')
})

test('ComboboxPopover 指针选中后调用方把焦点交给下一个控件：浮层退场结束后不抢回焦点', async () => {
  const app = await openAlign()
  await app.waitFor('id:focus-trigger')
  await app.press('id:focus-trigger')
  await app.waitFor('id:focus-list')
  await app.press('id:focus-list >> text:王小明')
  await app.waitFor('id:focus-list', { state: 'gone' })
  await app.waitFor('id:focus-trigger >> text:王小明')
  await app.wait(400)
  await app.keyboard.press('space')
  await app.waitFor('text:next 1')
  expect(app.shows('id:focus-list')).toBe(false)
})

test('ComboboxPopover（10 个 W 的宽字形标签）右边只剩 160：按保守估宽定宽、不收窄截断，改右沿对齐保持整宽', async () => {
  const options = await optionSpan([{ label: 'WWWWWWWWWW' }, { label: 'Short' }])
  const app = await openAlign()
  const trigger = 'id:wide-trigger'
  await app.waitFor(trigger)
  const box = app.layout(trigger)!
  expect(640 - box.x - 8).toBeLessThan(222)
  await app.press(trigger)
  await app.waitFor('id:wide-list')
  const list = app.layout('id:wide-list')!
  // 按保守估宽定的宽（10 个 W 估 130 + 行内边距 24 + 勾 24 + 描边 2 = 180）比右边的 160 宽，收不动：右沿对齐保持整宽
  expectSpan(list.width, options)
  expect(list.width + 2).toBeGreaterThan(640 - box.x - 8)
  expect(list.x + list.width + 1).toBe(box.x + box.width)
  await app.keyboard.press('escape')
})

test('ComboboxPopover（10 个 W）右边只剩 160 或 170：标签按保守估宽（W 一字一 em）收不下，右沿对齐保持整宽，不收窄截断', async () => {
  const app = await openAlign()
  for (const [id, room] of [['wide', 160], ['wide170', 170]] as const) {
    const trigger = `id:${id}-trigger`
    await app.waitFor(trigger)
    const box = app.layout(trigger)!
    expect(640 - box.x - 8).toBe(room)
    await app.press(trigger)
    await app.waitFor(`id:${id}-list`)
    const list = app.layout(`id:${id}-list`)!
    expect(list.width + 2).toBeGreaterThan(room)
    expect(list.x + list.width + 1).toBe(box.x + box.width)
    await app.keyboard.press('escape')
    await app.waitFor(`id:${id}-list`, { state: 'gone' })
  }
})

test('ComboboxPopover（字段带前缀「排序：」）：选项从菜单左边排（离浮层左沿 13，与前缀同一竖线），浮层外缘贴着字段外缘，勾离浮层右沿 21', async () => {
  const app = await openAlign()
  const trigger = 'id:prefix-trigger'
  await app.waitFor(trigger)
  const closed = app.layout(trigger)!
  const value = app.layout('id:prefix-value')!
  expect(value.x).toBeGreaterThan(closed.x + 13)
  await app.press(trigger)
  await app.waitFor('id:prefix-list')
  const list = app.layout('id:prefix-list')!
  expect(list.x - 1).toBe(closed.x)
  expect(list.width + 2).toBe(closed.width)
  expect(app.layout('id:prefix-list >> text:林嘉怡')!.x).toBe(closed.x + 13)
  expect(app.layout('id:prefix-list >> text:林嘉怡')!.x).toBeLessThan(value.x)
  const mark = app.layout('id:prefix-list >> id:menu-check')!
  expect(mark.x + mark.width / 2).toBe(closed.x + closed.width - CHECK_CENTER_FROM_RIGHT)
  await app.keyboard.press('escape')
})

test('ComboboxPopover（选项带状态色）：字段的值前面有同色的点，点对着点、选项文字对着值', async () => {
  const app = await openAlign()
  await app.waitFor('id:tone-value-dot')
  const dot = app.layout('id:tone-value-dot')!
  const value = app.layout('id:tone-value')!
  await app.press('id:tone-trigger')
  await app.waitFor('id:tone-list')
  expect(app.layout('id:tone-list-dot-resolved')!.x).toBe(dot.x)
  expect(app.layout('id:tone-list >> text:已解决')!.x).toBe(value.x)
  expect(app.layout('id:tone-list >> text:待跟进')!.x).toBe(value.x)
  await app.keyboard.press('escape')
})

test('ComboboxPopover 开着时只有触发器变窄（宿主定宽、窗口不变，192 → 160）：浮层跟着重新定宽，仍与字段同宽、勾离浮层右沿 21', async () => {
  const app = await openAlign()
  const trigger = 'id:resize-trigger'
  await app.waitFor(trigger)
  expect(app.layout(trigger)!.width).toBe(192)
  await app.press('id:narrow-later')
  await app.press(trigger)
  await app.waitFor('id:resize-list')
  await app.waitUntil(() => app.layout(trigger)!.width === 160)
  await app.waitUntil(() => app.layout('id:resize-list')!.width + 2 === 160)
  const closed = app.layout(trigger)!
  expect(app.layout('id:resize-list')!.x - 1).toBe(closed.x)
  const mark = app.layout('id:resize-list >> id:menu-check')!
  expect(mark.x + mark.width / 2).toBe(closed.x + closed.width - CHECK_CENTER_FROM_RIGHT)
  await app.keyboard.press('escape')
})

test('ComboboxPopover（80 宽的非即时多选，只有 A / B）：浮层放得下底栏，「清空」「应用」不被挤压', async () => {
  const app = await openAlign()
  const trigger = 'id:multi-trigger'
  await app.waitFor(trigger)
  expect(app.layout(trigger)!.width).toBe(80)
  await app.press(trigger)
  await app.waitFor('id:multi-list-apply')
  const list = app.layout('id:multi-list')!
  for (const [id, label] of [['clear', '清空'], ['apply', '应用']] as const) {
    const button = app.layout(`id:multi-list-${id}`)!
    // 按钮整个在浮层里，文字两侧还留着按钮的内边距（挤坏时按钮伸出浮层、文字顶到按钮边上）
    expect(button.x).toBeGreaterThanOrEqual(list.x)
    expect(button.x + button.width).toBeLessThanOrEqual(list.x + list.width)
    const text = app.layout(`id:multi-list-${id} >> text:${label}`)!
    expect(text.x).toBeGreaterThan(button.x)
    expect(text.x + text.width).toBeLessThan(button.x + button.width)
  }
  // 两枚按钮不叠在一起
  expect(app.layout('id:multi-list-clear')!.x + app.layout('id:multi-list-clear')!.width).toBeLessThanOrEqual(app.layout('id:multi-list-apply')!.x)
  await app.keyboard.press('escape')
})

test('ComboboxPopover 键盘选中后调用方把焦点交给下一个控件：浮层退场结束后不抢回焦点', async () => {
  const app = await openAlign()
  await app.waitFor('id:focus-trigger')
  await app.press('id:focus-trigger')
  await app.waitFor('id:focus-list')
  await app.wait(200)
  // 点开时没有当前行，第一下 ↓ 落在第一项
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor('id:focus-list', { state: 'gone' })
  await app.waitFor('id:focus-trigger >> text:王小明')
  await app.wait(400)
  // 焦点在「下一个」上：空格按的是它，不是重新打开列表
  await app.keyboard.press('space')
  await app.waitFor('text:next 1')
  expect(app.shows('id:focus-list')).toBe(false)
})

const openFocus = () => open('./fixtures/combobox-popover-focus.tsx', { platform: 'macos', colorScheme: 'light', width: 480, height: 400 })

test('ComboboxPopover 键盘选中、调用方在 onChange 里同步把焦点交给下一个控件：焦点留在那里', async () => {
  // 只有真窗口能分辨（无头下交还触发器不夺走已给出的焦点）：CI 跑无头，改 handOff 时用 --target macos 复核
  const app = await openFocus()
  await app.waitFor('id:sync-trigger')
  await app.press('id:sync-trigger')
  await app.waitFor('id:sync-list')
  await app.wait(200)
  // 点开时没有当前行，第一下 ↓ 落在第一项
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor('id:sync-list', { state: 'gone' })
  await app.waitFor('id:sync-trigger >> text:王小明')
  await app.wait(400)
  // 空格按的是「下一个」，不是重新打开列表
  await app.keyboard.press('space')
  await app.waitFor('text:next 1')
  expect(app.shows('id:sync-list')).toBe(false)
})

test('ComboboxPopover 指针打开、键盘选中、调用方不移焦点：焦点回触发器，空格能再打开列表', async () => {
  const app = await openFocus()
  await app.waitFor('id:reject-trigger')
  await app.press('id:reject-trigger')
  await app.waitFor('id:reject-list')
  await app.wait(200)
  // 点开时没有当前行，第一下 ↓ 落在第一项
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor('id:reject-list', { state: 'gone' })
  await app.waitFor('id:reject-trigger >> text:Chan Ka Yi')
  await app.wait(400)
  await app.keyboard.press('space')
  await app.waitFor('id:reject-list')
  await app.keyboard.press('escape')
})

test('ComboboxPopover 键盘选中被调用方拒收（onChange 返回 false）：浮层留着，焦点在列表里，方向键接着选', async () => {
  const app = await openFocus()
  await app.waitFor('id:reject-trigger')
  await app.press('id:reject-trigger')
  await app.waitFor('id:reject-list')
  await app.wait(200)
  // 点开时没有当前行，第一下 ↓ 落在第一项
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.wait(200)
  expect(app.shows('id:reject-list')).toBe(true)
  expect(app.shows('id:reject-trigger >> text:请选择')).toBe(true)
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor('id:reject-list', { state: 'gone' })
  await app.waitFor('id:reject-trigger >> text:Chan Ka Yi')
})

test('知识库栏头切换全部语言，窄栏的菜单与触发器同宽，选中的勾离浮层右沿 21', async () => {
  const app = await open('./fixtures/select-edge.tsx', { platform: 'macos', width: 352, height: 420 })
  const trigger = 'id:languages-list'
  const option = trigger + '-option-all'
  const closed = app.layout(trigger)!
  await app.press(trigger)
  await app.press(option)
  await app.waitFor(trigger + ' >> text:All languages')
  await app.press(trigger)
  await app.waitFor(option)
  expect(popupBox(app)).toEqual({ x: closed.x, width: closed.width })
  expect(app.layout(trigger)!.width).toBe(closed.width)
  expect(app.layout(option)!.x).toBe(closed.x + 13)
  const mark = app.layout(trigger + '-check-all')!
  expect(mark.x + mark.width / 2).toBe(closed.x + closed.width - CHECK_CENTER_FROM_RIGHT)
})

test('SelectMenu（定宽 96、带图标的触发器贴着窗口右缘）：放不下改成右沿对齐，行首回到 13，选项读得全', async () => {
  const app = await open('./fixtures/select-edge.tsx', { platform: 'macos', colorScheme: 'light', width: 400, height: 400 })
  const trigger = 'id:edge-select-list'
  await app.waitFor(trigger)
  const closed = app.layout(trigger)!
  expect(closed.width).toBe(96)
  await app.press(trigger)
  await app.waitFor('id:edge-select-list-option-en')
  const popup = popupBox(app)
  // 右沿贴着触发器右沿往左展开（左沿已经不齐，不再按图标让出一段），勾离浮层右沿 21
  expect(popup.x + popup.width).toBe(closed.x + closed.width)
  expect(popup.width).toBeGreaterThan(closed.width)
  expect(app.layout('id:edge-select-list-option-en >> text:English (United States)')!.x).toBe(popup.x + 13)
  const mark = app.layout('id:edge-select-list-check-zh')!
  expect(mark.x + mark.width / 2).toBe(closed.x + closed.width - CHECK_CENTER_FROM_RIGHT)
  const text = app.layout('id:edge-select-list-option-en >> text:English (United States)')!
  expect(text.x + text.width).toBeLessThan(app.layout('id:edge-select-list-check-en')!.x - 8)
  await app.keyboard.press('escape')
})

test('SelectMenu（整行字段带前缀、选项很长，登录页租户选择）：浮层与字段同宽，勾离浮层右沿 21，选项从菜单左边排（与「企业：」同一竖线），长选项读得全', async () => {
  const app = await open('./fixtures/select-edge.tsx', { platform: 'macos', colorScheme: 'light', width: 400, height: 400 })
  const trigger = 'id:tenant-select-list'
  await app.waitFor(trigger)
  const closed = app.layout(trigger)!
  await app.press(trigger)
  await app.waitFor('id:tenant-select-list-option-sg')
  expect(popupBox(app)).toEqual({ x: closed.x, width: closed.width })
  const mark = app.layout('id:tenant-select-list-check-lb')!
  expect(mark.x + mark.width / 2).toBe(closed.x + closed.width - CHECK_CENTER_FROM_RIGHT)
  expect(app.layout('id:tenant-select-list-option-sg >> text:Acme 新加坡')!.x).toBe(closed.x + 13)
  expect(app.layout(`${trigger} >> text:企业：`)!.x).toBe(closed.x + 13)
  // 选项不再让出前缀那段，长选项在字段宽里放得下：不截断、读得全（原先让出「企业：」后截断、靠悬停看全文）
  const long = app.layout('id:tenant-select-list-option-lb >> text:Acme 证券香港有限公司客户服务中心')!
  const row = app.layout('id:tenant-select-list-option-lb')!
  expect(long.x + long.width).toBeLessThanOrEqual(row.x + row.width - 24)
  await app.keyboard.press('escape')
})

test('紧凑密度：输入框的值、选择框的值都离外缘 13、关键词搜索的字段名离段左沿 13（field-px 不随密度变），展开后的选项文字在同一竖线（浅 / 深截图）', async () => {
  const app = await open('./fixtures/filter-chip-compact.tsx', { platform: 'macos', colorScheme: 'light', width: 480, height: 480 })
  await app.waitFor('id:compact-select-value')
  const field = app.layout('id:compact-select-field')!
  const value = app.layout('id:compact-select-value')!
  // 选项带状态色：值前面是点列，点离左沿 13，值在点后 6 + 8
  expect(app.layout('id:compact-select-value-dot')!.x).toBe(field.x + 13)
  // 输入框：描边 1 + 左内边距 field-inset 12，值离外缘 13，与选择框的值（描边是阴影、不占布局）同一竖线；紧凑档也不缩（原先随密度 −2，这里是 11）
  expect(app.layout('id:compact-text')!.x).toBe(app.layout('id:compact-text-box')!.x + 13)
  await app.press('id:compact-select-field')
  await app.waitFor('id:compact-select-list-option-pending')
  expect(app.layout('id:compact-select-list-option-pending >> text:待跟进')!.x).toBe(value.x)
  expect(popupBox(app).x).toBe(field.x)
  await app.wait(250)
  await shot(app, '.nsh/shots/select-compact-light.png')
  await app.setColorScheme('dark')
  await app.wait(200)
  await shot(app, '.nsh/shots/select-compact-dark.png')
  await app.keyboard.press('escape')
  await app.waitFor('id:compact-select-list-option-pending', { state: 'gone' })
  await app.setColorScheme('light')
  // 关键词搜索：字段段从搜索框内缘起，字段名离段左沿 field-px 13；弹层贴着段左沿，选项文字对着字段名
  const segment = app.layout('id:filter-search-field')!
  const label = app.layout('id:filter-search-field >> text:客户昵称')!
  expect(label.x).toBe(segment.x + 13)
  await app.press('id:filter-search-field')
  await app.waitFor('id:filter-search-field-select-list-option-phone')
  expect(popupBox(app).x).toBe(segment.x)
  expect(app.layout('id:filter-search-field-select-list-option-nickname >> text:客户昵称')!.x).toBe(label.x)
  await app.keyboard.press('escape')
})

test('DropdownMenu selectLike 开着时状态钮挪了位置（右边的告警位消失）：重新量，右边放不下了就改成右沿对齐、贴着挪过去的按钮', async () => {
  const app = await openValueFixture()
  await app.waitFor('id:moving-value')
  await app.press('id:drop-spacer')
  const before = await openValueMenu(app, 'moving')
  // 告警位还在：按钮离右缘够远，左沿对齐
  expect(before.list.x).toBe(before.trigger.x + 1)
  // 800ms 后告警位消失，按钮贴到右边
  await app.waitUntil(() => app.layout('id:moving')!.x > before.trigger.x)
  const moved = app.layout('id:moving')!
  await app.waitUntil(() => {
    const list = app.layout('id:moving-menu-list')
    return list !== null && list.x + list.width + 1 === moved.x + moved.width
  })
  await closeValueMenu(app, 'moving')
})

test('DropdownMenu selectLike 宽字形：从 Break 切到 12 个 W，按钮宽与值的位置不变；菜单里的 W 项读全、不截断', async () => {
  const app = await openValueFixture()
  const before = await openValueMenu(app, 'wide')
  const long = 'WWWWWWWWWWWW'
  await app.press('id:wide-menu-item-0')
  await app.waitFor('id:wide-menu-list', { state: 'gone' })
  await app.waitUntil(() => app.shows(`id:wide >> text:${long}`))
  expect(app.layout('id:wide')!.width).toBe(before.trigger.width)
  expect(app.layout('id:wide-value')!.x).toBe(before.value.x)
  // 按钮里的 W 是自然宽：再开，菜单里同一项不比它窄
  const natural = app.layout(`id:wide >> text:${long}`)!.width
  await app.press('id:wide')
  await app.waitFor('id:wide-menu-list')
  expectFullLabel(app, 'id:wide-menu-item-0', long, natural)
  await closeValueMenu(app, 'wide')
})

test('DropdownMenu selectLike 字段式按钮（sm、上下箭头、两个短选项）：按钮至少是菜单的宽，浮层与它同宽，勾对着箭头、选项从菜单左边排', async () => {
  const app = await openValueFixture()
  const { trigger, list } = await openValueMenu(app, 'field')
  expect(list.x - 1).toBe(trigger.x)
  expect(list.width + 2).toBe(trigger.width)
  expect(trigger.width).toBeGreaterThanOrEqual(128)
  const arrow = app.layout('id:field-trailing')!
  const check = app.layout('id:field-menu-item-1 >> id:menu-check')!
  expect(check.x + check.width / 2).toBe(arrow.x + arrow.width / 2)
  expect(app.layout('id:field-menu-item-1 >> text:否')!.x).toBe(menuTextX(trigger, false))
  await closeValueMenu(app, 'field')
})

const openPickerWidth = (colorScheme: 'light' | 'dark' = 'light') => open('./fixtures/filter-picker-width.tsx', { platform: 'macos', colorScheme, width: 720, height: 520 })

test('列表侧栏：搜索字段、筛选和排序的浮层均锚定各自入口，选择后仍可按方向排序', async () => {
  const app = await open('./fixtures/filter-sidebar.tsx', { platform: 'macos', colorScheme: 'light', width: 640, height: 480 })
  const search = 'id:filter-search-field'
  const name = 'id:filter-search-field-select-list-option-name'
  await app.waitFor(search)
  await app.press(search)
  await app.waitFor(name)
  expect(app.layout(name)!.x).toBe(app.layout(search)!.x + 13)
  await app.press(name)
  await app.waitFor(name, { state: 'gone' })
  await app.press('id:filter-menu')
  await app.waitFor('id:filter-active-visibility')
  expect(app.layout('id:filter-overview')!.x).toBe(app.layout('id:filter-menu')!.x + 1)
  await app.keyboard.press('escape')
  await app.waitFor('id:filter-overview', { state: 'gone' })
  const sort = 'id:table-sort-trigger'
  const created = 'id:table-sort-list-option-created'
  await app.press(sort)
  await app.waitFor(created)
  expect(app.layout(created)!.x).toBe(app.layout(sort)!.x + 13)
  await app.press(created)
  await app.waitFor('id:table-sort-direction')
  expect(app.layout('id:table-sort-direction')!.x).toBeGreaterThan(app.layout(sort)!.x)
})
const LONG_LINES = [{ label: '香港客服热线（+852 2300 1234）' }, { label: '新加坡客服热线（+65 6123 4567）' }]

/** 进第二步（宽度直接切换，不做过渡：ADR 0020 第 3 条），等 Swap 滑入结束，返回那一步的框 */
async function pickerStep(app: Awaited<ReturnType<typeof openPickerWidth>>, key: string, width: Span) {
  await app.press(`id:filter-field-${key}`)
  await app.waitFor(`id:filter-step-${key}`)
  await app.wait(300)
  const box = app.layout(`id:filter-step-${key}`)!
  expectSpan(box.width, width)
  return box
}

/** 第二步的内容宽夹在 220..320 */
const stepSpan = ({ least, most }: Span): Span => ({ least: Math.min(320, Math.max(220, least)), most: Math.min(320, Math.max(220, most)) })
const SHORTEST = { least: 220, most: 220 }

test('筛选选择器贴窗口右缘（右边只剩 120..302）：第一步、第二步都放不下整宽就改右沿对齐，宽度不收窄，不越出窗口', async () => {
  const lines = stepSpan(await optionSpan(LONG_LINES))
  const app = await openPickerWidth()
  const id = 'id:filter-menu-right'
  await app.waitFor(id)
  const trigger = app.layout(id)!
  const roomRight = 720 - trigger.x - 8
  // 夹具把它放在右边只剩 120..302 的位置：旧写法在这里仍左对齐按整宽展开、越出窗口
  expect(roomRight).toBeGreaterThan(120)
  expect(roomRight).toBeLessThan(302)
  await app.press(id)
  await app.waitFor('id:filter-overview')
  const overview = app.layout('id:filter-overview')!
  expect(overview.width).toBe(300)
  // 浮层外缘 = 内容 + 1 描边：右沿贴着按钮右沿
  expect(overview.x + overview.width + 1).toBe(trigger.x + trigger.width)
  expect(overview.x - 1).toBeGreaterThanOrEqual(8)
  const short = await pickerStep(app, 'valid', SHORTEST)
  expect(short.x + short.width + 1).toBe(trigger.x + trigger.width)
  await app.press('id:filter-step-back')
  await app.waitFor('id:filter-overview')
  const long = await pickerStep(app, 'line', lines)
  expect(long.x + long.width + 1).toBe(trigger.x + trigger.width)
  await app.keyboard.press('escape')
})

test('筛选选择器第二步的树形铺满外框：行底和分隔线不在右边留一条空', async () => {
  const app = await openPickerWidth()
  await app.press('id:filter-menu')
  await app.waitFor('id:filter-overview')
  const step = await pickerStep(app, 'category', { least: 300, most: 300 })
  const tree = app.layout('id:filter-editor-category')!
  expect(tree.x).toBe(step.x)
  expect(tree.width).toBe(step.width)
})

for (const scheme of ['light', 'dark'] as const) {
  test(`筛选选择器第二步按内容定宽：「是 / 否」收到下限 220、长号码按最长选项读得全，返回第一步回到 300，左沿一直贴着筛选按钮（${scheme}）`, async () => {
    // 长选项：按最长选项读得全定宽（内容已在浮层描边里，不多加 2）
    const lines = stepSpan(await optionSpan(LONG_LINES))
    expect(lines.least).toBeGreaterThan(220)
    const app = await openPickerWidth(scheme)
    await app.waitFor('id:filter-menu')
    const trigger = app.layout('id:filter-menu')!
    await app.press('id:filter-menu')
    await app.waitFor('id:filter-overview')
    const overview = app.layout('id:filter-overview')!
    expect(overview.width).toBe(300)
    // 左沿贴着触发器（浮层描边 1 在外）
    expect(overview.x - 1).toBe(trigger.x)
    // 短选项：选项读得全只要 61 + 2、标题行「‹ 是否有效」92，夹到下限 220（原先占满 300）
    const short = await pickerStep(app, 'valid', SHORTEST)
    expect(short.width).toBeLessThan(300)
    expect(short.width).toBeGreaterThanOrEqual(220)
    expect(short.x).toBe(overview.x)
    // 选项文字离浮层左沿 13，读得全
    expect(app.layout('id:filter-editor-valid >> text:是')!.x).toBe(short.x + 12)
    await shot(app, `.nsh/shots/filter-picker-step-short-${scheme}.png`)
    // 返回第一步：回到 300，左沿不动
    await app.press('id:filter-step-back')
    await app.waitFor('id:filter-overview')
    expect(app.layout('id:filter-overview')!.width).toBe(300)
    expect(app.layout('id:filter-overview')!.x).toBe(overview.x)
    // 长选项：左沿仍不动
    const long = await pickerStep(app, 'line', lines)
    expect(long.x).toBe(overview.x)
    const text = app.layout('id:filter-editor-line >> text:新加坡客服热线（+65 6123 4567）')!
    expect(text.x + text.width).toBeLessThanOrEqual(long.x + long.width - 12)
    // 能选多个的：勾选框离浮层左沿 13（第二步内容在浮层 1 描边里面），文字在它后面 24
    expect(app.layout('id:filter-editor-line >> id:menu-box >> nth=0')!.x).toBe(long.x + 12)
    expect(text.x).toBe(long.x + 12 + AFTER_CHECK)
    await shot(app, `.nsh/shots/filter-picker-step-long-${scheme}.png`)
    await app.press('id:filter-step-back')
    await app.waitFor('id:filter-overview')
    // 日期是小表单：仍按 300 起
    await app.waitFor('id:filter-field-created')
    await app.press('id:filter-field-created')
    await app.waitFor('id:filter-step-created')
    await app.wait(400)
    expect(app.layout('id:filter-step-created')!.width).toBeGreaterThanOrEqual(300)
    expect(app.layout('id:filter-step-created')!.x).toBe(overview.x)
    await app.keyboard.press('escape')
  })
}

// 真窗口只能跑本机平台
headlessTest('触控端（iOS 底部面板）的选择：面板不贴触发器（铁规的「浮层左缘贴触发器」不适用），各行选项文字的左内边距一致、都从面板左边排', async () => {
  const app = await open('./fixtures/touch-pickers.tsx', { colorScheme: 'light', platform: 'ios', width: 402, height: 874 })
  await app.press('id:status-trigger')
  await app.waitFor('id:status-list')
  const rows = ['done', 'doing'].map((v) => app.layout(`id:status-list-option-${v}`)!)
  const texts = [app.layout('id:status-list-option-done >> text:已解决')!, app.layout('id:status-list-option-doing >> text:解决中')!]
  // 两行文字离各自行左缘一样远，行左缘也对齐：没有为对齐触发器里的值另加缩进
  expect(rows[0].x).toBe(rows[1].x)
  expect(texts[0].x - rows[0].x).toBe(texts[1].x - rows[1].x)
  expect(texts[0].x - rows[0].x).toBeLessThanOrEqual(16)
})

test('FormRow 行尾的 SelectMenu：浮层左缘贴触发器左缘，选项文字与触发器里的值同一竖线', async () => {
  const app = await openPage('form-group')
  await reveal(app, 'id:form-lang')
  await app.press('id:form-lang')
  await app.waitFor('id:form-lang-select-list-option-en')
  expect(popupBox(app).x).toBe(app.layout('id:form-lang')!.x)
  expectTextAligned(app, 'id:form-lang >> text:简体中文', 'id:form-lang-select-list-option-zh-CN >> text:简体中文')
})

test('DropdownMenu 子菜单：在父菜单旁弹出，第一行比父行低一个行区内缩，选项文字离子菜单左缘 13，勾在行尾', async () => {
  const app = await openPage('dropdown-menu')
  await reveal(app, 'id:example-DropdownMenuSubmenu')
  await app.press('id:example-DropdownMenuSubmenu >> text:视图')
  await app.waitFor('id:view-menu-list')
  await app.press('id:view-menu-item-1')
  await app.waitFor('id:view-menu-item-1-sub-list')
  const parent = app.layout('id:view-menu-item-1')!
  const list = app.layout('id:view-menu-item-1-sub-list')!
  const first = app.layout('id:view-menu-item-1-sub-item-0')!
  // 行区 = 浮层 + 边 1；选项文字离浮层左缘 13
  expect(app.layout('id:view-menu-item-1-sub-item-0 >> text:时间')!.x).toBe(list.x - 1 + 13)
  // NSH 把子菜单内容的顶对齐父行；行区内缩 4 写在内层 View 上（FINDINGS 65），第一行因此比父行低 4
  expect(first.y - parent.y).toBe(4)
  // 子菜单在父菜单旁边，不盖住父行的文字
  expect(list.x).toBeGreaterThanOrEqual(app.layout('id:view-menu-list')!.x + app.layout('id:view-menu-list')!.width)
  const check = app.layout('id:view-menu-item-1-sub-item-0 >> id:menu-check')!
  expect(Math.round(list.x - 1 + list.width + 2 - (check.x + check.width / 2))).toBe(CHECK_CENTER_FROM_RIGHT)
  await app.keyboard.press('escape')
  await app.keyboard.press('escape')
})

test('TitleSelect panel 档（16 号标题）：浮层同样贴触发器左沿，选项从菜单左边排；换成短的数据源后触发器宽不变，浮层位置不动', async () => {
  const app = await openPage('pane-header')
  await reveal(app, 'id:demo-hotline-title')
  const trigger = app.layout('id:demo-hotline-title')!
  await app.press('id:demo-hotline-title')
  await app.waitFor('id:demo-hotline-title-menu-list')
  const list = app.layout('id:demo-hotline-title-menu-list')!
  expect(list.x).toBe(trigger.x + 1)
  expect(app.layout('id:demo-hotline-title-menu-item-0 >> text:香港热线')!.x).toBe(trigger.x + 13)
  // 标题自己也离左缘 13，打开后和选项在同一条竖线上
  expectTextAligned(app, 'id:demo-hotline-title >> text:香港热线', 'id:demo-hotline-title-menu-item-0 >> text:香港热线')
  await app.press('id:demo-hotline-title-menu-item-1')
  await app.waitFor('id:demo-hotline-title >> text:新加坡')
  expect(app.layout('id:demo-hotline-title')!.width).toBe(trigger.width)
  await app.press('id:demo-hotline-title')
  await app.waitFor('id:demo-hotline-title-menu-list')
  expect(app.layout('id:demo-hotline-title-menu-list')!.x).toBe(list.x)
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-hotline-title-menu-list', { state: 'gone' })
})

test('TitleSelect（栏头标题即切换）：浮层左沿贴触发器左沿，选项从菜单左边排，当前项的勾在行尾', async () => {
  const app = await openPage('pane-header')
  await reveal(app, 'id:demo-source-title')
  const trigger = app.layout('id:demo-source-title')!
  await app.press('id:demo-source-title')
  await app.waitFor('id:demo-source-title-menu-list')
  const list = app.layout('id:demo-source-title-menu-list')!
  // 行区 = 浮层左沿 + 边 1
  expect(list.x).toBe(trigger.x + 1)
  expect(app.layout('id:demo-source-title-menu-item-0 >> text:在线留言')!.x).toBe(trigger.x + 13)
  expect(app.layout('id:demo-source-title-menu-item-1 >> text:呼叫留言')!.x).toBe(trigger.x + 13)
  expectTextAligned(app, 'id:demo-source-title >> text:在线留言', 'id:demo-source-title-menu-item-0 >> text:在线留言')
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-source-title-menu-list', { state: 'gone' })
})

test('中西文紧挨的选项按实际绘制宽度留位，最长项不被估宽跳过，选择框和菜单文字仍对齐', async () => {
  const app = await open('./fixtures/menu-mixed-width.tsx', { platform: 'macos', width: 480, height: 520 })
  const sizes = Array.from({ length: 6 }, (_, i) => app.layout(`id:natural-${i}`)!.width)
  for (const [i, width] of sizes.entries()) {
    expect(app.layout(`id:fitted-${i}`)!.width).toBeGreaterThanOrEqual(width)
  }
  expect(app.layout('id:menu-width')!.width).toBeGreaterThanOrEqual(Math.max(...sizes) + ROW_REST)
  const field = app.layout('id:mixed-field')!
  await app.press('id:mixed-list')
  const item = 'id:mixed-list-option-5'
  await app.waitFor(item)
  const option = app.layout(`${item} >> text:第1组第2组第3组第4组`)!
  expect(option.x).toBe(field.x + 13)
  expect(option.width).toBeGreaterThanOrEqual(sizes[5])
  expect(popupBox(app).x).toBe(field.x)
})
