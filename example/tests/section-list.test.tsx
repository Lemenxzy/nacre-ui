// covers: SectionList
import { closeContextMenu, contextMenuEntries, rightClickMenu } from 'nacre-ui/testing'
import { expect, open, test } from './app'
import { openPage } from './gallery'

test('SectionList：按天插组头；点行打开、↑↓ 换打开的那条；组与组隔 16、组头到首行 8；滚过才吸顶带投影，回到原位就不画', async () => {
  const app = await openPage('list')
  await app.waitFor('id:example-ListSections')
  await app.waitFor('id:sections-section-今天')
  expect(app.accessibility('id:sections-section-今天')?.role).toBe('header')
  expect(app.accessibility('id:sections-m0')?.selected).toBe(true)

  await app.press('id:sections-m2')
  expect(app.accessibility('id:sections-m2')?.selected).toBe(true)
  expect(app.accessibility('id:sections-m0')?.selected).toBe(false)
  await app.keyboard.press('down')
  expect(app.accessibility('id:sections-m3')?.selected).toBe(true)
  await app.keyboard.press('up')
  await app.keyboard.press('up')
  expect(app.accessibility('id:sections-m1')?.selected).toBe(true)

  // 上一组末行到组头文字 16、组头文字到本组首行 8
  await app.scroll('id:sections-scroll', 300)
  await app.waitFor('id:sections-section-昨天')
  const last = app.layout('id:sections-m5')!
  const label = app.layout('id:sections-section-昨天 >> text:昨天')!
  const first = app.layout('id:sections-m6')!
  expect(Math.round(label.y - (last.y + last.height))).toBe(16)
  expect(Math.round(first.y - (label.y + label.height))).toBe(8)

  await app.waitFor('id:sections-pinned-section')
  await app.scroll('id:sections-scroll', -2000)
  await app.waitFor('id:sections-pinned-section', { state: 'gone' })
})

test('SectionList：↓ 一路走到下一组，列表跟着滚、打开的那条始终看得见', async () => {
  const app = await openPage('list')
  await app.waitFor('id:sections-m0')
  await app.press('id:sections-m0')
  for (let i = 0; i < 8; i++) await app.keyboard.press('down')
  expect(app.accessibility('id:sections-m8')?.selected).toBe(true)
  const row = app.layout('id:sections-m8')!
  const box = app.layout('id:sections-scroll')!
  expect(row.y).toBeGreaterThanOrEqual(box.y)
  expect(row.y + row.height).toBeLessThanOrEqual(box.y + box.height + 1)
})

test('SectionList 默认只在焦点在行上时接 ↑↓：焦点去了别的列表，方向键不再换这里打开的那条', async () => {
  const app = await openPage('list')
  await app.waitFor('id:sections-m0')
  await app.press('id:sections-m2')
  await app.keyboard.press('down')
  expect(app.accessibility('id:sections-m3')?.selected).toBe(true)
  // 点了同页另一个列表的行，焦点离开 SectionList
  await app.press('id:list-b')
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  expect(app.accessibility('id:sections-m3')?.selected).toBe(true)
})

test('SectionList：footer 跟在末尾滚动（加载更多）；↓ 走过最后一条交给 onMovePastEnd，取到下一页后打开新页第一条', async () => {
  const app = await openPage('list')
  await app.waitFor('id:sections-m0')
  await app.press('id:sections-m0')
  for (let i = 0; i < 17; i++) await app.keyboard.press('down')
  expect(app.accessibility('id:sections-m17')?.selected).toBe(true)
  await app.waitFor('id:sections-more')
  await app.keyboard.press('down')
  await app.waitFor('id:sections-m18')
  expect(app.accessibility('id:sections-m18')?.selected).toBe(true)
  expect(app.shows('id:sections-more')).toBe(false)
})

test('SectionList：已打开一条时右键别的行、取消菜单，↓ 仍从打开的那条往下走（同 Finder、Mail）', async () => {
  const app = await openPage('list')
  await app.waitFor('id:sections-m0')
  await app.press('id:sections-m0')
  await rightClickMenu(app, 'id:sections-m4')
  expect(contextMenuEntries(app)).not.toBeNull()
  await closeContextMenu(app)
  await app.keyboard.press('down')
  expect(app.accessibility('id:sections-m1')?.selected).toBe(true)
})

