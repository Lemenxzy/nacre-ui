// 列表三件套的边界情况（fixtures/list-polish.tsx）：长标题与无时间、SectionList 各种选中模式下的命中色、条件头像
import { expect, open, test } from 'nsh/test'

const openFixture = (platform: 'macos' | 'ios' = 'macos') =>
  open('./fixtures/list-polish.tsx', { platform, colorScheme: 'light', ...(platform === 'macos' ? { width: 900, height: 620 } : {}) })

test('ListPreview：长标题压到最窄时与时间隔 8；没有时间时标题铺满整行、不留空', async () => {
  const app = await openFixture()
  await app.waitFor('id:lp-long-title')
  const title = app.layout('id:lp-long-title')!
  const time = app.layout('id:lp-long-time')!
  expect(Math.round(time.x - (title.x + title.width))).toBe(8)
  const bare = app.layout('id:lp-notime-title')!
  const root = app.layout('id:lp-notime')!
  expect(Math.round(bare.x + bare.width)).toBe(Math.round(root.x + root.width))
})

test('SectionList 命中色跟着行的选中态：opened、checked 换选中底上的字色，只有键盘光标（current）不换；600 的标题命中带下划线，清掉关键词就没了', async () => {
  const app = await openFixture()
  await app.waitFor('id:polish-body-a')
  const hit = (id: string, part: string) => app.spanStyle(`id:polish-body-${id}-${part} >> text:出金`)
  const plain = hit('c', 'title').color
  // opened：第一行选中
  expect(app.accessibility('id:polish-a')?.selected).toBe(true)
  const selected = hit('a', 'title').color
  expect(selected).not.toBe(plain)
  expect(hit('b', 'excerpt').color).toBe(plain)
  expect(hit('a', 'title').underline).toBe(true)
  expect(hit('a', 'excerpt').underline).toBe(false)
  // checked：勾选的行同样是选中底
  await app.press('id:mode-checked')
  await app.waitUntil(() => app.accessibility('id:polish-a')?.selected === true)
  expect(hit('a', 'title').color).toBe(selected)
  // 只有键盘光标：淡底，不是选中底，命中色不换
  await app.press('id:mode-current')
  await app.waitUntil(() => app.accessibility('id:polish-a')?.selected === false)
  expect(hit('a', 'title').color).toBe(plain)
  await app.press('id:clear-keyword')
  await app.waitUntil(() => app.spanStyle('id:polish-body-a-title >> text:出金').underline === false)
})

test('SectionList 条件头像：显示时头像左缘对齐组头文字、到正文 12；隐藏后正文回到组头那条线，不留空位', async () => {
  const app = await openFixture()
  await app.waitFor('id:polish-avatar-a')
  const label = app.layout('id:polish-section-今天 >> text:今天')!
  const avatar = app.layout('id:polish-avatar-a')!
  expect(Math.round(avatar.x)).toBe(Math.round(label.x))
  expect(Math.round(app.layout('id:polish-body-a')!.x - (avatar.x + avatar.width))).toBe(12)
  await app.press('id:toggle-avatar')
  await app.waitFor('id:polish-avatar-a', { state: 'gone' })
  await app.waitUntil(() => Math.round(app.layout('id:polish-body-a')!.x) === Math.round(label.x))
})

test('SectionList 触控端：头像左缘同样对齐组头文字（触控复合行内边 10，补的那段跟着变）', async () => {
  const app = await openFixture('ios')
  await app.waitFor('id:polish-avatar-a')
  const label = app.layout('id:polish-section-今天 >> text:今天')!
  expect(Math.round(app.layout('id:polish-avatar-a')!.x)).toBe(Math.round(label.x))
})

