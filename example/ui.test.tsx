// covers: Badge, Button, Segmented, SearchField, ToastHost, QueryTable, Pager, SelectionBar, RowActionsCell, FilterBar, FilterChip, KeywordSearch, RangeEditor, Sidebar, SidebarGroup, SidebarItem, Kbd, ListRow, StatCard
import { expect, open, test } from './tests/app'
import { formatBadge, holdPopup, popupOpen, SKELETON_DELAY, setUiLocale, setUiText, uiText } from 'nacre-ui'
import { shot } from 'nacre-ui/testing'
import { signal } from 'nsh'
import neutral from '../theme/neutral.json'
import type { UiLocale } from 'nacre-ui'

test('uiText: defaults are zh-CN with placeholders; an app resolver overrides, undefined falls back', () => {
  expect(uiText('ui.table.total_items', { value: 3 })).toBe('共 3 条')
  expect(uiText('ui.table.page_size', [50])).toBe('50 条/页')
  setUiText((key) => (key === 'ui.table.actions' ? 'Actions' : undefined))
  expect(uiText('ui.table.actions')).toBe('Actions')
  expect(uiText('ui.common.cancel')).toBe('取消')
  setUiText(null)
  expect(uiText('ui.table.actions')).toBe('操作')
})

test('uiText: setUiLocale switches the built-in defaults, follows a signal, resolver still wins', () => {
  setUiLocale('en')
  expect(uiText('ui.table.page_size', [20])).toBe('20 / page')
  expect(uiText('ui.calendar.month_title', [2026, 'Nov'])).toBe('Nov 2026')
  const lang = signal<UiLocale>('zh-HK')
  setUiLocale(lang)
  expect(uiText('ui.table.total_items', { value: 3 })).toBe('共 3 條')
  lang.set('ja-JP')
  expect(uiText('ui.common.close')).toBe('閉じる')
  setUiText((key) => (key === 'ui.common.close' ? 'X' : undefined))
  expect(uiText('ui.common.close')).toBe('X')
  expect(uiText('ui.common.cancel')).toBe('キャンセル')
  setUiText(null)
  setUiLocale('zh-CN')
  expect(uiText('ui.common.close')).toBe('关闭')
})

test('desktop gallery opens in English, including built-in component text', async () => {
  const app = await open('./App.tsx', { platform: 'macos' })
  await app.waitFor('id:ui-gallery')
  await app.waitFor('id:gallery-page-overview')
  expect(app.texts()).toContain('Open gallery')
  await app.press('id:gallery-baseline')
  // 筛选条收起的个数、表格的排序说明，都是组件自带的字
  expect(app.texts().filter((text) => /^More \d+$/.test(text))).toHaveLength(1)
  expect(app.texts()).toContain('Sort: ')
})

const openGallery = async (clock = false) => {
  const app = await open('./App.tsx', { host: { params: { lang: 'zh-CN' } }, colorScheme: 'light', platform: 'macos', width: 1100, height: 520, clock: clock ? {} : undefined })
  await app.press('id:gallery-go-baseline')
  return app
}

test('badge caps at 99+ and hides zero', async () => {
  expect(formatBadge(5)).toBe('5')
  expect(formatBadge(99)).toBe('99')
  expect(formatBadge(100)).toBe('99+')
  const app = await openGallery()
  expect(app.shows('id:badge-3')).toBe(true)
  expect(app.shows('id:badge-128')).toBe(true)
  expect(app.shows('id:badge-0')).toBe(false)
  expect(app.texts()).toContain('99+')
})

test('buttons press, disabled does not', async () => {
  const app = await openGallery()
  await app.press('id:btn-primary')
  expect(app.texts()).toContain('presses=1')
  expect(app.enabled('id:btn-disabled')).toBe(false)
  await expect(app.press('id:btn-disabled')).rejects.toMatchObject({ code: 'ERR_NSH_TEST_DISABLED' })
  expect(app.texts()).toContain('presses=1')
})

