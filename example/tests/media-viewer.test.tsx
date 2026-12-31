// covers: MediaViewer
import { expect, open, test } from './app'
import { openPage } from './gallery'
import { realWindow } from './window'
import { realPlatform, separatedTextContent, shot } from 'nacre-ui/testing'

async function openViewer(index = 0) {
  const app = await openPage('media-viewer')
  await app.waitFor(`id:viewer-demo-${index}`)
  await app.press(`id:viewer-demo-${index}`)
  await app.waitFor('id:media-viewer')
  await settled(app)
  return app
}

type App = Awaited<ReturnType<typeof open>>

/** 展开的 220ms 里不接翻页和缩放 */
const settled = (app: App) => app.wait(320)
const percent = (app: App) => Number(app.accessibility('id:viewer-zoom-fit')!.label!.split('%')[0])
const at = (app: App) => (app.accessibility('id:viewer-zoom')?.value ?? '0,0').split(',').map(Number)

// 以整页客户区为准。macOS 可能缩小请求的窗口，网页驱动没有 window.state()。
// 第一张原图 1200 × 800。翻页键各占 56，顶栏 44，底栏 64，上下各留 16。
// 按两侧上限先算图能占多少，面板取整后再算实际可用倍数。期望值不读面板或缩放结果。
function firstPhoto(app: App) {
  const area = app.layout('id:ui-gallery')!
  const width = area.width * 0.8, height = area.height * 0.85
  const fit = Math.min(1, (width - 112) / 1200, (height - 140) / 800)
  const w = Math.min(Math.floor(width), Math.round(1200 * fit) + 112)
  const h = Math.min(Math.floor(height), Math.round(800 * fit) + 140)
  const scale = Math.min(1, (w - 112) / 1200, (h - 140) / 800)
  return { w, h, scale, percent: Math.round(scale * 100) }
}

