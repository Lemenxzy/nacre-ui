// covers: DockTabs
import { expect, open, test } from './app'
import type { App } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const PANELS = ['info', 'assist', 'wiki', 'note', 'phrase', 'ticket', 'claim', 'visit', 'check', 'quote']
/** 窗口宽减 48 是页签栏的宽；八枚页签加「更多」要 284 */
const EIGHT = 284 + 48
const show = async (params: object = {}, width = EIGHT) => {
  const app = await open('./fixtures/dock-tabs-more.tsx', { width, height: 420, platform: 'macos', host: { params } } as never)
  await app.waitFor('id:tab-info')
  await app.waitUntil(() => app.layout('id:tab-info')!.width === 28)
  return app
}
const box = (app: App, id: string) => app.layout(`id:${id}`)!
/** 露着的页签，从左到右 */
const seen = (app: App) => PANELS.map((panel) => ({ panel, x: app.layout(`id:tab-${panel}`)?.x })).filter((tab) => tab.x !== undefined).sort((a, b) => a.x! - b.x!).map((tab) => tab.panel).join(' ')
const text = (app: App, id: string) => app.texts(`id:${id}`).join('')
const until = (app: App, panels: string) => app.waitUntil(() => seen(app) === panels)
const keys = async (app: App, ...all: string[]) => {
  for (const key of all) {
    await app.keyboard.press(key)
    await app.wait(60)
  }
}
const openMenu = async (app: App) => {
  await app.press('id:more')
  await app.waitFor('id:more-menu-item-0')
}
const closed = (app: App) => app.waitFor('id:more-menu-list', { state: 'gone' })
/** 从一处拖到另一处（离它左缘 `x`），松手前跑 `held`。真窗口里停不住，只管拖过去松手 */
const drag = async (app: App, from: string, to: string, x: number, held?: () => void) => {
  const [a, b] = [box(app, from), box(app, to)]
  const by = { x: b.x + x - (a.x + a.width / 2), y: b.y + b.height / 2 - (a.y + a.height / 2) }
  if (await realPlatform(app)) return app.drag(`id:${from}`, by)
  await app.dragAndHold(`id:${from}`, by)
  held?.()
  await app.drop()
}

test('放不下的整个收进「更多」：露着的一枚都不被切，都在按钮左边；差 1 点也一样', async () => {
  const app = await show()
  await until(app, PANELS.slice(0, 8).join(' '))
  for (const [width, count] of [[EIGHT, 8], [EIGHT - 1, 7], [EIGHT + 31, 8], [EIGHT + 32, 9], [EIGHT + 64, 10]] as const) {
    await app.setViewport(width, 420)
    await until(app, PANELS.slice(0, count).join(' '))
    expect(PANELS.slice(0, count).filter((panel) => box(app, `tab-${panel}`).clipped)).toEqual([])
    const last = box(app, `tab-${PANELS[count - 1]}`)
    const more = box(app, 'more')
    expect(more.x - (last.x + last.width)).toBeGreaterThanOrEqual(4)
    expect(more.x + more.width).toBe(width - 24)
  }
})

test('正在看的总露在外面：从菜单里点开，它换到最后一格；连体条目整个收、整个露', async () => {
  const app = await show({ entries: [...PANELS.slice(0, 7).map((panel) => [panel]), ['visit', 'check'], ['quote']] })
  await until(app, PANELS.slice(0, 7).join(' '))
  await openMenu(app)
  expect([0, 1, 2, 3].map((row) => text(app, `more-menu-item-${row}`))).toEqual(['跟进登记 + 质检', '引用', '移到最前', '恢复默认布局'])
  await app.press('id:more-menu-item-0')
  await until(app, 'info assist wiki note phrase ticket visit check')
  expect(text(app, 'current')).toBe('visit')
  expect(app.accessibility('id:group-visit')?.selected).toBe(true)
})

test('都放得下时，页签的位置和不给 more 时一样；没有别的操作时连按钮也没有', async () => {
  const eight = { entries: PANELS.slice(0, 8).map((panel) => [panel]), value: 'note', badges: { wiki: { label: '有新回复' } } }
  const boxes = async (more: string) => {
    await using app = await show({ ...eight, more })
    const rects = PANELS.slice(0, 8).map((panel) => box(app, `tab-${panel}`)).map((rect) => [rect.x, rect.y, rect.width, rect.height])
    return { rects, button: app.shows('id:more') }
  }
  const [plain, items, bare] = [await boxes('none'), await boxes('items'), await boxes('bare')]
  expect(items).toEqual({ rects: plain.rects, button: true })
  expect(bare).toEqual({ rects: plain.rects, button: false })
})