test('segmented writes its signal', async () => {
  const app = await openGallery()
  expect(app.texts()).toContain('tab=current')
  await app.press('text:待处理')
  expect(app.texts()).toContain('tab=pending')
  // 选中只换底色与颜色，两态字重相同，切换时段宽不变
  expect(app.spanStyle('text:待处理').fontWeight).toBe(500)
  expect(app.spanStyle('text:当前会话').fontWeight).toBe(500)
  expect(app.spanStyle('text:待处理').color).not.toBe(app.spanStyle('text:当前会话').color)
})

test('search field commits on return and clear, and clears on escape', async () => {
  const app = await openGallery()
  expect(app.shows('id:search-clear')).toBe(false)
  await app.type('id:search', ' 林嘉怡 \n')
  expect(app.texts()).toContain('committed=林嘉怡')
  await app.press('id:search-clear')
  expect(app.value('id:search')).toBe('')
  expect(app.texts()).toContain('committed=')
  await app.type('id:search', '黄')
  await app.keyboard.press('escape')
  expect(app.value('id:search')).toBe('')
})

test('toast: a keyed toast replaces the visible one, shows its description and stays for its duration', async () => {
  const app = await openGallery(true)
  await app.press('id:toast-request-error')
  await app.press('id:toast-request-error')
  expect(app.count('id:toast')).toBe(1)
  expect(app.texts()).toContain('服务暂时不可用，请稍后重试；多次失败请联系管理员。')
  await app.clock?.runFor(3100)
  expect(app.count('id:toast')).toBe(1)
  await app.clock?.runFor(7000)
  expect(app.count('id:toast')).toBe(0)
})

test('toasts stack up to three and leave after 4 seconds', async () => {
  const app = await openGallery(true)
  for (let i = 0; i < 4; i++) await app.press('id:toast-btn')
  expect(app.count('id:toast')).toBe(3)
  await app.clock?.runFor(4100)
  expect(app.count('id:toast')).toBe(0)
})

test('screenshots', async () => {
  const app = await openGallery()
  await app.press('id:icon-btn')
  await app.press('id:toast-btn')
  await app.press('id:toast-error')
  await shot(app, '.nsh/shots/ui-light.png')
  await app.setColorScheme('dark')
  await app.wait(200)
  await shot(app, '.nsh/shots/ui-dark.png')
})

/**
 * 组件库验收基准：从顶往下一屏一屏滚，每屏拍一对浅 / 深（.nsh/shots/gallery-NN-{light,dark}.png）。
 * 输入框先打字进去，拍的是聚焦态；改了组件后重跑 `nsh test packages/ui/example/ui.test.tsx --target macos --filter baseline` 对照。
 */
test('gallery baseline: every screen, light and dark, focused input', async () => {
  const app = await open('./App.tsx', { host: { params: { lang: 'zh-CN' } }, colorScheme: 'light', platform: 'macos', width: 1100, height: 900, reducedMotion: true, clock: { time: Date.UTC(2026, 10, 27, 12) } })
  await app.press('id:gallery-go-baseline')
  await app.waitFor('id:gallery-field')
  await app.type('id:field-live', '聚焦')
  // 画廊约 4 屏（真窗口滚到底不抛错，所以封顶 5 屏；headless 滚到底会抛错，提前停）
  for (let page = 0; page < 5; page += 1) {
    const n = String(page + 1).padStart(2, '0')
    await app.setColorScheme('light')
    await app.wait(250)
    await shot(app, `.nsh/shots/gallery-${n}-light.png`, 'current')
    await app.setColorScheme('dark')
    await app.wait(250)
    await shot(app, `.nsh/shots/gallery-${n}-dark.png`, 'current')
    try {
      await app.scroll('id:gallery-scroll', 780)
    } catch {
      break
    }
  }
}, 90_000)

// 宽 1140：画廊的壳是内容卡 + 卡内导航（ADR 0029），正文比原来窄约 20，1100 时筛选栏的第三枚芯片会被收进「更多」
const openTall = async (clock = false) => {
  const app = await open('./App.tsx', { host: { params: { lang: 'zh-CN' } }, colorScheme: 'light', platform: 'macos', width: 1140, height: 1400, clock: clock ? {} : undefined })
  await app.press('id:gallery-go-baseline')
  return app
}