// 从适合窗口逐档按到目标。每步都核对，不能跳过 75% 这一档，或按到结果为止。
async function zoomInTo(app: App, target: 100 | 200) {
  const fit = firstPhoto(app)
  expect(percent(app)).toBe(fit.percent)
  for (const step of [25, 50, 75, 100, 150, 200]) {
    if (step / 100 <= fit.scale + 0.001 || step > target) continue
    await app.press('id:viewer-zoom-in')
    await app.waitFor(`text:${step}%`)
    expect(percent(app)).toBe(step)
  }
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

test('MediaViewer：两侧按钮、缩略图条与方向键切换，到头变灰、不隐藏，面板和按钮的位置不变', async () => {
  const app = await openViewer(0)
  const places = () => ['id:viewer-panel', 'id:viewer-prev', 'id:viewer-next'].map((id) => app.layout(id))
  const before = places()
  expect(app.accessibility('id:viewer-prev')?.disabled).toBe(true)
  await app.press('id:viewer-next')
  await app.waitFor('text:2/3')
  expect(app.accessibility('id:viewer-prev')?.disabled).toBe(false)
  await app.press('id:viewer-thumb-2')
  await app.waitFor('text:3/3')
  expect(app.accessibility('id:viewer-next')?.disabled).toBe(true)
  expect(places()).toEqual(before)
  await app.keyboard.press('left')
  await app.waitFor('text:2/3')
})

test('MediaViewer：面板按图定大小，小窗口里等比缩', async () => {
  const app = await openViewer(0)
  const fit = firstPhoto(app)
  const panel = app.layout('id:viewer-panel')!
  expect([panel.width, panel.height]).toEqual([fit.w, fit.h])
  expect(percent(app)).toBe(fit.percent)
  const image = app.layout('id:viewer-image')!
  const prev = app.layout('id:viewer-prev')!
  expect(prev.x + prev.width).toBeLessThanOrEqual(image.x)
})

test('MediaViewer：缩放按钮和 ⌘=、⌘- 走档位，⌘0 实际大小，⌘9 适合窗口，点百分比两头换', async () => {
  const app = await openViewer(0)
  const press = async (how: () => Promise<void>, to: number) => {
    await how()
    await app.waitFor(`text:${to}%`)
  }
  const fit = firstPhoto(app)
  await zoomInTo(app, 100)
  await press(() => app.keyboard.press('mod+='), 150)
  await press(() => app.keyboard.press('mod+0'), 100)
  await press(() => app.press('id:viewer-zoom-out'), 75)
  await press(() => app.keyboard.press('mod+-'), 50)
  await press(() => app.keyboard.press('mod+9'), fit.percent)
  await press(() => app.press('id:viewer-zoom-fit'), 100)
  await press(() => app.press('id:viewer-zoom-fit'), fit.percent)
  for (let i = 0; i < 12; i++) await app.keyboard.press('mod+-')
  await app.waitFor('text:25%')
  expect(app.accessibility('id:viewer-zoom-out')?.disabled).toBe(true)
  for (let i = 0; i < 12; i++) await app.keyboard.press('mod+=')
  await app.waitFor('text:800%')
  expect(app.accessibility('id:viewer-zoom-in')?.disabled).toBe(true)
})

test('MediaViewer：双击在适合窗口和实际大小之间换，双击的点不动', async () => {
  const app = await openViewer(0)
  const image = app.layout('id:viewer-image')!
  const position = { x: image.width / 4, y: image.height / 2 }
  const twice = async () => {
    await app.press('id:viewer-zoom', { position })
    await app.press('id:viewer-zoom', { position })
  }
  await twice()
  await app.waitFor('text:100%')
  const [x, y] = at(app)
  expect(x).toBeGreaterThan(20)
  expect(y).toBe(0)
  await app.wait(800)
  await twice()
  await app.waitFor(`text:${firstPhoto(app).percent}%`)
})

test('MediaViewer：⌘ 加双指滑缩放，松开后同一串滑动不平移；不按时放大了才平移', async () => {
  const app = await openPage('media-viewer', { clock: {} })
  await app.press('id:viewer-demo-0')
  await app.wait(1000)
  await app.wheel('id:viewer-zoom', { y: 60 })
  expect([percent(app), ...at(app)]).toEqual([firstPhoto(app).percent, 0, 0])
  await app.keyboard.press('mod+0')
  await app.waitFor('text:100%')
  await app.keyboard.down('meta')
  await app.wheel('id:viewer-zoom', { y: -20 })
  await app.keyboard.up('meta')
  await app.wheel('id:viewer-zoom', { y: 40 })
  expect(percent(app)).toBe(105)
  expect(at(app)[1]).toBe(0)
  await app.wait(200)
  await app.wheel('id:viewer-zoom', { y: 40 })
  expect(at(app)[1]).toBe(-40)
  expect(percent(app)).toBe(105)
})

test('MediaViewer：按着 ⌘ 或 Ctrl 滑 100 点放大 25%，一个事件最多 12%', async () => {
  for (const key of ['meta', 'control'] as const) {
    const app = await openPage('media-viewer', { clock: {} })
    await app.press('id:viewer-demo-0')
    await app.wait(1000)
    await app.keyboard.press('mod+0')
    await app.waitFor('text:100%')
    await app.keyboard.down(key)
    for (let i = 0; i < 5; i++) await app.wheel('id:viewer-zoom', { y: -20 })
    expect(percent(app)).toBe(125)
    await app.keyboard.press('mod+0')
    await app.waitFor('text:100%')
    await app.wheel('id:viewer-zoom', { y: -900 })
    expect(percent(app)).toBe(112)
    await app.keyboard.up(key)
  }
})

test('MediaViewer：actions 拿到当前项，Esc 与关闭钮关闭', async () => {
  const app = await openViewer(2)
  await app.press('id:viewer-action-save')
  expect(app.texts()).toContain('保存：statement.png')
  await app.keyboard.press('escape')
  await app.waitFor('id:media-viewer', { state: 'gone' })
  await app.press('id:viewer-demo-0')
  await app.waitFor('id:media-viewer')
  await settled(app)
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
  await zoomInTo(app, 200)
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
  await app.press('id:media-viewer', { position: { x: 6, y: 400 } })
  await app.waitFor('id:media-viewer', { state: 'gone' })
})

test('MediaViewer：放大后按住拖动平移图片，边界内，松手后查看器仍开着', async () => {
  const app = await zoomedViewer()
  expect(app.accessibility('id:viewer-zoom')?.value).toBe('0,0')
  await app.dragAndHold('id:viewer-image', { x: -60, y: -40 })
  const [x, y] = at(app)
  expect(x).toBeLessThan(-30)
  expect(y).toBeLessThan(-20)
  await app.drop()
  expect(app.shows('id:media-viewer')).toBe(true)
  await app.dragAndHold('id:viewer-image', { x: -5000, y: 5000 })
  const stage = app.layout('id:viewer-zoom')!
  expect(at(app)).toEqual([-(2400 - stage.width) / 2, (1600 - stage.height) / 2])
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
  await settled(app)
  // 停靠点：缩小、百分比、放大、复制、关闭、上一个、下一个、缩略图条，转一圈回到打开时的关闭钮
  for (let i = 0; i < 8; i++) await app.keyboard.press('tab')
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
  await settled(app)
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
  await settled(app)
  // 查看器关掉后还没收的提示交还页面画
  await app.press('id:viewer-action-copy')
  await app.waitFor('id:toast')
  await app.keyboard.press('escape')
  await app.waitFor('id:media-viewer', { state: 'gone' })
  expect(app.count('id:toast')).toBe(1)
})

test('MediaViewer：用键盘翻到头，切换钮变灰，焦点还在原处，再按回车没有反应', async () => {
  const app = await openViewer(1)
  // 从关闭钮往后两下是「下一个」
  for (const key of ['tab', 'tab', 'enter']) await app.keyboard.press(key)
  await app.waitFor('text:3/3')
  await app.keyboard.press('enter')
  expect(app.shows('text:3/3')).toBe(true)
  await app.keyboard.press('shift+tab')
  await app.keyboard.press('enter')
  await app.waitFor('text:2/3')
})

test('MediaViewer：放大后方向键先移动画面，到图的边了才切换', async () => {
  const app = await zoomedViewer()
  await app.keyboard.press('right')
  expect(at(app)[0]).toBeLessThan(0)
  expect(app.shows('text:1/3')).toBe(true)
  await app.keyboard.press('down')
  expect(at(app)[1]).toBeLessThan(0)
  for (let i = 0; i < 8 && app.shows('text:1/3'); i++) await app.keyboard.press('right')
  await app.waitFor('text:2/3')
  // 换了一张，缩放还原，方向键照旧切换
  expect(at(app)).toEqual([0, 0])
  await app.keyboard.press('left')
  await app.waitFor('text:1/3')
})

test('MediaViewer：百分比按钮的读屏名带上现在的倍数和作用', async () => {
  const app = await openViewer(0)
  expect(app.accessibility('id:viewer-zoom-fit')?.label).toBe(`${firstPhoto(app).percent}%，实际大小`)
  await zoomInTo(app, 100)
  expect(app.accessibility('id:viewer-zoom-fit')?.label).toBe('100%，适合窗口')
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
  await settled(app)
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
  await settled(app)
  return app
}

test('MediaViewer：调用方重拼了 items、地址没变，图的结果留着，不退回加载中；放大的倍数也留着，换一张才还原', async () => {
  const app = await openRebuilt('macos')
  const opened = percent(app)
  await app.press('id:viewer-zoom-in')
  await app.waitUntil(() => percent(app) > opened)
  const zoomed = percent(app)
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
  expect(percent(app)).toBe(zoomed)
  await app.press('id:viewer-next')
  await app.waitFor('text:2/3')
  await app.waitFor(`text:${opened}%`)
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

/** 停着时钟看展开、收起的一半 */
const flying = async (options: { reducedMotion?: boolean } = {}) => {
  const app = await open('./fixtures/media-viewer-origin.tsx', { platform: 'macos', width: 1200, height: 900, clock: {}, ...options })
  await app.waitFor('id:thumb-a')
  app.clock!.pause()
  return { app, run: (ms: number) => app.clock!.runFor(ms) }
}

test('MediaViewer：从缩略图展开，到位才能翻页；收回翻到的那张', async () => {
  const { app, run } = await flying()
  await app.press('id:thumb-a')
  await app.waitFor('id:viewer-panel')
  await run(80)
  expect(app.texts('id:asked')).toEqual(['a'])
  await app.keyboard.press('right')
  await run(20)
  expect(app.texts()).toContain('1/2')
  await run(300)
  expect(app.texts('id:state')).toEqual(['到位 1，收完 0'])
  await app.keyboard.press('right')
  await run(20)
  expect(app.texts()).toContain('2/2')
  await app.keyboard.press('escape')
  await run(80)
  expect(app.texts('id:asked')).toEqual(['a b'])
  expect(app.shows('id:viewer-panel')).toBe(true)
  await run(200)
  expect(app.shows('id:viewer-panel')).toBe(false)
  expect(app.texts('id:state')).toEqual(['到位 1，收完 1'])
})

test('MediaViewer：展开到一半按 Esc 直接到位、不关；收起到一半再按立刻收完', async () => {
  const { app, run } = await flying()
  await app.press('id:thumb-a')
  await app.waitFor('id:viewer-panel')
  await run(60)
  await app.keyboard.press('escape')
  await run(20)
  expect(app.texts('id:state')).toEqual(['到位 1，收完 0'])
  await app.keyboard.press('escape')
  await run(60)
  expect(app.shows('id:viewer-panel')).toBe(true)
  await app.keyboard.press('escape')
  await run(20)
  expect(app.shows('id:viewer-panel')).toBe(false)
  expect(app.texts('id:state')).toEqual(['到位 1，收完 1'])
})

test('MediaViewer：减少动态效果时只淡入淡出，80ms 就到位', async () => {
  const { app, run } = await flying({ reducedMotion: true })
  await app.press('id:thumb-a')
  await app.waitFor('id:viewer-panel')
  await run(130)
  expect(app.texts('id:state')).toEqual(['到位 1，收完 0'])
  await app.keyboard.press('escape')
  await run(130)
  expect(app.texts('id:state')).toEqual(['到位 1，收完 1'])
})

test('MediaViewer：打开时地址还没到，先按估的大小打开，地址到了、量出大小以后改成贴着图', async () => {
  const app = await open('./fixtures/media-viewer-late.tsx', {
    platform: 'macos',
    width: 1200,
    height: 900,
    // 无窗模拟器不解码图片。真窗用夹具自己的 160 × 120 图，不注入模块。
    modules: realWindow ? undefined : { nsh: { 'Image.getSize': () => ({ width: 160, height: 120 }) } },
  })
  const size = () => {
    const box = app.layout('id:viewer-panel')
    return box && [box.width, box.height]
  }
  await app.waitUntil(() => size()?.[0] === 752)
  await app.keyboard.press('ctrl+alt+a')
  await app.waitUntil(() => size()?.[0] === 480)
  expect(size()).toEqual([480, 360])
  if (realWindow) {
    await app.waitFor('id:viewer-image')
    await app.waitFor('id:viewer-loading', { state: 'gone' })
    expect(app.shows('id:viewer-failed')).toBe(false)
  }
})
