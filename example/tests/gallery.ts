import { open } from './app'

/**
 * 组件测试的入口：打开组件库画廊，切到某个组件页（gallery/pages.tsx 的 key）。
 * 组件用例使用中文文案和示例数据，显式指定语言，独立于画廊的默认语言。
 * 每个组件页一个测试文件（tests/<key>.test.tsx），文件开头用 `// covers: 组件名` 声明覆盖了哪些公开组件，
 * scripts/ui-exports.ts --check 据此检查每个公开组件都有测试。
 */
export async function openPage(key: string, options: { colorScheme?: 'light' | 'dark'; width?: number; height?: number; /** 不写就和机器快慢无关；要自己掌握时间才写 `clock: {}`，见 app.ts */ clock?: {}; reducedMotion?: boolean } = {}) {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, colorScheme: options.colorScheme ?? 'light', platform: 'macos', width: options.width ?? 1280, height: options.height ?? 900, clock: options.clock, reducedMotion: options.reducedMotion })
  await app.waitFor('id:gallery-topbar')
  if (key !== 'overview') await app.press(`id:gallery-go-${key}`)
  return app
}

export type GalleryApp = Awaited<ReturnType<typeof openPage>>

/** 读屏树上某个视图的勾选态："true" / "false" / "mixed" */
export const checkedOf = (app: GalleryApp, selector: string) => app.accessibility(selector)?.checked ?? null

/** 目录内容可以从浮动栏下面滚过。点按前让整行及其下缘露出来。 */
export async function pressTouchCategory(app: GalleryApp, key: string) {
  const id = 'id:touch-category-' + key
  const row = app.layout(id)!
  const top = app.layout('id:touch-tab-catalog')!.y
  const overlap = row.y + row.height - top
  if (overlap > 0) await app.scroll(id, overlap + 16)
  await app.press(id)
}