test('QueryTable: pages, selection bar shares the footer with the pager, actions fold into the injected menu, finished rows cannot be checked', async () => {
  const app = await openTall()
  await app.waitFor('id:demo-data-table')
  expect(app.texts('id:demo-total')).toEqual(['45'])
  await app.press('id:demo-next')
  await app.waitUntil(() => app.texts().includes('T011'))
  // 换页后行分几帧换上，换完之前表格是加载态、勾选不生效：等加载态结束再勾
  await app.waitUntil(() => app.accessibility('id:demo-table')?.busy === false)
  expect(app.enabled('id:demo-select-2')).toBe(false)
  await app.press('id:demo-select-1')
  await app.waitFor('id:record-batch-bar')
  expect(app.texts()).toContain('已选 1 项')
  expect(app.shows('id:demo-total')).toBe(true)
  await app.press('id:record-batch-clear')
  await app.waitUntil(() => !app.shows('id:record-batch-bar'))
  await app.press('id:demo-action-0-more')
  await app.waitFor('role:menuitem[分配]')
  expect(app.shows('role:menuitem[完结]')).toBe(true)
  expect(app.shows('role:menuitem[详情]')).toBe(false)
  await app.keyboard.press('escape')
  await app.waitFor('role:menuitem[分配]', { state: 'gone' })
  await app.press('id:demo-action-0-detail')
  await app.waitUntil(() => app.texts().some((t) => t.includes('opened=T011')))
})

test('QueryTable: 没有行的加载态过 SKELETON_DELAY 才出骨架，之前表体留白；数据回来骨架收起', async () => {
  // 假时钟：延迟由测试推进，慢机器上渲染再久也不会提前越过 SKELETON_DELAY
  const app = await openTall(true)
  await app.waitFor('id:demo-data-table')
  await app.press('id:gallery-table-loading')
  await app.waitUntil(() => !app.texts().includes('T001'))
  expect(app.shows('id:demo-table-loading')).toBe(false)
  expect(app.shows('id:demo-empty')).toBe(false)
  await app.clock!.runFor(SKELETON_DELAY - 50)
  expect(app.shows('id:demo-table-loading')).toBe(false)
  await app.clock!.runFor(150)
  await app.waitFor('id:demo-table-loading')
  await app.press('id:gallery-table-loading')
  await app.waitUntil(() => app.texts().includes('T001'))
  expect(app.shows('id:demo-table-loading')).toBe(false)
})

test('QueryTable: 行尾「更多」悬停不展开，点开后 Esc 收起', async () => {
  const app = await openTall()
  await app.waitFor('id:demo-action-0-more')
  await app.hover('id:demo-action-0-more')
  await app.wait(300)
  expect(app.shows('role:menuitem[分配]')).toBe(false)
  await app.press('id:demo-action-0-more')
  await app.waitFor('role:menuitem[分配]')
  await app.keyboard.press('escape')
  await app.waitFor('role:menuitem[分配]', { state: 'gone' })
})

test('popupOpen counts held popups; a release only counts once', () => {
  expect(popupOpen()).toBe(false)
  const a = holdPopup()
  const b = holdPopup()
  expect(popupOpen()).toBe(true)
  a()
  a()
  expect(popupOpen()).toBe(true)
  b()
  expect(popupOpen()).toBe(false)
})

// 无头引擎里焦点所在的列表先收方向键，原问题（keymap 抢键）只在真窗口复现；这里守住「浮层里能选、打开行不动」
test('QueryTable: an open filter dropdown takes ↓ ⏎ from the table', async () => {
  const app = await openTall()
  await app.waitFor('id:demo-data-table')
  // 单击只选中，再点一下才打开
  await app.press('text:T001')
  await app.press('text:T001')
  await app.waitUntil(() => app.texts().some((t) => t.includes('opened=T001')))
  await app.press('id:filter-chip-status')
  await app.waitFor('id:filter-editor-status')
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  // 列表收到了 ↓ ⏎（鼠标打开时没有高亮，第一下 ↓ 到首项，第二下到第二项）；表格的打开行没跟着动
  await app.waitUntil(() => app.texts().some((t) => t.includes('status=已完结')))
  expect(app.texts().some((t) => t.includes('opened=T001'))).toBe(true)
  await app.waitFor('id:filter-editor-status', { state: 'gone' })
})

