// covers: DonutChart
// 环和旁边的清单是同一份选中：从哪边指、哪边撤，外面自己选的都不清，报的也一样。
// 普通无头里收不到按键，要按键的标成跳过；测它们带 `--target macos`（可加 `--headless`）或 `--target web`
import { expect, open, test } from './app'
import type { App } from 'nsh/test'
import { windowTest } from './window'

const state = (app: App) => app.texts().find((t) => t.startsWith('报 '))!
const press = async (app: App, ...keys: string[]) => {
  for (const key of keys) await app.keyboard.press(key)
  await app.wait(120)
}
const point = async (app: App, id: string) => {
  await app.hover(`id:${id}`)
  await app.wait(80)
}
const start = async () => {
  const app = await open('./fixtures/chart-list.tsx', { platform: 'macos', width: 560, height: 400 })
  await app.waitFor('id:ring-item-y')
  await app.wait(700)
  return app
}

windowTest('外面慢一拍：在清单上指过乙再移开，跟上以后甲还是外面自己的，焦点进出环也不清', async () => {
  const app = await start()
  await press(app, 's')
  await point(app, 'ring-item-y')
  await point(app, 'first')
  await press(app, 'k', 'k')
  expect(state(app)).toBe('报 乙、甲；外面 甲')
  // 焦点走到环上，再回到开头
  await press(app, 'tab', 'tab')
  await press(app, 'shift+tab')
  expect(state(app)).toBe('报 乙、甲；外面 甲')
})

windowTest('外面拒绝过清单上的请求、自己改成了丙：再到环上指甲，照样请求甲，移开报空', async () => {
  const app = await start()
  await press(app, 'r')
  await point(app, 'ring-item-y')
  await point(app, 'first')
  expect(state(app)).toBe('报 乙、甲；外面 甲')
  await press(app, 'z', 'a')
  await point(app, 'ring-x')
  expect(state(app)).toBe('报 乙、甲、甲；外面 甲')
  await point(app, 'first')
  expect(state(app)).toBe('报 乙、甲、甲、空；外面 空')
})

/** 停在乙上，外面不答应、自己改成丙，换一份数据再移开：丙一直在 */
const refused = async () => {
  const app = await start()
  await press(app, 'n')
  await point(app, 'ring-y')
  expect(state(app)).toBe('报 乙；外面 甲')
  await press(app, 'z', 'd')
  await app.wait(900)
  expect(state(app)).toBe('报 乙；外面 丙')
  await point(app, 'first')
  return app
}

test('外面不答应乙、自己改成了丙：指针停着不动时换数据，丙还在；移开原样报回丙', async () => {
  expect(state(await refused())).toBe('报 乙、丙；外面 丙')
})

windowTest('外面不答应乙、自己改成了丙：指针移开以后，再到环上按回车打开的也是丙', async () => {
  const app = await refused()
  await press(app, 'tab', 'tab', 'enter')
  expect([state(app), app.shows('text:打开 丙')]).toEqual(['报 乙、丙；外面 丙', true])
})

for (const [where, tabs, spot, leave] of [
  ['环上，移开', 2, 'ring-y', 'first'],
  ['清单的行上，移开', 3, 'ring-item-y', 'first'],
  ['环上，撤掉乙', 2, 'ring-y', null],
  ['清单的行上，撤掉乙', 3, 'ring-item-y', null],
] as const)
  windowTest(`焦点停在甲、指着乙，外面不答应乙、自己改成了丙：甲不会回来，丙原样报回（焦点在${where}）`, async () => {
    const app = await start()
    await press(app, 'n')
    for (let k = 0; k < tabs; k++) await press(app, 'tab')
    if (tabs === 2) await press(app, 'home')
    expect(state(app)).toBe('报 无；外面 甲')
    await point(app, spot)
    expect(state(app)).toBe('报 乙；外面 甲')
    await press(app, 'z')
    if (leave) await point(app, leave)
    else await press(app, 'u')
    expect(state(app)).toBe('报 乙、丙；外面 丙')
    if (tabs === 2) {
      await press(app, 'enter')
      expect(app.shows('text:打开 丙')).toBe(true)
    }
    await press(app, 'shift+tab')
    expect(state(app)).toBe('报 乙、丙；外面 丙')
  })

windowTest('焦点从环走进清单，用上下键走到底，按一下 Tab 就出去：到哪一行亮哪一行，走出去报空', async () => {
  const app = await start()
  await press(app, 'tab', 'tab')
  await press(app, 'end')
  expect(state(app)).toBe('报 丙；外面 丙')
  await press(app, 'tab', 'down')
  expect(state(app)).toBe('报 丙、空、甲、空、乙；外面 乙')
  await press(app, 'down', 'tab')
  expect(state(app)).toBe('报 丙、空、甲、空、乙、空、丙、空；外面 空')
})
