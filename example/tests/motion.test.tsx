// covers: ContentSwap, Enter, Presence, PopLayer, Swap, Chevron, Shimmer
import { expect, open, test } from './app'
import { openPage } from './gallery'

test('Enter：挂载即进场，换 key 重播', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:demo-enter')
  expect(app.texts()).toContain('进场 1')
  await app.press('id:demo-enter-replay')
  await app.waitUntil(() => app.texts().includes('进场 2'))
})

test('Presence：收起后播完退场再卸载，出现时重新挂载', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:example-MotionPresence')
  expect(app.texts()).toContain('弹入，弹出')
  await app.press('id:demo-presence-toggle')
  await app.waitUntil(() => !app.texts().includes('弹入，弹出'))
  await app.press('id:demo-presence-toggle')
  await app.waitUntil(() => app.texts().includes('弹入，弹出'))
})

test('PopLayer：放在 Presence 里，开合时淡入淡出后卸载', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:demo-poplayer-toggle')
  expect(app.shows('id:demo-poplayer')).toBe(false)
  await app.press('id:demo-poplayer-toggle')
  await app.waitFor('id:demo-poplayer')
  await app.press('id:demo-poplayer-toggle')
  await app.waitFor('id:demo-poplayer', { state: 'gone' })
})

test('Swap：进下一级、返回上一级，焦点交给换上来的控件', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:example-MotionSwap')
  await app.press('id:demo-swap-nav >> text:快捷回复')
  await app.waitFor('id:demo-swap-nav-title')
  expect(app.texts('id:demo-swap-nav-title')).toEqual(['快捷回复'])
  // 只按回车：焦点在返回钮上才回得去，回来后停在刚才那一行上才进得来
  await app.keyboard.press('enter')
  await app.waitFor('id:demo-swap-nav-title', { state: 'gone' })
  await app.keyboard.press('enter')
  await app.waitFor('id:demo-swap-nav-title')
  expect(app.texts('id:demo-swap-nav-title')).toEqual(['快捷回复'])
})

test('Chevron：随展开态转向', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:demo-chevron-toggle')
  expect(app.accessibility('id:demo-chevron-toggle')?.expanded).toBe(false)
  await app.press('id:demo-chevron-toggle')
  expect(app.accessibility('id:demo-chevron-toggle')?.expanded).toBe(true)
  await app.waitFor('id:demo-chevron-content')
})

test('ContentSwap：首次挂载不播；换 key 后换上新内容，回到不透明', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:demo-swap')
  const title = () => app.layout('id:demo-swap-title') && app.texts().filter((t) => ['待接入', '我的会话', '已结束'].includes(t)).at(-1)
  expect(title()).toBe('待接入')
  expect(app.viewStyle('id:demo-swap')?.opacity).toBe(1)
  await app.press('id:demo-swap-level >> text:我的会话')
  await app.waitUntil(() => title() === '我的会话')
  expect(app.viewStyle('id:demo-swap')?.opacity).toBe(1)
})

test('ContentSwap：连续切换只演到最新的，不排队', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:demo-swap-blur')
  // 0 → 1 → 0（「下一页」再「连跳两页」，1 + 2 = 3 ≡ 0）：停在「客户资料」，中间的「历史会话」不留下
  await app.press('id:demo-swap-blur-next')
  await app.press('id:demo-swap-blur-burst')
  await app.wait(400)
  expect(app.texts()).toContain('客户资料')
  expect(app.texts()).not.toContain('历史会话')
})

const resume = (reducedMotion: boolean) => open('./fixtures/presence-resume.tsx', { platform: 'macos', width: 400, height: 240, clock: {}, reducedMotion })

test('Presence：退到一半又打开，换上新的一份，里面的状态从头来', async () => {
  const app = await resume(false)
  await app.waitFor('id:notice')
  await app.press('id:touch')
  expect(app.shows('text:按过 1')).toBe(true)
  app.clock!.pause()
  await app.press('id:toggle')
  await app.clock!.runFor(60)
  expect(app.shows('id:notice')).toBe(true)
  await app.press('id:toggle')
  // 中间没有空的一帧，旧的一份播完退场也不会把新的带走
  expect(app.count('id:notice')).toBe(1)
  await app.clock!.runFor(400)
  expect(app.count('id:notice')).toBe(1)
  expect(app.shows('text:第 2 份')).toBe(true)
  expect(app.shows('text:按过 0')).toBe(true)
})

