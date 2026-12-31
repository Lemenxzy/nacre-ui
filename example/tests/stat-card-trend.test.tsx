// covers: StatCard
import { expect, open, test } from './app'
import { headlessTest, onWeb } from './window'

const up = { label: '上涨 5%', trend: 'up' }
const down = { label: '下跌 5%', trend: 'down' }
const names = ['tile', 'tray', 'icon']
for (const platform of ['macos', 'ios', 'android'] as const) {
  const run = platform === 'macos' ? test : headlessTest
  for (const reducedMotion of [false, true]) {
    run(`指标卡 ${platform === 'macos' && onWeb ? 'web' : platform} 减动 ${reducedMotion}：快速反向只留当前箭头，缺值撤走，读屏和排版跟随当前数据`, async () => {
      const app = await open('./fixtures/stat-card-trend.tsx', { platform, width: 720, height: 240, host: {}, clock: onWeb ? null : {}, realTime: '网页上按实际绘制帧连续反向', reducedMotion })
      await app.waitFor('id:tile-delta')
      if (!onWeb) app.clock!.pause()
      const bounds = () => names.flatMap((name) => [name, name + '-value', name + '-trend', name + '-delta'].map((id) => app.layout('id:' + id)))
      const initial = bounds()
      const check = (data?: { trend?: string; label: string }) => {
        for (const name of names) {
          expect(app.accessibility('id:' + name)?.label).toBe('数量 50' + (data ? '，' + data.label : ''))
          for (const way of ['up', 'down']) expect(app.count(`id:${name}-trending-${way}`)).toBe(data?.trend === way ? 1 : 0)
        }
      }
      check(up)
      if (onWeb) {
        await app.press('id:play')
        await app.waitUntil(() => !!app.texts('id:trace').join(''))
        type Card = { image: string; up: number[]; down: number[]; label: string; text: string; positions: number[][] }
        const frames = JSON.parse(app.texts('id:trace').join('')) as Card[][]
        const last = frames.length - 1
        expect(last).toBeGreaterThan(6)
        for (const [i, frame] of frames.entries()) {
          const data = i === 0 || i === 3 || i === 4 ? up : down
          expect(frame.length).toBe(3)
          for (const [j, card] of frame.entries()) {
            expect(card.image).toBe(data.trend)
            expect(card.up.length).toBe(data === up ? 1 : 0)
            expect(card.down.length).toBe(data === down ? 1 : 0)
            expect(card.label).toBe('数量 50，' + data.label)
            expect(card.text).toBe(data.label)
            expect(card.positions).toEqual(frames[0][j].positions)
            const width = card.up[0] ?? card.down[0]
            expect(width).toBeGreaterThan(0)
            if (reducedMotion || i === last) expect(width).toBe(frames[0][j].up[0])
          }
        }
        for (const [j, first] of frames[0].entries()) {
          if (!reducedMotion) expect(frames.slice(1, 6).some((row) => (row[j].up[0] ?? row[j].down[0]) < first.up[0])).toBe(true)
        }
        check(down)
        expect(bounds()).toEqual(initial)
        await app.press('id:flat')
        check({ label: '持平' })
        await app.press('id:clear')
        check()
        await app.press('id:restore')
        check(up)
        expect(bounds()).toEqual(initial)
        return
      }
      for (const [i, data] of [down, up, down, down].entries()) {
        await app.host.send('change', data)
        check(data)
        expect(bounds()).toEqual(initial)
        await app.clock!.runFor(i === 0 ? 50 : 25)
        check(data)
      }
      await app.clock!.runFor(300)
      check(down)
      await app.host.send('change', { label: '持平' })
      check({ label: '持平' })
      await app.host.send('change', null)
      check()
      await app.host.send('change', up)
      check(up)
      expect(bounds()).toEqual(initial)
    })
  }
}
