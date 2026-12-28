// covers: Progress, RatioBar
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('额度比例：25% 占轨道四分之一，读屏不报告任务进度', async () => {
  const app = await openPage('progress')
  await app.waitFor('id:ratio-reading')
  expect(app.layout('id:ratio-reading-fill')!.width).toBe(app.layout('id:ratio-reading')!.width / 4)
  expect(app.accessibility('id:ratio-reading')?.role).toBe('text')
  expect(app.accessibility('id:ratio-reading')?.label).toBe('剩余额度')
  expect(app.accessibility('id:ratio-reading')?.value).toBe('25%')
})

test('RatioBar success：80% 占轨道五分之四，读屏报 80%', async () => {
  const app = await openPage('progress')
  await app.waitFor('id:ratio-reading-success')
  expect(app.layout('id:ratio-reading-success-fill')!.width).toBe(app.layout('id:ratio-reading-success')!.width * 0.8)
  expect(app.accessibility('id:ratio-reading-success')?.value).toBe('80%')
})

test('比例越界时读屏报出的数值与轨道端点一致', async () => {
  const app = await open('./fixtures/ratio-limits.tsx', { width: 320, height: 240 })
  for (const [id, percent] of [['under', 0], ['over', 100]] as const) {
    expect(app.accessibility(`id:${id}`)?.value).toBe(`${percent}%`)
    const track = app.layout(`id:${id}`)!
    expect(track.width).toBeGreaterThan(0)
    // 零宽节点在 headless 中没有可见边界。
    const fill = app.layout(`id:${id}-fill`)
    expect(fill?.width ?? 0).toBe(track.width * percent / 100)
  }
})

test('Progress：progressbar 角色、读 label；sm 2pt、md 4pt，横向撑满父容器', async () => {
  const app = await openPage('progress')
  await app.waitFor('id:example-ProgressUsage')
  const node = app.accessibility('id:progress-usage')!
  expect(node.role).toBe('progressbar')
  expect(node.label).toBe('环境自检')
  const sm = app.layout('id:progress-usage')!
  expect(sm.height).toBe(2)
  expect(sm.width).toBe(280)
  expect(app.layout('id:progress-md')!.height).toBe(4)
  // 填充撑满轨道，进度靠 scaleX 表达，不改布局
  expect(app.layout('id:progress-usage-fill')!.width).toBe(280)
})

test('Progress：value 变化时说明文字跟着走；不定进度也渲染填充层', async () => {
  const app = await openPage('progress')
  await app.waitFor('id:example-ProgressUsage')
  expect(app.texts()).toContain('正在检测第 4 / 8 项')
  await app.press('id:progress-usage-next')
  expect(app.texts()).toContain('正在检测第 5 / 8 项')
  expect(app.accessibility('id:progress-indeterminate')?.role).toBe('progressbar')
  expect(app.shows('id:progress-indeterminate-fill')).toBe(true)
  await shotOf(app, '/tmp/loc-sync/gaps/progress-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/gaps/progress-dark.png')
})

test('量表和分段条：指着时提示里读得出名称、数值和占比，窄的一段也读得出', async () => {
  const app = await open('./fixtures/chart-hover.tsx', { platform: 'macos', width: 480, height: 420 })
  await app.waitFor('id:ratio')
  await app.hover('id:ratio')
  await app.waitFor('text:剩余额度，25.6%')
  await app.hover('id:break-bar')
  await app.waitFor('text:小休 6m，2%')
})