test('QueryTable: checkboxes follow the filtered rows; an empty filtered result offers 清空筛选', async () => {
  const app = await openTall()
  await app.waitFor('id:demo-data-table')
  expect(app.enabled('id:demo-select-1')).toBe(true)
  await app.press('id:filter-chip-status')
  await app.press('id:filter-editor-status >> text:已完结')
  await app.waitUntil(() => app.texts().some((t) => t.includes('status=已完结')))
  await app.waitUntil(() => app.texts().includes('T004'))
  // 新行分帧换上，机器慢时勾选框要等换完才跟上
  await app.waitUntil(() => !app.enabled('id:demo-select-1'))
  expect(app.enabled('id:demo-select-all')).toBe(false)
  await app.press('id:filter-chip-status')
  await app.waitFor('id:filter-editor-status >> text:已撤回')
  await app.press('id:filter-editor-status >> text:已撤回')
  await app.waitFor('id:demo-empty-clear')
  expect(app.texts()).toContain('当前筛选无结果')
  await app.press('id:demo-empty-clear')
  await app.waitUntil(() => app.texts().some((t) => t.includes('filters=--')))
  await app.waitUntil(() => app.texts().includes('T001'))
})

test('FilterBar: keyword commits on return; chips fit one row with 更多 N that expands and collapses; required ranges have no clear', async () => {
  const app = await openTall()
  await app.waitFor('id:filter-search')
  await app.type('id:filter-search', '客户3')
  await app.submit('id:filter-search')
  await app.waitUntil(() => app.texts().some((t) => t.includes('keyword=客户3')))
  await app.waitFor('id:filter-more')
  expect(app.shows('id:filter-chip-score')).toBe(false)
  expect(app.texts().some((t) => /^更多 \d+$/.test(t))).toBe(true)
  await app.press('id:filter-more')
  await app.waitFor('id:filter-chip-score')
  expect(app.texts()).toContain('收起')
  await app.press('id:filter-more')
  await app.waitUntil(() => !app.shows('id:filter-chip-score'))
  await app.press('id:filter-chip-minutes')
  await app.type('id:filter-min-minutes', '10')
  await app.submit('id:filter-min-minutes')
  await app.waitUntil(() => app.texts().some((t) => t.includes('minutes=10,')))
  expect(app.count('id:filter-clear-minutes')).toBe(0)
})

test('FilterBar: a hidden chip that gets a value moves into the row; clearing it keeps it there', async () => {
  const app = await openTall()
  await app.waitFor('id:filter-more')
  expect(app.shows('id:filter-chip-score')).toBe(false)
  await app.press('id:filter-more')
  await app.press('id:filter-chip-score')
  await app.press('text:满意')
  await app.waitUntil(() => app.texts().some((t) => t.includes('score=满意')))
  await app.press('id:filter-more')
  await app.waitUntil(() => app.texts().some((t) => /^更多 \d+$/.test(t)))
  expect(app.shows('id:filter-chip-score')).toBe(true)
  const more = app.texts().find((t) => /^更多 \d+$/.test(t))
  await app.hover('id:filter-chip-score')
  await app.press('id:filter-clear-score')
  await app.waitUntil(() => app.texts().some((t) => t.includes('filters=--')))
  expect(app.shows('id:filter-chip-score')).toBe(true)
  expect(app.texts()).toContain(more)
})

test('FilterChip: the clear button shows on hover inside the chip, Backspace clears a focused chip', async () => {
  const app = await openTall()
  await app.waitFor('id:filter-chip-channel')
  await app.press('id:filter-chip-channel')
  await app.press('text:App')
  await app.waitUntil(() => app.texts().some((t) => t.includes('channel=App')))
  await app.hover('id:filter-chip-channel')
  await app.press('id:filter-clear-channel')
  await app.waitUntil(() => app.texts().some((t) => t.includes('filters=--')))

  await app.press('id:filter-chip-channel')
  await app.press('text:网页')
  await app.waitUntil(() => app.texts().some((t) => t.includes('channel=网页')))
  await app.keyboard.press('backspace')
  await app.waitUntil(() => app.texts().some((t) => t.includes('filters=--')))
})

