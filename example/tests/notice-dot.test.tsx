// covers: Tabs, DockTabs, IconButton, Badge, SidebarItem
import { expect, open, test } from 'nsh/test'
import { over, ratio, rgba } from './contrast'

const page = async (scheme: 'light' | 'dark') => {
  const app = await open('./fixtures/notice-dot.tsx', { platform: 'macos', colorScheme: scheme, width: 480, height: 520, reducedMotion: true, host: {} })
  await app.waitFor('id:rail-a-badge')
  return app
}
type App = Awaited<ReturnType<typeof page>>
const fill = (app: App, id: string) => app.viewStyle(`id:${id}`)?.backgroundColor ?? '#00000000'

// 选中底深一档，平常那个颜色的点在鲸紫深色里压着它只有 2.56：点要跟着换（组件标准 4.4）
for (const scheme of ['light', 'dark'] as const) test(`选中底上的提示点看得清，六套皮肤都有 3∶1（${scheme === 'light' ? '浅色' : '深色'}）`, async () => {
  const app = await page(scheme)
  for (const skin of ['neutral', 'olo', 'whale', 'ocean', 'rose', 'amber']) {
    await app.host.send('skin', skin)
    const paper = rgba(fill(app, 'page'))
    const low: string[] = []
    const see = (dot: string, tint: string) => {
      const ground = over(fill(app, tint), paper)
      const got = ratio(over(fill(app, dot), ground), ground)
      if (got < 3) low.push(`${skin} ${dot} ${got.toFixed(2)}`)
    }
    see('rail-a-badge', 'rail-selection')
    see('dock-a-badge', 'dock-group-a')
    see('pill-a-badge-fill', 'pill-a')
    see('on-dot', 'on')
    see('filled-dot', 'filled')
    see('here-badge-fill', 'here-selection')
    see('late-badge-fill', 'late-selection')
    expect(low).toEqual([])
  }
})

test('图标页签上的点外面留一圈页签自己的底：选中的是选中底，指着的跟着变，和开着的图标钮一样', async () => {
  const app = await page('light')
  const ring = (tab: string) => app.layout(`id:${tab}-badge-ring`)!
  const dot = (tab: string) => app.layout(`id:${tab}-badge`)!
  for (const tab of ['rail-a', 'dock-a', 'dock-b']) {
    expect([dot(tab).x - ring(tab).x, dot(tab).y - ring(tab).y, ring(tab).width - dot(tab).width]).toEqual([2, 2, 4])
  }
  const tint = fill(app, 'rail-selection')
  expect(fill(app, 'rail-a-badge-ring')).toBe(tint)
  expect(fill(app, 'dock-a-badge-ring')).toBe(tint)
  expect(fill(app, 'rail-b-badge-ring')).toBe('#00000000')
  expect(fill(app, 'rail-a-badge')).toBe(fill(app, 'on-dot'))
  // 收起的侧栏里当前页的点也一样
  expect(fill(app, 'here-badge-ring-state')).toBe(fill(app, 'here-selection'))
  expect(fill(app, 'there-badge-ring-state')).toBe('#00000000')
  await app.hover('id:rail-b')
  await app.waitUntil(() => fill(app, 'rail-b-badge-ring') === fill(app, 'rail-b'))
  expect(fill(app, 'rail-b')).not.toBe('#00000000')
  await app.hover('id:there')
  await app.waitUntil(() => fill(app, 'there-badge-ring-state') === fill(app, 'there'))
  expect(fill(app, 'there')).not.toBe('#00000000')
})
