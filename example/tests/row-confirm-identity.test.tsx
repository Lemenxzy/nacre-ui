// covers: RowActionsCell, SelectionBar
// 行操作的确认只按「哪几条记录、哪个操作」判重：上一个还在等接口时，另一条记录或另一个操作照常问、照常提交，哪怕弹在同一处、问同一句话
import type { App } from 'nsh/test'
import { expect, open, test } from 'nsh/test'

const fixture = () => open('./fixtures/row-confirm-identity.tsx', { platform: 'macos', width: 760, height: 560 })
const calls = (app: App, text: string) => app.waitFor(`text:calls ${text}`, { timeout: 1500 })
/** 点确认，`before` 是之前已经提交的 */
const submit = async (app: App, id: string, before = '') => {
  await app.waitFor(`id:${id}-confirm`, { timeout: 1500 })
  // 入场动画播完，下面的按钮才点得到
  await app.wait(250)
  await app.press(`id:${id}-confirm`)
  await calls(app, before + id)
}
/** 换掉的那个收起了，两个接口都回来后现在的也收起 */
const settled = async (app: App, first: string, second: string) => {
  expect(app.shows(`id:${first}-confirm`)).toBe(false)
  await app.host.send('reply', {})
  await app.wait(100)
  expect(app.shows(`id:${second}-confirm`)).toBe(true)
  await app.host.send('reply', {})
  await app.waitFor(`id:${second}`, { state: 'gone' })
}
/** 让键盘焦点落在一个按钮上：点开它（`opened` 是弹出来的那个）再按 Esc，焦点会还给它 */
async function focusOn(app: App, id: string, opened: string) {
  await app.press(`id:${id}`)
  await app.waitFor(opened, { timeout: 1500 })
  await app.wait(250)
  await app.keyboard.press('escape')
  await app.waitFor(opened, { state: 'gone' })
}
/** 第一行换成另一条记录。表格分几帧换行，换完之前不响应右键和行操作 */
const replaced = async (app: App) => {
  await app.host.send('replace', {})
  await app.waitFor('text:丙组')
  await app.waitUntil(() => app.accessibility('id:table-table')?.busy !== true)
}
const rightClick = async (app: App, name: string, key: string) => {
  await app.waitFor(`text:${name}`)
  await app.rightClick(`text:${name}`)
  await app.waitFor(`label:${key}`)
  await app.press(`label:${key}`)
}

test('右键：同一条记录的另一个操作，在同一点照常问、照常提交', async () => {
  const app = await fixture()
  await rightClick(app, '甲组', 'stop')
  await submit(app, 'a-stop')
  await rightClick(app, '甲组', 'reset')
  await submit(app, 'a-reset', 'a-stop, ')
  await settled(app, 'a-stop', 'a-reset')
})

test('右键：列表刷新后同一处换成了另一条记录，同一个操作照常问、照常提交', async () => {
  const app = await fixture()
  await rightClick(app, '甲组', 'stop')
  await submit(app, 'a-stop')
  await replaced(app)
  await rightClick(app, '丙组', 'stop')
  await submit(app, 'c-stop', 'a-stop, ')
  await settled(app, 'a-stop', 'c-stop')
})

