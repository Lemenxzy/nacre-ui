// covers: Avatar
import { expect, open, test } from 'nsh/test'
import { AUTHOR_COLORS, authorColor, avatarInitials, toneIndex } from 'nacre-ui'
import { openPage } from './gallery'
import { shotOf } from './shotOf'

test('Avatar：按 size 定宽高；无图时首字兜底，person 时人形兜底；可叠状态角标', async () => {
  const app = await openPage('avatar')
  await app.waitFor('id:example-AvatarSizes')
  const box = app.layout('id:avatar-36')!
  expect([box.width, box.height]).toEqual([36, 36])
  expect(app.texts()).toContain('陈')
  expect(app.shows('id:avatar-person')).toBe(true)
  expect(app.count('label:在线')).toBeGreaterThan(0)
  // 圆头像：右上、右下的角标中心都落在圆周 45° 处（贴着圆边，不悬在外框角上）
  const avatar = app.layout('id:avatar-two-badges')!
  const top = app.layout('id:avatar-top-status')!
  const bottom = app.layout('id:avatar-bottom-alert')!
  const r = avatar.width / 2
  const onRim = (dot: { x: number; y: number; width: number; height: number }) => Math.hypot(dot.x + dot.width / 2 - (avatar.x + r), dot.y + dot.height / 2 - (avatar.y + r))
  expect(Math.abs(onRim(top) - r)).toBeLessThanOrEqual(1)
  expect(Math.abs(onRim(bottom) - r)).toBeLessThanOrEqual(1)
  expect(top.x + top.width / 2).toBeGreaterThan(avatar.x + r)
  expect(top.y + top.height / 2).toBeLessThan(avatar.y + r)
  expect(bottom.y + bottom.height / 2).toBeGreaterThan(avatar.y + r)
  await app.scroll('id:gallery-scroll', Math.max(0, avatar.y - 360))
  await shotOf(app, '/tmp/loc-sync/gaps/avatar-badges-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/gaps/avatar-badges-dark.png')
})

