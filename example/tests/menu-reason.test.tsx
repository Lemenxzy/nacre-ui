// covers: DropdownMenu, GrowMenu, LongPressMenu, RowActionsCell, SelectionBar, ContextMenuHost
// 不能选的原因与外链标记：原因看得全、不跟着变淡、读得出；能选的时候不画；外链图标在行尾，和勾同一右缘
import { expect, open, test } from 'nsh/test'
import { shot } from 'nacre-ui/testing'
import { over, ratio, rgba } from './contrast'

const LONG = '这张看板正在被另一位同事编辑，等对方保存或退出之后才能修改。着急的话可以先复制一份，在副本上改好，再请对方合并回来，副本不会影响原来的看板'
const menus = (platform: 'macos' | 'ios' = 'macos', width = 402) => open('./fixtures/menu-reason.tsx', { platform, colorScheme: 'light', width, height: 640 })
const table = () => open('./fixtures/menu-reason.tsx', { platform: 'macos', colorScheme: 'light', width: 800, height: 480, host: { params: { table: true } } })
type App = Awaited<ReturnType<typeof menus>>
const right = (app: App, id: string) => { const box = app.layout(id)!; return box.x + box.width }

for (const platform of ['macos', 'ios'] as const) {
  test(`${platform} 下拉菜单：原因写在名称下面，长了折行读得全，读屏名带上原因；点了没反应`, async () => {
    const app = await menus(platform)
    await app.press('id:menu-trigger')
    await app.waitFor('text:没有推送权限')
    const name = app.layout('id:menu-item-1 >> text:推送')!
    const reason = app.layout('text:没有推送权限')!
    expect(reason.x).toBe(name.x)
    expect(reason.y).toBeGreaterThanOrEqual(name.y + name.height)
    // 长原因折行：比一行高，没有画到行外面去
    const row = app.layout('id:menu-item-2')!
    const long = app.layout(`text:${LONG}`)!
    expect(long.height).toBeGreaterThan(reason.height)
    expect(long.x + long.width).toBeLessThanOrEqual(row.x + row.width)
    expect(long.y + long.height).toBeLessThanOrEqual(row.y + row.height)
    expect(app.accessibility('label:推送，没有推送权限，每天')?.disabled).toBe(true)
    expect(app.enabled('id:menu-item-1')).toBe(false)
    // 名称和行尾说明变淡，原因不变淡；没写原因的行照旧整行变淡
    expect(app.viewStyle('text:没有推送权限')!.effectiveOpacity).toBe(1)
    expect(app.viewStyle('id:menu-item-1 >> text:推送')!.effectiveOpacity).toBeLessThan(0.5)
    expect(app.viewStyle('id:menu-item-1 >> text:每天')!.effectiveOpacity).toBeLessThan(0.5)
    expect(app.viewStyle('id:menu-item-4 >> text:导出')!.effectiveOpacity).toBeLessThan(0.5)
    // 行尾的说明跟着名称那一行，不落到名称和原因的中间；原因能用满到行尾
    const detail = app.layout('id:menu-item-1 >> text:每天')!
    expect(Math.abs(detail.y + detail.height / 2 - (name.y + name.height / 2))).toBeLessThanOrEqual(1)
    expect(reason.x + reason.width).toBe(detail.x + detail.width)
  })

  test(`${platform} 下拉菜单：能选以后不再画原因，行高回到普通项`, async () => {
    const app = await menus(platform)
    await app.press('id:menu-trigger')
    await app.waitFor('text:没有推送权限')
    const plain = app.layout('id:menu-item-0')!.height
    expect(app.layout('id:menu-item-1')!.height).toBeGreaterThan(plain)
    await app.press('id:menu-allow')
    await app.waitFor('id:menu-item-0', { state: 'gone' })
    await app.press('id:menu-trigger')
    await app.waitFor('id:menu-item-1')
    expect(app.shows('text:没有推送权限')).toBe(false)
    expect(app.layout('id:menu-item-1')!.height).toBe(plain)
    await app.press('id:menu-item-1')
    await app.waitUntil(() => app.texts().includes('push'))
  })
}

