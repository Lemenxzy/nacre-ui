import { cleanup, signal } from 'nsh'
import { ICONS } from 'nacre-ui'
import type { IconName } from 'nacre-ui'

// 无窗口读不到图片来源。只记这一例用到的图标，图片撤下时一起除名，照常返回原图
const live = signal<{ name: IconName }[]>([])
export const icons = () => live().map((image) => image.name)

export function watch(...names: IconName[]) {
  for (const name of names) {
    const src = ICONS[name]
    Object.defineProperty(ICONS, name, {
      get() {
        const image = { name }
        live.update((list) => [...list, image])
        cleanup(() => live.update((list) => list.filter((item) => item !== image)))
        return src
      },
    })
    cleanup(() => Object.defineProperty(ICONS, name, { value: src, writable: true }))
  }
}