for (const by of ['鼠标', '键盘']) {
  const pick = async (app: App, key: string) => {
    if (by === '鼠标') {
      await app.press('id:table-action-0-more')
      await app.waitFor(`label:${key}`)
      return app.press(`label:${key}`)
    }
    // 回车打开后停在第一个能选的项上
    await focusOn(app, 'table-action-0-more', `label:${key}`)
    await app.keyboard.press('enter')
    await app.waitFor(`label:${key}`)
    await app.wait(200)
    await app.keyboard.press('enter')
  }

  test(`「更多」菜单（${by}）：同一个钮下的另一个操作照常问、照常提交`, async () => {
    const app = await fixture()
    if (by === '鼠标') await app.press('text:甲组')
    await pick(app, 'stop')
    await submit(app, 'a-stop')
    await pick(app, 'reset')
    await submit(app, 'a-reset', 'a-stop, ')
    await settled(app, 'a-stop', 'a-reset')
  })

  test(`批量（${by}）：上一批没结束时改选别的一条或几条，同一个批量按钮照常问、照常提交`, async () => {
    for (const others of ['b', 'bd']) {
      const app = await fixture()
      await app.press('id:table-select-0')
      await app.press('id:record-batch-stop')
      await submit(app, 'a-stop')
      await app.press('id:table-select-1')
      if (others === 'bd') await app.press('id:table-select-2')
      await app.press('id:table-select-0')
      expect(app.accessibility('id:record-batch-stop')?.busy).toBe(false)
      if (by === '鼠标') await app.press('id:record-batch-stop')
      else {
        await focusOn(app, 'record-batch-stop', `id:${others}-stop`)
        await app.keyboard.press('enter')
      }
      await submit(app, `${others}-stop`, 'a-stop, ')
      await settled(app, 'a-stop', `${others}-stop`)
      app.dispose()
    }
  })

  test(`行尾（${by}）：刷新后同一个按钮属于另一条记录，照常问、照常提交`, async () => {
    const app = await fixture()
    await app.press('id:table-action-0-view')
    await submit(app, 'a-view')
    // 等接口时再点这个按钮，不会再执行一遍
    await app.press('id:table-action-0-view')
    await calls(app, 'a-view')
    const place = app.layout('id:a-view')
    await replaced(app)
    // 按钮归了别的记录，上一个气泡留在原处
    expect(app.layout('id:a-view')).toEqual(place)
    if (by === '鼠标') await app.press('id:table-action-0-view')
    else {
      await focusOn(app, 'table-action-0-view', 'id:c-view')
      await app.keyboard.press('enter')
    }
    await submit(app, 'c-view', 'a-view, ')
    await settled(app, 'a-view', 'c-view')
  })
}

test('没有位置、用居中对话框问的：另一条记录、另一个操作照常问；同一条记录的同一个操作不会再提交', async () => {
  const app = await fixture()
  const choose = (id: string, key: string) => app.host.send('choose', { id, key })
  await choose('a', 'stop')
  await submit(app, 'a-stop')
  await choose('a', 'stop')
  await app.wait(200)
  await calls(app, 'a-stop')
  await choose('a', 'reset')
  await submit(app, 'a-reset', 'a-stop, ')
  await choose('b', 'reset')
  await submit(app, 'b-reset', 'a-stop, a-reset, ')
  // 换成别的确认之后，前面两个也还在执行
  await choose('a', 'stop')
  await choose('a', 'reset')
  await app.wait(200)
  await calls(app, 'a-stop, a-reset, b-reset')
  expect(app.enabled('id:b-reset-cancel')).toBe(false)
})

test('菜单不知道是哪条记录：操作不同就照常问；操作、位置和问话都一样的还是当成同一个', async () => {
  const app = await fixture()
  const choose = (id: string, key: string) => app.host.send('choose', { id, key, at: { x: 200, y: 200 }, loose: true })
  await choose('a', 'stop')
  await submit(app, 'a-stop')
  await choose('a', 'stop')
  await app.wait(200)
  expect(app.enabled('id:a-stop-cancel')).toBe(false)
  await calls(app, 'a-stop')
  await choose('a', 'reset')
  await submit(app, 'a-reset', 'a-stop, ')
  await settled(app, 'a-stop', 'a-reset')
})

test('「更多」的气泡开着，再点「更多」是收起它并打开菜单；马上选另一项照常问', async () => {
  const app = await fixture()
  await app.press('text:甲组')
  await app.press('id:table-action-0-more')
  await app.press('label:stop')
  await app.waitFor('id:a-stop-confirm')
  await app.press('id:table-action-0-more')
  await app.waitFor('id:a-stop-confirm', { state: 'gone' })
  await app.press('label:reset')
  await submit(app, 'a-reset')
})