test('Avatar 形状：默认正圆，状态点压在圆边 45° 处；shape="rounded" 画圆角方形，状态点贴外框右下角', async () => {
  const app = await openPage('avatar')
  await app.waitFor('id:example-AvatarShapes')
  const circle = app.layout('id:avatar-shape-circle')!
  const circleDot = app.layout('id:avatar-shape-circle-dot')!
  const r = circle.width / 2
  const dx = circleDot.x + circleDot.width / 2 - (circle.x + r)
  const dy = circleDot.y + circleDot.height / 2 - (circle.y + r)
  expect(Math.abs(Math.hypot(dx, dy) - r)).toBeLessThanOrEqual(1)
  expect(Math.abs(dx - dy)).toBeLessThanOrEqual(1)
  const rounded = app.layout('id:avatar-shape-rounded')!
  const roundedDot = app.layout('id:avatar-shape-rounded-dot')!
  expect([rounded.width, rounded.height]).toEqual([36, 36])
  expect([roundedDot.x + roundedDot.width, roundedDot.y + roundedDot.height]).toEqual([rounded.x + rounded.width, rounded.y + rounded.height])
  // 小头像（24，图标栏的自己）用 sm 点：直径不超过头像的 0.4 倍；中心在 45° 线上、沿线往外推了 1～2pt；
  // 点不压进首字的外框（取最宽的拉丁双字母 WM：点这个圆和首字的文字框不相交）
  const small = app.layout('id:avatar-shape-small')!
  const smallDot = app.layout('id:avatar-shape-small-dot')!
  const initials = app.layout('id:avatar-shape-small >> text:WM')!
  expect(smallDot.width).toBeLessThanOrEqual(small.width * 0.4)
  const sr = small.width / 2
  const scx = smallDot.x + smallDot.width / 2
  const scy = smallDot.y + smallDot.height / 2
  const sdx = scx - (small.x + sr)
  const sdy = scy - (small.y + sr)
  expect(Math.abs(sdx - sdy)).toBeLessThanOrEqual(1)
  expect(Math.hypot(sdx, sdy) - sr).toBeGreaterThanOrEqual(1)
  expect(Math.hypot(sdx, sdy) - sr).toBeLessThanOrEqual(2.5)
  const nearX = Math.min(Math.max(scx, initials.x), initials.x + initials.width)
  const nearY = Math.min(Math.max(scy, initials.y), initials.y + initials.height)
  expect(Math.hypot(scx - nearX, scy - nearY)).toBeGreaterThanOrEqual(smallDot.width / 2)
  await app.scroll('id:gallery-scroll', Math.max(0, rounded.y - 360))
  await shotOf(app, '.nsh/shots/avatar-shapes-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '.nsh/shots/avatar-shapes-dark.png')
})

test('Avatar colorSeed：同一个种子同一号色、和人名色同号；colorIndex 覆盖种子取到的号', async () => {
  const app = await openPage('avatar')
  await app.waitFor('id:example-AvatarColors')
  expect(toneIndex('mid-101')).toBe(5)
  const color = (selector: string) => app.spanStyle(selector).color
  const base = color('id:avatar-seed-mid-102 >> text:黄 >> nth=0')
  // 不同的人（种子）取到不同号；顺延一号后和原来那号不同
  expect(color('id:avatar-seed-mid-101 >> text:陈 >> nth=0')).not.toBe(base)
  expect(color('id:avatar-index-override >> text:黄 >> nth=0')).not.toBe(base)
  expect(authorColor('mid-102')).toBe(AUTHOR_COLORS[toneIndex('mid-102')])
  expect(authorColor('mid-102', toneIndex('mid-102') + 1)).toBe(AUTHOR_COLORS[(toneIndex('mid-102') + 1) % AUTHOR_COLORS.length])
})

test('Avatar onPress：是按钮，读名字与展开态，点一下触发', async () => {
  const app = await openPage('avatar')
  await app.waitFor('id:example-AvatarPressable')
  const node = app.accessibility('id:avatar-pressable')!
  expect(node.role).toBe('button')
  expect(node.label).toBe('查看客户信息')
  expect(node.expanded).toBe(false)
  await app.press('id:avatar-pressable')
  expect(app.texts()).toContain('客户栏已打开')
  expect(app.accessibility('id:avatar-pressable')?.expanded).toBe(true)
  // 不可点的头像不是读屏节点
  expect(app.accessibility('id:avatar-36')?.role ?? null).toBe(null)
  await shotOf(app, '/tmp/loc-sync/gaps/avatar-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '/tmp/loc-sync/gaps/avatar-dark.png')
})

test('Avatar：和名字并排时，按哪一个都打开同一处；头像悬停出提示', async () => {
  const app = await openPage('avatar')
  await app.waitFor('id:example-AvatarSharedHover')
  await app.scroll('id:gallery-scroll', Math.max(0, app.layout('id:avatar-shared')!.y - 360))
  await app.press('id:avatar-shared-name')
  await app.waitFor('text:已打开客户详情')
  await app.hover('id:avatar-shared')
  await app.waitFor('text:查看客户详情：黄诗涵')
})

test('Avatar：打开着报展开，禁用的按不动', async () => {
  const app = await open('./fixtures/avatar-states.tsx', { platform: 'macos', width: 300, height: 200 })
  await app.waitFor('id:off')
  expect(app.enabled('id:off')).toBe(false)
  await app.press('id:on')
  await app.waitFor('text:按了 1 次')
  expect(app.accessibility('id:on')?.expanded).toBe(true)
  await app.press('id:off').catch(() => {})
  expect(app.shows('text:按了 1 次')).toBe(true)
})

test('Avatar：一个地址加载失败后换了地址，重新加载新图', async () => {
  const app = await open('./fixtures/avatar-src.tsx', { platform: 'macos', width: 400, height: 300 })
  await app.waitFor('id:av')
  // 图片与兜底交给 NSH 官方的 Avatar：旧地址加载失败露出首字，换了地址重新加载、新图到了首字退场
  await app.failImages('https://example.com/old.png')
  await app.waitFor('text:大')
  await app.press('id:swap')
  await app.waitFor('text:大', { state: 'gone' })
})

test('Avatar：图片加载失败时 onImageError 报告失败的地址', async () => {
  const app = await open('./fixtures/avatar-src.tsx', { platform: 'macos', width: 400, height: 300 })
  await app.waitFor('id:av')
  expect(app.texts()).toContain('ok')
  await app.failImages('https://example.com/old.png')
  await app.waitFor('text:failed https://example.com/old.png')
})

test('Avatar：没图时拉丁字母名取两个字母，多词取前两词首字母，中日韩取第一个字，小头像取一个', async () => {
  expect(avatarInitials('Tencent')).toBe('TE')
  expect(avatarInitials('Berkshire Hathaway')).toBe('BH')
  expect(avatarInitials('  chen   zhiyuan zhang ')).toBe('CZ')
  expect(avatarInitials('A')).toBe('A')
  expect(avatarInitials('腾讯控股')).toBe('腾')
  // 扩展区汉字（代理对）也只取一个字
  expect(avatarInitials('𠮷田')).toBe('𠮷')
  expect(avatarInitials('𠮷田', 20)).toBe('𠮷')
  expect(avatarInitials('김민준')).toBe('김')
  expect(avatarInitials('ティム')).toBe('テ')
  expect(avatarInitials('')).toBe('?')
  expect(avatarInitials('   ')).toBe('?')
  expect(avatarInitials('(HK) Tencent')).toBe('HT')
  expect(avatarInitials('"Apple"')).toBe('AP')
  expect(avatarInitials('***')).toBe('?')
  expect(avatarInitials('Tencent', 20)).toBe('T')
  expect(avatarInitials('Tencent', 21)).toBe('TE')
  const app = await openPage('avatar')
  await app.waitFor('id:example-AvatarFallback')
  expect(app.texts()).toContain('TE')
  expect(app.texts()).toContain('BH')
  expect(app.texts()).toContain('T')
  expect(app.layout('id:avatar-latin')!.width).toBeLessThanOrEqual(36 - 8)
  expect(app.layout('id:avatar-latin-words')!.width).toBeLessThanOrEqual(28 - 6)
})

test('Avatar 兜底：有字母数字露首字，空名、纯符号自动露人形、不显示「?」；person 总是人形', async () => {
  const app = await openPage('avatar')
  await app.waitFor('id:example-AvatarFallback')
  // 首字：兜底节点在，里面没有人形剪影
  expect(app.shows('id:avatar-initial')).toBe(true)
  expect(app.shows('id:avatar-initial-person')).toBe(false)
  expect(app.shows('id:example-AvatarFallback >> text:陈')).toBe(true)
  // 空名、纯符号：人形剪影，不露「?」
  expect(app.shows('id:avatar-empty-person')).toBe(true)
  expect(app.shows('id:avatar-symbols-person')).toBe(true)
  expect(app.shows('id:example-AvatarFallback >> text:?')).toBe(false)
  expect(app.shows('id:avatar-person-person')).toBe(true)
})

test('桌面头像大图的双字母清晰可读，完整显示在头像内', async () => {
  const app = await openPage('avatar')
  const initials = 'id:avatar-portrait-initials'
  await app.waitFor(initials)
  expect(app.shows('id:avatar-portrait >> text:MW')).toBe(true)
  const portrait = app.layout('id:avatar-portrait')!
  const letters = app.layout(initials)!
  expect(letters.width).toBeGreaterThan(portrait.width / 3)
  expect(letters.width).toBeLessThan(portrait.width)
  expect(letters.height).toBeLessThan(portrait.height)
})
