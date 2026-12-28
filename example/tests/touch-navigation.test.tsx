// covers: TouchAction, TouchNavigationBar, TouchTabBar, TouchTabBarAction
import { expect, open, test } from 'nsh/test'
import { shotOf } from './shotOf'

test('手机导航文档只列一次，底部选择同步更新顶部标题', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'ios', width: 390, height: 844, colorScheme: 'light' })
  await app.press('id:touch-tab-catalog')
  await app.press('id:touch-category-navigation')
  expect(app.count('id:touch-go-touch-navigation')).toBe(1)
  await app.press('id:touch-go-touch-navigation')
  await app.waitFor('id:example-TouchNavigationUsage')
  await app.press('id:touch-example-me')
  expect(app.accessibility('id:touch-example-me')?.selected).toBe(true)
  expect(app.shows('id:touch-example-title >> text:我的')).toBe(true)
  // tab 栏旁的圆钮：与 tab 栏同一底线、在它右侧不重叠，点按触发自己的操作，不切换目的地
  const tabs = app.layout('id:demo-touch-tabs')!
  const action = app.layout('id:touch-example-search')!
  expect(Math.abs(action.y + action.height - (tabs.y + tabs.height))).toBeLessThanOrEqual(1)
  expect(action.x).toBeGreaterThanOrEqual(tabs.x + tabs.width)
  expect(app.accessibility('id:touch-example-search')?.label).toBe('搜索')
  // 未读数进读屏名
  expect(app.accessibility('id:touch-example-chats')?.label).toBe('会话，3 条未读')
  expect(app.accessibility('id:touch-example-me')?.label).toBe('我的')
  await app.press('id:touch-example-search')
  expect(app.shows('id:touch-example-title >> text:搜索')).toBe(true)
  expect(app.accessibility('id:touch-example-me')?.selected).toBe(true)
})

test('底部导航带圆钮：375 和 320 宽、两到四格都不重叠，每格不小于 44，圆钮靠右', async () => {
  for (const width of [390, 375, 320]) {
    const app = await open('./fixtures/touch-tab-bar.tsx', { platform: 'ios', width, height: 844 })
    for (const n of [2, 3, 4]) {
      const bar = app.layout(`id:bar-${n}`)!
      const action = app.layout(`id:action-${n}`)!
      expect(bar.x).toBeGreaterThanOrEqual(16)
      expect(action.x - (bar.x + bar.width)).toBeGreaterThanOrEqual(4)
      expect(action.x + action.width).toBeLessThanOrEqual(width - 16)
      const cells = Array.from({ length: n }, (_, i) => app.layout(`id:tab-${n}-${i}`)!)
      expect(Math.min(...cells.map((cell) => cell.width))).toBeGreaterThanOrEqual(44)
      cells.slice(1).forEach((cell, i) => expect(cell.x).toBeGreaterThanOrEqual(cells[i].x + cells[i].width))
    }
    // 没有圆钮的胶囊仍居中
    const alone = app.layout('id:bar-alone')!
    expect(Math.abs(alone.x + alone.width / 2 - width / 2)).toBeLessThanOrEqual(1)
  }
})

test('底部导航选中块对着当前格；禁用的格点了不切换', async () => {
  const app = await open('./fixtures/touch-tab-bar.tsx', { platform: 'ios', width: 320, height: 844 })
  const lens = app.layout('id:bar-4-lens')!
  const first = app.layout('id:tab-4-0')!
  expect(Math.abs(lens.width - first.width)).toBeLessThanOrEqual(0.5)
  await app.press('id:tab-4-2')
  expect(app.accessibility('id:tab-4-2')?.selected).toBe(true)
  expect(app.accessibility('id:tab-4-3')?.disabled).toBe(true)
  await app.press('id:tab-4-3').catch(() => {})
  expect(app.accessibility('id:tab-4-2')?.selected).toBe(true)
})

test('底部导航选中块滑到一半时来了未读，停稳后还是原大；减少动态效果时一步到位，不放大', async () => {
  for (const reducedMotion of [false, true]) {
    const app = await open('./fixtures/touch-lens.tsx', { platform: 'android', width: 390, height: 300, reducedMotion })
    const look = async () => {
      await app.press('id:look')
      await app.waitUntil(() => app.texts('id:lens').join('') !== '')
      return app.texts('id:lens').join('')
    }
    await app.press('id:switch')
    if (!reducedMotion) await app.wait(600)
    expect(await look()).toBe('80.00 / 1.00')
  }
})