test('Presence：进到一半就关，从当时的样子往下退，不先闪成全显；再打开又从退到的样子接着进', async () => {
  const app = await resume(false)
  await app.waitFor('id:notice')
  app.clock!.pause()
  const read = async () => {
    await app.press('id:look')
    await app.wait(60)
    return app.texts('id:seen').join('').split(' ').map(Number) as [number, number]
  }
  await app.press('id:toggle')
  await app.clock!.runFor(400)
  await app.press('id:toggle')
  await app.clock!.runFor(30)
  const entering = await read()
  expect(entering[0]).toBeGreaterThan(0.05)
  expect(entering[0]).toBeLessThan(0.95)
  await app.press('id:toggle')
  const turned = await read()
  expect(Math.abs(turned[0] - entering[0])).toBeLessThan(0.03)
  expect(Math.abs(turned[1] - entering[1])).toBeLessThan(0.005)
  await app.clock!.runFor(30)
  const leaving = await read()
  expect(leaving[0]).toBeLessThan(entering[0])
  await app.press('id:toggle')
  const again = await read()
  console.log(JSON.stringify({ entering, turned, leaving, again }))
  expect(Math.abs(again[0] - leaving[0])).toBeLessThan(0.05)
  await app.clock!.runFor(400)
  expect((await read())[0]).toBeGreaterThan(0.99)
  expect(app.count('id:notice')).toBe(1)
})

test('Presence：减少动态效果时留 80ms 淡出再卸载', async () => {
  const app = await resume(true)
  await app.waitFor('id:notice')
  app.clock!.pause()
  await app.press('id:toggle')
  await app.clock!.runFor(40)
  expect(app.shows('id:notice')).toBe(true)
  await app.clock!.runFor(80)
  expect(app.shows('id:notice')).toBe(false)
})

test('ContentSwap：减少动态效果时直接换', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, colorScheme: 'light', platform: 'macos', width: 1280, height: 900, clock: {}, reducedMotion: true })
  await app.waitFor('id:gallery-topbar')
  await app.press('id:gallery-go-motion')
  await app.waitFor('id:demo-swap')
  app.clock!.pause()
  await app.press('id:demo-swap-level >> text:已结束')
  // 按下去就换好了，中间没有空的一帧
  expect(app.texts('id:demo-swap-title')).toContain('已结束')
  expect(app.viewStyle('id:demo-swap')?.opacity).toBe(1)
})

test('Shimmer：active 时光带扫过内容，停掉后收起，内容不受影响', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:demo-shimmer-0-sweep')
  expect(app.shows('id:demo-shimmer-1-sweep')).toBe(true)
  await app.press('id:demo-shimmer-toggle')
  await app.waitFor('id:demo-shimmer-0-sweep', { state: 'gone' })
  expect(app.texts().filter((s) => s === 'AI 生成中').length).toBe(2)
})

test('Shimmer placement="edge"：细光贴着字段底边、2pt 高，字段大小不变，停掉后收起', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:demo-shimmer-edge-0-sweep')
  const field = app.layout('id:demo-shimmer-edge-0')!
  const light = app.layout('id:demo-shimmer-edge-0-sweep')!
  expect(light.height).toBe(2)
  expect(light.y + light.height).toBe(field.y + field.height)
  expect(light.width).toBeCloseTo(field.width * 0.4, 0)
  expect(field.height).toBe(32)
  await app.press('id:demo-shimmer-edge-toggle')
  await app.waitFor('id:demo-shimmer-edge-0-sweep', { state: 'gone' })
  expect(app.layout('id:demo-shimmer-edge-0')!.height).toBe(32)
})

test('Shimmer placement="edge"：减少动态效果时不画', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, colorScheme: 'light', platform: 'macos', width: 1280, height: 900, reducedMotion: true })
  await app.waitFor('id:gallery-topbar')
  await app.press('id:gallery-go-motion')
  await app.waitFor('id:demo-shimmer-edge-0')
  expect(app.shows('id:demo-shimmer-edge-0-sweep')).toBe(false)
})
