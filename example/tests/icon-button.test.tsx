// covers: IconButton
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'

test('IconButton：label 即读屏名；pressed 切换读作按下 / 未按下；禁用不可点、提交中只报 busy', async () => {
  const app = await openPage('icon-button')
  await app.waitFor('id:example-IconButtonStates')
  expect(app.accessibility('id:example-IconButtonVariants >> label:复制')?.role).toBe('button')
  expect(app.accessibility('id:example-IconButtonVariants >> label:复制')?.pressed ?? null).toBe(null)
  // 名字说的是按下去会做什么，跟着状态换
  const show = 'id:example-IconButtonStates >> label:展开右侧面板'
  const hide = 'id:example-IconButtonStates >> label:收起右侧面板'
  const off = app.accessibility(show)?.pressed ?? null
  await app.press(show)
  await app.waitFor(hide)
  expect(app.accessibility(hide)?.pressed ?? null).not.toBe(off)
  expect(app.accessibility(hide)?.expanded).toBe(true)
  await app.press(hide)
  await app.waitFor(show)
  expect(app.accessibility(show)?.pressed ?? null).toBe(off)
  expect(app.enabled('id:example-IconButtonStates >> label:下载')).toBe(false)
  // 提交中只报 busy、不禁用：焦点留在按钮上，按下由组件忽略
  expect(app.accessibility('id:example-IconButtonStates >> label:刷新')?.busy).toBe(true)
})

test('IconButton：尺寸档的宽高跟 control-h-* 走，宽 = 高', async () => {
  const app = await openPage('icon-button')
  await app.waitFor('id:example-IconButtonSizes')
  const boxes = ['xs', 'sm', 'md', 'lg'].map((size) => app.layout(`id:example-IconButtonSizes >> label:下载，${size}`)!)
  expect(boxes.map((l) => l.height)).toEqual([24, 28, 32, 36])
  for (const l of boxes) expect(l.width).toBe(l.height)
})

test('IconButton：inverse / media 表面仍是按钮；media 自带半透明底，2xs 为 16 见方', async () => {
  const app = await openPage('icon-button')
  await app.waitFor('id:example-IconButtonSurfaces')
  const close = 'id:example-IconButtonSurfaces >> label:关闭'
  const remove = 'id:example-IconButtonSurfaces >> label:移除图片'
  expect(app.accessibility(close)?.role).toBe('button')
  expect(app.accessibility(remove)?.role).toBe('button')
  expect(app.viewStyle(remove)?.backgroundColor).toBeTruthy()
  const box = app.layout(remove)!
  expect([box.width, box.height]).toEqual([16, 16])
})

test('IconButton：桌面悬停显示操作名称，移到相邻按钮时更新', async () => {
  const app = await openPage('icon-button')
  await app.waitFor('id:example-IconButtonVariants')
  expect(app.shows('text:复制')).toBe(false)
  await app.hover('id:example-IconButtonVariants >> label:复制')
  await app.waitFor('text:复制')
  await app.hover('id:example-IconButtonVariants >> label:更多')
  await app.waitFor('text:更多')
  await app.waitFor('text:复制', { state: 'gone' })
})