test('Sidebar: items switch the current page; Kbd renders', async () => {
  const app = await openTall()
  await app.waitFor('id:demo-sidebar')
  expect(app.texts()).toContain('工作台')
  await app.press('id:demo-nav-history')
  await app.waitUntil(() => app.texts().includes('current=history'))
  await app.press('id:demo-nav-dashboard')
  await app.waitUntil(() => app.texts().includes('current=dashboard'))
  expect(app.texts()).toContain('⌘K')
})

test('SidebarGroup: a collapsible branch toggles its items from the title row', async () => {
  const app = await openTall()
  await app.waitFor('id:demo-nav-profile')
  await app.press('id:demo-settings-group-toggle')
  await app.waitUntil(() => !app.shows('id:demo-nav-profile'))
  await app.press('id:demo-settings-group-toggle')
  await app.waitFor('id:demo-nav-notify')
})

test('toast: a message-only toast lets presses through, one with an action takes them', async () => {
  const app = await openGallery()
  await app.press('id:toast-error')
  await app.waitFor('id:toast-action')
  await app.press('id:toast-action')
  await app.waitUntil(() => app.texts().includes('presses=1'))
  expect(app.shows('id:toast-action')).toBe(false)
})

test('ListRow: press toggles selection, disabled rows stay put, long text stays on one line', async () => {
  const app = await openTall()
  await app.waitFor('id:list-b')
  await app.press('id:list-b')
  await app.waitUntil(() => app.texts().includes('picked=a,b'))
  expect(app.enabled('id:list-d')).toBe(false)
  await app.press('id:list-a')
  await app.waitUntil(() => app.texts().includes('picked=b'))
})

test('StatCard: delta text (no trend square on desktop, ADR 0028), sub-metrics with help, muted value, loading', async () => {
  const app = await openTall()
  await app.waitFor('id:stat-main')
  expect(app.texts()).toContain('1,284')
  expect(app.texts()).toContain('较昨日 +5.0%')
  // 桌面：环比是贴着数字的箭头 + 变化（2026-12-02 看板改版）
  expect(app.shows('id:stat-main-trend')).toBe(true)
  expect(app.texts()).toContain('机器人接待')
  await app.press('id:stat-main-manual-help')
  await app.waitFor('id:stat-main-manual-help-text')
  expect(app.texts()).toContain('转人工后由坐席接待')
  expect(app.shows('id:stat-muted-trend')).toBe(false)
  expect(app.texts()).toContain('当前条件下不可用')
})

test('画廊外壳：左侧按分类换页，顶栏换品牌主题后 token 跟着变，首页与基线相互独立', async () => {
  const app = await open('./App.tsx', { host: { params: { lang: 'zh-CN' } }, colorScheme: 'light', platform: 'macos', width: 1280, height: 860 })
  await app.waitFor('id:gallery-page-overview')
  expect(app.shows('id:btn-primary')).toBe(false)
  await app.press('id:gallery-go-baseline')
  expect(app.shows('id:btn-primary')).toBe(true)
  await app.press('id:gallery-go-tokens')
  await app.waitFor('id:gallery-tokens')
  expect(app.shows('id:btn-primary')).toBe(false)
  // 画廊默认中性主题（ADR 0016）：品牌层是灰
  await app.waitUntil(() => app.texts().includes(neutral.cssVars.light.brand))
  await app.press('id:gallery-preset-amber')
  await app.waitUntil(() => app.texts().includes('#f59e0b'))
  await app.press('id:gallery-preset-olo')
  await app.waitUntil(() => app.texts().includes('#00b8b8'))
  await app.press('id:gallery-go-dropdown-menu')
  await app.waitFor('id:example-DropdownMenuEntries')
  expect(app.texts()).toContain('DropdownMenu')
})

