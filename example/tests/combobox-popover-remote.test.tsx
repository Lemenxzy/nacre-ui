// covers: ComboboxPopover, TouchComboboxSheet
// 桌面 ComboboxPopover 要把远程搜索相关的参数交给 Combobox：此前公开类型收 onSearch / loading / status / renderOption，实现却没转发，
// 结果是搜索词被本地过滤、加载提示与自定义行都不出现。
// 结果由夹具按手动时钟延时返回：原先点浮层外面的「返回结果」按钮，那一下 pressOutside 会关掉浮层，
// 新结果只在浮层退场动画还没走完时才看得到，跑得快慢决定过不过（偶发失败的根因）
import { expect, open, test } from 'nsh/test'

test('ComboboxPopover 远程搜索：搜索词交给调用方、不本地过滤，加载中出提示行，结果用自定义行画', async () => {
  const app = await open('./fixtures/combobox-popover-remote.tsx', { platform: 'macos', colorScheme: 'light', width: 520, height: 420, clock: {} })
  await app.press('id:remote-trigger')
  await app.waitFor('id:remote')
  // 自定义行：默认行不会带「客户 」前缀
  await app.waitFor('id:row-recent')
  expect(app.shows('text:客户 Michael Wong')).toBe(true)
  await app.type('id:remote', 'chen')
  await app.waitFor('text:query chen')
  // 加载中：提示行在，原有结果不被本地按「chen」滤掉
  await app.waitFor('id:remote-status')
  expect(app.shows('text:正在搜索…')).toBe(true)
  expect(app.shows('id:row-recent')).toBe(true)
  // 服务端答复（夹具 1000ms 后换进结果）：浮层一直开着，结果换进同一个浮层
  await app.clock!.runFor(1000)
  await app.waitFor('id:row-c1')
  // 退场动画早该走完了：结果仍在，说明浮层没被关掉
  await app.clock!.runFor(600)
  expect(app.shows('id:row-c1')).toBe(true)
  expect(app.shows('id:remote-status')).toBe(false)
  // 「陈嘉怡」不含搜索词也留着：结果以调用方为准
  expect(app.shows('text:客户 陈嘉怡')).toBe(true)
})

// 手机面板原先只收下这几个参数、一处没用：搜索词在本地过滤，不转圈，也没有出错提示
test('手机上同一份代码：搜索词交给调用方，搜索框里转圈，提示和自定义行都出来', async () => {
  const app = await open('./fixtures/combobox-popover-remote.tsx', { platform: 'ios', colorScheme: 'light', width: 402, height: 874, clock: {} })
  await app.press('id:remote-trigger')
  await app.waitFor('id:remote-option-recent')
  expect(app.shows('id:remote-skeleton')).toBe(false)
  expect(app.shows('id:remote-option-recent >> text:客户 Michael Wong')).toBe(true)
  expect(app.accessibility('id:remote-option-recent')?.name).toBe('Michael Wong')
  await app.type('id:remote-search', 'chen')
  await app.waitFor('text:query chen')
  await app.waitFor('id:remote-search-loading')
  expect(app.shows('id:remote-status')).toBe(true)
  // 等结果时上一批还在，不被本地按「chen」滤掉
  expect(app.shows('id:remote-option-recent')).toBe(true)
  await app.clock!.runFor(1000)
  await app.waitFor('id:remote-option-c1')
  expect(app.shows('id:remote-search-loading')).toBe(false)
  expect(app.shows('id:remote-status')).toBe(false)
  expect(app.shows('text:客户 陈嘉怡')).toBe(true)
})

for (const platform of ['macos', 'ios'] as const) {
  // 桌面原先浮层里什么都没有，只剩 10 高的一条
  test(`${platform} 名单还没到先画骨架，不写「暂无选项」；没取到时点提示行重试，到了能选`, async () => {
    const app = await open('./fixtures/combobox-popover-remote.tsx', { platform, colorScheme: 'light', width: 402, height: 874, clock: {} })
    await app.press('id:retry-trigger')
    await app.waitFor('id:retry-skeleton')
    expect(app.layout('id:retry-skeleton')!.height).toBeGreaterThanOrEqual(5 * 32)
    // 桌面由列表报忙，灰条不念
    if (platform === 'ios') expect(app.accessibility('id:retry-skeleton')?.busy).toBe(true)
    expect(app.shows('text:暂无选项')).toBe(false)
    await app.clock!.runFor(1000)
    await app.waitFor('id:retry-status')
    expect(app.shows('id:retry-skeleton')).toBe(false)
    await app.press('id:retry-status')
    await app.waitFor('id:retry-skeleton')
    await app.clock!.runFor(1000)
    await app.press('text:林嘉怡')
    await app.waitFor('id:retry-trigger >> text:lin')
  })
}
