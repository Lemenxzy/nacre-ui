// covers: ChoiceChip, SortMenu, QueryTable, RevealableValue, StatusIcon, IconButton, CopyText, SelectTrigger, ToolbarButton
import { expect, open, test } from './app'

const start = async (place: string, id = place, reducedMotion = false) => {
  const app = await open('./fixtures/icon-places.tsx', { platform: 'macos', width: 420, height: 320, host: { params: { place } }, clock: {}, reducedMotion })
  const target = 'id:' + id
  await app.waitFor(target)
  app.clock!.pause()
  const box = app.layout(target)!
  const check = (icons: string, name: string) => {
    expect(app.texts('id:icons')).toEqual([icons])
    expect(app.accessibility(target)?.name).toBe(name)
    const now = app.layout(target)!
    // 眼睛左边的字换成了明文，真窗口里宽窄会变，眼睛跟着字走：只比大小和高低
    expect(place === 'eye' ? { ...now, x: box.x } : now).toEqual(box)
  }
  const swap = async (from: string, to: string, name: string, press = target) => {
    // 贴着原来按钮的右边按，换完仍要点得到
    if (press === target) await app.press(target, { position: { x: box.width - 1, y: box.height / 2 } })
    else await app.press(press)
    check(`${from} ${to}`, name)
    await app.clock!.runFor(50)
    check(`${from} ${to}`, name)
    await app.clock!.runFor(350)
    check(to, name)
  }
  return { app, check, swap }
}

test('ChoiceChip：加号换成勾，整枚仍能点', async () => {
  const { app, check, swap } = await start('chip')
  check('plus', '待办')
  await swap('plus', 'check', '待办')
  expect(app.accessibility('id:chip')?.checked).toBe('true')
  await swap('check', 'plus', '待办')
  expect(app.accessibility('id:chip')?.checked).toBe('false')
})

test('SortMenu：点方向钮，排序入口换箭头，仍读当前字段', async () => {
  const { app, check, swap } = await start('sort', 'sort-trigger')
  check('chevron-down', '排序字段')
  expect(app.accessibility('id:sort-trigger')?.value).toBe('次数')
  await swap('chevron-down', 'chevron-up', '排序字段', 'id:sort-direction')
  expect(app.accessibility('id:sort-trigger')?.value).toBe('次数')
  expect(app.accessibility('id:sort-direction')?.name).toBe('升序')
})

test('QueryTable：表头依次换成升序、降序和未排序，读屏跟着换', async () => {
  const { check, swap } = await start('table', 'sort:count')
  check('chevrons-up-down', '次数排序，当前未排序')
  await swap('chevrons-up-down', 'chevron-up', '次数排序，当前升序')
  await swap('chevron-up', 'chevron-down', '次数排序，当前降序')
  await swap('chevron-down', 'chevrons-up-down', '次数排序，当前未排序')
})

test('RevealableValue：点眼睛显示明文，再点收起', async () => {
  const { app, check, swap } = await start('eye', 'phone-reveal')
  check('eye', '展开')
  await swap('eye', 'eye-off', '收起')
  expect(app.texts('id:phone')).toEqual(['1234'])
  await swap('eye-off', 'eye', '展开')
  expect(app.accessibility('id:phone')?.name).toBe('1**4 已脱敏')
})

test('RevealableValue：只作提示的眼睛也跟着换，不多出一个按钮', async () => {
  const { app, check, swap } = await start('indicator', 'change')
  check('eye-off', '切换明文')
  expect(app.accessibility('id:phone')?.name).toBe('1**4 已脱敏')
  await swap('eye-off', 'eye', '切换明文')
  expect(app.texts('id:phone')).toEqual(['1234'])
  expect(app.count('role:button')).toBe(1)
})

test('StatusIcon：说明换成完成，读屏只报当前状态', async () => {
  const { check, swap } = await start('status')
  check('info-filled', '处理中')
  await swap('info-filled', 'circle-check-filled', '已完成', 'id:change')
})

test('SelectTrigger：面板开合转同一枚箭头，减少动态效果时不跑弹簧', async () => {
  for (const reduced of [false, true]) {
    const { app } = await start('panel', 'panel', reduced)
    const box = app.layout('id:panel')
    for (const expanded of [true, false]) {
      await app.press('id:change')
      expect(app.accessibility('id:panel')?.expanded).toBe(expanded)
      expect(app.texts('id:icons')).toEqual(['chevron-down'])
      expect(Number(app.texts('id:plays')[0]) > 0).toBe(!reduced)
      expect(app.layout('id:panel')).toEqual(box)
    }
  }
})

test('ToolbarButton：收藏和取消时空心与实心交接，按钮不挪', async () => {
  const { swap } = await start('toolbar')
  await swap('star', 'star-filled', '收藏')
  await swap('star-filled', 'star', '收藏')
})

test('IconButton：开关和图标一起换，只让实心图标放大一次', async () => {
  const { app, swap } = await start('ask')
  await swap('ai-chat', 'ai-chat-filled', '提问')
  expect(app.texts('id:plays')).toEqual(['1'])
  await swap('ai-chat-filled', 'ai-chat', '提问')
  expect(app.texts('id:plays')).toEqual(['1'])
})

test('IconButton：开关两态用同一枚图标，按下仍有一次反馈', async () => {
  const { app } = await start('same')
  expect(app.texts('id:plays')).toEqual(['0'])
  await app.press('id:same')
  expect(app.texts('id:plays')).toEqual(['1'])
})

test('IconButton：窗口材质上减少动态效果时不配按下缩放，仍能按', async () => {
  for (const reduced of [false, true]) {
    const { app } = await start('chrome', 'chrome', reduced)
    expect(Number(app.texts('id:plays')[0]) > 0).toBe(!reduced)
    await app.press('id:chrome')
    expect(app.accessibility('id:chrome')?.name).toBe('取消收藏')
  }
})

test('IconButton：收藏换实心，取消换回空心', async () => {
  const { app, check, swap } = await start('star')
  check('star', '收藏')
  await swap('star', 'star-filled', '收藏')
  expect(app.accessibility('id:star')?.pressed).toBe('true')
  await swap('star-filled', 'star', '收藏')
  expect(app.accessibility('id:star')?.pressed).toBe('false')
})

test('IconButton：加载换成转圈，忙时再按不响应，结束换回刷新', async () => {
  const { app, check, swap } = await start('loading', 'refresh')
  check('refresh', '刷新')
  await swap('refresh', 'loader', '刷新')
  await app.press('id:refresh')
  expect(app.accessibility('id:refresh')?.busy).toBe(true)
  await swap('loader', 'refresh', '刷新', 'id:change')
  expect(app.accessibility('id:refresh')?.busy).toBe(false)
})

test('CopyText：复制换成勾，提示结束恢复图标和读屏名', async () => {
  const { app, check, swap } = await start('copy')
  check('copy', 'A123，复制')
  await swap('copy', 'check', '已复制')
  expect(app.clipboard()).toBe('A123')
  // 真窗口里，到点才换回去的那一下要到下一步才开始走：分两步推
  await app.clock!.runFor(1250)
  await app.clock!.runFor(250)
  check('copy', 'A123，复制')
})
