// covers: TouchTrigger, SelectTrigger, TouchSearchField
import { expect, open, test } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

const start = () => open('./fixtures/touch-states.tsx', { platform: 'macos', colorScheme: 'light', width: 390, height: 844 })

// 点按落在外层的 TouchTrigger，里面的 SelectTrigger 只是样子。按下的颜色测试读不到（viewStyle 不报按下，真窗口按不住），看截图
test('手机选择框：按住再松开触发一次', async () => {
  const app = await start()
  if (await realPlatform(app)) return
  let count = 0
  for (const variant of ['field', 'filled', 'ghost']) {
    await app.dragAndHold(`id:shell-${variant}`, { x: 0, y: 0 })
    expect(app.shows(`text:按了 ${count} 次`)).toBe(true)
    await app.drop()
    count += 1
    await app.waitFor(`text:按了 ${count} 次`)
  }
})

// 看得见的高是 36，里面那层自己补的点击区被外层的 pointerEvents: none 挡掉，要外层来补到 44。
// 无头里 press 不管落点都算点中，只在真窗口按坐标点
test('手机选择框：上下各多出 4 能点，再远就点不到', async () => {
  const app = await start()
  expect(app.layout('id:shell-field')!.height).toBe(36)
  if (!(await realPlatform(app))) return
  await app.press('id:shell-field', { position: { x: 20, y: -3 } })
  await app.waitFor('text:按了 1 次')
  await app.press('id:shell-field', { position: { x: 20, y: 39 } })
  await app.waitFor('text:按了 2 次')
  await app.press('id:shell-field', { position: { x: 20, y: -7 } })
  await app.wait(100)
  expect(app.shows('text:按了 2 次')).toBe(true)
})

test('手机选择框：外层禁用时整个变淡到 40%，里外都禁用也只淡一次', async () => {
  const app = await start()
  for (const id of ['face-off', 'face-both-off']) {
    expect(app.viewStyle(`id:${id}`)?.effectiveOpacity).toBeCloseTo(0.4, 3)
  }
  expect(app.enabled('id:shell-off')).toBe(false)
  expect(app.viewStyle('id:face-field')?.effectiveOpacity).toBe(1)
})

test('TouchTrigger 的旧名 label 还能用，两个都给时以 accessibilityLabel 为准', async () => {
  const app = await start()
  expect(app.accessibility('id:shell-old')?.name).toBe('语言：旧名')
  expect(app.accessibility('id:shell-both')?.name).toBe('语言：新名')
})

test('手机搜索框：占位字不当读屏名；搜索中转圈、清除钮还在', async () => {
  const app = await start()
  expect(app.accessibility('id:search')?.name).toBe('搜索')
  expect(app.accessibility('id:search-named')?.name).toBe('搜索客户')
  expect(app.shows('id:search-loading')).toBe(false)
  const loader = app.layout('id:search-named-loading')!
  const clear = app.layout('id:search-named-clear')!
  // 转圈排在清除钮前面，两块一样大
  expect(loader.x + loader.width).toBeLessThanOrEqual(clear.x)
  expect(loader.width).toBe(clear.width)
  await app.press('id:search-named-clear')
  await app.waitFor('id:search-clear', { state: 'gone' })
})

test('手机搜索框：禁用和只读没有清除钮；只读去掉底；出错描红边', async () => {
  const app = await start()
  expect(app.shows('id:search-off-clear')).toBe(false)
  expect(app.enabled('id:search-off')).toBe(false)
  expect(app.viewStyle('id:search-off-frame')?.effectiveOpacity).toBeCloseTo(0.4, 3)
  expect(app.shows('id:search-locked-clear')).toBe(false)
  expect(app.viewStyle('id:search-locked-frame')?.backgroundColor ?? null).toBeNull()
  expect(app.viewStyle('id:search-locked-frame')?.effectiveOpacity).toBe(1)
  expect(app.viewStyle('id:search-bad-frame')?.borderColors).not.toEqual(app.viewStyle('id:search-frame')?.borderColors)
})
