// covers: PageIntro
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'
import { shotOf } from './shotOf'
import { separatedTextContent } from 'nacre-ui/testing'

test('页面开头：标题、detail、aside 同一行，下面一行行内统计；不画栏头分隔线、不套卡', async () => {
  const app = await openPage('pane-header')
  await app.waitFor('id:intro-usage-title')
  expect(app.shows(`id:intro-usage >> text:${separatedTextContent(['11月5日周四', 'VIP 客服组', '港股组'])}`)).toBe(true)
  expect(app.shows('id:intro-usage >> text:每 15 秒更新')).toBe(true)
  expect(app.accessibility('id:intro-usage-stats >> label:首次在线 09:02')).not.toBeNull()
  const title = app.layout('id:intro-usage-title')!
  const stats = app.layout('id:intro-usage-stats')!
  // 统计行在标题下面、左缘对齐
  expect(stats.y).toBeGreaterThan(title.y + title.height - 1)
  expect(Math.abs(stats.x - title.x)).toBeLessThan(1)
  await shotOf(app, '.nsh/shots/page-intro-light.png')
})

test('页面开头：标题行放不下 aside 时，aside 落到标题下面一行、左对齐，不和标题叠在一起；放得下时仍在同一行', async () => {
  const app = await open('./fixtures/page-intro-narrow.tsx', { platform: 'macos', width: 1200, height: 600 })
  await app.waitFor('id:narrow-title')
  const wideTitle = app.layout('id:wide-title')!
  const wideAside = app.layout('id:wide-aside')!
  expect(wideAside.x).toBeGreaterThan(wideTitle.x + wideTitle.width)
  expect(Math.abs(wideAside.y + wideAside.height / 2 - (wideTitle.y + wideTitle.height / 2))).toBeLessThan(4)
  const title = app.layout('id:narrow-title')!
  const aside = app.layout('id:narrow-aside')!
  expect(aside.y).toBeGreaterThanOrEqual(title.y + title.height)
  const avatarless = app.layout('id:narrow')!
  expect(Math.abs(aside.x - avatarless.x)).toBeLessThan(1)
})

test('页面开头：头像占掉的宽刚好让 aside 换行时，头像没了 aside 回到标题行，再出现又换下去', async () => {
  const app = await open('./fixtures/page-intro-avatar.tsx', { platform: 'macos', width: 900, height: 300 })
  await app.waitFor('id:intro-aside')
  const box = (part: string) => app.layout(`id:intro-${part}`)!
  const below = () => box('aside').y >= box('title').y + box('title').height
  // 比标题加 aside 宽 20：头像要 28 + 12，放不下
  await app.host.send('width', { width: Math.ceil(box('title').width + 12 + box('aside').width + 20) })
  await app.waitUntil(below)
  await app.host.send('avatar', { shown: false })
  await app.waitUntil(() => !below())
  await app.host.send('avatar', { shown: true })
  await app.waitUntil(below)
})
