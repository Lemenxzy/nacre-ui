// covers: QueryTable, Tag, Combobox
import { expect, open, test } from 'nsh/test'

/** 加载态里去点：点会落到表格上、由各交互入口忽略；真窗口与无头的点法差异不是这里要钉的，结果才是 */
async function tryPress(app: { press: (selector: string) => Promise<void> }, selector: string): Promise<void> {
  await app.press(selector).catch(() => {})
}

const openSwap = () => open('./fixtures/table-row-swap.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 640 })
/** 换行时旧行按帧分批撤下，撤完读屏的忙碌标记才落下 */
const settled = (app: Awaited<ReturnType<typeof openSwap>>) => app.waitUntil(() => app.accessibility('id:swap-table-table')?.busy === false)

test('QueryTable 换一批行：可视区的行最终全部换成新的一批，旧行一个不留', async () => {
  const app = await openSwap()
  await app.waitFor('text:A 客户 0')
  await app.press('id:swap')
  await app.waitUntil(() => app.texts().includes('B 客户 0') && app.texts().includes('B 客户 8'))
  await settled(app)
  expect(app.texts().some((t) => t.startsWith('A 客户'))).toBe(false)
  expect(app.accessibility('id:swap-table-data-table')?.name).toContain('30')
})

test('QueryTable 自带 render 的格子：只换了嵌套字段（顶层字段不变）的新行对象也重画', async () => {
  const app = await openSwap()
  await app.waitFor('id:tag-A0')
  expect(app.texts()).toContain('短')
  await app.press('id:nested')
  await app.waitUntil(() => app.texts().includes('新'))
  await settled(app)
  expect(app.texts()).not.toContain('短')
})

test('表格里的截断标签：放得下悬停不出提示，放不下悬停出全文提示', async () => {
  const app = await openSwap()
  const count = (text: string) => app.texts().filter((t) => t === text).length
  await app.waitFor('id:tag-A0')
  const short = count('短')
  await app.hover('id:tag-A0')
  await app.wait(800)
  expect(count('短')).toBe(short)
  await app.press('id:long')
  const long = '这是一个很长很长的标签文字会被截断显示'
  await app.waitUntil(() => count(long) > 0)
  // 换行期间格子还在一帧帧换：换完再悬停，悬停的是这一行的最终格子
  await settled(app)
  const before = count(long)
  await app.hover('id:tag-A1')
  await app.waitUntil(() => count(long) === before + 1)
})

test('可搜索的组合框：打开后搜索框拿到焦点，直接打字就过滤，回车选中', async () => {
  const app = await openSwap()
  await app.press('id:picker-trigger')
  await app.waitFor('id:picker')
  expect(app.texts()).toContain('Option 0')
  for (const key of ['c', 'o', 'm', 'p']) await app.keyboard.press(key)
  await app.waitUntil(() => !app.texts().includes('Option 0'))
  expect(app.texts()).toContain('Complaint')
  await app.keyboard.press('enter')
  await app.waitFor('id:picker', { state: 'gone' })
})

const checked = (app: { accessibility: (s: string) => { checked?: string | null } | null }, selector: string) => app.accessibility(selector)?.checked === 'true'

test('QueryTable 加载态：单击行、回车、↑↓、勾选、全选、行操作、表头排序都不生效；加载结束后照常', async () => {
  const app = await openSwap()
  await app.waitFor('text:A 客户 2')
  await app.press('id:loading')
  await app.waitFor('text:加载中')
  expect(app.accessibility('id:swap-table-table')?.busy).toBe(true)
  await tryPress(app, 'text:A 客户 2')
  await tryPress(app, 'text:看 A 客户 3')
  await tryPress(app, 'id:swap-table-select-1')
  await tryPress(app, 'id:swap-table-select-all')
  await tryPress(app, 'id:sort:name')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.wait(200)
  expect(app.texts()).toContain('未打开')
  expect(app.texts()).toContain('未排序')
  expect(checked(app, 'id:swap-table-select-1')).toBe(false)
  expect(checked(app, 'id:swap-table-select-all')).toBe(false)
  await app.press('id:loading')
  await app.waitFor('text:空闲')
  await app.press('id:swap-table-select-1')
  await app.waitUntil(() => checked(app, 'id:swap-table-select-1'))
  await app.press('id:sort:name')
  await app.waitFor('text:按 name ascending')
  await app.press('text:A 客户 2')
  await app.waitFor('text:打开 A 客户 2')
})

const updatingTexts = (app: { texts: () => string[] }) => app.texts().filter((text) => text === '更新中…').length

test('QueryTable 重查：旧结果原样看得清，「更新中」只写在底栏一处', async () => {
  const app = await openSwap()
  await app.waitFor('text:A 客户 0')
  await app.press('id:loading')
  await app.waitUntil(() => updatingTexts(app) === 1)
  expect(app.viewStyle('text:A 客户 0')?.effectiveOpacity).toBe(1)
  expect(app.viewStyle('id:swap-table-busy')?.effectiveOpacity ?? 0).toBe(0)
  expect(app.accessibility('id:swap-table-updating') ?? null).toBe(null)
})

test('QueryTable 重查时底栏左侧放着选择栏：提示改在表头下沿，结束后收起', async () => {
  const app = await openSwap()
  await app.waitFor('text:A 客户 0')
  await app.press('id:swap-table-select-1')
  await app.press('id:loading')
  await app.waitFor('id:swap-table-updating')
  expect(app.accessibility('id:swap-table-updating')?.name).toBe('更新中…')
  await app.press('id:loading')
  await app.waitFor('id:swap-table-updating', { state: 'gone' })
})

test('QueryTable 很快就回来的重查不写「更新中」', async () => {
  const app = await open('./fixtures/table-row-swap.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 640, clock: {} })
  await app.waitFor('text:A 客户 0')
  const clock = app.clock!
  clock.pause()
  await app.press('id:loading')
  await clock.runFor(200)
  expect(updatingTexts(app)).toBe(0)
  await app.press('id:loading')
  await clock.runFor(400)
  expect(updatingTexts(app)).toBe(0)
})

test('QueryTable 加载态里旧结果仍能滚动查看', async () => {
  const app = await openSwap()
  await app.waitFor('text:A 客户 0')
  await app.press('id:loading')
  await app.waitFor('text:加载中')
  await app.scroll('id:swap-table-data-table', 600)
  await app.waitUntil(() => app.texts().includes('A 客户 20'))
  expect(app.texts()).not.toContain('A 客户 0')
})

test('QueryTable 换行途中又来一批：加载态照常结束，显示的是最后一批', async () => {
  const app = await openSwap()
  await app.waitFor('text:A 客户 0')
  await app.press('id:swap')
  await app.press('id:swap-c')
  await app.waitUntil(() => app.accessibility('id:swap-table-table')?.busy === false)
  await app.waitUntil(() => app.texts().includes('C 客户 0') && app.texts().includes('C 客户 8'))
  expect(app.texts().some((t) => t.startsWith('A 客户') || t.startsWith('B 客户'))).toBe(false)
  expect(app.accessibility('id:swap-table-table')?.busy).toBe(false)
})

test('QueryTable 行操作跟着显示的行：换一批后每行的操作属于这一行', async () => {
  const app = await openSwap()
  await app.waitFor('text:看 A 客户 0')
  await app.press('id:swap')
  await app.waitUntil(() => app.texts().includes('B 客户 8') && !app.texts().some((t) => t.startsWith('看 A')))
  expect(app.texts()).toContain('看 B 客户 0')
  // 换行期间整张表是加载态（读屏 busy），点不到；换完才可点
  await app.waitUntil(() => app.accessibility('id:swap-table-table')?.busy === false)
  await app.press('text:看 B 客户 1')
  await app.waitFor('text:操作 B 客户 1')
})

/** 行区盖着骨架：骨架连同外面那一层都完全不透明 */
const skeletonShown = (app: { viewStyle: (s: string) => { effectiveOpacity: number } | null }) => app.viewStyle('id:swap-table-reloading')?.effectiveOpacity === 1

test('QueryTable 分帧换行途中用户看到的是骨架：不是空白，也不是新旧行混排；换完骨架淡出', async () => {
  const app = await open('./fixtures/table-row-swap.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 640, clock: {} })
  await app.waitFor('text:A 客户 0')
  const clock = app.clock!
  clock.pause()
  await app.press('id:swap')
  // 时钟停着：数据已换、可视区的行还没换完
  await clock.runFor(20)
  expect(app.accessibility('id:swap-table-table')?.busy).toBe(true)
  expect(skeletonShown(app)).toBe(true)
  clock.resume()
  await app.waitUntil(() => app.accessibility('id:swap-table-table')?.busy === false)
  await app.waitUntil(() => app.viewStyle('id:swap-table-busy')?.effectiveOpacity === 0)
  expect(app.texts()).toContain('B 客户 8')
  expect(app.texts().some((t) => t.startsWith('A 客户'))).toBe(false)
})

test('QueryTable 换另一份结果：按下那一刻就盖上骨架，慢的时候一直是骨架、不另出「更新中」；到了换完骨架淡出', async () => {
  const app = await open('./fixtures/table-row-swap.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 640, clock: {} })
  await app.waitFor('text:A 客户 0')
  const clock = app.clock!
  clock.pause()
  await app.press('id:replace')
  expect(skeletonShown(app)).toBe(true)
  // 加载慢：过了该写「更新中」的时候，仍只有骨架这一套提示
  await clock.runFor(800)
  expect(skeletonShown(app)).toBe(true)
  expect(updatingTexts(app)).toBe(0)
  clock.resume()
  await app.press('id:replace')
  await app.waitUntil(() => app.accessibility('id:swap-table-table')?.busy === false)
  await app.waitUntil(() => app.viewStyle('id:swap-table-busy')?.effectiveOpacity === 0)
  expect(app.texts()).toContain('B 客户 8')
  expect(app.texts().some((t) => t.startsWith('A 客户'))).toBe(false)
})

test('QueryTable 重查回来内容没变（新行对象、同样的字段）：不进换行、不盖行区，行操作照常', async () => {
  const app = await open('./fixtures/table-row-swap.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 640, clock: {} })
  await app.waitFor('text:看 A 客户 1')
  // 停住时钟看按下后的头几帧：换行的话这时还在加载态里
  const clock = app.clock!
  clock.pause()
  await app.press('id:refetch')
  await clock.runFor(20)
  expect(app.accessibility('id:swap-table-table')?.busy).toBe(false)
  expect(app.viewStyle('id:swap-table-busy')?.effectiveOpacity ?? 0).toBe(0)
  clock.resume()
  await app.press('text:看 A 客户 1')
  await app.waitFor('text:操作 A 客户 1')
})

test('QueryTable 切到有缓存的结果、刷新请求还没回来：缓存行换完骨架就淡出，缓存行看得见', async () => {
  const app = await open('./fixtures/table-row-swap.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 640, clock: {} })
  await app.waitFor('text:A 客户 0')
  const clock = app.clock!
  clock.pause()
  await app.press('id:cached')
  await clock.runFor(20)
  expect(skeletonShown(app)).toBe(true)
  // 缓存行几帧就换完，骨架最短 150ms 后淡出；请求还在路上，表格仍在加载态
  await clock.runFor(600)
  expect(app.accessibility('id:swap-table-table')?.busy).toBe(true)
  expect(app.viewStyle('id:swap-table-reloading')?.effectiveOpacity ?? 0).toBe(0)
  expect(app.texts()).toContain('C 客户 8')
  clock.resume()
  await app.press('id:loading')
  await app.waitUntil(() => app.accessibility('id:swap-table-table')?.busy === false)
})

test('QueryTable 不传 replacing：分帧换行时行区不盖东西，不出骨架', async () => {
  const app = await open('./fixtures/table-row-swap.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 640, clock: {} })
  await app.waitFor('text:A 客户 0')
  await app.press('id:plain')
  const clock = app.clock!
  clock.pause()
  await app.press('id:swap')
  await clock.runFor(20)
  expect(app.accessibility('id:swap-table-table')?.busy).toBe(true)
  expect(app.viewStyle('id:swap-table-reloading')?.effectiveOpacity ?? 0).toBe(0)
  clock.resume()
  await app.waitUntil(() => app.accessibility('id:swap-table-table')?.busy === false)
  expect(app.texts()).toContain('B 客户 8')
})

test('QueryTable 换完一批后在同一页重查：骨架不再出来，旧结果原样', async () => {
  const app = await open('./fixtures/table-row-swap.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 640, clock: {} })
  await app.waitFor('text:A 客户 0')
  await app.press('id:swap')
  await app.waitUntil(() => app.accessibility('id:swap-table-table')?.busy === false)
  // 骨架淡完停在 0：下一次重查没有一段从 1 淡到 0 的动画
  await app.wait(400)
  expect(app.viewStyle('id:swap-table-busy')?.effectiveOpacity).toBe(0)
  await app.press('id:loading')
  expect(app.viewStyle('id:swap-table-busy')?.effectiveOpacity).toBe(0)
  expect(app.viewStyle('text:B 客户 0')?.effectiveOpacity).toBe(1)
  await app.press('id:loading')
  await app.waitUntil(() => app.accessibility('id:swap-table-table')?.busy === false)
})
