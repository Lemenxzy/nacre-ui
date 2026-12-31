// covers: Sparkline
import { channelColors } from '../../docs/dashboard'
import { expect, open } from './app'
import { readPng } from './png'
import { screenshotToSrgb } from './pngColor'
import { windowTest } from './window'

for (const palette of ['amber', 'neutral', 'olo', 'whale'] as const) {
  for (const scheme of ['light', 'dark'] as const) {
    windowTest(`${palette} ${scheme} 看板的迷你线、柱底和环用同一个渠道色`, async () => {
      const width = 1152
      const app = await open('./fixtures/sparkline-board.tsx', { width, height: 706, colorScheme: scheme, host: { params: { palette } } })
      await app.waitFor('id:home-trend-plot')
      await app.wait(1200)
      const png = await app.screenshot()
      const toSrgb = screenshotToSrgb(png)
      const shot = readPng(png)
      // readPng 按需从顶行还原。大图分段读，同一帧里扫描像素也分段让出 JS，避免单次调用超过 2 秒。
      for (let y = 0; y < 706 * shot.width / width; y += 64) {
        await app.wait(1)
        shot.at(0, y)
      }
      const scale = shot.width / width
      const rgb = channelColors[palette][scheme][0]!.slice(1).match(/../g)!.map((hex) => parseInt(hex, 16))
      // 只看会话量卡片右侧的迷你线，避开文字的抗锯齿。画布颜色允许有一档抖动。
      const hasChannel = async (id: string, fromX = 0) => {
        const box = app.layout('id:' + id)!
        let pixels = 0
        for (let y = Math.ceil(box.y * scale); y < (box.y + box.height) * scale; y++) {
          if (y % 32 === 0) await app.wait(1)
          for (let x = Math.ceil((box.x + box.width * fromX) * scale); x < (box.x + box.width) * scale; x++) {
            if (toSrgb(shot.at(x, y)).every((v, i) => Math.abs(v - rgb[i]!) <= 1) && ++pixels >= 4) return true
          }
        }
        return false
      }
      expect([await hasChannel('home-trend-plot'), await hasChannel('home-mix'), await hasChannel('home-kpi-volume', 2 / 3)]).toEqual([true, true, true])
    })
  }
}
