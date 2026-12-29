import { expect, open, test } from './app'

for (const platform of ['macos', 'ios', 'android'] as const) {
  test(`${platform} 只调整元素间距时分段、图例和统计项一起重排，读数与图形高度不变`, async () => {
    const app = await open('./fixtures/chart-tokens.tsx', { platform, width: 490, height: 1040 })
    const box = (id: string) => app.layout('id:' + id)!
    const gap = (a: string, b: string) => box(b).x - box(a).x - box(a).width
    const spaces = () => [gap('part-1-bar', 'part-2-bar'), gap('part-0', 'part-1'), gap('total', 'peak'), box('part-1').width]
    await app.press('id:small')
    const before = spaces()
    expect(app.shows('id:overview-line')).toBe(true)
    const height = box('part-1-bar').height
    await app.press('id:spacing')
    spaces().forEach((value, i) => expect(value).toBeGreaterThan(before[i]))
    expect(box('part-1-bar').height).toBe(height)
    expect(app.accessibility('id:total')?.label).toBe('总计 209')
    // 桌面窄卡优先保留环比文字；触控卡将图放在标题行，两者各占一行。
    expect(app.shows('id:overview-line')).toBe(platform !== 'macos')
    expect(app.texts()).toContain(platform === 'macos' ? '较昨日' : '较昨日 +28.0%')
    await app.press('id:small')
    expect(app.shows('id:overview-line')).toBe(true)
    expect(spaces()).toEqual(before)
  })

  test(`${platform} 切换主题后图表重排，比例、读数和显式尺寸保持不变`, async () => {
    const app = await open('./fixtures/chart-tokens.tsx', { platform, width: 490, height: 1040 })
    const box = (id: string) => app.layout('id:' + id)!
    const gap = () => box('chart-column-1').x - box('chart-column-0').x - box('chart-column-0').width
    const heights = () => ['row-1', 'mini', 'donut', 'ring', 'legend', 'ratio', 'part-1-bar', 'progress'].map(id => box(id).height)
    await app.press('id:small')
    expect(gap()).toBe(2)
    // 长时长与短时长保持单行，两个数的右边沿仍然对齐。
    const long = app.layout('id:legend-0 >> text:12h 50m')!
    const short = app.layout('id:legend-1 >> text:5m')!
    expect(long.height).toBe(short.height)
    expect(Math.abs(long.x + long.width - short.x - short.width)).toBeLessThan(1)
    const small = heights()
    const ratio = box('ratio-fill').width
    await app.press('id:large')
    expect(gap()).toBe(12)
    heights().forEach((value, index) => expect(value).toBeGreaterThan(small[index]))
    expect(box('ratio-fill').width).toBe(ratio)
    expect(box('fixed').width).toBe(36)
    expect(app.accessibility('id:chart')?.label).toContain('3 67')
    if (platform === 'macos') {
      await app.hover('id:chart-column-2')
      expect(app.texts()).toContain('读数 67')
    }
    await app.press('id:small')
    expect(gap()).toBe(2)
    expect(heights()).toEqual(small)
  })
}