test('子菜单的父行不能展开时也写原因', async () => {
  const app = await menus()
  await app.press('id:menu-trigger')
  await app.waitFor('text:还没有分组')
  expect(app.viewStyle('text:还没有分组')!.effectiveOpacity).toBe(1)
  expect(app.accessibility('label:移到分组，还没有分组')?.disabled).toBe(true)
})

test('方向键跳过写了原因的行，停在下一个能选的项上', async () => {
  const app = await menus()
  await app.press('id:menu-trigger')
  await app.waitFor('id:menu-item-0')
  await app.keyboard.press('down')
  await app.keyboard.press('down')
  await app.keyboard.press('enter')
  await app.waitFor('id:menu-item-0', { state: 'gone' })
  await app.press('id:menu-trigger')
  await app.waitFor('id:menu-item-0')
  expect(app.enabled('id:menu-item-1')).toBe(true)
})

test('外链标记：没有勾时图标贴右缘，和别的行的快捷键同一条竖线；行首图标照常；读屏名说明会打开外部页面', async () => {
  const app = await menus()
  await app.press('id:links-trigger')
  await app.waitFor('id:menu-external')
  expect(Math.abs(right(app, 'id:menu-external') - right(app, 'text:⌘D'))).toBeLessThanOrEqual(0.5)
  expect(app.accessibility('label:产品使用指南，打开外部页面')).toBeTruthy()
  await app.press('id:links-item-1')
  await app.waitUntil(() => app.texts().includes('guide'))
})

test('外链标记：菜单里有勾时占勾的那一列，快捷键不挪', async () => {
  const app = await menus()
  await app.press('id:checks-trigger')
  await app.waitFor('id:checks-news')
  expect(app.layout('id:checks-item-2 >> id:menu-external')!.x).toBe(app.layout('id:menu-check')!.x)
  expect(right(app, 'text:⌘2')).toBeLessThan(app.layout('id:menu-check')!.x)
  // 这一项自己可勾选：外链图标在勾的左边
  expect(right(app, 'id:checks-news >> id:menu-external')).toBeLessThanOrEqual(app.layout('id:menu-check')!.x)
})

test('外链标记和快捷键都有时，两种菜单都是快捷键在左、外链在右，和别的行的勾同一右缘', async () => {
  const app = await menus()
  await app.press('id:checks-trigger')
  await app.waitFor('id:checks-help')
  expect(right(app, 'id:checks-help >> text:⌘3')).toBeLessThan(app.layout('id:checks-help >> id:menu-external')!.x)
  expect(app.layout('id:checks-help >> id:menu-external')!.x).toBe(app.layout('id:menu-check')!.x)
  await app.keyboard.press('escape')
  await app.press('id:grow-trigger')
  const help = 'id:grow >> label:帮助中心，打开外部页面'
  await app.waitFor(help)
  expect(right(app, `${help} >> text:⌘3`)).toBeLessThan(app.layout(`${help} >> id:menu-external`)!.x)
  expect(Math.abs(right(app, `${help} >> id:menu-external`) - right(app, 'id:grow >> id:menu-check'))).toBeLessThanOrEqual(1)
})

test('账号菜单 GrowMenu：原因折行、行跟着变高；外链图标和勾同一右缘', async () => {
  const app = await menus()
  await app.press('id:grow-trigger')
  const why = 'text:还有 2 个进行中的会话，全部结束或者转给别的同事之后才能小休，现在可以先停止接新会话'
  await app.waitFor(why)
  expect(app.viewStyle(why)!.effectiveOpacity).toBe(1)
  expect(app.layout(why)!.height).toBeGreaterThan(20)
  const below = app.layout('id:grow >> text:意见反馈')!
  const reason = app.layout(why)!
  expect(below.y).toBeGreaterThan(reason.y + reason.height)
  expect(Math.abs(right(app, 'id:grow >> label:意见反馈，打开外部页面 >> id:menu-external') - right(app, 'id:grow >> id:menu-check'))).toBeLessThanOrEqual(1)
})

