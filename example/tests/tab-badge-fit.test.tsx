// covers: Tabs, DropdownMenu
// 提示来了、没了时，页签在边界宽度上一次收对、一次回来；「更多」菜单里提示再长也看得到页签名。宽度从画出来的结果量，真窗口和无头都能跑
import { expect, open, test } from 'nsh/test'
import type { TabBadge } from 'nacre-ui'

type Variant = 'line' | 'pill' | 'row'
type Step = { width?: number; badge?: TabBadge }
/** `steps` 是整栏的宽和「工单」的提示，按一次「下一步」换到下一档 */
const page = (variant: Variant, steps: Step[], follow?: TabBadge, platform: 'macos' | 'ios' = 'macos') =>
  open('./fixtures/tab-badge-fit.tsx', { platform, colorScheme: 'light', width: 760, height: 360, host: { params: { variant, steps, follow } } })
type App = Awaited<ReturnType<typeof page>>
const TABS = ['member', 'ai', 'follow', 'reply', 'ticket']
const ALL = TABS.join(' ')
const name = (app: App, id: string) => { const node = app.accessibility(id); return node?.label ?? node?.name }
const shown = (app: App) => TABS.filter((tab) => app.shows(`id:tabs-${tab}`)).join(' ')
const right = (app: App, id: string) => { const box = app.layout(id)!; return box.x + box.width }
const next = async (app: App) => { await app.press('id:next'); await new Promise((done) => setTimeout(done, 50)); return shown(app) }
const unread = (count: number): TabBadge => ({ label: `${count} 条未读`, count })
const dot: TabBadge = { label: '等你确认' }
/** 五个页签全放下要的宽 */
async function natural(variant: Variant, badge?: TabBadge): Promise<number> {
  const app = await page(variant, [{ badge }])
  await app.waitFor('id:tabs-ticket')
  return right(app, 'id:tabs-ticket') - app.layout('id:tabs-member')!.x
}

for (const variant of ['line', 'pill'] as const) {
  for (const [title, badge, estimate] of [['点', dot, 14], ['3', unread(3), 24], ['23', unread(23), 30], ['99+', unread(120), 38]] as const) {
    test(`${variant}：提示「${title}」来了放不下就收，清掉又放得下就回来，边界宽度上也一样`, async () => {
      const plain = await natural(variant)
      const full = await natural(variant, badge)
      // 还没画出来时按估的宽收：真窗口里估的就是实际的宽；无头的字窄（两个汉字不到 20），估的只会宽不会窄
      expect(estimate).toBeGreaterThanOrEqual(full - plain)
      const probe = await page(variant, [{}])
      if (probe.layout('id:tabs-ticket >> text:工单')!.width > 20) expect(Math.abs(full - plain - estimate)).toBeLessThan(0.5)
      // 差 1 就放不下、刚好放得下
      for (const [width, fits] of [[Math.ceil(plain + estimate) - 1, false], [Math.ceil(plain + estimate), true]] as const) {
        const app = await page(variant, [{ width }, { width, badge }, { width }])
        await app.waitFor('id:tabs-ticket')
        expect((await next(app)) === ALL).toBe(fits)
        expect(await next(app)).toBe(ALL)
      }
      // 带着提示露出来过，窗口变窄才收的：清掉以后刚好放得下，也要回来
      for (const width of [Math.ceil(plain), Math.ceil(plain) + 1]) {
        const app = await page(variant, [{ badge }, { width, badge }, { width }])
        await app.waitFor('id:tabs-ticket-badge')
        expect((await next(app)).includes('ticket')).toBe(false)
        expect(await next(app)).toBe(ALL)
      }
    })
  }
}

test('收起来的有提示：露出来的页签和带点的「更多」都放得下；提示中途来，和一开始就有的结果一样', async () => {
  const plain = Math.ceil(await natural('line'))
  for (let width = plain - 4; width > plain - 116; width -= 16) {
    const app = await page('line', [{ width }, { width, badge: dot }])
    await app.waitFor('id:tabs-more')
    const came = await next(app)
    const direct = await page('line', [{ width, badge: dot }])
    await direct.waitFor('id:tabs-more-badge')
    await direct.waitUntil(() => shown(direct) === came)
    expect(right(direct, 'id:tabs-more')).toBeLessThanOrEqual(direct.layout('id:tabs')!.x + width)
  }
})

test('数字小于 0 和 0 一样当没有：不画、读屏不念、「更多」不亮', async () => {
  for (const variant of ['line', 'row'] as const) {
    const wide = await page(variant, [{ badge: unread(-1) }], unread(0))
    await wide.waitFor('id:tabs-ticket')
    expect(name(wide, 'id:tabs-ticket')).toBe(variant === 'line' ? '工单 40' : '工单')
    expect(name(wide, 'id:tabs-follow')).toBe('跟进登记')
    for (const tab of ['ticket', 'follow']) expect(wide.shows(`id:tabs-${tab}-badge`)).toBe(false)
    const narrow = await page(variant, [{ width: variant === 'line' ? 240 : 92, badge: unread(-1) }])
    await narrow.waitFor('id:tabs-more')
    expect(name(narrow, 'id:tabs-more')).not.toContain('未读')
    expect(narrow.shows('id:tabs-more-badge')).toBe(false)
  }
})

const LONG = {
  中文: '有三条跟进登记等你确认，确认之后才会发给客户，请在今天下班之前处理完',
  英文: '3 follow-ups are waiting for your confirmation before they are sent',
}
for (const [language, label] of Object.entries(LONG)) {
  for (const variant of ['line', 'row'] as const) {
    test(`${variant}：提示写得很长（${language}），「更多」菜单里页签名完整，提示截断，读屏念全`, async () => {
      // 同样 13 号的「工单」在页签上有多宽，菜单里就该有多宽
      const tab = await page('line', [{}])
      await tab.waitFor('id:tabs-ticket')
      const whole = tab.layout('id:tabs-ticket >> text:工单')!.width
      const app = await page(variant, [{ width: variant === 'line' ? 240 : 92, badge: { label } }])
      await app.press('id:tabs-more')
      const row = `label:工单，${label}`
      await app.waitFor(row)
      const title = app.layout(`${row} >> text:工单`)!
      const detail = app.layout(`${row} >> text:${label}`)!
      const box = app.layout(row)!
      expect(title.width).toBeGreaterThanOrEqual(whole - 0.5)
      expect(detail.x).toBeGreaterThanOrEqual(title.x + title.width)
      expect(detail.x + detail.width).toBeLessThanOrEqual(box.x + box.width)
      expect(detail.width).toBeGreaterThan(150)
    })
  }
}

test('手机：横排图标页签的「更多」菜单里，提示写得很长也看得到页签名', async () => {
  for (const label of Object.values(LONG)) {
    const app = await page('row', [{ width: 92, badge: { label } }], undefined, 'ios')
    await app.press('id:tabs-more')
    const row = `label:工单，${label}`
    await app.waitFor(row)
    const title = app.layout(`${row} >> text:工单`)!
    const detail = app.layout(`${row} >> text:${label}`)!
    const box = app.layout(row)!
    // 触控端名称 17 号，无头里两个字宽 18
    expect(title.width).toBeGreaterThanOrEqual(17)
    expect(detail.x + detail.width).toBeLessThanOrEqual(box.x + box.width)
  }
})
