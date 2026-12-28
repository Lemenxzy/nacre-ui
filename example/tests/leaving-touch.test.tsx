import { expect, open, test } from 'nsh/test'

/** 手机上的对话框、底部弹层一开始收起，里面就不再接点按，遮罩撤完以前继续挡着（组件标准 3.18）。桌面的在 leaving */
type App = Awaited<ReturnType<typeof open>>
type Clock = { runFor: (ms: number) => Promise<void>; pause: () => void }
const clockOf = (app: App) => (app as unknown as { clock: Clock }).clock

for (const [kind, name, platform] of [['dialog', '对话框', 'ios'], ['sheet', '底部弹层', 'ios'], ['page', '自己画的整页弹层', 'android']] as const) {
  test(`手机${name}：连点两下只执行一次，第二下也不漏到下面的页面`, async () => {
    for (const gap of [0, 60, 120]) {
      const app = await open('./fixtures/leaving-touch.tsx', { platform, width: 390, height: 844, storage: { case: kind }, clock: { time: Date.UTC(2026, 11, 28, 12) } } as Parameters<typeof open>[1])
      await app.waitFor('id:go')
      await app.press('id:go')
      await app.waitFor('id:yes')
      await clockOf(app).runFor(900)
      clockOf(app).pause()
      const box = app.layout('id:yes')!
      const height = app.layout('id:sheet')?.height
      await app.press('id:yes')
      if (gap) await clockOf(app).runFor(gap)
      // 收起的途中面板不变高矮：不会先跳到估算的高度
      if (gap && kind !== 'dialog') expect(app.layout('id:sheet')?.height).toBe(height)
      await app.press('id:yes').catch(() => {})
      // 再点一下屏幕上的同一个位置：盖在上面的是谁就归谁，点不中底下的页面时会报错，不算失败
      await app.press('id:page', { position: { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) } }).catch(() => {})
      await clockOf(app).runFor(900)
      expect([gap, app.texts('id:log').join('')]).toEqual([gap, '执行'])
    }
  })
}
