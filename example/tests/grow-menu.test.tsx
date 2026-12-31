// covers: GrowMenu, GrowMenuFooter, MenuMark
import { expect, open, test } from './app'
import { openPage } from './gallery'
import { headlessTest } from './window'
import { separatedTextContent, shot } from 'nacre-ui/testing'

for (const platform of ['ios', 'android'] as const) {
  headlessTest(`GrowMenu ${platform}：子菜单留在父行下方，反向收起再展开只选一次`, async () => {
    const app = await open('./fixtures/grow-menu-keys.tsx', { platform, colorScheme: 'light', width: 390, height: 760, clock: {}, reducedMotion: false })
    await app.press('id:account')
    const parent = 'id:menu >> label:展开'
    const child = 'id:menu >> label:子项'
    await app.waitFor(parent)
    app.clock!.pause()
    for (const open of [true, false, true]) {
      await app.press(parent)
      expect(app.accessibility(parent)?.expanded).toBe(open)
      await app.clock!.runFor(50)
    }
    await app.clock!.runFor(400)
    expect(app.count('id:menu-submenu')).toBe(0)
    expect(app.count(child)).toBe(1)
    expect(app.layout(child)!.y).toBeGreaterThan(app.layout(parent)!.y)
    expect(app.layout(child)!.y).toBeLessThan(app.layout('id:menu >> label:最后一项')!.y)
    await app.press(child)
    expect(app.texts()).toContain('选择子项')
  })
}

test('账号与通话的菜单末项和收起行，Tab 和方向键都能到达并执行', async () => {
  const app = await open('./fixtures/grow-menu-keys.tsx', { platform: 'macos', colorScheme: 'light', width: 440, height: 340 })
  for (const variant of ['account', 'call']) {
    for (const key of ['tab', 'down']) {
      await app.press('id:' + variant)
      await app.waitFor('id:footer')
      await app.keyboard.press('home')
      await app.keyboard.press('down') // 展开（跳过禁用）
      await app.keyboard.press('down') // 最后一项（跳过收起的子项）
      await app.keyboard.press(key)
      await app.keyboard.press('enter')
      await app.waitFor('id:menu', { state: 'gone' })
      await app.waitFor('text:收起菜单')
      await app.keyboard.press('space') // 焦点已回到对应入口
      await app.waitFor('id:footer')
      expect(app.accessibility('id:footer')?.label).toBe(variant === 'call' ? '收起通话' : '收起账号')
      await app.keyboard.press('end')
      const footer = app.layout('id:footer')!
      const feedback = app.layout('id:footer-feedback')!
      const inset = 4
      expect(feedback.x - footer.x).toBe(inset)
      expect(footer.width - feedback.width).toBe(inset * 2)
      expect(feedback.y - footer.y).toBe(4)
      expect(footer.height - feedback.height).toBe(8)
      if (variant === 'call' && key === 'down') {
        expect(app.layout('id:call-footer-label')?.x).toBe(app.layout('id:menu >> text:最后一项')?.x)
        await shot(app, '.nsh/shots/call-menu-footer-keyboard-light.png')
        await shot(app, '.nsh/shots/call-menu-footer-keyboard-dark.png')
        const fill = () => app.viewStyle('id:footer-feedback')?.backgroundColor ?? null
        const current = fill()
        expect(current !== null).toBe(true)
        await app.keyboard.press('up')
        await app.waitUntil(() => fill() !== current)
        await app.hover('id:menu >> label:最后一项')
        await app.hover('id:footer')
        await app.waitUntil(() => fill() === current)
      }
      await app.keyboard.press('up')
      await app.keyboard.press('space')
      await app.waitFor('text:选择最后一项')
      await app.waitFor('id:menu', { state: 'gone' })
    }
  }
})

test('GrowMenu：入口原地弹出；组标题、状态点（MenuMark）、子菜单、危险项；选一项收起', async () => {
  const app = await openPage('grow-menu')
  await app.waitFor('id:example-GrowMenuUsage')
  await app.press('text:打开账号菜单')
  await app.waitFor('text:退出登录')
  for (const text of ['在线，4 个会话', '在线', '小休', '外观']) expect(app.texts()).toContain(text)
  await app.press('text:外观')
  await app.waitFor('text:跟随系统')
  await app.press('text:小休')
  await app.waitFor('text:退出登录', { state: 'gone' })
})

test('GrowMenuFooter：读屏连着念名字和下面那一行', async () => {
  const app = await open('./fixtures/grow-menu-align.tsx', { platform: 'macos', colorScheme: 'light', width: 420, height: 420 })
  await app.press('id:open-24')
  await app.waitFor('id:footer')
  expect(app.accessibility('id:footer')?.label).toBe('林嘉怡，在线')
})

test('GrowMenuFooter：菜单底部的账号行可点，点了收起菜单', async () => {
  const app = await openPage('grow-menu')
  await app.waitFor('id:example-GrowMenuUsage')
  await app.press('text:打开账号菜单')
  const footer = `text:${separatedTextContent(['在线', '00:12:40'])}`
  await app.waitFor(footer)
  await app.press(footer)
  await app.waitFor('text:退出登录', { state: 'gone' })
})

test('GrowMenu 不变形：一出现就是面板宽度、不透明（ADR 0020）', async () => {
  const app = await openPage('grow-menu')
  await app.waitFor('id:example-GrowMenuUsage')
  await app.press('text:打开账号菜单')
  await app.waitFor('id:demo-grow')
  expect(app.layout('id:demo-grow')?.width).toBe(240)
  // 直接出现：挂上的第一个可观测状态就是不透明（不等它淡入）
  expect(app.viewStyle('id:demo-grow')?.opacity ?? 1).toBe(1)
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-grow', { state: 'gone' })
})

