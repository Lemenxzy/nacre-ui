// covers: DropdownMenu, GrowMenu
import { expect, open, test } from './app'
import { windowTest } from './window'

const fixture = (platform: 'macos' | 'ios') => open('./fixtures/menu-detail.tsx', { platform, colorScheme: 'light', width: 402, height: 600 })

for (const platform of ['macos', 'ios'] as const) {
  test(`${platform}：detail 画在行尾、两端都显示，读屏名是项名与 detail 用逗号连起来；没有 detail 的行读屏名只是项名`, async () => {
    const app = await fixture(platform)
    await app.press('id:dropdown-trigger')
    await app.waitFor('text:登录中')
    expect(app.accessibility('label:热线 A，登录中')).toBeTruthy()
    expect(app.accessibility('label:热线 B')).toBeTruthy()
    const name = app.layout('text:热线 A')!
    const detail = app.layout('text:登录中')!
    expect(detail.x).toBeGreaterThan(name.x + name.width)
    await app.keyboard.press('escape')
    await app.waitFor('text:登录中', { state: 'gone' })
    await app.press('id:grow-trigger')
    await app.waitFor('text:可接来电')
    expect(app.accessibility('label:空闲，可接来电')).toBeTruthy()
  })
}

test('macos：同一菜单里 detail 与快捷键在行尾同一列收尾，勾列不挪', async () => {
  const app = await fixture('macos')
  await app.press('id:dropdown-trigger')
  await app.waitFor('text:登录中')
  const detail = app.layout('text:登录中')!
  const keys = app.layout('text:⌘1')!
  expect(Math.abs(detail.x + detail.width - (keys.x + keys.width))).toBeLessThanOrEqual(0.5)
})

test('macos：GrowMenu 里没勾的行也留勾列，各行的 detail 右缘对齐', async () => {
  const app = await fixture('macos')
  await app.press('id:grow-trigger')
  await app.waitFor('text:不接呼入，可外呼')
  const checked = app.layout('text:可接来电')!
  const unchecked = app.layout('text:不接呼入，可外呼')!
  expect(Math.abs(checked.x + checked.width - (unchecked.x + unchecked.width))).toBeLessThanOrEqual(0.5)
})

test('macos：长说明带换行时只画一行，悬停能看到全文；一行放得下的不出提示', async () => {
  const app = await fixture('macos')
  await app.press('id:two-line-trigger')
  await app.waitFor('id:two-line')
  const flat = (text: string) => text.replace(/\s/g, '')
  const whole = '下班前处理完确认后才发给客户'
  const count = () => app.texts().filter((text) => flat(text) === whole).length
  const before = count()
  // 两行的说明和一行的同高，没有画出第二行
  const detail = (row: string) => app.layout(`id:${row} >> text:/下班前处理完/`)!
  expect(detail('two-line').height).toBe(detail('one-line').height)
  await app.hover('id:two-line >> text:/下班前处理完/')
  await app.waitUntil(() => count() === before + 1)
  await app.hover('id:one-line >> text:/下班前处理完/')
  await app.waitUntil(() => count() === before)
})

const [CUT, WHOLE] = ['在浏览器里打开需要先登录公司的账号再查看，没有账号先找管理员开通，开通以后再来看', '在这个窗口里打开不用再登录']
const openExternal = async () => {
  const app = await fixture('macos')
  await app.press('id:external-trigger')
  await app.waitFor('id:external-row')
  return app
}

test('macos：长说明和外链图标同时有时，图标占的宽也算进去', async () => {
  const app = await openExternal()
  const row = app.layout('id:external-row')!
  const detail = app.layout(`id:external-row >> text:${CUT}`)!
  const icon = app.layout('id:external-row >> id:menu-external')!
  expect(detail.x + detail.width).toBeLessThanOrEqual(icon.x)
  expect(icon.x + icon.width).toBeLessThanOrEqual(row.x + row.width)
})

// 截没截断看排出来的字，不按估的宽：无头排版不截断（FINDINGS 153）
windowTest('macos：长说明被外链图标挤得截断，悬停看得到全文；放得下的那行不出', async () => {
  const app = await openExternal()
  // 提示里长的一段会折行，比的时候不看空白
  const copies = (want: string) => app.texts().filter((text) => text.replace(/\s/g, '') === want).length
  await app.hover(`id:external-row >> text:${CUT}`)
  await app.waitUntil(() => copies(CUT) === 2)
  // 不带图标的那行放得下，不出提示；差一点就放不下的在 menu-detail-tip 里逐字试
  await app.hover(`id:plain-row >> text:${WHOLE}`)
  await app.waitUntil(() => copies(CUT) === 1)
  expect(copies(WHOLE)).toBe(1)
})
