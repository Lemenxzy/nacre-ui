// covers: InlineAction, InlineLink, LinkedText
import { expect, open, test } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'
import { openPage } from './gallery'

test('段落里的链接与前后的字在同一段，仅链接带下划线', async () => {
  const app = await openPage('inline-action')
  await app.waitFor('id:example-InlineLinkUsage')
  expect(app.spanStyle('id:demo-link-paragraph >> text:example.com/help/account-opening-documents').underline).toBe(true)
  expect(app.spanStyle('id:demo-link-paragraph >> text:开户资料要求见').underline).toBe(false)
  expect(app.texts('id:demo-link-paragraph')).toEqual(['开户资料要求见 example.com/help/account-opening-documents，还有疑问可以看常见问题。'])
})

const LINKS = ['第一条', '第二条', '第三条']
const openParagraph = async () => {
  const app = await open('./fixtures/linked-text.tsx', { platform: 'macos', width: 480, height: 300, reducedMotion: true })
  await app.waitFor('id:after')
  // 真窗口里按键之间要留时间
  const pause = (await realPlatform(app)) ? 150 : 0
  await app.wait(pause)
  return {
    app,
    press: async (...keys: string[]) => {
      for (const key of keys) {
        await app.keyboard.press(key)
        await app.wait(pause)
      }
    },
    clickText: async () => {
      await app.drag('id:paragraph', { x: 0, y: 0 })
      await app.wait(pause)
    },
    /** 铺着底色的链接，就是键盘正停着的那个 */
    lit: () => LINKS.filter((name) => app.spanStyle(`id:paragraph >> text:${name}`).backgroundColor).join(' '),
    opened: () => app.texts('id:opened').join('').trim(),
  }
}

test('段落里的链接一个停一次 Tab：往前依次亮、回车依次开，没有链接的段落不停', async () => {
  const { press, lit, opened } = await openParagraph()
  await press('tab', 'tab')
  expect(lit()).toBe('第一条')
  await press('enter', 'tab', 'enter', 'tab', 'enter', 'tab', 'enter')
  expect(opened()).toBe('一 二 三 后')
  expect(lit()).toBe('')
}, 20_000)

test('段落里的链接用 Shift+Tab 从后面回来：先亮最后一个，倒着走完再到前面的按钮', async () => {
  const { press, lit, opened } = await openParagraph()
  await press('tab', 'tab', 'tab', 'tab', 'tab', 'shift+tab')
  expect(lit()).toBe('第三条')
  await press('enter', 'shift+tab', 'enter', 'shift+tab', 'enter', 'shift+tab', 'enter')
  expect(opened()).toBe('三 二 一 前')
}, 20_000)

test('鼠标点过段落里的普通文字：没有链接亮着，回车什么也不打开，再按 Tab 从第一个链接开始', async () => {
  const { press, clickText, lit, opened } = await openParagraph()
  await clickText()
  expect(lit()).toBe('')
  await press('enter')
  expect(opened()).toBe('')
  await clickText()
  for (let i = 0; i < 4 && !lit(); i++) await press('tab')
  expect(lit()).toBe('第一条')
}, 20_000)

test('读屏在段落里每个链接只遇到一次，念看得见的字；单独成行的链接也念看得见的字，不念地址', async () => {
  const { app } = await openParagraph()
  expect(app.accessibility('id:paragraph')!.children.map((node) => `${node.role} ${node.name}`)).toEqual(LINKS.map((name) => `link ${name}`))
  const page = await openPage('inline-action')
  await page.waitFor('id:demo-link-brand')
  expect(page.accessibility('id:demo-link-brand')).toMatchObject({ role: 'link', name: '下载导入模板' })
})

test('段落里的链接带上停靠点后标点不落错：前括号不留在行尾，后括号和句读不到行首（真窗口，无头测试的折行不认标点）', async () => {
  const app = await open('./fixtures/linked-text-wrap.tsx', { platform: 'macos', width: 1200, height: 800 })
  await app.waitUntil(() => app.texts('id:lines').join('').length > 2, { timeout: 10_000 })
  const lines = JSON.parse(app.texts('id:lines').join('')) as Record<string, string[]>
  const hangs = (text: string[]) => text.slice(0, -1).some((line) => /[（(「《]\s*$/.test(line)) || text.slice(1).some((line) => /^[）)」》，。]/.test(line))
  const pairs = Object.keys(lines).filter((key) => key.endsWith('/a')).map((key) => [lines[key]!, lines[key.replace(/a$/, 'b')]!] as const)
  expect(pairs.length).toBe(200)
  expect(pairs.filter(([plain, stop]) => hangs(stop) && !hangs(plain)).map(([, stop]) => stop.join('⏎'))).toEqual([])
}, 30_000)

test('InlineAction 保留分段内容、按钮语义、禁用与键盘激活', async () => {
  const app = await openPage('inline-action')
  await app.waitFor('id:inline-action')
  expect(app.accessibility('id:inline-action')?.role).toBe('button')
  expect(app.accessibility('id:inline-action')?.name).toBe('已创建工单 C20261125')
  expect(app.accessibility('id:inline-disabled')?.disabled).toBe(true)
  for (const appearance of ['light', 'dark'] as const) {
    await app.setColorScheme(appearance)
    const opacity = app.viewStyle('id:inline-disabled')!.effectiveOpacity
    expect(Math.abs(opacity - 0.4)).toBeLessThan(0.005)
    expect(app.viewStyle('id:inline-action')!.effectiveOpacity).toBe(1)
  }
  for (let i = 0; i < 3; i++) await app.keyboard.press('f6')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(app.texts()).toContain('打开次数 1')
  await app.keyboard.press('space')
  expect(app.texts()).toContain('打开次数 2')
})

test('InlineAction 默认内边距向外挂：文字与同一列的其他文字左缘对齐', async () => {
  const app = await openPage('inline-action')
  await app.waitFor('id:inline-action')
  const count = app.layout('id:inline-count')!
  expect(app.layout('id:inline-action >> text:已创建工单 C20261125')!.x).toBe(count.x)
  expect(app.layout('id:inline-disabled >> text:C20261118')!.x).toBe(count.x)
})

