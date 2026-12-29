import { expect, open, test } from './app'

for (const platform of ['ios', 'android'] as const) {
  test(`${platform}：行尾复制无需悬停，按钮不撑高所在行，复制不触发链接`, async () => {
    const app = await open('./fixtures/touch-link.tsx', { platform })
    await app.waitFor('id:copy')
    const button = app.layout('id:copy')!
    // 手机上同样是 20 见方的盒子，44 的点击区由 hitSlop 向外补（nsh/test 量不到 hitSlop，只能钉住盒子不变大、不撑高行）
    expect(button.width).toBe(20)
    expect(button.height).toBe(20)
    expect(app.layout('id:link')!.height).toBeGreaterThanOrEqual(button.height)
    expect(app.viewStyle('id:copy')?.effectiveOpacity).toBe(1)
    const inline = app.layout('id:copy-id')!
    expect(app.layout('id:next-value')!.y).toBeGreaterThanOrEqual(inline.y + inline.height)
    await app.press('id:copy')
    expect(app.clipboard()).toBe('https://example.com/help')
    expect(app.texts()).toContain('打开 0 次')
    await app.press('id:link')
    expect(app.texts()).toContain('打开 1 次')
  })
}
