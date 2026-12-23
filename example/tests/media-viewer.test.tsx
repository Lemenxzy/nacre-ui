// covers: MediaViewer
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { separatedTextContent, shot } from 'nacre-ui/testing'

async function openViewer(index = 0) {
  const app = await openPage('media-viewer')
  await app.waitFor(`id:viewer-demo-${index}`)
  await app.press(`id:viewer-demo-${index}`)
  await app.waitFor('id:media-viewer')
  return app
}

test('MediaViewer：打开显示标题、副标题与页码，缩略图条当前项读 selected', async () => {
  const app = await openViewer(1)
  expect(app.accessibility('id:media-viewer')?.label).toBe('图片与视频')
  expect(app.texts()).toContain('receipt.png')
  expect(app.texts()).toContain(separatedTextContent(['陈智源', '10:25']))
  expect(app.texts()).toContain('2/3')
  expect(app.accessibility('id:viewer-thumb-1')?.selected).toBe(true)
  expect(app.accessibility('id:viewer-thumb-0')?.selected).toBe(false)
  await shot(app, '.nsh/shots/media-viewer-light.png')
})

test('MediaViewer：两侧按钮、缩略图条与方向键切换，到头隐藏那一侧', async () => {
  const app = await openViewer(0)
  expect(app.shows('id:viewer-prev')).toBe(false)
  await app.press('id:viewer-next')
  await app.waitFor('text:2/3')
  await app.press('id:viewer-thumb-2')
  await app.waitFor('text:3/3')
  expect(app.shows('id:viewer-next')).toBe(false)
  await app.keyboard.press('left')
  await app.waitFor('text:2/3')
})

test('MediaViewer：缩放按钮与 ⌘0 还原', async () => {
  const app = await openViewer(0)
  expect(app.accessibility('id:viewer-zoom-out')?.disabled).toBe(true)
  await app.press('id:viewer-zoom-in')
  await app.waitFor('text:150%')
  await app.keyboard.press('mod+0')
  await app.waitFor('text:100%')
})

test('MediaViewer：actions 拿到当前项，Esc 与关闭钮关闭', async () => {
  const app = await openViewer(2)
  await app.press('id:viewer-action-save')
  expect(app.texts()).toContain('保存：statement.png')
  await app.keyboard.press('escape')
  await app.waitFor('id:media-viewer', { state: 'gone' })
  await app.press('id:viewer-demo-0')
  await app.waitFor('id:media-viewer')
  await app.press('id:viewer-close')
  await app.waitFor('id:media-viewer', { state: 'gone' })
})

test('MediaViewer：顶栏里的竖线 16 高、与操作按钮垂直居中，不被拉满顶栏', async () => {
  const app = await openViewer(2)
  const line = app.layout('id:viewer-divider')!
  const button = app.layout('id:viewer-action-save')!
  expect(line.height).toBe(16)
  expect(Math.abs(line.y + line.height / 2 - (button.y + button.height / 2))).toBeLessThanOrEqual(0.5)
})

async function zoomedViewer() {
  const app = await openViewer(0)
  await app.press('id:viewer-zoom-in')
  await app.press('id:viewer-zoom-in')
  await app.waitFor('text:225%')
  return app
}

test('MediaViewer：点遮罩空白关闭，点图片、顶栏与翻页钮不关闭', async () => {
  const app = await openViewer(1)
  await app.press('id:viewer-image')
  await app.press('id:viewer-title')
  await app.press('id:viewer-zoom-fit')
  await app.press('id:viewer-next')
  await app.waitFor('text:3/3')
  expect(app.shows('id:media-viewer')).toBe(true)
  const stage = app.layout('id:viewer-pan')!
  await app.press('id:media-viewer', { position: { x: 6, y: stage.y + stage.height / 2 } })
  await app.waitFor('id:media-viewer', { state: 'gone' })
})

test('MediaViewer：放大后按住拖动平移图片，边界内，松手后查看器仍开着', async () => {
  const app = await zoomedViewer()
  expect(app.accessibility('id:viewer-zoom')?.value).toBe('0,0')
  await app.dragAndHold('id:viewer-image', { x: -60, y: -40 })
  const [x, y] = app.accessibility('id:viewer-zoom')!.value!.split(',').map(Number)
  expect(x).toBeGreaterThan(30)
  expect(y).toBeGreaterThan(20)
  await app.drop()
  expect(app.shows('id:media-viewer')).toBe(true)
  await app.dragAndHold('id:viewer-image', { x: -5000, y: 5000 })
  const stage = app.layout('id:viewer-pan')!
  expect(app.accessibility('id:viewer-zoom')?.value).toBe(`${Math.round(stage.width * 1.25)},0`)
  await app.drop()
  expect(app.shows('id:media-viewer')).toBe(true)
})

test('MediaViewer：未放大时拖动不移动图片', async () => {
  const app = await openViewer(0)
  await app.drag('id:viewer-image', { x: -60, y: -40 })
  expect(app.accessibility('id:viewer-zoom')?.value ?? '0,0').toBe('0,0')
  expect(app.shows('id:media-viewer')).toBe(true)
})