test('SectionList 预览行：头像左缘与组头文字对齐，头像到正文 12；单行摘要也有 20 高；吸住的组头只有一层投影、不叠分界线', async () => {
  const app = await openPage('list')
  await app.waitFor('id:sections-m0')
  const header = app.layout('id:sections-section-今天')!
  const label = app.layout('id:sections-section-今天 >> text:今天')!
  const avatar = app.layout('id:sections-avatar-m0')!
  const body = app.layout('id:sections-body-m0')!
  expect(Math.round(label.x - header.x)).toBe(24)
  expect(Math.round(avatar.x)).toBe(Math.round(label.x))
  expect(Math.round(body.x - (avatar.x + avatar.width))).toBe(12)
  // 标题 20 + 行间 4 + 单行摘要 20
  expect(Math.round(body.height)).toBe(44)
  const excerpt = app.layout('id:sections-body-m0-excerpt')!
  const title = app.layout('id:sections-body-m0-title')!
  expect(Math.round(excerpt.y + excerpt.height / 2 - (title.y + 24 + 10))).toBe(0)

  await app.scroll('id:sections-scroll', 300)
  await app.waitFor('id:sections-pinned-section')
  const shadow = app.viewStyle('id:sections-pinned-section')?.boxShadow ?? []
  expect(shadow.length).toBe(1)
  expect(shadow[0].y).toBeGreaterThan(0)
  expect(shadow[0].inset).toBe(false)
})

test('SectionList 分隔线：组头吸顶时首行那条隐去，回到原位再画', async () => {
  const app = await openPage('list')
  await app.waitFor('id:sections-m0')
  await app.press('id:sections-m3')
  const shown = () => app.viewStyle('id:sections-divider-0')?.opacity !== 0
  // 线贴着组头下沿、跟组头一起吸顶：滚动时不会先被组头盖掉、再出投影
  const head = app.layout('id:sections-section-今天')!
  const line = app.layout('id:sections-divider-0')!
  expect(Math.round(line.y + line.height)).toBe(Math.round(head.y + head.height))
  await app.waitUntil(shown)
  await app.scroll('id:sections-scroll', 20)
  await app.waitFor('id:sections-pinned-section')
  await app.waitUntil(() => !shown())
  await app.scroll('id:sections-scroll', -200)
  await app.waitUntil(shown)
})

test('SectionList 吸顶复位：代码滚回顶部、键盘走回首行、换成不够一屏的数据后，吸住的组头都收起', async () => {
  const app = await open('./fixtures/section-list-top.tsx', { platform: 'macos', width: 400, height: 500 })
  const pin = async () => {
    await app.scroll('id:s-scroll', 200)
    await app.waitFor('id:s-pinned-section')
  }
  const released = () => app.waitFor('id:s-pinned-section', { state: 'gone' })
  await app.waitFor('id:s-row-0')
  await pin()
  await app.press('id:top')
  await released()
  await app.press('id:open9')
  await pin()
  for (let i = 0; i < 9; i++) await app.keyboard.press('up')
  await released()
  await pin()
  await app.press('id:swap')
  await released()
})

test('SectionList 只占一个 Tab 停靠点：停在光标那一行，再按到它行尾的操作，然后走出列表；往回走也回到这一行', async () => {
  const app = await open('./fixtures/section-list-focus.tsx', { platform: 'macos', width: 480, height: 460 })
  await app.waitFor('id:s-row-0')
  const at = () => app.texts('id:at').join('')
  const step = async (key: string) => {
    await app.keyboard.press(key)
    await app.wait(100)
    return at() || 'row'
  }
  expect(await step('tab')).toBe('before')
  expect(await step('tab')).toBe('row')
  for (let i = 0; i < 3; i++) await app.keyboard.press('down')
  expect([await step('tab'), await step('tab'), await step('tab')]).toEqual(['action 3', 'more', 'after'])
  expect([await step('shift+tab'), await step('shift+tab')]).toEqual(['more', 'row'])
  await app.keyboard.press('enter')
  await app.waitUntil(() => app.texts('id:opened').join('') === '3')
  expect(await step('shift+tab')).toBe('before')
})

test('SectionList：Home、End 到头尾；焦点走出列表后，光标那一行不再画成当前行', async () => {
  const app = await open('./fixtures/section-list-focus.tsx', { platform: 'macos', width: 480, height: 460 })
  await app.waitFor('id:s-row-0')
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.wait(100)
  const current = (index: number) => !!app.accessibility(`id:s-row-${index}`)?.current
  await app.keyboard.press('end')
  await app.waitUntil(() => current(29))
  await app.keyboard.press('home')
  await app.waitUntil(() => current(0))
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.waitUntil(() => app.texts('id:at').join('') === 'more')
  expect(current(0)).toBe(false)
})

test('SectionList 放在对话框里：点开一条后，方向键照样换打开的那条', async () => {
  const app = await open('./fixtures/section-list-dialog.tsx', { platform: 'macos', width: 640, height: 480, reducedMotion: true })
  await app.press('id:open')
  await app.waitFor('id:s-row-1')
  await app.wait(300)
  await app.press('id:s-row-1')
  await app.waitUntil(() => app.texts('id:opened').join('') === '1')
  await app.keyboard.press('down')
  await app.waitUntil(() => app.texts('id:opened').join('') === '2')
})
