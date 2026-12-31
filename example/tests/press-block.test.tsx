// covers: Card, ListRow, TouchRow, QueryTable
// 整张可按的卡片、整行可按的列表行和手机分组行、单击打开的表格行：内容里的控件加载中、置灰时，按在它们身上什么都不发生，不会把外面打开
import { expect, open, test } from './app'

const CONTROLS = ['button', 'icon', 'switch', 'check', 'checkrow', 'radio', 'chip', 'tool', 'inline', 'segment', 'select', 'field', 'time', 'slider', 'media', 'tab', 'filter', 'fold']
/** 第二页：自己也能按的行、卡片、触控行，和触发器由调用方写的下拉 */
const MORE = ['listrow', 'actionrow', 'card', 'fixed', 'menu', 'touchrow', 'touchvalue', 'touchaction', 'back', 'reply', 'delivery']
/** 不按格子的 id 找的两个：页签没有 id，按文字找；返回钮放不下名字会换成「返回」或只留箭头，按它自己的 id 找 */
const TARGET: Record<string, string> = { tab: 'text:停用的页签', back: 'id:pane-return' }
const GROUPS = [{ more: false, all: CONTROLS }, { more: true, all: MORE }].flatMap(({ more, all }) =>
  Array.from({ length: Math.ceil(all.length / 6) }, (_, i) => ({ more, ids: all.slice(i * 6, i * 6 + 6) })))
type App = Awaited<ReturnType<typeof page>>
const page = (options: { platform?: 'macos' | 'ios'; kind?: 'card' | 'row' | 'touch'; more?: boolean } = {}) =>
  open('./fixtures/press-block.tsx', { platform: options.platform ?? 'macos', colorScheme: 'light', ...(options.platform === 'ios' ? { width: 390, height: 1200 } : { width: 760, height: 680 }), host: { params: { kind: options.kind ?? 'card', more: options.more === true } } })
const log = (app: App) => app.texts('id:log')[0]
/** 置灰的控件 press 不让按：用移动 1 的拖动代替，等于在它身上真按一下再松开。手机上停 200 毫秒：滚动区里（页签条）手指停稳才算按下 */
const click = async (app: App, id: string, touch: boolean) => {
  await (touch ? app.drag(id, { x: 1, y: 0 }, { hold: 200 }) : app.drag(id, { x: 1, y: 0 }))
  // 落点判断是异步的，等它过去再看结果
  await app.wait(40)
}

for (const platform of ['macos', 'ios'] as const) {
  for (const [kind, title] of [['card', '卡片'], ['row', '列表行'], ['touch', '分组行']] as const) {
    const name = `${platform} ${title}`
    test(`${name}：连点两下按钮，第一下进入加载，第二下不打开外面`, async () => {
      const app = await page({ platform, kind })
      await app.press('id:start')
      expect(log(app)).toBe('start')
      await click(app, 'id:start', platform === 'ios')
      expect(log(app)).toBe('start')
      // 控件外面的地方照常
      await app.press('text:开启转写')
      await app.waitUntil(() => log(app) === 'start busy')
    })

    // 每组单独一条：一条里全按完，慢的机器会超过 30 秒
    for (const { more, ids } of GROUPS) {
      test(`${name}：按置灰的 ${ids.join('、')} 都不打开外面`, async () => {
        const app = await page({ platform, kind, more })
        const opened: string[] = []
        for (const id of ids) {
          const before = log(app)
          await click(app, TARGET[id] ?? `id:c-${id}`, platform === 'ios')
          if (log(app) !== before) opened.push(id)
        }
        expect(opened).toEqual([])
        // 最后一个的动静来得晚，等一下再看
        await app.wait(250)
        expect(log(app)).toBe('-')
      })
    }

    test(`${name}：可用的控件只执行自己，按别处照常打开外面`, async () => {
      const app = await page({ platform, kind })
      await app.press('id:live-switch')
      expect(log(app)).toBe('switch')
      await app.press('text:可用的控件')
      expect(log(app)).toBe('switch live')
    })
  }
}

