// covers: DropdownMenu, MenuContent, LongPressMenu
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const fixture = (platform: 'macos' | 'ios', height = 600) => open('./fixtures/menu-rows.tsx', { platform, colorScheme: 'light', width: platform === 'ios' ? 402 : 640, height })
const right = (box: { x: number; width: number }) => box.x + box.width
const bottom = (box: { y: number; height: number }) => box.y + box.height
/** 这一行整个露在滚动区里 */
const inView = (app: App, row: string, area: string) => {
  const a = app.layout(row)!
  const b = app.layout(area)!
  return a.y >= b.y - 0.5 && bottom(a) <= bottom(b) + 0.5
}

test('带图标的菜单：DropdownMenu 和 MenuContent 的文字从同一处开始；不能打勾的行不留勾位，快捷键贴到行的右缘', async () => {
  const app = await fixture('macos')
  const textAt: number[] = []
  for (const id of ['drop', 'content']) {
    await app.press(`id:${id}-trigger`)
    await app.waitFor(`id:${id}-item-0`)
    const row = app.layout(`id:${id}-item-0`)!
    const text = app.layout(`id:${id}-item-0 >> text:复制`)!
    textAt.push(text.x - row.x)
    // 没有图标的行也从同一处开始
    expect(app.layout(`id:${id}-item-2 >> text:归档`)!.x).toBe(text.x)
    expect(right(row) - right(app.layout(`id:${id}-item-0 >> text:⌘C`)!)).toBe(8)
    await app.keyboard.press('escape')
    await app.waitFor(`id:${id}-item-0`, { state: 'gone' })
    await app.wait(150)
  }
  expect(textAt[0]).toBe(textAt[1])
})

test('只有状态点的菜单：没有点的行也留这一列，文字对齐', async () => {
  const app = await fixture('macos')
  await app.press('id:dots-trigger')
  await app.waitFor('id:dots-item-0')
  await app.waitUntil(() => app.layout('id:dots-item-1 >> text:其他')!.x === app.layout('id:dots-item-0 >> text:在线')!.x)
})

test('MenuContent 放不下全部的行：在里面滚动、不出窗口，打开时已选的一项就在眼前，方向键走到的行滚进来', async () => {
  const app = await fixture('macos', 360)
  // 真窗里菜单是系统的独立小窗，能伸到应用窗口外面，全放得下就不滚
  if (await realPlatform(app)) return
  await app.press('id:long-trigger')
  await app.waitFor('id:long-item-16')
  await app.waitUntil(() => inView(app, 'id:long-item-16', 'id:long-scroll'))
  expect(bottom(app.layout('id:long-scroll')!)).toBeLessThanOrEqual(360)
  expect(inView(app, 'id:long-item-0', 'id:long-scroll')).toBe(false)
  await app.keyboard.press('home')
  await app.waitUntil(() => inView(app, 'id:long-item-0', 'id:long-scroll'))
  await app.keyboard.press('end')
  await app.waitUntil(() => inView(app, 'id:long-item-19', 'id:long-scroll'))
  await app.keyboard.press('return')
  await app.waitFor('id:long', { state: 'gone' })
  expect(app.texts()).toContain('队列 20')
})

test('DropdownMenu 放不下全部的行：菜单不出窗口，打开时已选的一项就在眼前，End 滚到最后一项', async () => {
  const app = await fixture('macos', 360)
  // 真窗里菜单是系统的独立小窗，能伸到应用窗口外面，全放得下就不滚
  if (await realPlatform(app)) return
  await app.press('id:many-trigger')
  await app.waitFor('id:many-item-16')
  const inWindow = (row: string) => { const box = app.layout(row)!; return box.y >= 0 && bottom(box) <= 360 }
  await app.waitUntil(() => inWindow('id:many-item-16'))
  expect(inWindow('id:many-item-0')).toBe(false)
  await app.keyboard.press('home')
  await app.waitUntil(() => inWindow('id:many-item-0'))
  await app.keyboard.press('end')
  await app.waitUntil(() => inWindow('id:many-item-19'))
  await app.keyboard.press('return')
  await app.waitFor('id:many-list', { state: 'gone' })
  expect(app.texts()).toContain('队列 20')
})

for (const [name, show, row] of [['DropdownMenu', (app: App) => app.press('id:many-trigger'), 'id:many-item-19'], ['LongPressMenu', (app: App) => app.longPress('id:press-body'), 'text:队列 20']] as const) {
  test(`手机上 ${name} 放不下全部的行：菜单不出屏幕，打开时已选的一项就在眼前，滚到底能选最后一项`, async () => {
    const app = await fixture('ios', 480)
    await show(app)
    const menu = name === 'DropdownMenu' ? 'id:many-list' : 'id:touch-menu'
    await app.waitFor(menu)
    await app.waitUntil(() => bottom(app.layout(menu)!) <= 480 && app.layout(menu)!.y >= 0)
    const first = `${menu} >> text:队列 1 >> nth=0`
    await app.waitUntil(() => app.layout(`${menu} >> text:队列 17`)?.clipped === false)
    expect(app.layout(first)?.clipped).toBe(true)
    await app.scroll(first, -2000)
    await app.waitUntil(() => app.layout(first)?.clipped === false)
    await app.scroll(first, 2000)
    await app.press(row)
    await app.waitFor(menu, { state: 'gone' })
    expect(app.texts('id:queue')).toContain('队列 20')
  })
}
