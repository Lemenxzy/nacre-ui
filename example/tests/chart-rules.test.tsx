// covers: DonutChart
// 环形图的两条规则，乘外面怎么对待它报出去的：
// - 占 Esc：所在的一层在最上面、焦点在环上、亮着的是自己报的而且外面照做了；缺一条就让开。
// - 撤销：只撤自己报的，只撤一次；外面自己亮着别的，报回那一项，不报 null。
// 先后的穷举在 chart-pick.test.ts，这里是真的按键、失焦、关框。普通无头里环收不到按键，直接返回；要带 `--target macos`（可加 `--headless`）或 `--target web`
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const PARENTS = ['不受控', '采纳', '晚采纳', '拒绝', '改成丙', '先拒绝再采纳', '先采纳再拒绝'] as const
type Parent = (typeof PARENTS)[number]
const said = (app: App) => app.texts().find((t) => t.includes('；焦点'))!
/** 环上亮着哪一段 */
const lit = (app: App) => String(app.accessibility('id:ring-plot')?.value ?? '').match(/^(.).*第 \d/)?.[1] ?? '空'
const press = async (app: App, ...keys: string[]) => {
  for (const key of keys) await app.keyboard.press(key)
  await app.wait(60)
}
/**
 * 打开、焦点到环上、从甲往后走一段请求乙；「晚采纳」此刻还没跟上，「改成丙」是照做之后外面又改的。不受控的原来没有亮着的，先亮甲。
 * 最后两种先走完一轮：请求乙、焦点走开，外面换了做法，再回来请求乙
 */
const ready = async (app: App, parent: Parent) => {
  await press(app, String(PARENTS.indexOf(parent) + 1))
  await app.waitFor('id:ring-plot')
  await app.wait(200)
  const ask = async () => {
    for (let k = 0; k < 6 && !said(app).endsWith('焦点在环上'); k++) await press(app, 'tab')
    expect(said(app)).toMatch(/焦点在环上$/)
    await press(app, 'home', 'right')
  }
  await ask()
  if (parent.startsWith('先')) {
    await press(app, 'tab', 'f')
    await ask()
  }
  if (parent === '改成丙') await press(app, 'z')
}
type Cells = Record<Parent, string>
/**
 * 每一格：依次发生了什么（报出去的和关框）；外面最后亮着哪一项；框还开着就再写环上亮着哪一段。
 * web 是网页上不一样的格：框关掉时网页不给撤下去的环发失焦，关框之后就没有那一次撤销
 */
const table = (name: string, act: (app: App, parent: Parent) => Promise<void>, cells: Cells, web?: Partial<Cells>) => {
  // 分几条跑，一条里的格子太多会超过单条 30 秒的上限
  for (const parents of [PARENTS.slice(0, 3), PARENTS.slice(3, 5), PARENTS.slice(5)]) test(`${name}（${parents.join('、')}）`, async () => {
    const app = await open('./fixtures/chart-rules.tsx', { platform: 'macos', width: 560, height: 420 })
    if (!(await realPlatform(app))) return
    const got: Record<string, string> = {}
    for (const parent of parents) {
      await ready(app, parent)
      await act(app, parent)
      await app.wait(200)
      got[parent] = `${said(app).split('；焦点')[0]}${app.shows('id:ring-plot') ? `；环上 ${lit(app)}` : ''}`
      if (app.shows('id:box')) {
        await press(app, 'q')
        await app.waitFor('id:box', { state: 'gone' })
      }
    }
    const want = { ...cells, ...(app.shows('text:网页') ? web : {}) }
    expect(got).toEqual(Object.fromEntries(parents.map((parent) => [parent, want[parent]])))
  })
}

/** 报到请求乙为止。先采纳再拒绝的，第二轮的甲是环自己选、外面照做的，外面原来那个甲第一轮就换掉了 */
const ASKED = { 不受控: '甲、乙', 采纳: '乙', 晚采纳: '乙', 拒绝: '乙', 改成丙: '乙', 先拒绝再采纳: '乙、甲、乙', 先采纳再拒绝: '乙、空、甲、乙' }
const cancelled = {
  不受控: '甲、乙、空；外面 不管；开着；环上 空',
  采纳: '乙、空；外面 空；开着；环上 空',
  先拒绝再采纳: '乙、甲、乙、空；外面 空；开着；环上 空',
  先采纳再拒绝: '乙、空、甲、乙、空；外面 空；开着；环上 空',
}
const refused = { 晚采纳: '乙、关框、甲；外面 甲；关了', 拒绝: '乙、关框、甲；外面 甲；关了', 改成丙: '乙、关框；外面 丙；关了' }
const refusedWeb = { 晚采纳: '乙、关框；外面 甲；关了', 拒绝: '乙、关框；外面 甲；关了' }

table('按一下 Esc：外面照做了的先撤，没照做的、外面改过的直接关框，甲和丙都留着', (app) => press(app, 'escape'), { ...cancelled, ...refused }, refusedWeb)