test('不给 more：十个还是横向滚动，一个不少', async () => {
  const app = await show({ more: 'none' }, 248)
  expect(seen(app)).toBe(PANELS.join(' '))
  expect(box(app, 'tab-quote').clipped).toBe(true)
  expect(app.shows('id:more')).toBe(false)
})

test('收起来的来了消息：「更多」亮点、念得出是哪个几条，菜单里也写着；打开它以后，「更多」不再亮', async () => {
  const app = await show()
  await until(app, PANELS.slice(0, 8).join(' '))
  expect(app.accessibility('id:more')?.label).toBe('更多')
  await app.press('id:notice')
  await app.waitUntil(() => app.accessibility('id:more')?.label === '更多，质检，3 条未读')
  await openMenu(app)
  expect(app.accessibility('id:more-menu-item-0')?.label).toBe('质检，3 条未读')
  expect(text(app, 'more-menu-item-0')).toBe('质检3 条未读')
  await app.press('id:more-menu-item-0')
  await until(app, 'info assist wiki note phrase ticket claim check')
  expect(app.accessibility('id:more')?.label).toBe('更多')
  expect(app.accessibility('id:tab-check')?.label).toBe('质检，3 条未读')
})

test('菜单开着时来了消息：菜单不收，那一行接着写上', async () => {
  const app = await show({ mail: 1500 })
  await openMenu(app)
  expect(text(app, 'more-menu-item-1')).toBe('引用')
  await app.waitUntil(() => app.accessibility('id:more')?.label === '更多，引用，1 条未读')
  await app.wait(200)
  expect(text(app, 'more-menu-item-1')).toBe('引用1 条未读')
})

test('连体条目里有消息，菜单里写明是哪一个', async () => {
  const app = await show({ entries: [...PANELS.slice(0, 8).map((panel) => [panel]), ['check', 'quote']], badges: { quote: { label: '3 条未读' }, note: { label: '不该念' } } })
  await app.waitUntil(() => app.accessibility('id:more')?.label === '更多，引用，3 条未读')
  await openMenu(app)
  expect(text(app, 'more-menu-item-0')).toBe('质检 + 引用引用 3 条未读')
  // 连体的一次只能挪一枚，不给「移到最前」
  expect(text(app, 'more-menu-list')).not.toContain('移到最前')
})

test('只用键盘：Tab 从页签走到「更多」，回车打开、方向键选，选完焦点在露出来的那枚页签上', async () => {
  const app = await show()
  await until(app, PANELS.slice(0, 8).join(' '))
  await keys(app, 'tab', 'tab', 'enter')
  await app.waitFor('id:more-menu-item-0')
  await keys(app, 'down', 'enter')
  await until(app, 'info assist wiki note phrase ticket claim quote')
  await closed(app)
  // 焦点在「引用」上，按左走到旁边那枚
  await keys(app, 'left')
  await app.waitUntil(() => text(app, 'current') === 'claim')
  await until(app, PANELS.slice(0, 8).join(' '))
})

test('只用键盘把收起来的挪到最前：焦点留在「更多」上，能接着挪', async () => {
  const app = await show({ more: 'bare' })
  await until(app, PANELS.slice(0, 8).join(' '))
  const first = async (...steps: string[]) => {
    await keys(app, 'enter')
    await app.waitFor('id:more-menu-item-0')
    await keys(app, 'down', 'down', 'right')
    await app.waitFor('id:more-menu-item-2-sub-item-0')
    await keys(app, ...steps, 'enter')
    await closed(app)
  }
  await keys(app, 'tab', 'tab')
  await first('down')
  await until(app, `quote ${PANELS.slice(0, 7).join(' ')}`)
  expect(text(app, 'current')).toBe('info')
  await first()
  await until(app, `visit quote ${PANELS.slice(0, 6).join(' ')}`)
  expect(text(app, 'told')).toBe('quote>info visit>quote')
})

test('变宽后「更多」没了，焦点本来在它上面，交给当前页签', async () => {
  const app = await show({ more: 'bare' })
  await until(app, PANELS.slice(0, 8).join(' '))
  await keys(app, 'tab', 'tab')
  await app.setViewport(500, 420)
  await app.waitFor('id:more', { state: 'gone' })
  await app.wait(100)
  await keys(app, 'right')
  await app.waitUntil(() => text(app, 'current') === 'assist')
})

test('当前条目换成别的，焦点所在的那枚被收走：焦点交给新的当前页签', async () => {
  const app = await show({ value: 'quote', later: 'info' })
  await until(app, 'info assist wiki note phrase ticket claim quote')
  await keys(app, 'tab')
  await until(app, PANELS.slice(0, 8).join(' '))
  await app.wait(100)
  await keys(app, 'right')
  await app.waitUntil(() => text(app, 'current') === 'assist')
})

