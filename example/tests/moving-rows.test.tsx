// covers: SectionList, QueryTable
// 组件标准 3.25：数据换了，当前行跟着原来那条走，回车打开的也是它
import { expect, open, test } from './app'

for (const kind of ['list', 'table'] as const) {
  const start = async (table: string) => {
    const app = await open('./fixtures/moving-rows.tsx', { platform: 'macos', colorScheme: 'light', width: 420, height: 420 })
    if (table === 'table') await app.keyboard.press('f9')
    return app
  }
  type App = Awaited<ReturnType<typeof start>>
  const read = (app: App, id: string) => app.accessibility(`id:${id}`)?.label ?? ''
  /** 画面上亮着的是谁、在第几行。列表看哪一行铺了底，表格看它念给读屏的「当前第几行」 */
  const lit = (app: App) => {
    const names = read(app, 'names').split(' ')
    const at = kind === 'list'
      ? names.findIndex((_, i) => !!app.viewStyle(`id:list-row-${i}-fill`)?.backgroundColor)
      : Number(/当前第 (\d+) 行/.exec(app.accessibility('id:table-data-table')?.label ?? '')?.[1] ?? 0) - 1
    return at < 0 ? 'none' : `${names[at]}@${at + 1}`
  }
  /** 等表格把新数据换完。换数据要分几帧，换完以前本来就不理 ↑↓ 和回车，慢机器上按早了那一下就没了 */
  const swapped = async (app: App) => {
    for (let i = 0; i < 100 && app.accessibility('id:table-table')?.busy; i++) await app.wait(10)
  }
  /** 等换完再按回车，看打开了谁 */
  const enter = async (app: App) => {
    await swapped(app)
    const before = lit(app)
    await app.keyboard.press('enter')
    return `${before} / ${read(app, 'opened')}`
  }
  /** 停在第 `steps` 行，后台按 `refresh` 换数据，看亮着谁；再按回车，看打开了谁 */
  const after = async (steps: number, ...refresh: string[]) => {
    const app = await start(kind)
    for (let i = 0; i < steps; i++) await app.keyboard.press('down')
    for (const key of refresh) await app.keyboard.press(key)
    return enter(app)
  }
  const name = kind === 'list' ? '列表' : '表格'
  test(`${name}：数据没变，停在 b 就打开 b`, async () => expect(await after(2)).toBe('b@2 / b'))
  test(`${name}：上面来了一条新的，还是 b`, async () => expect(await after(2, 'f1')).toBe('b@3 / b'))
  test(`${name}：第一条没了，还是 b`, async () => expect(await after(2, 'f2')).toBe('b@1 / b'))
  test(`${name}：同样几条换了新对象、倒过来排，停在 a 的还是 a`, async () => expect(await after(1, 'f6')).toBe('a@3 / a'))
  test(`${name}：停着的那条没了，落到它的下一条`, async () => expect(await after(2, 'f3')).toBe('c@2 / c'))
  test(`${name}：停着的是最后一条，它没了，落到上一条`, async () => expect(await after(3, 'f4')).toBe('b@2 / b'))
  test(`${name}：整份换掉，没有当前行，回车什么也不做`, async () => expect(await after(2, 'f5')).toBe('none / none'))

  test(`${name}：两条 id 一样，对调以后还认得原来那个`, async () => {
    const app = await start(kind)
    await app.keyboard.press('f7')
    await swapped(app)
    await app.keyboard.press('down')
    expect(lit(app)).toBe('a1@1')
    await app.keyboard.press('f8')
    expect(await enter(app)).toBe('a1@2 / a1')
  })
  test(`${name}：两条 id 一样，又都换了新对象，认不出就没有当前行`, async () => {
    const app = await start(kind)
    await app.keyboard.press('f7')
    await swapped(app)
    await app.keyboard.press('down')
    expect(lit(app)).toBe('a1@1')
    await app.keyboard.press('f6')
    expect(await enter(app)).toBe('none / none')
  })

  // 只在焦点进了列表才接键的那一种（默认）：点第一行让它拿到焦点，走到 b，上面插进一条。
  // 点完把指针挪开：真窗里指针停在哪行，哪行就有悬停底，会被 lit 当成亮着的
  test(`${name}：焦点在里面才接键时，上面来了一条新的，还是 b`, async () => {
    const app = await start(kind)
    await app.keyboard.press('f10')
    await app.press(kind === 'list' ? 'id:list-row-0' : 'text:cell a')
    await app.hover('id:names')
    await app.keyboard.press('down')
    await app.keyboard.press('f1')
    expect(await enter(app)).toBe('b@3 / b')
  })
  test(`${name}：焦点已经移到别处，换数据不把它抢回来`, async () => {
    const app = await start(kind)
    await app.keyboard.press('f10')
    await app.press(kind === 'list' ? 'id:list-row-0' : 'text:cell a')
    await app.hover('id:names')
    await app.keyboard.press('down')
    await app.type('id:elsewhere', '字')
    expect(read(app, 'elsewhere')).toBe('在')
    await app.keyboard.press('f1')
    await enter(app)
    expect(`${read(app, 'elsewhere')} / ${read(app, 'opened')}`).toBe('在 / a')
  })
}

const list = async () => {
  const app = await open('./fixtures/refreshed-list.tsx', { platform: 'macos', width: 420, height: 460 })
  await app.waitFor('text:row r0')
  const opened = (no: string) => app.waitUntil(() => app.texts('id:opened').join('') === no)
  return { app, opened }
}

test('列表：焦点在一行上时后台刷新，焦点还在原来那条，↓ 和回车接着能用', async () => {
  const { app, opened } = await list()
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.wait(100)
  await app.keyboard.press('down')
  await app.keyboard.press('f1')
  await app.wait(50)
  await app.keyboard.press('enter')
  await opened('r1')
  await app.keyboard.press('f1')
  await app.wait(50)
  await app.keyboard.press('down')
  await opened('r2')
})

test('列表：带着焦点的那条没了，焦点落到它的下一条', async () => {
  const { app, opened } = await list()
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.wait(100)
  await app.keyboard.press('down')
  await app.keyboard.press('f2')
  await app.wait(50)
  await app.keyboard.press('enter')
  await opened('r2')
})

test('列表：打开的那条因为刷新换了位置，不把正在看别处的人拉回去', async () => {
  const { app, opened } = await list()
  await app.press('text:row r0')
  await opened('r0')
  await app.scroll('id:s-scroll', 600)
  const y = () => app.layout('text:row r18')?.y ?? NaN
  await app.waitUntil(() => y() > 100 && y() < 300)
  const before = y()
  await app.keyboard.press('f1')
  await app.wait(100)
  // 上面多了一行，看着的这些最多往下挪一行（行高 36 + 间隔 4）
  expect(y() - before).toBeLessThan(41)
  expect(y() - before).toBeGreaterThan(-1)
})

test('列表：点了别的行还在问要不要换，这时刷新了：换过去以后焦点给那一条', async () => {
  const { app, opened } = await list()
  await app.keyboard.press('f5')
  await app.press('text:row r3')
  await app.keyboard.press('f1')
  await app.wait(50)
  await app.keyboard.press('f8')
  await opened('r3')
  await app.wait(50)
  // 问完了：再按 ↓ 直接换
  await app.keyboard.press('down')
  await app.keyboard.press('f8')
  await opened('r4')
})

test('列表：换一份数据、连当前行一起换，各停在各的那一行', async () => {
  const { app } = await list()
  await app.keyboard.press('f6')
  await app.keyboard.press('f7')
  await app.waitFor('text:row other r1')
  expect(app.texts('id:cursors').join('')).toBe('1 1')
})
