// covers: TextField
import { expect, open } from './app'
import { readPng } from './png'
import { realTest } from './real'

const FIXTURE = './fixtures/text-field-focus.tsx'
const apart = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])))

// 要看画出来的像素，无头里量不到，报成跳过。两条命令各跑一遍：
// nsh test tests/text-field-focus.test.tsx --target macos --headless
// nsh test tests/text-field-focus.test.tsx --target ios --headless --device "iPhone 17 Pro"
for (const os of ['macos', 'ios'] as const) {
  const shotTest = await realTest(FIXTURE, os)
  /** 逐个聚焦，看框左边的像素：描边正中、外面 1pt 处，和没聚焦时的同一处比 */
  const start = async (colorScheme: 'light' | 'dark') => {
    const app = await open(FIXTURE, { platform: os, colorScheme, host: {}, ...(os === 'macos' ? { width: 400, height: 620 } : {}) })
    await app.waitFor('id:single')
    const shot = async () => readPng(await app.screenshot('.nsh/shots/text-field-focus.png'))
    const scale = os === 'macos' ? (await shot()).width / 400 : 3
    return async (id: string) => {
      const box = app.layout(`id:${id}-box`)!
      const y = box.y + box.height / 2
      const at = async () => {
        const image = await shot()
        return { edge: image.at((box.x + 0.25) * scale, y * scale), outside: image.at((box.x - 1) * scale, y * scale) }
      }
      const before = await at()
      await app.type(`id:${id}`, '')
      await app.wait(400)
      const after = await at()
      return { edge: apart(after.edge, before.edge), halo: apart(after.outside, before.outside) }
    }
  }
  for (const colorScheme of ['light', 'dark'] as const) {
    if (os === 'macos') {
      shotTest(`桌面 ${colorScheme}：单行聚焦外面有一圈淡色，多行只换描边；出错的多行仍有红圈`, async () => {
        const seen = await start(colorScheme)
        expect((await seen('single')).halo).toBeGreaterThan(8)
        for (const id of ['multi', 'filled']) {
          const { edge, halo } = await seen(id)
          expect([id, edge > 40, Math.max(halo, 2)]).toEqual([id, true, 2])
        }
        for (const id of ['invalid', 'filled-invalid']) expect([id, (await seen(id)).halo > 40]).toEqual([id, true])
      })
    } else {
      shotTest(`手机 ${colorScheme}：灰底多行框聚焦只换描边，出错的有红圈`, async () => {
        const seen = await start(colorScheme)
        const { edge, halo } = await seen('filled')
        expect([edge > 40, Math.max(halo, 2)]).toEqual([true, 2])
        expect((await seen('filled-invalid')).halo).toBeGreaterThan(40)
      })
    }
  }
}
