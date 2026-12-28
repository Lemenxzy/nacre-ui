import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'
import { pressTouchCategory } from './gallery'
import { shotOf } from './shotOf'

function inside(app: App, container: string, selector: string) {
  const bounds = app.layout(`id:${container}`)!
  const child = app.layout(selector)!
  expect(child.width).toBeGreaterThan(0)
  expect(child.x).toBeGreaterThanOrEqual(bounds.x - 1)
  expect(child.x + child.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1)
  expect(child.y).toBeGreaterThanOrEqual(bounds.y - 1)
  expect(child.y + child.height).toBeLessThanOrEqual(bounds.y + bounds.height + 1)
}

for (const [width, scheme] of [[320, 'light'], [390, 'dark']] as const) {
  test(`手机示例在 ${width}pt 保留完整的消息、引用和发送操作`, async () => {
    const app = await open('../MobilePreview.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'macos', width, height: 780, colorScheme: scheme })
    await app.press('id:touch-tab-catalog')
    await pressTouchCategory(app, 'chat')
    await app.press('id:touch-go-chat-message')
    await app.waitFor('id:demo-chat-out-2')
    inside(app, 'example-ChatMessageUsage', 'id:demo-chat')
    inside(app, 'demo-chat', 'id:demo-chat-in-1 >> text:那中签率大概多少？')
    inside(app, 'demo-chat', 'id:demo-chat-out-1 >> text:中签结果一般在上市前一个交易日晚上公布')
    inside(app, 'demo-chat', 'id:demo-chat-out-1-status')
    const status = app.layout('id:demo-chat-out-1-status')!
    const bubble = app.layout('id:demo-chat-out-1-bubble')!
    const sender = app.layout('id:demo-chat-out-1-bubble-header >> text:我')!
    expect(Math.abs(sender.x + sender.width - (bubble.x + bubble.width))).toBeLessThanOrEqual(0.5)
    expect(Math.abs(app.layout('id:demo-chat-in-1-author')!.x - app.layout('id:demo-chat-in-1-bubble')!.x)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(bubble.x - status.x - status.width - 6)).toBeLessThanOrEqual(1)
    const top = app.layout('id:demo-chat')!.y
    await app.scroll('id:touch-detail-chat-message', top - 100)
    const lastMessage = 'id:demo-chat-out-2 >> text:稍后我把链接发给您'
    inside(app, 'demo-chat', lastMessage)
    inside(app, 'phone-preview-ChatMessageUsage', lastMessage)
    // 组头在组首气泡外上方：我方写「时间 我」；消息流只按日期插胶囊，组内其余气泡不写时间
    expect(app.shows('id:demo-chat-out-1-bubble-header >> text:我')).toBe(true)
    expect(app.shows('id:demo-chat-date')).toBe(true)
    expect(app.shows('id:demo-chat-in-1-bubble-header >> id:demo-chat-group-time')).toBe(true)
    expect(app.shows('id:demo-chat-in-2-bubble-header')).toBe(false)
    await shotOf(app, `.nsh/shots/touch-chat-fit-${width}-${scheme}.png`)
    await app.longPress('id:demo-chat-in-2')
    await app.press('id:touch-menu >> text:回复')
    await app.waitFor('id:demo-chat-quoting')
    await app.press('id:demo-chat-quoting-dismiss')
    await app.waitFor('id:demo-chat-quoting', { state: 'gone' })
    // 重试钮和别的状态一样占 20，换状态不挪字；44 的点击区由 hitSlop 补（nsh/test 量不到 hitSlop）
    expect(app.layout('id:demo-delivery-failed-md')!.width).toBe(app.layout('id:demo-delivery-sent-md')!.width)
    // inline 切换钮可见只有一行字高（不撑高消息），44 的点击区由 hitSlop 补（nsh/test 量不到 hitSlop）
    expect(app.layout('id:demo-collapsible-toggle')!.height).toBeLessThan(44)
    await app.press('id:demo-collapsible-toggle')
    expect(app.accessibility('id:demo-collapsible-toggle')?.expanded).toBe(true)
    await app.back()
    await app.press('id:touch-go-composer')
    await app.waitFor('id:demo-composer')
    inside(app, 'example-ComposerEditorUsage', 'id:demo-composer-send')
    await app.type('id:demo-composer-input', '回访')
    await app.press('id:demo-composer-send')
    expect(app.value('id:demo-composer-input')).toBe('')
  })
}

test('窄屏里两张媒体缩略图换行，手机目录不列桌面专属的命令面板', async () => {
  // 手动时钟会在每一步完成原生导航动画，点按落在已经推入的详情页。
  const app = await open('../MobilePreview.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'macos', width: 320, height: 740, colorScheme: 'light', clock: {} })
  await app.press('id:touch-tab-catalog')
  await app.press('id:touch-category-visual')
  await app.press('id:touch-go-media-button')
  await app.waitFor('id:media-usage-video')
  inside(app, 'phone-preview-MediaButtonUsage', 'id:media-usage-image')
  inside(app, 'phone-preview-MediaButtonUsage', 'id:media-usage-video')
  const image = app.layout('id:media-usage-image')!
  expect(app.layout('id:media-usage-video')!.y).toBeGreaterThanOrEqual(image.y + image.height)
  await app.press('id:media-usage-video')
  await app.waitFor('text:已打开：视频')
  await app.back()
  await app.back()
  await app.scroll('id:touch-catalog-list', 220)
  await app.press('id:touch-category-overlays')
  await app.waitFor('id:touch-category-page-overlays')
  expect(app.shows('id:touch-go-dialog')).toBe(true)
  expect(app.shows('id:touch-go-dropdown-menu')).toBe(false)
  await app.back()
  await app.press('id:touch-category-menus')
  await app.waitFor('id:touch-category-page-menus')
  expect(app.shows('id:touch-go-dropdown-menu')).toBe(true)
  expect(app.shows('id:touch-go-grow-menu')).toBe(false)
})

test('手机端 ChatCollapsibleMessage 的「展开全文」与正文左边对齐', async () => {
  const app = await open('../MobilePreview.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'macos', width: 390, height: 844 })
  await app.press('id:touch-tab-catalog')
  await pressTouchCategory(app, 'chat')
  await app.press('id:touch-go-chat-message')
  await app.waitFor('id:demo-collapsible-toggle')
  const body = app.layout('id:demo-collapsible')!
  const label = app.layout('id:demo-collapsible-toggle >> text:展开全文')!
  expect(Math.abs(label.x - body.x)).toBeLessThanOrEqual(1)
  // 收起钮可见只有一行字高，点击区由 hitSlop 补到 44：文字与正文同一左缘，按钮不把消息撑高
  expect(app.layout('id:demo-collapsible-toggle')!.height).toBeLessThan(44)
})