for (const platform of ['macos', 'ios'] as const) {
  test(`${platform} 分组行：按行尾置灰的开关不执行整行，按行里别处照常`, async () => {
    const app = await page({ platform })
    await click(app, 'id:touch-tail-off', platform === 'ios')
    expect(log(app)).toBe('-')
    await app.press('text:免打扰')
    await app.waitUntil(() => log(app) === 'touch-tail')
  })

  test(`${platform} 带行尾操作的列表行：按置灰的操作不执行整行`, async () => {
    const app = await page({ platform })
    await click(app, 'id:saved-off', platform === 'ios')
    expect(log(app)).toBe('-')
    await app.press('text:常用筛选')
    await app.waitUntil(() => log(app) === 'saved')
  })

  test(`${platform} 表格行：按置灰的勾选框、按钮、行操作只选中这一行，不打开；按行里别处照常打开，可用的控件只执行自己`, async () => {
    const app = await open('./fixtures/press-block-table.tsx', { platform, colorScheme: 'light', width: 760, height: 400 })
    await app.waitFor('id:cell-a')
    const touch = platform === 'ios'
    for (const id of ['id:t-select-0', 'id:cell-a', 'id:t-action-0-edit']) {
      await click(app, id, touch)
      expect(log(app)).toBe('-')
    }
    await click(app, 'text:第一行', touch)
    expect(log(app)).toBe('open-a')
    for (const id of ['id:t-select-1', 'id:cell-b', 'id:t-action-1-edit']) await click(app, id, touch)
    expect(app.shows('text:已选 1 项')).toBe(true)
    expect(log(app)).toBe('open-a cell-b edit-b')
    // 按钮按下后进入加载：连点的第二下落在加载中的按钮上
    await click(app, 'id:busy-b', touch)
    await click(app, 'id:busy-b', touch)
    expect(log(app)).toBe('open-a cell-b edit-b busy-b')
  })
}

const fixedTable = (platform: 'macos' | 'ios') => open('./fixtures/press-block-fixed.tsx', { platform, colorScheme: 'light', width: 500, height: 300 })
for (const platform of ['macos', 'ios'] as const) {
  test(`${platform} 表格固定列：底下压着中间列置灰的按钮时，按固定列里的文字照常打开；按固定列自己置灰的按钮不打开`, async () => {
    const app = await fixedTable(platform)
    await app.waitFor('id:state-a')
    for (const id of ['id:state-off-a', 'id:name-off-a', 'id:left-a']) {
      await click(app, id, platform === 'ios')
      expect(log(app)).toBe('-')
    }
    await click(app, 'id:state-a', platform === 'ios')
    expect(log(app)).toBe('open-a')
  })
}

test('表格横向滚动后，中间列置灰的按钮滑到左固定列底下，按名称照常打开；露在外面的置灰按钮仍不打开', async () => {
  const app = await fixedTable('macos')
  await app.waitFor('id:name-a')
  // 「左下」那列的按钮原来在 188，滚 156 后正好压在名称底下
  await app.wheel('id:name-a', { x: 156, y: 0 })
  await app.waitFor('id:right-a')
  await app.wait(100)
  for (const id of ['id:name-off-a', 'id:right-a']) {
    await click(app, id, false)
    expect(log(app)).toBe('-')
  }
  await click(app, 'id:name-a', false)
  expect(log(app)).toBe('open-a')
})

test('列表行尾悬停才显现的操作置灰时，指针直接按上去也不执行整行', async () => {
  const app = await page()
  await click(app, 'id:tail-off', false)
  expect(log(app)).toBe('-')
  await app.press('text:行尾操作悬停才显现')
  expect(log(app)).toBe('tail')
})

test('卡片当气泡的触发器：按里面置灰的按钮不弹；按卡片照常弹、再按收起', async () => {
  const app = await page()
  await click(app, 'id:trigger-off', false)
  expect(app.shows('id:pop-off')).toBe(false)
  await app.press('text:点开看详情')
  await app.waitFor('id:pop-off')
  await app.press('text:点开看详情')
  await app.waitFor('id:pop-off', { state: 'gone' })
})

test('按住置灰的控件，卡片不画按下的底色；按住卡片空白处照常画', async () => {
  const app = await page()
  // 悬停、按下铺在卡面里单独一层，卡面自己的底不变
  const fill = (id: string) => app.viewStyle(`${id}-fill`)?.backgroundColor
  const hold = async (on: string, card: string) => {
    await app.dragAndHold(on, { x: 1, y: 0 })
    await app.wait(300)
    const color = fill(card)
    await app.drop()
    return color
  }
  await app.hover('id:c-button')
  await app.wait(300)
  const hovered = fill('id:off')
  expect(await hold('id:c-button', 'id:off')).toBe(hovered)
  expect(await hold('text:可用的控件', 'id:live')).not.toBe(hovered)
})

test('里面有置灰的控件时，键盘回车照常执行整张卡', async () => {
  const app = await page()
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(log(app)).toBe('off')
})
