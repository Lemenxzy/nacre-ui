// covers: MediaViewer
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { realPlatform, separatedTextContent, shot } from 'nacre-ui/testing'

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

/** 键盘夹具：前面一颗按钮、三张缩略图、后面一颗按钮 */
const openKeys = () => open('./fixtures/media-viewer-keys.tsx', { platform: 'macos', width: 900, height: 700 })

test('MediaViewer：Tab 只在查看器里转，关掉后焦点回到打开它的那张图', async () => {
  const app = await openKeys()
  // 前面的按钮、第一张、第二张
  for (let i = 0; i < 3; i++) await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('text:2/3')
  // 停靠点：适合窗口、放大、复制、关闭、上一个、下一个、缩略图条（缩小已到底、禁用着），转一圈回到打开时的关闭钮
  for (let i = 0; i < 7; i++) await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('id:media-viewer', { state: 'gone' })
  expect(app.texts('id:pressed').join('')).toBe('')
  // 焦点在第二张上：再按一次回车打开的还是它
  await app.keyboard.press('enter')
  await app.waitFor('text:2/3')
  await app.keyboard.press('escape')
  await app.waitFor('id:media-viewer', { state: 'gone' })
  await app.keyboard.press('enter')
  await app.waitFor('text:2/3')
})

test('MediaViewer：缩略图条只占一站，停在当前这张；用方向键、Home、End 换了一张，焦点跟过去', async () => {
  const app = await openKeys()
  await app.press('id:thumb-0')
  await app.waitFor('text:1/3')
  const press = async (...keys: string[]) => {
    for (const key of keys) {
      await app.keyboard.press(key)
      await app.wait(200)
    }
  }
  // 从关闭钮往后：下一个、缩略图条。换一张以后焦点还在条上，往回一站就是切换钮；丢了的话往回走到的是条自己，回车没有反应
  await press('tab', 'tab', 'right')
  await app.waitFor('text:2/3')
  await press('shift+tab', 'enter')
  await app.waitFor('text:3/3')
  await press('tab', 'home')
  await app.waitFor('text:1/3')
  await press('shift+tab', 'enter')
  await app.waitFor('text:2/3')
  await press('tab', 'end')
  await app.waitFor('text:3/3')
  await press('shift+tab', 'enter')
  await app.waitFor('text:2/3')
})

test('MediaViewer：开着时弹出的提示画在查看器上面，点提示上的关闭钮不会关掉查看器', async () => {
  const app = await openKeys()
  await app.press('id:thumb-0')
  await app.waitFor('id:media-viewer')
  await app.press('id:viewer-action-copy')
  await app.waitFor('id:toast')
  expect(app.count('id:toast')).toBe(1)
  await app.press('id:toast-close')
  await app.waitFor('id:toast', { state: 'gone' })
  expect(app.shows('id:media-viewer')).toBe(true)
  // 查看器关掉后还没收的提示交还页面画
  await app.press('id:viewer-action-copy')
  await app.waitFor('id:toast')
  await app.keyboard.press('escape')
  await app.waitFor('id:media-viewer', { state: 'gone' })
  expect(app.count('id:toast')).toBe(1)
})

test('MediaViewer：用键盘翻到头，切换钮没了，焦点交给另一侧那颗', async () => {
  const app = await openViewer(1)
  // 从关闭钮往后两下是「下一个」
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  await app.waitFor('text:3/3')
  expect(app.shows('id:viewer-next')).toBe(false)
  await app.keyboard.press('enter')
  await app.waitFor('text:2/3')
})

test('MediaViewer：放大后方向键先移动画面，到图的边了才切换', async () => {
  const app = await zoomedViewer()
  const at = () => (app.accessibility('id:viewer-zoom')?.value ?? '0,0').split(',').map(Number)
  await app.keyboard.press('right')
  const [first] = at()
  expect(first).toBeGreaterThan(0)
  expect(app.shows('text:1/3')).toBe(true)
  await app.keyboard.press('down')
  expect(at()[1]).toBeGreaterThan(0)
  for (let i = 0; i < 8 && app.shows('text:1/3'); i++) await app.keyboard.press('right')
  await app.waitFor('text:2/3')
  // 换了一张，缩放还原，方向键照旧切换
  expect(app.shows('text:100%')).toBe(true)
  await app.keyboard.press('left')
  await app.waitFor('text:1/3')
})

test('MediaViewer：百分比按钮的读屏名带上现在的倍数和作用', async () => {
  const app = await openViewer(0)
  expect(app.accessibility('id:viewer-zoom-fit')?.label).toBe('100%，适合窗口')
  await app.press('id:viewer-zoom-in')
  await app.waitFor('text:150%')
  expect(app.accessibility('id:viewer-zoom-fit')?.label).toBe('150%，适合窗口')
})

