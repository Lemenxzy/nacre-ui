import { expect, open, test } from 'nsh/test'
import { pressTouchCategory } from './gallery'
import { shotOf } from './shotOf'

for (const platform of ['ios', 'android'] as const) {
  test(`手机 ${platform} 表单选项整行可点，分段切换与滑条拖动生效`, async () => {
    const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, platform, width: 320, height: 740 })
    await app.press('id:touch-tab-catalog')
    await app.press('id:touch-category-input')
    await app.press('id:touch-go-checkbox')
    const check = 'id:example-CheckboxStates >> label:只有框 没勾'
    const row = 'id:example-CheckboxUsage >> label:同时通知协作人'
    // 勾选框手机可见 22 的圆，四周 hitSlop 11 补到 44 的点击区
    expect(app.layout(check)!.width).toBe(22)
    expect(app.layout(check)!.height).toBe(22)
    expect(app.layout(row)!.height).toBeGreaterThanOrEqual(44)
    await app.press(check)
    expect(app.accessibility(check)?.checked).toBe('true')
    await app.back()
    await app.press('id:touch-go-segmented')
    const week = 'id:example-SegmentedUsage >> label:本周'
    // iOS 分段：轨道 32、选项可见 28，点击区由 hitSlop 上下各补 8 到 44
    expect(app.layout(week)!.height).toBe(28)
    await app.press(week)
    expect(app.accessibility(week)?.checked).toBe('true')
    await app.back()
    await app.press('id:touch-go-slider')
    await app.waitFor('id:example-SliderUsage')
    await app.drag('label:进度', { x: 60, y: 0 })
    await app.waitUntil(() => !app.texts().includes('40'))
  })
}

test('可删除标签的选择区和删除区独立，点删除保留其他标签', async () => {
  const app = await open('../MobilePreview.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'macos', width: 320, height: 740 })
  await app.press('id:touch-tab-catalog')
  await app.press('id:touch-category-visual')
  await app.press('id:touch-go-tag')
  const label = 'id:tag-pick-VIP'
  const remove = 'id:tag-pick-VIP-remove'
  await app.waitFor(remove)
  const body = app.layout(label)!
  const end = app.layout(remove)!
  // 默认触控主题下，可操作标签为 32pt 高的胶囊。标签上下各补 6pt，20pt 删除钮四周各补 12pt，点击区均为 44pt。
  expect(body.height).toBe(32)
  expect(body.width).toBeGreaterThanOrEqual(32)
  expect(end.width).toBe(20)
  expect(end.height).toBe(20)
  expect(body.x + body.width).toBeLessThanOrEqual(end.x)
  const neighbor = 'id:tag-pick-投诉倾向'
  const next = app.layout(neighbor)!
  await app.press(label)
  expect(app.accessibility(label)?.selected).toBe(true)
  // 相邻标签不挪位；真窗口里按下后页面可能有 0.5pt 的亚像素滚动，按 1pt 容差判断
  expect(Math.abs(app.layout(neighbor)!.x - next.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(app.layout(neighbor)!.y - next.y)).toBeLessThanOrEqual(1)
  await app.press(label)
  await app.press(remove)
  await app.waitFor(label, { state: 'gone' })
  expect(app.accessibility('id:tag-pick-需回电')?.selected).toBe(true)
})

for (const [width, colorScheme] of [[320, 'light'], [390, 'dark']] as const) {
  test(`手机 ${width}pt 通知左右有边距，重试与关闭各自可点`, async () => {
    const app = await open('../MobilePreview.tsx', { host: { params: { lang: 'zh-CN' } }, platform: 'macos', width, height: 740, colorScheme })
    await app.setViewport(width, 740)
    await app.press('id:touch-tab-catalog')
    await pressTouchCategory(app, 'feedback')
    await app.press('id:touch-go-toast')
    await app.press('id:example-ToastRetry >> text:发送消息')
    await app.waitFor('id:toast-action')
    const card = app.layout('id:toast')!
    expect(card.x).toBeGreaterThanOrEqual(15)
    expect(card.x + card.width).toBeLessThanOrEqual(width - 15)
    expect(card.width).toBeGreaterThanOrEqual(width - 40)
    const message = app.layout('id:toast >> text:网络异常，消息未发出')!
    const retry = app.layout('id:toast-action')!
    const close = app.layout('id:toast-close')!
    expect(retry.y).toBeGreaterThanOrEqual(message.y + message.height)
    // 重试是 sm 按钮：可见 36（iOS 中号按钮），点击区由 touchHitSlop 上下各补 4 到 44（布局量不到 hitSlop）
    expect(retry.height).toBe(36)
    expect(close.width).toBeGreaterThanOrEqual(44)
    await shotOf(app, `.nsh/shots/touch-toast-${width}-${colorScheme}.png`)
    await app.press('id:toast-action')
    await app.waitFor('text:已尝试 2 次')
    await app.waitUntil(() => app.count('id:toast') === 1)
    await app.press('id:toast-close')
    await app.waitFor('id:toast', { state: 'gone' })
  })
}
