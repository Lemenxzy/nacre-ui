// covers: QueryTable
import { expect, open, test } from 'nsh/test'
import { over, ratio, rgba } from './contrast'

const openTable = async (kind: string) => {
  const app = await open('./fixtures/table-tab.tsx', { platform: 'macos', width: 900, height: 600, reducedMotion: true, storage: { case: kind } })
  await app.waitFor('id:table-data-table')
  await app.wait(200)
  return app
}
type App = Awaited<ReturnType<typeof openTable>>
const text = (app: App, id: string) => app.texts(`id:${id}`).join('')
/** 表格读出来的当前行；没有当前行时是 null */
const current = (app: App) => /当前第 (\d+) 行/.exec(app.accessibility('id:table-data-table')?.name ?? '')?.[1] ?? null
const press = async (app: App, ...keys: string[]) => {
  for (const key of keys) {
    await app.keyboard.press(key)
    await app.wait(60)
  }
}

// 只用键盘也要能穿过表格（component-standard 8.3，WCAG 2.1.2）：一圈之内，前后的按钮都要轮到一次，而且先后不乱
for (const kind of ['普通', '行操作', '排序', '排序加行操作']) {
  for (const [key, want] of [['tab', ['前1', '前2', '表', '后1', '后2']], ['shift+tab', ['后2', '后1', '表', '前2', '前1']]] as const) {
    test(`${kind}表格：按 ${key} 能走进去，也能走出来`, async () => {
      const app = await openTable(kind)
      // 表格里的停靠点是排序钮、表格本身、看得见的几行操作
      for (let i = 0; i < 16; i++) await press(app, key)
      const seen = text(app, 'focused').split(' ').filter(Boolean)
      expect(seen.filter((name, i) => name !== seen[i - 1]).slice(0, 5).join(' ')).toBe(want.join(' '))
    })
  }
}

test('焦点落在行操作上时，当前行跟到那一行，回车按下的是这颗按钮', async () => {
  const app = await openTable('行操作')
  await press(app, 'tab', 'tab', 'tab')
  expect(current(app)).toBe('1')
  await press(app, 'tab', 'tab')
  expect(current(app)).toBe('3')
  await press(app, 'enter')
  expect(text(app, 'did')).toBe('明细 T3')
  // 从按钮上按方向键：换到下一行，回车打开的是换到的这一行
  await press(app, 'down', 'enter')
  expect(current(app)).toBe('4')
  expect(text(app, 'did')).toBe('打开 T4')
})

test('表格本体拿着焦点：方向键、Home、End 换行，回车打开，Esc 清掉当前行', async () => {
  const app = await openTable('普通')
  await press(app, 'tab', 'tab', 'tab')
  expect(current(app)).toBe('1')
  await press(app, 'down', 'down')
  expect(current(app)).toBe('3')
  await press(app, 'end')
  expect(current(app)).toBe('30')
  await press(app, 'home')
  expect(current(app)).toBe('1')
  await press(app, 'pagedown')
  expect(Number(current(app))).toBeGreaterThan(3)
  await press(app, 'pageup', 'enter')
  expect(text(app, 'did')).toBe('打开 T1')
  await press(app, 'escape')
  expect(current(app)).toBe(null)
  // 点过的行也一起忘掉：Esc 以后从第一行重新走
  await app.press('text:客户5')
  expect(current(app)).toBe('5')
  await press(app, 'escape', 'down')
  expect(current(app)).toBe('1')
})

test('点表头右端的列设置，表格里没有一行变成当前行', async () => {
  const app = await openTable('列设置')
  await app.press('id:column-settings')
  await app.waitFor('id:column-toggle-name')
  expect(current(app)).toBe(null)
  await press(app, 'escape')
  await app.waitFor('id:column-toggle-name', { state: 'gone' })
  // 焦点回到这颗钮上，方向键也不换行
  await press(app, 'down')
  expect(current(app)).toBe(null)
})

test('追加失败后用键盘按「重试」：按钮收走了，焦点回到表格最后一行，方向键接着走', async () => {
  const app = await openTable('追加失败')
  await press(app, 'tab', 'tab', 'tab', 'escape', 'tab', 'enter')
  expect(text(app, 'did')).toBe('重试')
  await app.waitFor('id:table-load-more-retry', { state: 'gone' })
  expect(current(app)).toBe('30')
  await press(app, 'up', 'enter')
  expect(text(app, 'did')).toBe('打开 T29')
})

