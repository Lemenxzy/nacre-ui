// covers: ContentSwap, Enter, Presence, PopLayer, Swap, Chevron, Shimmer
import { expect, open, test } from 'nsh/test'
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
  expect(app.texts()).toContain('弹入 / 弹出')
  await app.press('text:收起')
  await app.waitUntil(() => !app.texts().includes('弹入 / 弹出'))
  await app.press('text:出现')
  await app.waitUntil(() => app.texts().includes('弹入 / 弹出'))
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

test('Swap：值变了换内容', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:example-MotionSwap')
  expect(app.texts()).toContain('第一页的内容')
  await app.press('text:第二页')
  await app.waitUntil(() => app.texts().includes('第二页的内容'))
})

test('Chevron：随展开态转向', async () => {
  const app = await openPage('motion')
  await app.waitFor('id:demo-chevron-toggle')
  expect(app.accessibility('id:demo-chevron-toggle')?.expanded).toBe(false)
  await app.press('id:demo-chevron-toggle')
  expect(app.accessibility('id:demo-chevron-toggle')?.expanded).toBe(true)
  expect(app.texts()).toContain('已展开')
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

test('ContentSwap：减少动态效果时直接换，没有离场期', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, colorScheme: 'light', platform: 'macos', width: 1280, height: 900, reducedMotion: true })
  await app.waitFor('id:gallery-topbar')
  await app.press('id:gallery-go-motion')
  await app.waitFor('id:demo-swap')
  await app.press('id:demo-swap-level >> text:已结束')
  expect(app.texts()).toContain('已结束')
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
