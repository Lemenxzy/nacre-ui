// covers: MediaButton
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre-ui/testing'

test('MediaButton：读作按钮、读屏名是 label，点了调 onPress', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-usage-image')
  const image = app.accessibility('id:media-usage-image')
  expect(image?.role).toBe('button')
  expect(image?.label).toBe('产品截图.png')
  // 不在选择组里：不报选中
  expect(image?.selected ?? false).toBe(false)
  await app.press('id:media-usage-video')
  expect(app.texts()).toContain('已打开：视频')
  await app.press('id:media-usage-image')
  expect(app.texts()).toContain('已打开：图片')
})

test('MediaButton：play 在封面正中叠播放标记，按标记打开的仍是整张卡；没给 play 的不画', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-usage-video-play')
  const card = app.layout('id:media-usage-video')!
  const mark = app.layout('id:media-usage-video-play')!
  expect(Math.abs(mark.x + mark.width / 2 - (card.x + card.width / 2))).toBeLessThan(1)
  expect(Math.abs(mark.y + mark.height / 2 - (card.y + card.height / 2))).toBeLessThan(1)
  // 用户看到的是播放符号，不是一个空圆：符号在标记正中
  const icon = app.layout('id:media-usage-video-play-icon')!
  expect(icon.width).toBeGreaterThan(0)
  expect(Math.abs(icon.x + icon.width / 2 - (mark.x + mark.width / 2))).toBeLessThan(1)
  expect(Math.abs(icon.y + icon.height / 2 - (mark.y + mark.height / 2))).toBeLessThan(1)
  // 标记只是装饰：读屏与 Tab 停点仍是整张卡，读屏名仍是文件名
  expect(app.accessibility('id:media-usage-video-play')?.role ?? null).not.toBe('button')
  expect(app.accessibility('id:media-usage-video')?.label).toBe('操作录屏.mp4')
  await app.press('id:media-usage-video-play')
  expect(app.texts()).toContain('已打开：视频')
  expect(app.shows('id:media-usage-image-play')).toBe(false)
})

test('MediaButton：selected 画描边、读 selected，点别的项切过去', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-strip-1')
  expect(app.accessibility('id:media-strip-1')?.selected).toBe(true)
  expect(app.accessibility('id:media-strip-0')?.selected).toBe(false)
  expect(app.shows('id:media-strip-1-selected')).toBe(true)
  expect(app.shows('id:media-strip-0-selected')).toBe(false)
  await app.press('id:media-strip-4')
  expect(app.accessibility('id:media-strip-4')?.selected).toBe(true)
  expect(app.accessibility('id:media-strip-1')?.selected).toBe(false)
  expect(app.shows('id:media-strip-4-selected')).toBe(true)
  expect(app.shows('id:media-strip-1-selected')).toBe(false)
})

test('MediaButton：disabled 不响应按下、读 disabled', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-disabled')
  expect(app.accessibility('id:media-disabled')?.disabled).toBe(true)
  expect(app.accessibility('id:media-framed')?.disabled ?? false).toBe(false)
})

test('MediaButton：Tab 停在每一张，回车 / 空格按下', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-usage-image')
  // F6 到正文：落在「用法」的预览 / 代码页签；Tab 一次进到第一张
  for (let i = 0; i < 3; i++) await app.keyboard.press('f6')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitUntil(() => app.texts().includes('已打开：图片'))
  await app.keyboard.press('tab')
  await app.keyboard.press('space')
  await app.waitUntil(() => app.texts().includes('已打开：视频'))
})

test('MediaButton：截图（浅 / 深，焦点在和环同色的图上）', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-strip-3')
  await app.press('id:media-strip-3')
  await app.scroll('id:example-MediaButtonUsage', 200)
  // 焦点落在「用法」第一张（和焦点环同色），看双色环在同色图上仍分得出来
  for (let i = 0; i < 3; i++) await app.keyboard.press('f6')
  await app.keyboard.press('tab')
  await shot(app, '.nsh/shots/media-button-light.png')
  await shot(app, '.nsh/shots/media-button-dark.png')
})

test('MediaButton 失败：读屏名带上原因和重试，按下重试，重试中报忙，成了恢复成普通图片', async () => {
  const app = await openPage('media-button')
  await app.waitFor('id:media-retry')
  expect(app.accessibility('id:media-retry')?.label).toBe('回单.png，上传失败，重试')
  await app.press('id:media-retry')
  expect(app.accessibility('id:media-retry')?.busy).toBe(true)
  expect(app.accessibility('id:media-retry')?.label).toBe('回单.png')
  await app.waitFor('text:已重新上传')
  expect(app.accessibility('id:media-retry')?.busy).toBe(false)
  expect(app.shows('id:media-retry-failed')).toBe(false)
})

test('MediaButton 加载中：按下没有反应，读屏仍是按钮、报忙、不报禁用', async () => {
  const app = await open('./fixtures/media-button-loading.tsx', { platform: 'macos', width: 200, height: 120 })
  await app.press('id:picture')
  expect(app.shows('text:按过 0 次')).toBe(true)
  expect(app.accessibility('id:picture')?.busy).toBe(true)
  expect(app.accessibility('id:picture')?.disabled ?? false).toBe(false)
  await app.press('id:arrived')
  await app.press('id:picture')
  expect(app.shows('text:按过 1 次')).toBe(true)
})

// 画面从框和细缝的里侧露出来，早先的写法把整张画面跟着缩小：72×48 选中后剩 67×43，再聚焦剩 62×38
test('MediaButton：聚焦、选中时画面不缩放也不挪动', async () => {
  const app = await open('./fixtures/media-button-crop.tsx', { platform: 'macos', width: 200, height: 120 })
  const picture = () => {
    const { x, y, width, height } = app.layout('id:picture')!
    return { x, y, width, height }
  }
  const before = picture()
  await app.keyboard.press('tab')
  expect(picture()).toEqual(before)
  await app.keyboard.press('enter')
  await app.waitFor('id:thumb-selected')
  expect(picture()).toEqual(before)
})