test('账号菜单的子菜单：长原因折行，最宽 320，不撑到窗口边', async () => {
  const app = await menus('macos', 1100)
  await app.press('id:grow-trigger')
  await app.waitFor('id:grow >> text:离开')
  await app.press('id:grow >> text:离开')
  await app.waitFor(`text:${LONG}`)
  const panel = app.layout('id:grow-submenu')!
  const reason = app.layout(`text:${LONG}`)!
  expect(panel.width).toBeLessThanOrEqual(320)
  expect(reason.height).toBeGreaterThan(20)
  expect(reason.x + reason.width).toBeLessThanOrEqual(panel.x + panel.width)
  expect(app.layout('id:grow-submenu >> text:培训')!.y).toBeGreaterThan(reason.y + reason.height)
})

test('账号菜单：置灰的父行写着原因，悬停不展开子菜单，也点不了', async () => {
  const app = await menus('macos', 1100)
  await app.press('id:grow-trigger')
  await app.waitFor('text:今天没有可换的班次')
  await app.hover('id:grow >> text:离开')
  await app.waitFor('text:培训')
  // 从开着子菜单的那一行移过来：原来的收起，自己的不展开
  await app.hover('id:grow >> text:换班')
  await app.waitFor('text:培训', { state: 'gone' })
  await app.wait(400)
  expect(app.shows('text:早班')).toBe(false)
  expect(app.enabled('id:grow >> text:换班')).toBe(false)
})

test('手机长按菜单：原因写在名称下面，折行读得全，这一项不能点', async () => {
  const app = await menus('ios')
  await app.longPress('text:长按这条消息')
  const why = 'text:超过两分钟就不能撤回了，可以改发一条更正，说明前面那条写错了，再把正确的内容和办理时间重新发给客户，请对方以后面这条为准'
  await app.waitFor(why)
  const name = app.layout('text:撤回')!
  const reason = app.layout(why)!
  expect(reason.x).toBe(name.x)
  expect(reason.y).toBeGreaterThanOrEqual(name.y + name.height)
  expect(reason.height).toBeGreaterThan(name.height)
  expect(app.viewStyle(why)!.effectiveOpacity).toBe(1)
  expect(app.accessibility('label:撤回，超过两分钟就不能撤回了，可以改发一条更正，说明前面那条写错了，再把正确的内容和办理时间重新发给客户，请对方以后面这条为准')?.disabled).toBe(true)
  expect(app.enabled('id:long-recall')).toBe(false)
})

test('反色的长按菜单：组标题、补充说明、不能选的原因都看得清，浅色深色都不低于 4.5', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    const app = await open('./fixtures/menu-reason.tsx', { platform: 'ios', colorScheme, width: 402, height: 640 })
    // 菜单的底是前景色铺 90%，最差的时候下面垫着页面的底
    const ground = over(`${app.spanStyle('text:长按反色菜单').color!.slice(0, 7)}e6`, rgba(app.viewStyle('id:page')!.backgroundColor!))
    await app.longPress('text:长按反色菜单')
    for (const text of ['可以做的', '3 人已读', '只能改自己发的消息']) {
      await app.waitFor(`text:${text}`)
      expect(ratio(over(app.spanStyle(`text:${text}`).color!, ground), ground)).toBeGreaterThanOrEqual(4.5)
    }
  }
})

