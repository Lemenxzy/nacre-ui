// covers: ComboChart, DonutChart, Sparkline
// 图放在对话框、抽屉、气泡里，正读着数时按 Esc：第一下收起读数，第二下才关外面那层。
// 环形图和迷你线的按键在普通无头里不派发，它们的用例在那里直接返回；真正查到要带 `--target macos`（加不加 `--headless` 都行）或 `--target web`
import { expect, open, test } from 'nsh/test'
import type { App } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const spoken = (app: App, id: string) => String(app.accessibility(`id:${id}`)?.value ?? '')
type Place = 'big' | 'side' | 'pop'
const PLACES = [['对话框', 'big'], ['抽屉', 'side'], ['气泡', 'pop']] as const
const enter = async (place: Place) => {
  const app = await open('./fixtures/chart-overlay.tsx', { platform: 'macos', width: 760, height: 720 })
  await app.press(`id:open-${place}`)
  await app.waitFor(`id:${place}-remove`)
  await app.wait(500)
  return app
}
/** 按 Tab 走到这张图，焦点真的在它上面才算到；返回没读数时读屏怎么念 */
const land = async (app: App, name: string, id: string) => {
  const here = () => app.texts().some((t) => t.startsWith(`焦点 ${name}；`))
  for (let k = 0; k < 24 && !here(); k++) await app.keyboard.press('tab')
  expect(here()).toBe(true)
  return spoken(app, id)
}
const reported = (app: App) => app.texts().find((t) => t.startsWith('焦点 '))?.split('；报出 ')[1]

for (const [where, place] of PLACES) {
  for (const [name, spot, tail, last] of [['组合图', 'combo', '-combo-plot', /三/], ['环形图', 'ring', '-ring-plot', /第 2 \/ 2 项/], ['迷你线', 'line', '-line', /^三 2$/]] as const)
    test(`${where}里的${name}：焦点不动连按两次 Esc，第一下收起读数，第二下才关${where}`, async () => {
      const app = await enter(place)
      if (spot !== 'combo' && !(await realPlatform(app))) return
      const id = place + tail
      const idle = await land(app, spot, id)
      await app.keyboard.press('end')
      expect(spoken(app, id)).toMatch(last)
      await app.keyboard.press('escape')
      await app.wait(300)
      expect(app.shows(`id:${place}-remove`)).toBe(true)
      expect(spoken(app, id)).toBe(idle)
      expect(app.texts().some((t) => t.startsWith(`焦点 ${spot}；`))).toBe(true)
      await app.keyboard.press('escape')
      await app.waitFor(`id:${place}-remove`, { state: 'gone' })
    })

  test(`${where}里的图正读着，上面又开了别的：Esc 先归上面那个，等接口时关不掉也不动图；弹确认时只收确认`, async () => {
    const app = await enter(place)
    const id = `${place}-combo-plot`
    const idle = await land(app, 'combo', id)
    await app.keyboard.press('end')
    const read = spoken(app, id)
    await app.keyboard.press('m')
    await app.waitFor('id:panel')
    await app.keyboard.press('escape')
    await app.waitFor('id:panel', { state: 'gone' })
    expect(spoken(app, id)).toBe(read)
    await app.keyboard.press('b')
    await app.waitFor('id:panel')
    await app.keyboard.press('escape')
    await app.keyboard.press('escape')
    await app.wait(300)
    expect([app.shows('id:panel'), spoken(app, id)]).toEqual([true, read])
    await app.keyboard.press('b')
    await app.waitFor('id:panel', { state: 'gone' })
    await app.keyboard.press('escape')
    await app.wait(300)
    expect([app.shows(`id:${place}-remove`), spoken(app, id)]).toEqual([true, idle])
    await app.press(`id:${place}-remove`)
    await app.waitFor('id:ask-confirm')
    await app.keyboard.press('escape')
    await app.waitFor('id:ask-confirm', { state: 'gone' })
    expect(app.shows(`id:${place}-remove`)).toBe(true)
    await app.keyboard.press('escape')
    await app.waitFor(`id:${place}-remove`, { state: 'gone' })
  })
}

for (const [where, place] of PLACES.slice(1))
  test(`${where}里的图正读着时点外面，按一下就关${where}`, async () => {
    const app = await enter(place)
    await land(app, 'combo', `${place}-combo-plot`)
    await app.keyboard.press('end')
    await app.press('id:more-trigger')
    await app.waitFor(`id:${place}-remove`, { state: 'gone' })
  })

for (const [keys, sent] of [[[], ''], [['end'], 'y'], [['end', 'home'], 'y、x']] as const)
  test(`对话框里的环形图由外面指定亮着甲，${keys.length ? `按 ${keys.join('、')} 外面没跟着改` : '没按过方向键'}：按一下 Esc 就关对话框`, async () => {
    const app = await enter('big')
    if (!(await realPlatform(app))) return
    const fixed = await land(app, 'fixed', 'big-fixed-plot')
    expect(fixed).toContain('第 1 / 2 项')
    for (const key of keys) await app.keyboard.press(key)
    expect([spoken(app, 'big-fixed-plot'), reported(app)]).toEqual([fixed, sent])
    await app.keyboard.press('escape')
    await app.waitFor('id:big-remove', { state: 'gone' })
  })