test('GrowMenu：减少动态效果时直接开合', async () => {
  const app = await open('../App.tsx', { host: { params: { lang: 'zh-CN' } }, colorScheme: 'light', platform: 'macos', width: 1280, height: 900, reducedMotion: true })
  await app.waitFor('id:gallery-topbar')
  await app.press('id:gallery-go-grow-menu')
  await app.press('text:打开账号菜单')
  await app.waitFor('text:退出登录')
  expect(app.viewStyle('id:demo-grow')?.opacity ?? 1).toBe(1)
  await app.keyboard.press('escape')
  await app.waitFor('id:demo-grow', { state: 'gone' })
})

test('GrowMenu 子菜单从所在行右侧弹出：→ 进第一项，← 回父行，Esc 只收子菜单，指针停在父行上弹出（ADR 0025）', async () => {
  const app = await open('./fixtures/grow-menu-keys.tsx', { platform: 'macos', colorScheme: 'light', width: 520, height: 340 })
  await app.press('id:account')
  await app.waitFor('id:footer')
  // 子菜单项不在主面板里，在单独的侧边面板
  expect(app.shows('id:menu >> text:子项')).toBe(false)
  await app.keyboard.press('home')
  await app.keyboard.press('down') // 展开（跳过禁用）
  expect(app.accessibility('id:menu >> label:展开')?.expanded).toBe(false)
  await app.keyboard.press('right')
  await app.waitFor('id:menu-submenu >> text:子项')
  expect(app.accessibility('id:menu >> label:展开')?.expanded).toBe(true)
  const parent = app.layout('id:menu >> label:展开')!
  const side = app.layout('id:menu-submenu')!
  const panel = app.layout('id:menu')!
  // 贴着主面板右缘，第一项与父行同高
  expect(Math.abs(side.x - (panel.x + panel.width - 4))).toBeLessThan(2)
  expect(app.layout('id:menu-submenu >> label:子项')!.y).toBe(parent.y)
  // ← 收子菜单，焦点回父行：再按 → 又能进去
  await app.keyboard.press('left')
  await app.waitFor('id:menu-submenu', { state: 'gone' })
  expect(app.shows('id:menu')).toBe(true)
  await app.keyboard.press('right')
  await app.waitFor('id:menu-submenu')
  // Esc 只收子菜单，主菜单还在
  await app.keyboard.press('escape')
  await app.waitFor('id:menu-submenu', { state: 'gone' })
  expect(app.shows('id:menu')).toBe(true)
  // 键盘进子菜单后回车选中，整个菜单收起
  await app.keyboard.press('right')
  await app.waitFor('id:menu-submenu')
  await app.keyboard.press('enter')
  await app.waitFor('id:menu', { state: 'gone' })
  await app.waitFor('text:选择子项')
  // 指针：停在父行上弹出，移到别的行上收起
  await app.press('id:account')
  await app.waitFor('id:footer')
  await app.hover('id:menu >> label:展开')
  await app.waitFor('id:menu-submenu')
  await app.hover('id:menu >> label:第一项')
  await app.waitFor('id:menu-submenu', { state: 'gone' })
})

test('GrowMenu 侧边子菜单：浅深截图（画廊示例，外观子菜单开着）', async () => {
  const app = await openPage('grow-menu')
  await app.waitFor('id:example-GrowMenuUsage')
  await app.press('text:打开账号菜单')
  await app.waitFor('text:退出登录')
  await app.press('text:外观')
  await app.waitFor('text:跟随系统')
  await shot(app, '.nsh/shots/grow-menu-submenu-light.png')
  await shot(app, '.nsh/shots/grow-menu-submenu-dark.png')
})

test('GrowMenu：有可勾选项时，不可勾选行的快捷键与勾同一右缘（勾选位只给可勾选的行留）', async () => {
  const app = await open('./fixtures/grow-menu-trailing.tsx', { platform: 'macos', colorScheme: 'light', width: 360, height: 320 })
  await app.waitFor('text:⌃⌘N')
  await app.wait(400)
  const right = (box: { x: number; width: number } | null | undefined) => (box ? box.x + box.width : NaN)
  const check = right(app.layout('id:menu-check'))
  const keys = right(app.layout('text:⌃⌘N'))
  expect(Math.abs(check - keys)).toBeLessThanOrEqual(2)
})

test('GrowMenu：只要有一项带图标，每一项的字都从同一处开始；底行的头像不论 24 还是 28，都和图标在一条竖线上', async () => {
  const app = await open('./fixtures/grow-menu-align.tsx', { platform: 'macos', width: 440, height: 400 })
  const center = (selector: string) => { const box = app.layout(selector)!; return box.x + box.width / 2 }
  for (const size of ['24', '28']) {
    await app.press(`id:open-${size}`)
    await app.waitFor('id:avatar')
    await app.wait(200)
    const left = app.layout('id:menu >> text:带图标')!.x
    expect(app.layout('id:menu >> text:不带图标')!.x).toBe(left)
    expect(app.layout('id:menu >> text:带状态')!.x).toBe(left)
    // 图标格宽 16，菜单里离左缘 13，中线在 21
    expect(Math.abs(center('id:avatar') - app.layout('id:menu')!.x - 21)).toBeLessThan(0.51)
    await app.keyboard.press('escape')
    await app.waitFor('id:menu', { state: 'gone' })
  }
})
