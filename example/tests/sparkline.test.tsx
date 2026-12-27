// covers: Sparkline
import { expect, open, test } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const page = () => open('./fixtures/sparkline.tsx', { platform: 'macos', width: 900, height: 420, clock: { time: 1000 } })
const spoken = (app: Awaited<ReturnType<typeof page>>, id: string) => app.accessibility(`id:${id}`)!.value

test('指着哪一点就读哪一点的时间和值，卡片不动；没给时间的只看走势', async () => {
  const app = await page()
  await app.wait(900)
  const card = app.layout('id:chats')
  await app.hover('id:middle')
  await app.wait(300)
  expect(spoken(app, 'spark')).toBe('14:00 19 个')
  expect(app.texts()).toContain('19 个')
  expect(app.layout('id:chats')).toEqual(card)
  // 读数在线的上方、不伸出卡片；放下面的在线的下方
  expect(app.layout('id:spark-readout')!.y).toBeLessThan(app.layout('id:spark')!.y - 20)
  expect(app.layout('id:tile-spark-readout')!.y).toBeGreaterThan(app.layout('id:tile-spark')!.y + 32)
  await app.hover('id:first')
  await app.wait(300)
  expect(spoken(app, 'spark')).toBe('08:00 12 个')
  // 点变少，读指针下面现在的那一点
  await app.hover('id:middle')
  await app.press('id:few')
  await app.hover('id:middle')
  await app.wait(300)
  expect(spoken(app, 'spark')).toBe('10:00 32 个')
  expect(app.count('id:plain-readout')).toBe(0)
  expect(app.accessibility('id:plain')!.label).toBe('满意度走势，稳定在 95% 上下')
})

test('读屏能听到每一点，缺数据的点说暂无数据', async () => {
  const app = await page()
  expect(spoken(app, 'gap')).toContain('09:00 32 秒；10:00 暂无数据；11:00 暂无数据；12:00 38 秒')
})

test('方向键逐点读，Esc 收起', async () => {
  const app = await page()
  if (!(await realPlatform(app))) return
  await app.wait(900)
  // 焦点先到「少几个点」，再过标题旁的说明，才到走势线
  for (let n = 0; n < 4 && spoken(app, 'spark') !== '20:00 21 个'; n++) {
    await app.keyboard.press('tab')
    await app.keyboard.press('end')
  }
  await app.keyboard.press('left')
  expect(spoken(app, 'spark')).toBe('19:00 28 个')
  await app.keyboard.press('home')
  expect(spoken(app, 'spark')).toBe('08:00 12 个')
  // 指针路过再移开，回到方向键选的那一点
  await app.hover('id:middle')
  expect(spoken(app, 'spark')).toBe('14:00 19 个')
  await app.hover('id:few')
  expect(spoken(app, 'spark')).toBe('08:00 12 个')
  await app.keyboard.press('escape')
  expect(spoken(app, 'spark')).toContain('；')
})

test('手机上读屏也能听到每一点的时间、数值和缺数据；没给时间的仍只读名称（只有无头能换平台）', async () => {
  if (await realPlatform(await page())) return
  const app = await open('./fixtures/sparkline.tsx', { platform: 'ios', width: 900, height: 420 })
  await app.wait(300)
  expect(spoken(app, 'spark')).toContain('08:00 12 个；09:00 18 个')
  expect(spoken(app, 'gap')).toContain('09:00 32 秒；10:00 暂无数据；11:00 暂无数据；12:00 38 秒')
  expect(spoken(app, 'plain') ?? '').toBe('')
})