test('快捷键跳到页签栏：焦点落在当前条目的页签上，当前条目换了、排到别处以后也对', async () => {
  const app = await show({ value: 'wiki' })
  await until(app, PANELS.slice(0, 8).join(' '))
  await keys(app, 'f6', 'right')
  await app.waitUntil(() => text(app, 'current') === 'note')
  // 当前条目借了最后一格
  await openMenu(app)
  await app.press('id:more-menu-item-1')
  await until(app, 'info assist wiki note phrase ticket claim quote')
  await app.press('id:count')
  await keys(app, 'f6', 'left')
  await app.waitUntil(() => text(app, 'current') === 'claim')
})

test('从菜单里把收起来的拖到页签栏上：插在线那里；菜单等松了手才收', async () => {
  const app = await show()
  await openMenu(app)
  await drag(app, 'more-menu-item-1', 'tab-note', 5, () => {
    expect(box(app, 'dock-insert-line').x).toBe(box(app, 'tab-note').x - 3)
    expect(app.shows('id:dock-drag-preview')).toBe(true)
    expect(app.shows('id:more-menu-list')).toBe(true)
  })
  await until(app, 'info assist wiki quote note phrase ticket claim')
  await closed(app)
  expect(text(app, 'told')).toBe('quote>note')
})

test('拖到最后一枚的右边会马上被收起来，线画在它左边，插完看得见', async () => {
  const app = await show()
  await openMenu(app)
  await drag(app, 'more-menu-item-1', 'tab-visit', 24, () => expect(box(app, 'dock-insert-line').x).toBe(box(app, 'tab-visit').x - 3))
  await until(app, 'info assist wiki note phrase ticket claim quote')
})

test('从菜单里拖到内容区：内容区收得到，菜单跟着收', async () => {
  const app = await show()
  await openMenu(app)
  await drag(app, 'more-menu-item-0', 'body', 40)
  await app.waitUntil(() => text(app, 'order').startsWith('info+check'))
  await closed(app)
})

test('露着的拖到「更多」上，排到最后收起来；收着的拖回「更多」，等于没拖', async () => {
  const app = await show()
  await until(app, PANELS.slice(0, 8).join(' '))
  await drag(app, 'tab-assist', 'more', 14)
  await until(app, 'info wiki note phrase ticket claim visit check')
  expect(text(app, 'told')).toBe('assist>end')
  await openMenu(app)
  await drag(app, 'more-menu-item-0', 'more', 14)
  await app.wait(100)
  expect(text(app, 'told')).toBe('assist>end')
})

test('拖宽拖窄来回时不会一直重排：停下来就不再建页签', async () => {
  const app = await show({ more: 'bare' })
  const built = async () => {
    await app.press('id:count')
    await app.wait(50)
    return Number(text(app, 'built'))
  }
  // 十枚要 316。全放得下和要让出「更多」之间差 32，停在这一段最容易来回跳
  const start = await built()
  for (const width of [400, 364, 363, 350, 340, 333, 332, 331, 332, 340, 363, 364, 400]) await app.setViewport(width, 420)
  const swept = await built()
  expect(swept - start).toBeLessThan(15)
  for (const width of [364, 363, 332]) {
    await app.setViewport(width, 420)
    const settled = await built()
    await app.wait(300)
    expect(await built()).toBe(settled)
  }
})

for (const more of [true, false])
  test(`${more ? '给了' : '没给'} more：条目和当前条目一起换，条目从多变少，页签跟着变`, async () => {
    const step = (entries: string, active: string) => ({ entries: entries.split(' ').map((entry) => entry.split('+')), active })
    const steps = [step('a b c d e', 'a'), step('a+c b d e', 'a'), step('a+c+e b d', 'a'), step('a+c+e b+d', 'b'), step('a b c d e', 'b'), step('a b', 'a'), step('a', 'a')]
    const app = await open('./fixtures/dock-tabs-store.tsx', { width: 400, height: 200, platform: 'macos', host: { params: { steps, more } } } as never)
    await app.waitFor('id:tab-a')
    for (const { entries } of steps.slice(1)) {
      await app.press('id:next')
      const want = entries.flat().join('')
      await app.waitUntil(() => ['a', 'b', 'c', 'd', 'e'].filter((panel) => app.shows(`id:tab-${panel}`)).sort((x, y) => box(app, `tab-${x}`).x - box(app, `tab-${y}`).x).join('') === want)
    }
  })
