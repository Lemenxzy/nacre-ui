import { expect, open, test } from './app'

/** 手机上的对话框、底部弹层、看大图一开始收起，里面就不再接点按，遮罩撤完以前继续挡着（组件标准 3.18）。桌面的在 leaving */
type App = Awaited<ReturnType<typeof open>>
type Clock = { runFor: (ms: number) => Promise<void>; pause: () => void }
const clockOf = (app: App) => (app as unknown as { clock: Clock }).clock
/** 打开它，进场走完，停住时钟 */
const start = async (kind: string, platform: 'ios' | 'android', ready: string) => {
  const app = await open('./fixtures/leaving-touch.tsx', { platform, width: 390, height: 844, storage: { case: kind }, clock: { time: Date.UTC(2026, 11, 28, 12) } } as Parameters<typeof open>[1])
  await app.waitFor('id:go')
  await app.press('id:go')
  await app.waitFor(ready)
  await clockOf(app).runFor(900)
  clockOf(app).pause()
  return app
}
const log = (app: App) => app.texts('id:log').join('')

for (const [kind, name, platform] of [['dialog', '对话框', 'ios'], ['sheet', '底部弹层', 'ios'], ['page', '自己画的整页弹层', 'android']] as const) {
  test(`手机${name}：连点两下只执行一次，第二下也不漏到下面的页面`, async () => {
    for (const gap of [0, 60, 120]) {
      const app = await start(kind, platform, 'id:yes')
      const box = app.layout('id:yes')!
      await app.press('id:yes')
      if (gap) await clockOf(app).runFor(gap)
      await app.press('id:yes').catch(() => {})
      // 再点一下屏幕上的同一个位置：盖在上面的是谁就归谁，点不中底下的页面时会报错，不算失败
      await app.press('id:page', { position: { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) } }).catch(() => {})
      await clockOf(app).runFor(900)
      expect([gap, log(app)]).toEqual([gap, '执行'])
    }
  })
}

// 原来一开始收起就跳到估算的高度，面板先缩一下再往下走
for (const [kind, name, platform] of [['sheet', '底部弹层', 'ios'], ['page', '自己画的整页弹层', 'android']] as const) {
  test(`手机${name}：收起的途中面板不变高矮`, async () => {
    const app = await start(kind, platform, 'id:yes')
    const height = () => app.layout('id:sheet')?.height
    const before = height()
    await app.press('id:yes')
    const seen = [height()]
    for (const ms of [32, 28, 60]) {
      await clockOf(app).runFor(ms)
      seen.push(height())
    }
    expect(seen).toEqual([before, before, before, before])
  })
}

test('手机看大图：点两下 × 只叫一次 onClose', async () => {
  const app = await start('viewer', 'ios', 'id:viewer-close')
  await app.press('id:viewer-close')
  expect(log(app)).toBe('关')
  await clockOf(app).runFor(40)
  // 第二下时 × 还在屏上，不是已经没了才点不中
  expect(app.shows('id:viewer-close')).toBe(true)
  await app.press('id:viewer-close').catch(() => {})
  await clockOf(app).runFor(600)
  expect(log(app)).toBe('关')
})