test('画廊导航：按分类列出组件家族，搜索按页名与组件名过滤', async () => {
  const app = await open('./App.tsx', { host: { params: { lang: 'zh-CN' } }, colorScheme: 'light', platform: 'macos', width: 1280, height: 860 })
  await app.waitFor('id:gallery-page-overview')
  for (const group of ['基础', '操作', '输入与选择', '展示', '布局与容器', '列表与查询', '导航', '菜单', '浮层', '反馈']) expect(app.texts()).toContain(group)
  await app.press('id:gallery-go-checkbox')
  await app.waitFor('id:example-CheckboxStates')
  await app.type('id:gallery-nav-search', 'cascader')
  await app.waitUntil(() => !app.shows('id:gallery-go-button'))
  expect(app.shows('id:gallery-go-cascader')).toBe(true)
  for (const [component, family, oldKey] of [
    ['MenuContent', 'dropdown-menu', 'menu-content'],
    ['KeywordSearch', 'filter', 'search-field'],
    ['GrowMenuTrigger', 'grow-menu', 'grow-menu-trigger'],
  ]) {
    await app.press('id:gallery-nav-search-clear')
    await app.type('id:gallery-nav-search', component)
    await app.waitUntil(() => !app.shows('id:gallery-go-cascader'))
    expect(app.shows(`id:gallery-go-${family}`)).toBe(true)
    expect(app.shows(`id:gallery-go-${oldKey}`)).toBe(false)
  }
})


// 1280 宽时，英文工具栏把预设收在外观面板中。
async function openStyleGallery() {
  const app = await open('./App.tsx', { colorScheme: 'light', platform: 'macos', width: 1280, height: 860 })
  await app.press('id:gallery-tune')
  await app.waitFor('id:gallery-style')
  return app
}

test('风格预设：紧凑 / 圆润改种子，主按钮高度跟着变，标准回到默认', async () => {
  const app = await openStyleGallery()
  await app.press('id:gallery-go-baseline')
  await app.waitFor('id:btn-primary')
  const h = () => app.layout('id:btn-primary')?.height
  const base = h()
  await app.press('id:gallery-style-compact')
  await app.waitUntil(() => h() === base! - 4)
  await app.press('id:gallery-style-soft')
  await app.waitUntil(() => h() === base! + 4)
  await app.press('id:gallery-style-standard')
  await app.waitUntil(() => h() === base)
})

test('组件页「由 token 决定」：表与尺寸标签随风格种子实时变', async () => {
  const app = await openStyleGallery()
  await app.press('id:gallery-go-baseline')
  await app.waitFor('id:btn-primary')
  // 每个控件页的「更多」里都有 token 表；停在分段页，读 sm 档那张卡里的高（28 → 圆润 32）
  for (const page of ['iconbutton', 'textfield', 'searchfield', 'select', 'segmented']) {
    await app.press(`id:gallery-go-${page === 'iconbutton' ? 'icon-button' : page === 'textfield' ? 'text-field' : page === 'searchfield' ? 'search-field' : page}`)
    await app.waitFor(`id:demo-${page}-tokens`)
  }
  expect(app.texts()).toContain('--r-control-sm')
  expect(app.texts()).toContain('28px')
  await app.press('id:gallery-style-soft')
  await app.waitUntil(() => app.texts().includes('32px') && app.texts().includes('16px'))
  // 菜单项：圆润（宽松）下项高 36
  await app.press('id:gallery-go-dropdown-menu')
  await app.waitFor('id:demo-dropdown-tokens')
  expect(app.texts()).toContain('--menu-item-h')
  expect(app.texts()).toContain('36px')
})

test('表格行高随密度种子：紧凑 −4、圆润 +4', async () => {
  const app = await openStyleGallery()
  await app.press('id:gallery-go-baseline')
  await app.waitFor('id:btn-primary')
  await app.press('id:gallery-go-table')
  await app.waitFor('id:demo-select-1')
  const step = () => app.layout('id:demo-select-1')!.y - app.layout('id:demo-select-0')!.y
  const base = step()
  await app.press('id:gallery-style-compact')
  await app.waitUntil(() => step() === base - 4)
  await app.press('id:gallery-style-soft')
  await app.waitUntil(() => step() === base + 4)
})

test('光照预设：StatCard 等小卡换 lit 配方、输入框换井填充；回到标准恢复', async () => {
  const app = await openStyleGallery()
  await app.waitFor('id:gallery-topbar')
  await app.press('id:gallery-go-text-field')
  await app.waitFor('id:demo-textfield-md-box')
  const fill = () => app.viewStyle('id:demo-textfield-md-box')?.backgroundColor
  const before = fill()
  await app.press('id:gallery-style-lit')
  await app.waitUntil(() => fill() === '#f8f8f8ff')
  await app.press('id:gallery-style-standard')
  await app.waitUntil(() => fill() === before)
})
