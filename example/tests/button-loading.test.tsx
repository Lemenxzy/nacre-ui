// covers: Button
import { expect, open, test } from 'nsh/test'
import { shotOf } from './shotOf'

for (const platform of ['macos', 'ios', 'android'] as const) {
  test(`Button ${platform}：加载和恢复时保持按钮宽度及相邻控件位置`, async () => {
    const app = await open('./fixtures/button-loading.tsx', { platform, colorScheme: 'light', width: 460, height: 300, reducedMotion: true })
    const ids = ['ordinary', 'save', 'named-icon', 'custom-icon', 'trailing', 'start', 'inline', 'large', 'wide-gap', 'limited']
    const geometry = () => ({
      widths: ids.map((id) => app.layout('id:' + id)!.width),
      neighbors: [app.layout('id:reset')!.x, app.layout('id:next')!.x],
    })
    await app.waitFor('id:next >> text:简体中文')
    const idle = geometry()
    const save = app.layout('id:save')!
    const label = app.layout('id:save-label')!
    expect(Math.abs(label.x + label.width / 2 - save.x - save.width / 2)).toBeLessThan(1)
    // 平时不给转圈留空位：和没有加载态的同一颗按钮一样宽
    expect(save.width).toBeCloseTo(app.layout('id:ordinary')!.width, 1)
    await app.press('id:save')
    await app.waitUntil(() => app.accessibility('id:save')?.busy === true)
    // 加载中不禁用（焦点要留在按钮上），只报 busy
    expect(app.enabled('id:save')).toBe(true)
    expect(geometry()).toEqual(idle)
    // 转圈盖在字上：字还占着位置、看不见，圈在按钮正中
    expect(app.layout('id:save-label')).toEqual(label)
    expect(app.viewStyle('id:save-label')!.effectiveOpacity).toBe(0)
    if (platform === 'macos') {
      await shotOf(app, '.nsh/shots/button-loading-light.png')
      await app.setColorScheme('dark')
      await shotOf(app, '.nsh/shots/button-loading-dark.png')
    }
    await app.press('id:reset')
    await app.waitUntil(() => app.accessibility('id:save')?.busy === false)
    expect(app.accessibility('id:save')?.busy).toBe(false)
    expect(geometry()).toEqual(idle)
  })
}