table('晚采纳的跟上以后按 Esc：和当场采纳一样先撤', (app) => press(app, 'k', 'escape', 'k'), { ...cancelled, ...refused, 晚采纳: '乙、空；外面 空；开着；环上 空' }, { 拒绝: refusedWeb.拒绝 })

table('又换回甲再按 Esc：甲是环自己选的，先撤；一直没换过的甲是外面的，直接关框', (app) => press(app, 'home', 'escape'), {
  不受控: '甲、乙、甲、空；外面 不管；开着；环上 空',
  采纳: '乙、甲、空；外面 空；开着；环上 空',
  晚采纳: '乙、甲、关框；外面 甲；关了',
  拒绝: '乙、甲、关框；外面 甲；关了',
  改成丙: '乙、甲、空；外面 空；开着；环上 空',
  先拒绝再采纳: '乙、甲、乙、甲、空；外面 空；开着；环上 空',
  先采纳再拒绝: '乙、空、甲、乙、甲、空；外面 空；开着；环上 空',
})

table('失焦：照做了的报空；没照做的报回甲，晚一步跟上的也还原成甲；外面改过的不报', (app) => press(app, 'tab', 'k', 'k'), {
  ...cancelled,
  晚采纳: '乙、甲；外面 甲；开着；环上 甲',
  拒绝: '乙、甲；外面 甲；开着；环上 甲',
  改成丙: '乙；外面 丙；开着；环上 丙',
})

table('外面关框：关框之后才失焦，照做了的报空，没照做的报回甲', (app) => press(app, 'q', 'k', 'k'), {
  不受控: '甲、乙、关框、空；外面 不管；关了',
  采纳: '乙、关框、空；外面 空；关了',
  先拒绝再采纳: '乙、甲、乙、关框、空；外面 空；关了',
  先采纳再拒绝: '乙、空、甲、乙、关框、空；外面 空；关了',
  ...refused,
}, {
  不受控: '甲、乙、关框；外面 不管；关了',
  采纳: '乙、关框；外面 乙；关了',
  晚采纳: '乙、关框；外面 乙；关了',
  拒绝: '乙、关框；外面 甲；关了',
  先拒绝再采纳: '乙、甲、乙、关框；外面 乙；关了',
  先采纳再拒绝: '乙、空、甲、乙、关框；外面 甲；关了',
})

table('撤掉环：什么也不报，外面留着它记的那一项', (app) => press(app, 'u', 'k', 'k'), {
  不受控: '甲、乙；外面 不管；开着',
  采纳: '乙；外面 乙；开着',
  晚采纳: '乙；外面 乙；开着',
  拒绝: '乙；外面 甲；开着',
  改成丙: '乙；外面 丙；开着',
  先拒绝再采纳: '乙、甲、乙；外面 乙；开着',
  先采纳再拒绝: '乙、空、甲、乙；外面 甲；开着',
})

table('藏起来：先失焦撤掉，再按 Esc 关框', (app) => press(app, 'h', 'escape'), {
  不受控: '甲、乙、空、关框；外面 不管；关了',
  采纳: '乙、空、关框；外面 空；关了',
  晚采纳: '乙、甲、关框；外面 甲；关了',
  拒绝: '乙、甲、关框；外面 甲；关了',
  改成丙: '乙、关框；外面 丙；关了',
  先拒绝再采纳: '乙、甲、乙、空、关框；外面 空；关了',
  先采纳再拒绝: '乙、空、甲、乙、空、关框；外面 空；关了',
})

table('窗口失焦时按 Esc 什么也不动，回来再按和没离开过一样', async (app, parent) => {
  await press(app, 'w', 'escape')
  expect([app.shows('id:box'), said(app).split('；')[0]]).toEqual([true, ASKED[parent]])
  await press(app, 'w', 'escape')
}, { ...cancelled, ...refused }, refusedWeb)

for (const parent of ['拒绝', '先拒绝再采纳'] as const)
  test(`键盘停在甲、指着乙被拒绝，外面自己改成丙：移开后丙还在，按 Esc 直接关框（${parent}）`, async () => {
    const app = await open('./fixtures/chart-rules.tsx', { platform: 'macos', width: 560, height: 420 })
    if (!(await realPlatform(app))) return
    await press(app, String(PARENTS.indexOf(parent) + 1))
    await app.waitFor('id:ring-plot')
    await app.wait(700)
    for (let k = 0; k < 6 && !said(app).endsWith('焦点在环上'); k++) await press(app, 'tab')
    await press(app, 'home')
    await app.hover('id:spot')
    await press(app, 'f', 'z')
    expect(said(app)).toBe('乙；外面 丙；开着；焦点在环上')
    await app.hover('id:away')
    await app.wait(60)
    expect([said(app), lit(app)]).toEqual(['乙、丙；外面 丙；开着；焦点在环上', '丙'])
    await press(app, 'escape')
    await app.wait(200)
    expect(said(app).split('；焦点')[0]).toBe('乙、丙、关框；外面 丙；关了')
  })