// 当前行一变，那一行的格子曾经整格重建，刚打开的菜单跟着没了，要点第二次才开（FINDINGS 208，只在真窗口里看得到）
test('行尾「…」在还不是当前行的行上，第一次点就打开，选了能执行', async () => {
  const app = await openTable('行操作 更多')
  await app.press('id:table-action-2-more')
  await app.waitFor('text:作废')
  // 点行里的按钮不换当前行：没有一行跟着变底
  expect(current(app)).toBe(null)
  await app.press('text:作废')
  await app.waitUntil(() => text(app, 'did') === '作废 T3')
})

// 勾选只看勾选框（component-standard 3.11）；记住勾的是哪一行，键盘接着它走，不从头开始
test('用鼠标勾一行：当前行不变，按方向键从勾的这一行接着走', async () => {
  const app = await openTable('勾选 整页')
  await app.press('id:table-select-4')
  await app.waitUntil(() => app.accessibility('id:table-select-4')?.checked === 'true')
  expect(current(app)).toBe(null)
  await press(app, 'down')
  expect(current(app)).toBe('6')
  await press(app, 'enter')
  expect(text(app, 'did')).toBe('打开 T6')
})

// 同系统的列表：曾经每按一下都把当前行顶到最上面，整张表跟着跳一行
test('方向键换行：目标行看得见时表格不滚，走到看不见的行才滚到刚好露出来', async () => {
  const app = await openTable('整页')
  const rows = () => app.texts().filter((t) => /^T\d+$/.test(t))
  const before = rows()
  await press(app, ...before.map(() => 'down'))
  expect(current(app)).toBe(String(before.length))
  expect(rows()).toEqual(before)
  await press(app, 'down')
  await app.waitUntil(() => rows()[0] === 'T2')
  expect(rows().at(-1)).toBe(`T${before.length + 1}`)
  await press(app, 'up', 'up')
  expect(rows()[0]).toBe('T2')
})

// 键盘走到正开着的那一行，它仍画「打开着」的底，不换成当前行的淡底（component-standard 3.11）：两者多半是同一行，换了就看不出开着哪一行
test('详情开着时，方向键从开着的那一行接着走；键盘停在它上面，底色不变', async () => {
  const app = await openTable('打开着 整页')
  const ground = (row: number) => app.viewStyle(`role:row[T${row} 客户${row}]`)?.backgroundColor
  const opened = ground(3)
  expect(opened).not.toBe(ground(4))
  await press(app, 'down')
  expect(current(app)).toBe('4')
  expect(ground(3)).toBe(opened)
  expect([opened, ground(5)]).not.toContain(ground(4))
  await press(app, 'up')
  expect(current(app)).toBe('3')
  expect(ground(3)).toBe(opened)
})

// 打开着的行、键盘当前行底深一档，平常那档边线压在上面就不到 3∶1，看不出这里有个能勾的框
for (const mode of ['light', 'dark'] as const) test(`勾选框在打开着的行、键盘当前行上，边线照样分得出（${mode === 'light' ? '浅色' : '深色'}）`, async () => {
  const app = await openTable('勾选 打开着 整页')
  await app.setColorScheme(mode)
  await press(app, 'down')
  expect(current(app)).toBe('4')
  const paper = rgba(app.viewStyle('id:page')!.backgroundColor!)
  for (const row of [3, 4]) {
    // 有勾选列时左边几列固定，读屏名先念滚动的那一段
    const ground = over(app.viewStyle(`role:row[客户${row} T${row}]`)!.backgroundColor!, paper)
    const edge = over(app.viewStyle(`id:table-select-${row - 1}-box`)!.borderColors![0]!, ground)
    expect(ratio(edge, ground)).toBeGreaterThanOrEqual(3)
  }
})

test('⌘C 复制当前这一行的各格', async () => {
  const app = await openTable('普通')
  await press(app, 'tab', 'tab', 'tab', 'down', 'mod+c')
  expect(app.clipboard()).toBe('T2\t客户2')
})
