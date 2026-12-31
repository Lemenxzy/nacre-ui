import { expect, open, test } from './app'
import { shotOf } from './shotOf'

const openFooter = (width = 1000) => open('./fixtures/table-footer.tsx', { platform: 'macos', width, height: 640, clock: {} })
type App = Awaited<ReturnType<typeof openFooter>>
const text = (app: App, id: string) => app.texts(`id:${id}`).join('')

test('计数：没加载完写「已加载 / 总数」，加载完写「共 N 条」，不知道总数写「N+」，空表不写', async () => {
  const app = await openFooter()
  await app.waitFor('id:more-loaded')
  expect(text(app, 'more-loaded')).toBe('200 / 450')
  expect(app.accessibility('id:more-loaded')?.label).toMatch(/^已加载 200 条，共 450 条，更新于 \d{2}:\d{2}:\d{2}$/)
  await app.press('id:set-unknown')
  await app.waitUntil(() => text(app, 'more-loaded') === '200+')
  await app.press('id:set-finish')
  await app.waitUntil(() => text(app, 'more-loaded') === '共 450 条')
  await app.press('id:set-empty')
  await app.waitFor('id:more-loaded', { state: 'gone' })
  expect(app.layout('id:more-load-more')?.height).toBe(28)
})

test('count={false}：不写条数，平时整条不出；追加失败、更新失败、勾选时照常出来', async () => {
  const app = await openFooter()
  await app.waitFor('id:more-loaded')
  await app.press('id:set-finish')
  await app.press('id:set-uncounted')
  await app.waitFor('id:more-load-more', { state: 'gone' })
  for (const state of ['failed', 'update-failed']) {
    await app.press(`id:set-${state}`)
    await app.waitFor('id:more-load-more')
    expect(app.shows('id:more-loaded')).toBe(false)
    await app.press(`id:set-${state}`)
    await app.waitFor('id:more-load-more', { state: 'gone' })
  }
})

test('更新时间：刚更新过不写；正在更新、更新失败、超过 5 分钟才写，更新后收起', async () => {
  const app = await openFooter()
  await app.waitFor('id:more-loaded')
  for (const id of ['more', 'paged']) expect(app.shows(`id:${id}-updated`)).toBe(false)
  await app.press('id:set-updating')
  await app.waitFor('id:more-updated')
  for (const id of ['more', 'paged']) expect(text(app, `${id}-updated`)).toBe('更新中…')
  await app.press('id:set-updating')
  await app.waitFor('id:more-updated', { state: 'gone' })
  await app.press('id:set-update-failed')
  await app.waitFor('id:more-updated')
  for (const id of ['more', 'paged']) expect(text(app, `${id}-updated`)).toBe('更新失败')
  await app.press('id:set-update-failed')
  await app.waitFor('id:more-updated', { state: 'gone' })
  await app.clock!.fastForward(4 * 60_000)
  expect(app.shows('id:more-updated')).toBe(false)
  await app.clock!.fastForward(61_000)
  await app.waitFor('id:more-updated')
  for (const id of ['more', 'paged']) expect(text(app, `${id}-updated`)).toMatch(/^更新于 \d{2}:\d{2}:\d{2}$/)
  await app.press('id:set-fresh')
  await app.waitFor('id:more-updated', { state: 'gone' })
})

test('追加中、追加失败、勾选时底栏高度和表格都不动，计数留在原位', async () => {
  const app = await openFooter()
  await app.waitFor('id:more-loaded')
  const table = app.layout('id:more-data-table')
  const bar = app.layout('id:more-load-more')
  const count = app.layout('id:more-loaded')
  const still = () => {
    expect(app.layout('id:more-data-table')).toEqual(table)
    expect(app.layout('id:more-load-more')).toEqual(bar)
    expect(app.layout('id:more-loaded')).toEqual(count)
  }
  await app.press('id:set-loading')
  await app.waitFor('id:more-loading-more')
  still()
  await app.press('id:set-loading')
  await app.press('id:set-failed')
  await app.waitFor('id:more-load-more-failed')
  still()
  await app.press('id:more-select-0')
  await app.waitFor('id:record-batch-bar')
  expect(app.shows('id:more-load-more-failed')).toBe(false)
  expect(app.shows('id:more-load-more-retry')).toBe(true)
  still()
  await app.press('id:record-batch-delete')
  await app.waitUntil(() => text(app, 'ran') === 'delete')
  await app.press('id:record-batch-clear')
  await app.waitFor('id:record-batch-bar', { state: 'gone' })
  still()
})