test('正在执行时不可点，但不写置灰的原因：行尾按钮、「更多」、右键菜单都一样；做完又能点', async () => {
  const app = await table()
  await app.press('id:allow')
  await app.press('label:售后 推送')
  await app.waitUntil(() => app.texts().includes('push a'))
  // 行尾的按钮正在执行时报忙碌、再按没有反应，不算置灰
  expect(app.accessibility('label:售后 推送')?.busy).toBe(true)
  await app.press('label:售后 推送')
  expect(app.count('text:push a')).toBe(1)
  await app.hover('label:售后 推送')
  await app.wait(700)
  expect(app.shows('text:没有推送权限')).toBe(false)
  await app.rightClick('text:售后')
  await app.waitFor('role:menuitem >> text:推送')
  expect(app.enabled('role:menuitem >> text:推送')).toBe(false)
  expect(app.shows('text:没有推送权限')).toBe(false)
  await app.keyboard.press('escape')
  await app.waitFor('role:menuitem >> text:推送', { state: 'gone' })
  await app.press('id:finish')
  await app.waitUntil(() => app.accessibility('label:售后 推送')?.busy !== true)
  await app.press('label:售后 更多')
  await app.press('role:menuitem >> text:编辑')
  await app.waitUntil(() => app.texts().includes('edit a'))
  await app.press('label:售后 更多')
  await app.waitFor('role:menuitem >> text:编辑')
  expect(app.enabled('role:menuitem >> text:编辑')).toBe(false)
  expect(app.shows('text:没有编辑权限')).toBe(false)
})

test('表格行尾：直接显示的按钮悬停看到原因，收进「更多」的写在名称下面；给了权限两处都不再出现', async () => {
  const app = await table()
  const target = 'label:售后 推送，没有推送权限'
  await app.waitFor(target)
  expect(app.enabled(target)).toBe(false)
  expect(app.shows('text:没有推送权限')).toBe(false)
  await app.hover(target)
  await app.waitFor('text:没有推送权限')
  await app.hover('id:last')
  await app.waitFor('text:没有推送权限', { state: 'gone' })
  await app.press('label:售后 更多')
  await app.waitFor('text:没有编辑权限')
  await app.keyboard.press('escape')
  await app.waitFor('text:没有编辑权限', { state: 'gone' })
  await app.press('id:allow')
  await app.waitFor(target, { state: 'gone' })
  await app.press('label:售后 更多')
  await app.waitFor('text:编辑')
  expect(app.shows('text:没有编辑权限')).toBe(false)
})

test('表格右键菜单：和行尾是同一份操作，原因也在', async () => {
  const app = await table()
  await app.waitFor('text:售后')
  await app.rightClick('text:售后')
  await app.waitFor('text:没有推送权限')
  expect(app.shows('text:没有编辑权限')).toBe(true)
})

test('批量栏：置灰的按钮悬停看到原因，读屏名带上原因；没写原因的只变淡', async () => {
  const app = await table()
  await app.waitFor('text:售后')
  await app.press('role:checkbox >> nth=1')
  const push = 'label:推送，选中的看板里有没有推送权限的'
  await app.waitFor(push)
  await app.hover(push)
  await app.waitFor('text:选中的看板里有没有推送权限的')
  expect(app.enabled(push)).toBe(false)
})

test('截图：下拉、账号菜单与表格（浅 / 深）', async () => {
  for (const scheme of ['light', 'dark'] as const) {
    const app = await menus()
    await app.setColorScheme(scheme)
    for (const [trigger, wait, name] of [['menu', 'text:没有推送权限', 'reason'], ['links', 'id:menu-external', 'external'], ['checks', 'id:checks-news', 'external-checks'], ['grow', 'text:意见反馈', 'grow']] as const) {
      await app.press(`id:${trigger}-trigger`)
      await app.waitFor(wait)
      await app.wait(300)
      await shot(app, `.nsh/shots/menu-${name}-${scheme}.png`)
      await app.keyboard.press('escape')
      await app.waitFor(wait, { state: 'gone' })
    }
  }
})
