// covers: ComboChart, LineChart, ColumnChart, Sparkline
import type { App } from 'nsh/test'
import { expect, open } from './app'
import { headlessTest } from './window'

const targets = ['combo-plot', 'line-plot', 'column', 'spark'] as const
type Target = typeof targets[number]
const at = (app: App, id: Target) => {
  if (id === 'combo-plot') return String(app.accessibility('id:combo-plot')?.value).slice(0, 5)
  if (id === 'spark') {
    const text = String(app.accessibility('id:spark')?.value)
    return text.includes('；') ? '未选择' : text.slice(0, 5)
  }
  return app.texts(id === 'line-plot' ? 'id:line-at' : 'id:column-at')[0]
}

for (const platform of ['ios', 'android'] as const) {
  const start = async (width = 390, own = false) => {
    const app = await open('./fixtures/chart-touch.tsx', { platform, width, height: 844, host: { params: { own } } })
    await app.waitFor('id:combo-plot')
    await app.wait(800)
    return app
  }
  for (const id of targets) {
    const target = 'id:' + id
    const rest = id === 'combo-plot' ? '10:00' : '未选择'
    headlessTest(`${platform} ${id} 点停、同一格内再点收起、点图外收起且外面的按钮收到点击`, async () => {
      const app = await start()
      const tap = (x: number) => app.press(target, { position: { x, y: 16 } })
      await tap(6)
      expect(at(app, id)).toBe('08:00')
      await tap(12)
      expect(at(app, id)).toBe(rest)
      await tap(app.layout(target)!.width - 5)
      expect(at(app, id)).toBe('12:00')
      await app.press('id:outside')
      expect(at(app, id)).toBe(rest)
      expect(app.texts()).toContain('图外操作 1')
    })

    headlessTest(`${platform} ${id} 横拖途中更新，松手停在最后一格，换到另一张图收起`, async () => {
      const app = await start()
      const width = app.layout(target)!.width
      const move = (x: number) => app.touch([{ id: 7, actions: [{ type: 'move', position: { x, y: 17 } }] }])
      await app.touch([{ id: 7, actions: [{ type: 'down', target, position: { x: 5, y: 16 } }] }])
      await move(width / 2)
      expect(at(app, id)).toBe('10:00')
      if (id === 'spark') {
        expect(app.texts('id:spark-readout').join('')).toContain('无数据')
        expect(app.layout('id:spark-readout')!.y).toBeGreaterThan(app.layout(target)!.y)
      }
      await move(width - 6)
      expect(at(app, id)).toBe('12:00')
      await app.touch([{ id: 7, actions: [{ type: 'up' }] }])
      expect(at(app, id)).toBe('12:00')
      const other = id === 'column' ? 'line-plot' : 'column'
      await app.press('id:' + other, { position: { x: 6, y: 16 } })
      expect([at(app, id), at(app, other)]).toEqual([rest, '08:00'])
    })

    headlessTest(`${platform} ${id} 快速点两格后同格撤销，横拖后再竖滑保留最后一格`, async () => {
      const app = await start()
      const tap = (x: number) => app.press(target, { position: { x, y: 16 } })
      const width = app.layout(target)!.width
      app.clock!.pause()
      await tap(width - 4)
      await tap(4)
      expect(at(app, id)).toBe('08:00')
      await tap(6)
      expect(at(app, id)).toBe(rest)
      app.clock!.resume()
      const y = () => app.layout(target)!.y
      const before = y()
      await app.drag(target, { x: width * 0.4, y: -16 })
      expect(at(app, id)).toBe('12:00')
      expect(y()).toBe(before)
      await app.drag(target, { x: 4, y: -90 })
      expect(y()).toBeLessThan(before - 20)
      expect(at(app, id)).toBe('12:00')
    })

    headlessTest(`${platform} ${id} 从图上竖拖仍能滚动页面，斜着滚再往横走不换格`, async () => {
      const app = await start()
      const top = () => app.layout('id:combo-plot')!.y
      const before = top()
      await app.touch([{ id: 4, actions: [
        { type: 'down', target, position: { x: 8, y: 25 } },
        { type: 'move', position: { x: 11, y: 12 } },
        { type: 'move', position: { x: 100, y: 6 } },
        { type: 'up' },
      ] }])
      expect(at(app, id)).toBe(rest)
      await app.drag(target, { x: 5, y: -110 })
      expect(top()).toBeLessThan(before - 30)
      expect(at(app, id)).toBe(rest)
    })
  }

  headlessTest(`${platform} 没有自绘读数时，柱图和折线图在横轴的位置显示数值，收起后恢复刻度`, async () => {
    const app = await start(390, true)
    for (const [id, target] of [['column', 'column'], ['line', 'line-plot']] as const) {
      const axis = 'id:' + id + '-labels'
      const box = app.layout(axis)
      await app.press('id:' + target)
      expect(app.texts(axis)).toEqual(['10:00 32 个'])
      expect(app.layout(axis)).toEqual(box)
      await app.press('id:outside')
      expect(app.texts(axis)[0]).toContain('08:00')
      expect(app.texts(axis)[0]).not.toContain('32 个')
    }
  })

  headlessTest(`${platform} 换成横屏后仍停在手指选的那一格`, async () => {
    const app = await start()
    for (const id of ['combo-plot', 'line-plot', 'column'] as const) {
      const target = 'id:' + id
      await app.press(target, { position: { x: app.layout(target)!.width - 6, y: 16 } })
      await app.setViewport(720, 844)
      expect(at(app, id)).toBe('12:00')
      await app.setViewport(390, 844)
    }
  })

  headlessTest(`${platform} 横屏组合图的读数也固定在图下方，横拖时页面不滚`, async () => {
    const app = await start(780)
    await app.drag('id:combo-plot', { x: 310, y: -16 })
    expect(at(app, 'combo-plot')).toBe('12:00')
    expect(app.texts('id:combo-readout-title')).toEqual(['12:00'])
    expect(app.shows('id:combo-tooltip')).toBe(false)
    const plot = app.layout('id:combo-plot')!
    expect(app.layout('id:combo-readout')!.y).toBeGreaterThan(plot.y + plot.height)
  })

  headlessTest(`${platform} 迷你线没有时间标签时不接手势，恢复标签后可以继续选点`, async () => {
    const app = await open('./fixtures/chart-touch.tsx', { platform, width: 390, height: 844, host: { params: { switchable: true } } })
    await app.waitFor('id:spark')
    await app.press('id:spark')
    expect(at(app, 'spark')).toBe('10:00')
    await app.setViewport(600, 844)
    await app.touch([{ id: 1, actions: [{ type: 'down', target: 'id:spark', position: { x: 6, y: 12 } }, { type: 'up' }] }])
    expect(app.shows('id:spark-readout')).toBe(false)
    expect(app.accessibility('id:spark')?.value).toBe(undefined)
    await app.setViewport(390, 844)
    expect(at(app, 'spark')).toBe('未选择')
    await app.press('id:spark')
    expect(at(app, 'spark')).toBe('10:00')
  })

  headlessTest(`${platform} 手机首页播放，按住图就停，抬手换到那一格`, async () => {
    const app = await open('../App.tsx', { platform, width: 390, height: 1600, host: { params: { lang: 'zh-CN' } } })
    await app.waitFor('id:home-reading >> text:16:00')
    await app.press('id:home-playback')
    expect(app.shows('id:home-reading >> text:15:00')).toBe(true)
    await app.touch([{ id: 3, actions: [{ type: 'down', target: 'id:home-trend-plot', position: { x: 5, y: 16 } }] }])
    await app.wait(1800)
    expect(app.accessibility('id:home-playback')?.label).toBe('播放演示')
    expect(app.shows('id:home-reading >> text:15:00')).toBe(true)
    await app.touch([{ id: 3, actions: [{ type: 'up' }] }])
    expect(app.shows('id:home-reading >> text:08:00')).toBe(true)
    await app.press('id:home-playback')
    await app.clock!.runFor(3100)
    expect(app.shows('id:home-reading >> text:17:00')).toBe(true)
    expect(app.accessibility('id:home-playback')?.label).toBe('播放演示')
    const tap = () => app.press('id:home-trend-plot', { position: { x: 5, y: 16 } })
    await tap()
    expect(app.shows('id:home-reading >> text:08:00')).toBe(true)
    await tap()
    expect(app.shows('id:home-reading >> text:17:00')).toBe(true)
  })
}