for (const platform of ['ios', 'android'] as const) {
  test(`手机画廊 ${platform} 从首页打开示例、切换外观并按原路返回`, async () => {
    const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, platform, width: 390, height: 844, colorScheme: 'light' })
    expect(app.accessibility('id:touch-tab-home')?.selected).toBe(true)
    expect(app.layout('id:touch-open-appearance')!.width).toBeGreaterThanOrEqual(48)
    await app.press('id:touch-open-appearance')
    await app.press('id:appearance-palette')
    await app.press('id:palette-whale')
    expect(app.shows('id:appearance-palette >> text:紫')).toBe(true)
    await app.press('id:appearance-density')
    await app.press('id:density-compact')
    expect(app.shows('id:appearance-style >> text:自定义')).toBe(true)
    await app.press('id:appearance-close')
    await app.waitFor('id:touch-appearance', { state: 'gone' })
    await app.scroll('id:touch-home', 700)
    await app.press('id:home-open-mix')
    await app.waitFor('id:example-DonutUsage')
    // 一种图一页：环形图这页里没有别的图
    expect(app.shows('id:example-ColumnChartUsage')).toBe(false)
    await app.back()
    await app.waitFor('id:touch-home')
    await app.press('id:touch-tab-docs')
    await app.press('id:touch-guide-ai')
    await app.waitFor('id:touch-guide-body')
    await app.press('id:touch-more')
    await app.press('id:touch-copy-uri')
    await app.waitUntil(() => app.clipboard() === 'nacre://docs/zh-CN/ai')
    await app.back()
    expect(app.accessibility('id:touch-tab-docs')?.selected).toBe(true)
  })
}

test('手机布局在窄屏的浅深外观保留首页、主题预览和可操作的选择面板', async () => {
  const app = await open('../MobilePreview.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'macos', width: 390, height: 844, colorScheme: 'light' })
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    await app.waitFor('id:touch-home')
    await shotOf(app, `.nsh/shots/touch-home-${scheme}.png`)
    await app.press('id:touch-lab')
    await app.waitFor('id:lab-sample')
    await shotOf(app, `.nsh/shots/touch-lab-${scheme}.png`)
    await app.press('id:lab-mode-layout')
    await shotOf(app, `.nsh/shots/touch-layout-${scheme}.png`)
    await app.press('id:lab-mode-shadow')
    await shotOf(app, `.nsh/shots/touch-shadow-${scheme}.png`)
    await app.press('id:lab-toggle')
    await shotOf(app, `.nsh/shots/touch-expanded-${scheme}.png`)
    await app.press('id:touch-catalog-back')
    await app.press('id:touch-open-appearance')
    await app.waitFor('id:appearance-mode')
    await shotOf(app, `.nsh/shots/touch-appearance-${scheme}.png`)
    await app.press('id:appearance-close')
    await app.waitFor('id:touch-appearance', { state: 'gone' })
    await app.press('id:touch-tab-catalog')
    await shotOf(app, `.nsh/shots/touch-gallery-${scheme}.png`)
    await app.press('id:touch-category-input')
    await app.waitFor('id:touch-category-page-input')
    await shotOf(app, `.nsh/shots/touch-category-input-${scheme}.png`)
    await app.press('id:touch-go-select')
    await app.press('id:example-SelectUsage >> text:简体中文')
    await app.waitFor('id:demo-select-lang-list-cancel')
    await shotOf(app, `.nsh/shots/touch-picker-${scheme}.png`)
    await app.press('id:demo-select-lang-list-cancel')
    await app.press('id:touch-catalog-back')
    await app.press('id:touch-catalog-back')
    await app.press('id:touch-tab-home')
  }
})

