// covers: Skeleton, EmptyState, PanelLoading, RetryRow, LoadMore
import { expect, open, test } from './app'
import { realPlatform } from 'nacre-ui/testing'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('Skeleton：按给的类撑开占位块', async () => {
  const app = await openPage('skeleton')
  await app.waitFor('id:example-SkeletonUsage')
  const line = app.layout('id:demo-skeleton-line')!
  expect(line.width).toBeGreaterThan(200)
  expect(line.height).toBe(10)
})

test('EmptyState：标题、说明、操作；sm 档没有操作', async () => {
  const app = await openPage('empty-state')
  await app.waitFor('id:example-EmptyStateUsage')
  for (const text of ['暂无会话', '新的会话接入后会出现在这里', '暂无客诉记录', '客户提交的客诉会出现在这里']) expect(app.texts()).toContain(text)
  expect(app.enabled('text:刷新')).toBe(true)
  await app.press('id:example-EmptyStateUsage >> text:刷新')
  await app.waitFor('text:已刷新，暂无新会话')
  await app.press('id:example-EmptyStateError >> text:重试')
  await app.waitFor('text:客户资料已载入')
})

test('EmptyState illustration：插画代替图标徽记放在标题上方', async () => {
  const app = await openPage('empty-state')
  await app.waitFor('id:example-EmptyStateIllustration')
  expect(app.shows('id:empty-illustration-illustration')).toBe(true)
  expect(app.shows('id:empty-illustration-icon')).toBe(false)
  const art = app.layout('id:empty-illustration-illustration')!
  const title = app.layout('text:选择一个会话开始')!
  expect(title.y).toBeGreaterThanOrEqual(art.y + art.height + 24)
  await app.scroll('id:gallery-scroll', Math.max(0, app.layout('id:example-EmptyStateIllustration')!.y - 360)).catch(() => {})
  await shotOf(app, '/tmp/loc-sync/gaps/empty-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/gaps/empty-dark.png')
})

test('PanelLoading：挂上 300ms 内骨架透明，之后出现、不写「加载中…」，读屏仍报忙；数据回来后换成空态', async () => {
  const app = await openPage('empty-state', { clock: {} })
  await app.waitFor('id:demo-panel-loaded')
  // macOS 真窗口不支持暂停时钟，只在无头环境精确检查 300ms 边界。
  const headless = !(await realPlatform(app))
  const clock = app.clock!
  if (headless) clock.pause()
  await app.press('id:demo-panel-reload')
  await app.waitFor('id:demo-panel-loading')
  const opacity = () => app.viewStyle('id:demo-panel-loading-skeleton')?.opacity
  if (headless) {
    expect(opacity()).toBe(0)
    await clock.runFor(299)
    expect(opacity()).toBe(0)
    await clock.runFor(1)
    expect(opacity()).toBe(1)
  } else {
    await app.waitUntil(() => opacity() === 1)
  }
  expect(app.count('id:demo-panel-loading-skeleton-row-0')).toBe(1)
  expect(app.shows('text:加载中…')).toBe(false)
  expect(app.accessibility('id:demo-panel-loading')?.busy).toBe(true)
  expect(app.accessibility('id:demo-panel-loading')?.label).toBe('加载中…')
  const skeleton = app.layout('id:demo-panel-loading')!.height
  if (headless) clock.resume()
  await app.waitFor('id:demo-panel-loaded')
  expect(app.shows('id:demo-panel-loading')).toBe(false)
  // 数据到了，下面的东西不跳
  expect(Math.abs(app.layout('id:demo-panel-loaded')!.height - skeleton)).toBeLessThanOrEqual(4)
})

test('PanelLoading shape：detail 缺省 4 行字段，list 缺省 3 行，cards 按 count 画块且比列表行高', async () => {
  const app = await openPage('empty-state')
  await app.waitFor('id:example-PanelLoadingShapes')
  await app.waitUntil(() => app.viewStyle('id:demo-panel-cards-skeleton')?.opacity === 1)
  expect(app.count('id:demo-panel-detail-skeleton-row-3')).toBe(1)
  expect(app.count('id:demo-panel-detail-skeleton-row-4')).toBe(0)
  expect(app.count('id:demo-panel-list-skeleton-row-2')).toBe(1)
  expect(app.count('id:demo-panel-list-skeleton-row-3')).toBe(0)
  expect(app.count('id:demo-panel-cards-skeleton-row-1')).toBe(1)
  expect(app.count('id:demo-panel-cards-skeleton-row-2')).toBe(0)
  expect(app.layout('id:demo-panel-cards-skeleton-row-0')!.height).toBeGreaterThan(app.layout('id:demo-panel-list-skeleton-row-0')!.height)
})

test('EmptyState art：给了类型画插画、不画图标，插画在标题上方；不传 art 仍是图标', async () => {
  const app = await openPage('empty-state')
  await app.waitFor('id:example-EmptyStateArt')
  for (const name of ['pick-chat', 'no-chats', 'no-data', 'no-results', 'error', 'no-access', 'not-found']) {
    expect(app.shows(`id:demo-art-${name}-art`)).toBe(true)
    expect(app.shows(`id:demo-art-${name}-icon`)).toBe(false)
  }
  const art = app.layout('id:demo-art-error-art')!
  const title = app.layout('id:demo-art-error >> text:加载失败')!
  expect(title.y).toBeGreaterThanOrEqual(art.y + art.height)
  expect(app.shows('id:demo-art-off-art')).toBe(false)
  expect(app.shows('id:demo-art-off-icon')).toBe(true)
})