test('MediaViewer：图加载不出来时写原因和「重试」，再按还是加载这一张', async () => {
  const app = await openViewer(0)
  expect(app.shows('id:viewer-failed')).toBe(false)
  await app.failImages('data:image/svg+xml*')
  await app.waitFor('id:viewer-failed')
  expect(app.shows('id:viewer-failed >> text:图片打不开')).toBe(true)
  expect(app.shows('id:viewer-image')).toBe(false)
  await app.press('id:viewer-retry')
  await app.waitFor('id:viewer-failed')
  expect(app.shows('text:1/3')).toBe(true)
})

test('MediaViewer：拿不到地址时写调用方给的原因，重试换到新地址后画出图，焦点回到关闭钮', async () => {
  const app = await openPage('media-viewer')
  await app.press('id:viewer-failed-open')
  await app.waitFor('id:viewer-failed')
  expect(app.shows('id:viewer-failed >> text:链接已过期')).toBe(true)
  // 只有一张图：关闭钮后面就是「重试」
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(app.accessibility('id:viewer-retry')?.busy).toBe(true)
  await app.waitFor('id:viewer-failed', { state: 'gone' })
  expect(app.shows('id:viewer-image')).toBe(true)
  await app.wait(50)
  await app.keyboard.press('enter')
  await app.waitFor('id:media-viewer', { state: 'gone' })
})

test('MediaViewer：地址还没到时放占位，视频没有缩放', async () => {
  const app = await openPage('media-viewer')
  await app.press('id:viewer-loading-open')
  await app.waitFor('id:viewer-loading')
  expect(app.shows('id:viewer-failed')).toBe(false)
  await app.keyboard.press('escape')
  await app.waitFor('id:media-viewer', { state: 'gone' })
  await app.press('id:viewer-video-open')
  await app.waitFor('id:viewer-video')
  expect(app.shows('id:viewer-zoom-in')).toBe(false)
})

// 会话的查看器每次都现拼一份 items：翻页、别的图换到地址，条目全是新对象，地址没有变
const openRebuilt = async (platform: 'macos' | 'ios') => {
  const app = await open('./fixtures/media-viewer-rebuilt.tsx', { platform, ...(platform === 'macos' ? { width: 900, height: 640 } : {}) })
  await app.press('id:open')
  await app.waitFor('id:media-viewer')
  return app
}

test('MediaViewer：调用方重拼了 items、地址没变，图的结果留着，不退回加载中；放大的倍数也留着，换一张才还原', async () => {
  const app = await openRebuilt('macos')
  await app.press('id:viewer-zoom-in')
  await app.waitFor('text:150%')
  // 真窗口里图会画出来；无头没有「加载好了」这回事，用打不开代替
  const real = await realPlatform(app)
  if (real) await app.waitFor('id:viewer-loading', { state: 'gone' })
  else {
    await app.failImages('data:image/svg+xml*')
    await app.waitFor('id:viewer-failed')
  }
  await app.press('id:viewer-action-rebuild')
  await app.wait(100)
  expect(app.shows('id:viewer-loading')).toBe(false)
  expect(app.shows('id:viewer-failed')).toBe(!real)
  expect(app.shows('text:150%')).toBe(true)
  await app.press('id:viewer-next')
  await app.waitFor('text:2/3')
  await app.waitFor('text:100%')
})

test('MediaViewer：重试以后还是拿不到、原因也没变，「重试」停止转圈，能再按', async () => {
  const app = await openRebuilt('macos')
  await app.press('id:viewer-thumb-2')
  await app.waitFor('id:viewer-failed')
  await app.press('id:viewer-retry')
  expect(app.accessibility('id:viewer-retry')?.busy).toBe(true)
  await app.waitUntil(() => app.texts('id:retried').join('') === '1')
  await app.waitUntil(() => app.accessibility('id:viewer-retry')?.busy !== true)
  expect(app.shows('id:viewer-failed >> text:链接已过期')).toBe(true)
})

test('MediaViewer 手机：翻一页，各页的结果留着，不退回加载中', async () => {
  const app = await openRebuilt('ios')
  await app.failImages('data:image/svg+xml*')
  await app.waitUntil(() => app.count('id:viewer-failed') === 3)
  await app.scroll('id:viewer-pager', 400)
  await app.waitFor('text:2/3')
  await app.wait(100)
  expect(app.count('id:viewer-loading')).toBe(0)
  expect(app.count('id:viewer-failed')).toBe(3)
})