test('手机目录是一列分组行，窄屏不换列，开关和说明各自对齐，滚动时保留组件名', async () => {
  const app = await open('../MobilePreview.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'macos', width: 390, height: 844, colorScheme: 'light' })
  await app.press('id:touch-tab-catalog')
  const first = 'id:touch-category-actions'
  const next = 'id:touch-category-input'
  await app.waitFor(first)
  // iOS 设置页式的分组列表：分类竖排、同一左缘、整行至少 48 高，行宽是屏宽减两侧 16
  const input = app.layout(first)!
  expect(app.layout(next)!.x).toBe(input.x)
  expect(app.layout(next)!.y).toBeGreaterThanOrEqual(input.y + input.height)
  expect(input.height).toBeGreaterThanOrEqual(48)
  expect(input.width).toBe(390 - 32)

  await app.setViewport(320, 740)
  await app.waitUntil(() => app.layout(first)!.width === 320 - 32)
  expect(app.layout(first)!.x).toBe(app.layout(next)!.x)
  await app.type('id:touch-catalog-search', 'Switch')
  await app.press('id:touch-go-switch')
  const header = 'id:touch-detail-nav >> text:开关'
  await app.waitFor(header)
  const title = app.layout(header)!
  const bar = app.layout('id:touch-detail-nav')!
  expect(Math.abs(title.x + title.width / 2 - bar.x - bar.width / 2)).toBeLessThanOrEqual(1)
  await app.scroll('id:touch-detail-switch', 500)
  expect(app.layout(header)!.y).toBe(title.y)
  const settings = 'id:example-SwitchSettings >> '
  const label = app.layout(settings + 'text:免打扰')!
  const hint = app.layout(settings + 'text:开启后新消息不弹通知，仍计入未读')!
  const quiet = app.layout(settings + 'label:免打扰')!
  const badge = app.layout(settings + 'label:Dock 角标')!
  expect(hint.x).toBe(label.x)
  expect(hint.y).toBeGreaterThanOrEqual(label.y + label.height)
  expect(quiet.x + quiet.width).toBe(badge.x + badge.width)
  expect(hint.x + hint.width).toBeLessThanOrEqual(quiet.x)
  expect(quiet.height).toBeGreaterThanOrEqual(44)
  await shotOf(app, '.nsh/shots/touch-settings-320-light.png')
  await app.setColorScheme('dark')
  await shotOf(app, '.nsh/shots/touch-settings-320-dark.png')
})

for (const platform of ['ios', 'android', 'macos'] as const) {
  test(`手机目录 ${platform} 能搜索、操作真实示例、返回并保留搜索结果`, async () => {
    const entry = platform === 'macos' ? '../MobilePreview.tsx' : '../App.tsx'
    const app = await open(entry, { host: { params: { lang: 'zh-CN' } }, platform, width: 390, height: 844, colorScheme: 'light' })
    await app.press('id:touch-tab-catalog')
    expect(app.layout('id:touch-category-input')!.height).toBeGreaterThanOrEqual(48)
    await app.press('id:touch-category-input')
    expect(app.shows('id:touch-go-combobox')).toBe(true)
    await app.press('id:touch-go-text-field')
    await app.waitFor('id:touch-detail-text-field')
    await app.back()
    await app.waitFor('id:touch-category-page-input')
    await app.back()
    await app.waitFor('id:touch-catalog-search')
    expect(app.layout('id:touch-catalog-search')!.height).toBeGreaterThanOrEqual(34)
    await app.type('id:touch-catalog-search', 'Button')
    await app.press('id:touch-go-button')
    expect(app.shows('id:example-ButtonSizes >> text:md 44')).toBe(true)
    await app.press('id:example-ButtonUsage >> text:保存')
    expect(app.shows('id:example-ButtonUsage >> text:已保存次数 1')).toBe(true)
    if (platform === 'macos') await shotOf(app, '.nsh/shots/touch-catalog-button.png')
    await app.press('id:example-ButtonUsage-tab')
    await app.waitFor('id:example-ButtonUsage-code')
    expect(app.shows('id:example-ButtonUsage >> text:保存')).toBe(false)
    expect(app.accessibility('id:example-ButtonUsage')!.children.some((node) => node.role === 'button' && node.name === '保存')).toBe(false)
    expect(app.layout('id:example-ButtonUsage-code-copy')!.height).toBeGreaterThanOrEqual(44)
    await app.press('id:example-ButtonUsage-tab')
    await app.waitFor('id:example-ButtonUsage-code', { state: 'gone' })
    expect(app.shows('id:example-ButtonUsage >> text:已保存次数 1')).toBe(true)
    await app.press('id:example-ButtonUsage >> text:保存')
    expect(app.shows('id:example-ButtonUsage >> text:已保存次数 2')).toBe(true)
    await app.back()
    await app.waitFor('id:touch-catalog-search')
    expect(app.value('id:touch-catalog-search')).toBe('Button')
    await app.press('id:touch-catalog-search-clear')
    await app.type('id:touch-catalog-search', 'TouchComboboxSheet')
    await app.press('id:touch-go-combobox')
    await app.press('id:demo-touch-tags')
    await app.press('id:demo-touch-options-option-new')
    await app.press('id:demo-touch-options-cancel')
    await app.waitFor('id:demo-touch-options', { state: 'gone' })
    expect(app.shows('id:demo-touch-tags >> text:新客户')).toBe(false)
    await app.press('id:demo-touch-tags')
    expect(app.accessibility('id:demo-touch-options-option-new')?.role).toBe('checkbox')
    await app.press('id:demo-touch-options-option-new')
    await app.press('id:demo-touch-options-apply')
    await app.waitFor('id:demo-touch-options', { state: 'gone' })
    expect(app.shows('id:demo-touch-tags >> text:新客户')).toBe(true)
    await app.press('id:touch-catalog-back')
    await app.press('id:touch-catalog-search-clear')
    await app.type('id:touch-catalog-search', '选择 Select')
    await app.press('id:touch-go-select')
    await app.press('id:example-SelectUsage >> text:简体中文')
    await app.waitFor('id:demo-select-lang-list-cancel')
    await app.press('id:demo-select-lang-list-option-en')
    await app.waitFor('id:example-SelectUsage >> text:English')
    await app.press('id:touch-catalog-back')
    await app.press('id:touch-catalog-search-clear')
    await app.type('id:touch-catalog-search', 'xyz-no-match')
    await app.waitFor('text:没有匹配的组件')
  }, 45000)
}