test('640 宽：选择栏放得下五个操作，不压到计数；分页在同一行', async () => {
  const app = await openFooter(640)
  await app.waitFor('id:more-loaded')
  await app.press('id:more-select-0')
  await app.waitFor('id:record-batch-bar')
  const clear = app.layout('id:record-batch-clear')!
  const count = app.layout('id:more-loaded')!
  expect(clear.x + clear.width).toBeLessThan(count.x)
  expect(count.x + count.width).toBeLessThan(640)
  const bar = app.layout('id:paged-pager')!
  expect(bar.height).toBe(28)
  expect(text(app, 'paged-total')).toBe('450')
  for (const id of ['paged-page-size', 'paged-total', 'paged-next']) {
    const part = app.layout(`id:${id}`)!
    expect(part.y >= bar.y && part.y + part.height <= bar.y + bar.height).toBe(true)
  }
})

test('640 宽、英文：追加中和追加失败时，选择栏、追加状态和计数依次排开，不重叠', async () => {
  const app = await openFooter(640)
  await app.waitFor('id:more-loaded')
  await app.press('id:set-english')
  await app.press('id:more-select-0')
  await app.waitFor('id:record-batch-bar')
  const inOrder = (ids: string[]) => {
    const parts = ids.map((id) => app.layout(`id:${id}`)!)
    for (let i = 1; i < parts.length; i++) expect(parts[i - 1]!.x + parts[i - 1]!.width).toBeLessThanOrEqual(parts[i]!.x)
  }
  inOrder(['record-batch-count', 'record-batch-delete', 'record-batch-clear', 'more-loaded'])
  await app.press('id:set-loading')
  await app.waitFor('id:more-loading-more')
  inOrder(['record-batch-delete', 'record-batch-clear', 'more-loading-more', 'more-loaded'])
  await app.press('id:set-loading')
  await app.press('id:set-failed')
  await app.waitFor('id:more-load-more-retry')
  expect(app.accessibility('id:more-load-more-retry')?.label).toBe('Failed to load, Retry')
  inOrder(['record-batch-delete', 'record-batch-clear', 'more-load-more-retry', 'more-loaded'])
})

test('要确认的批量操作：气泡在按钮正下方、左缘对齐，底栏高度和计数不动；确认后才执行', async () => {
  const app = await openFooter()
  await app.waitFor('id:more-loaded')
  const bar = app.layout('id:more-load-more')!
  const count = app.layout('id:more-loaded')
  await app.press('id:more-select-0')
  await app.press('id:more-select-1')
  await app.press('id:record-batch-disable')
  await app.waitFor('text:禁用选中的 2 条？')
  await app.wait(300)
  for (const scheme of ['light', 'dark'] as const) {
    await app.setColorScheme(scheme)
    await app.wait(300)
    await shotOf(app, `.nsh/shots/footer-confirm-${scheme}.png`)
  }
  const button = app.layout('id:record-batch-disable')!
  const pop = app.layout('id:row-confirm')!
  expect(button.y >= bar.y && button.y + button.height <= bar.y + bar.height).toBe(true)
  expect(Math.abs(pop.x - button.x)).toBeLessThanOrEqual(16)
  expect(pop.y - (button.y + button.height)).toBeGreaterThanOrEqual(0)
  expect(pop.y - (button.y + button.height)).toBeLessThanOrEqual(24)
  expect(app.layout('id:more-load-more')).toEqual(bar)
  expect(app.layout('id:more-loaded')).toEqual(count)
  expect(text(app, 'ran')).toBe('')
  await app.press('id:row-confirm-confirm')
  await app.waitUntil(() => text(app, 'ran') === 'disable')
  await app.waitFor('id:row-confirm', { state: 'gone' })
})
