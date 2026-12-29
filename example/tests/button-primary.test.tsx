// covers: Button, IconButton, CheckBox
import { expect, open, test } from './app'
import whale from '../../theme/whale.json'

const FIXTURE = './fixtures/button-primary.tsx'
const opaque = (hex: string) => `${hex}ff`

// 主按钮、图标钮、勾上的框是同一个主色：桌面用 primary 那一套，手机用 primary-solid 那一套。
// 桌面深色里主按钮单独换过一次饱和紫（ADR 0123），和旁边开着的开关、勾选成了两种紫，ADR 0128 改回
for (const platform of ['macos', 'ios'] as const) {
  const name = platform === 'macos' ? 'primary' : 'primary-solid'
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`${platform} ${colorScheme}：主按钮、图标钮和勾上的框同一个底，字取配套的 ${name}-foreground`, async () => {
      const colors = whale.cssVars[colorScheme]
      const app = await open(FIXTURE, { platform, colorScheme, width: 400, height: 280 })
      await app.waitFor('id:save')
      const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor
      expect(fill('save')).toBe(opaque(colors[name]))
      expect(fill('send')).toBe(fill('save'))
      expect(fill('agree-box')).toBe(fill('save'))
      expect(app.spanStyle('id:save >> text:Save')?.color).toBe(opaque(colors[`${name}-foreground`]))
    })
  }
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`桌面 ${colorScheme}：指针移上去换 primary-hover`, async () => {
    const app = await open(FIXTURE, { platform: 'macos', colorScheme, width: 400, height: 280 })
    await app.waitFor('id:save')
    for (const id of ['save', 'send']) {
      await app.hover(`id:${id}`)
      await app.waitUntil(() => app.viewStyle(`id:${id}`)?.backgroundColor === opaque(whale.cssVars[colorScheme]['primary-hover']))
    }
  })
}
