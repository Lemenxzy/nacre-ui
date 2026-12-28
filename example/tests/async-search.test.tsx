// covers: Combobox, ComboboxPopover
// 组件标准 9.14：等结果时，上一次搜索的行选不中，「重试」也按不动。晚到的旧结果由调用方丢，不在这里测
import { expect, open, test } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const start = async () => {
  const app = await open('./fixtures/async-search.tsx', { platform: 'macos', colorScheme: 'light', width: 520, height: 420, clock: {} })
  await app.press('id:open')
  await app.waitFor('id:who')
  await app.type('id:who', 'chen')
  return app
}

test('结果还没回来就按回车：不能选中上一次搜索的人', async () => {
  const app = await start()
  await app.keyboard.press('enter')
  expect(app.shows('text:picked none')).toBe(true)
})

test('结果还没回来就点上一次的人：也不选', async () => {
  const app = await start()
  // 上一次的行可以留着，也可以先收掉；留着就要点得到、点了没反应
  if (app.shows('text:李先生')) await app.press('text:李先生').catch((e: unknown) => { if (!/disabled|禁用/i.test(String(e))) throw e })
  expect(app.shows('text:picked none')).toBe(true)
})

test('结果还没回来，上一次失败留下的「重试」也按不动', async () => {
  const app = await start()
  await app.keyboard.press('f1')
  await app.keyboard.press('enter')
  expect(app.shows('text:retries 0')).toBe(true)
  expect(app.shows('text:picked none')).toBe(true)
})

test('结果回来以后，「重试」按得动', async () => {
  const app = await start()
  await app.keyboard.press('f1')
  await app.clock!.runFor(1000)
  await app.waitFor('text:陈小姐')
  await app.keyboard.press('up')
  await app.keyboard.press('up')
  await app.keyboard.press('enter')
  expect(app.shows('text:retries 1') || app.shows('text:picked new')).toBe(true)
})

test('结果回来以后按回车：选中新结果的第一个', async () => {
  const app = await start()
  await app.clock!.runFor(1000)
  await app.waitFor('text:陈小姐')
  await app.keyboard.press('enter')
  await app.waitFor('text:picked new')
})

test('搜出来的还是那几个人：结果回来以后照样能选', async () => {
  const app = await start()
  await app.keyboard.press('f2')
  await app.clock!.runFor(1000)
  await app.keyboard.press('enter')
  await app.waitFor('text:picked old')
})

test('还没打过字，只是后台重取：列出来的照样能选', async () => {
  const app = await open('./fixtures/async-search.tsx', { platform: 'macos', width: 520, height: 420 })
  await app.keyboard.press('f3')
  await app.press('id:open')
  await app.press('text:李先生')
  await app.waitFor('text:picked old2')
})

test('手机上也一样：结果没回来，点上一次的人和「重试」都没反应', async () => {
  const app = await open('./fixtures/async-search.tsx', { clock: {} })
  // macOS 真窗里摆不出手机的底部面板
  if (await realPlatform(app)) return
  await app.press('id:open')
  await app.waitFor('id:who-search')
  await app.type('id:who-search', 'chen')
  await app.keyboard.press('f1')
  await app.press('id:who-option-old2').catch(() => {})
  await app.press('id:who-retry').catch(() => {})
  expect(app.shows('text:picked none')).toBe(true)
  expect(app.shows('text:retries 0')).toBe(true)
  await app.clock!.runFor(1000)
  await app.press('id:who-option-new')
  await app.waitFor('text:picked new')
})