test('RetryRow：重试时按钮报忙，失败行保留原位直到请求完成', async () => {
  const app = await openPage('empty-state')
  const row = 'id:demo-retry-row'
  const button = row + '-retry'
  await app.waitFor(row)
  expect(app.shows(row + ' >> text:加载失败')).toBe(true)
  const before = app.layout(row)!
  await app.press(button)
  expect(app.accessibility(button)?.busy).toBe(true)
  expect(app.layout(row)!.height).toBe(before.height)
  await app.waitFor('text:列表已更新')
  expect(app.shows(row)).toBe(false)
})

test('RetryRow actions：次要操作排在重试左边，不触发重试', async () => {
  const app = await openPage('empty-state')
  const copy = 'id:demo-retry-row >> id:demo-retry-copy'
  await app.waitFor(copy)
  const [action, retry] = [app.layout(copy)!, app.layout('id:demo-retry-row-retry')!]
  expect(action.x + action.width).toBeLessThanOrEqual(retry.x)
  await app.press(copy)
  expect(app.enabled('id:demo-retry-row-retry')).toBe(true)
})

test('RetryRow 不给 onRetry：没有重试按钮，次要操作照样能按；后来能重试了，按钮出现在它右边', async () => {
  const app = await open('./fixtures/retry-row.tsx', { width: 400, height: 200 })
  await app.waitFor('id:row')
  expect(app.shows('id:row-retry')).toBe(false)
  await app.press('id:copy')
  expect(app.texts()).toContain('复制 1 次，重试 0 次')
  await app.press('id:can')
  const [action, retry] = [app.layout('id:copy')!, app.layout('id:row-retry')!]
  expect(action.x + action.width).toBeLessThanOrEqual(retry.x)
  await app.press('id:row-retry')
  expect(app.texts()).toContain('复制 1 次，重试 1 次')
})

test('LoadMore：加载中报忙，失败原位换成重试行，重试成功后追加并恢复按钮', async () => {
  const app = await openPage('empty-state')
  const button = 'id:demo-load-more'
  const failed = 'id:demo-load-more-failed'
  await app.waitFor(button)
  expect(app.shows('text:记录 3')).toBe(true)
  expect(app.shows('text:记录 4')).toBe(false)
  await app.press(button)
  expect(app.accessibility(button)?.busy).toBe(true)
  await app.waitFor(failed)
  expect(app.shows(button)).toBe(false)
  expect(app.shows('text:记录 4')).toBe(false)
  await app.press(failed + '-retry')
  await app.waitFor('text:记录 4')
  expect(app.shows(failed)).toBe(false)
  expect(app.shows(button)).toBe(true)
})

for (const kind of ['keep', 'reset']) {
  test(`LoadMore：只用键盘也能接着重试、接着加载，焦点已经走开就不抢回来（重试时失败标记${kind === 'keep' ? '留着' : '先清掉'}）`, async () => {
    const app = await open('./fixtures/load-more-focus.tsx', { platform: 'macos', width: 400, height: 300, storage: { case: kind } })
    const count = (id: string) => app.texts(`id:${id}`).join('')
    await app.waitFor('id:more')
    await app.keyboard.press('tab')
    await app.keyboard.press('tab')
    await app.keyboard.press('enter')
    // 第一次失败：按钮换成了「重试」，回车接着就是重试
    await app.waitFor('id:more-failed-retry')
    await app.wait(50)
    await app.keyboard.press('enter')
    expect(count('tries')).toBe('2')
    // 第二次成功：换回「加载更多」，回车接着加载
    await app.waitFor('id:more-failed', { state: 'gone' })
    await app.waitUntil(() => app.accessibility('id:more')?.busy === false)
    await app.wait(50)
    await app.keyboard.press('enter')
    expect(count('tries')).toBe('3')
    // 第三次还没回来就走到后面那颗按钮上：失败了也留在那里
    await app.keyboard.press('tab')
    await app.waitFor('id:more-failed-retry')
    await app.wait(50)
    await app.keyboard.press('enter')
    expect([count('tries'), count('away')]).toEqual(['3', '1'])
  })
}
for (const width of [1440, 1280]) test(`Toast：窗口宽 ${width}，不带按钮的宽 356，带按钮的${width < 1440 ? '也是 356' : '按内容加宽、标题一行'}，两张都居中`, async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'en' } }, colorScheme: 'light', platform: 'macos', width, height: 900 })
  await app.waitFor('id:gallery-topbar')
  await app.press('id:gallery-go-toast')
  const settled = async (text: string) => {
    await app.waitFor(`id:toast >> text:${text}`)
    await app.waitUntil(() => app.layout('id:toast')!.y === 61)
    return app.layout('id:toast')!
  }
  await app.press('id:example-ToastTones >> text:Info')
  const plain = await settled('Chat link copied')
  await app.waitFor('id:toast', { state: 'gone' })
  await app.press('id:example-ToastRetry >> text:Send message')
  const wide = await settled('Network error. The message wasn’t sent.')
  expect([plain.width, wide.width === 356]).toEqual([356, width < 1440])
  if (width === 1440) expect([wide.width <= 480, wide.height < 50]).toEqual([true, true])
  expect([plain, wide].map((box) => box.x + box.width / 2)).toEqual([width / 2, width / 2])
})
