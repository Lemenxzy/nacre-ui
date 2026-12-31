// covers: Button
import { expect, open, test } from './app'

// 真窗口里，定时器到点才起的动画要到下一步才开始走：先推过那个点，再推完，不一步推到底
const start = async (reducedMotion = false) => {
  const app = await open('./fixtures/button-done.tsx', { platform: 'macos', width: 460, height: 260, colorScheme: 'light', clock: {}, reducedMotion })
  await app.waitFor('id:already')
  app.clock!.pause()
  /** 眼下是哪一枚：转圈、勾、按钮自己的图标 */
  const icon = (id: 'save' | 'upload' | 'row' | 'times' | 'paged') => (['loader', 'check', 'download'] as const).filter((name) => app.shows(`id:${id}-icon-${name}`))
  const label = () => app.viewStyle('id:save-label')!.effectiveOpacity
  const place = () => ['save', 'upload', 'next'].map((id) => app.layout('id:' + id))
  return { app, icon, label, place }
}

test('Button done：转圈换成勾，1.5 秒后换回字；从头到尾宽度不变、旁边的不挪', async () => {
  const { app, icon, label, place } = await start()
  const idle = place()
  await app.press('id:save')
  await app.clock!.runFor(300)
  expect([icon('save'), icon('upload'), label()]).toEqual([['loader'], ['loader'], 0])
  expect(place()).toEqual(idle)
  await app.press('id:ok')
  // 转圈走、勾来，两样叠着，不是硬切
  expect([icon('save'), icon('upload')]).toEqual([['loader', 'check'], ['loader', 'check']])
  await app.clock!.runFor(300)
  expect([icon('save'), icon('upload'), label()]).toEqual([['check'], ['check'], 0])
  expect(app.accessibility('id:save')?.busy).toBe(false)
  expect(place()).toEqual(idle)
  await app.clock!.runFor(1250)
  await app.clock!.runFor(250)
  expect([icon('save'), icon('upload'), label()]).toEqual([[], ['download'], 1])
  expect(place()).toEqual(idle)
})

test('Button done：没做成就不打勾，字直接回来', async () => {
  const { app, icon, label } = await start()
  await app.press('id:save')
  await app.clock!.runFor(300)
  await app.press('id:fail')
  await app.clock!.runFor(300)
  expect([icon('save'), icon('upload'), label()]).toEqual([[], ['download'], 1])
})

test('Button done：勾还亮着时照样能按，再按就重新转圈', async () => {
  const { app, icon } = await start()
  await app.press('id:save')
  await app.clock!.runFor(200)
  await app.press('id:ok')
  await app.clock!.runFor(300)
  await app.press('id:save')
  await app.clock!.runFor(300)
  expect(app.texts('id:next')).toEqual(['旁边 2'])
  expect(icon('save')).toEqual(['loader'])
})

test('Button done：一打开就是做完的不亮勾；读屏名一直是按钮的字', async () => {
  const { app } = await start()
  expect(app.viewStyle('id:already-label')!.effectiveOpacity).toBe(1)
  expect(app.shows('id:already-icon-check')).toBe(false)
  await app.press('id:save')
  await app.clock!.runFor(200)
  await app.press('id:ok')
  await app.clock!.runFor(200)
  expect(app.accessibility('id:save')?.name).toBe('保存设置')
})

test('Button done：减少动态效果时一样有勾、一样换回字', async () => {
  const { app, icon, label } = await start(true)
  await app.press('id:save')
  await app.clock!.runFor(120)
  await app.press('id:ok')
  await app.clock!.runFor(120)
  expect(icon('save')).toEqual(['check'])
  await app.clock!.runFor(1400)
  await app.clock!.runFor(200)
  expect([icon('save'), label()]).toEqual([[], 1])
})

test('Button done：收尾超过 1.5 秒，停转才打勾、计时、取当前语言播报', async () => {
  const { app, icon, label } = await start()
  await app.press('id:save')
  await app.press('id:success')
  await app.clock!.runFor(1800)
  expect(icon('save')).toEqual(['loader'])
  expect(app.accessibility('id:save')?.busy).toBe(true)
  expect(app.texts('id:spoken').join('')).toBe('')
  await app.press('id:locale')
  await app.press('id:finish')
  await app.clock!.runFor(1400)
  expect([icon('save'), icon('upload'), label()]).toEqual([['check'], ['check'], 0])
  expect(app.texts('id:spoken').join('').trim()).toBe('en en')
  await app.clock!.runFor(150)
  await app.clock!.runFor(250)
  expect([icon('save'), icon('upload'), label()]).toEqual([[], ['download'], 1])
})

test('Button done：忘了清上次的成功，再忙一次失败，旧勾不回来', async () => {
  const { app, icon, label } = await start()
  await app.press('id:ok')
  await app.clock!.runFor(300)
  expect(icon('save')).toEqual(['check'])
  await app.press('id:again')
  await app.clock!.runFor(300)
  expect(icon('save')).toEqual(['loader'])
  await app.press('id:finish')
  await app.clock!.runFor(300)
  expect([icon('save'), icon('upload'), label()]).toEqual([[], ['download'], 1])
  expect(app.texts('id:spoken').join('').trim()).toBe('zh-CN zh-CN')
})

test('Button done：收尾中撤回成功，停转不打勾、不播报', async () => {
  const { app, icon } = await start()
  await app.press('id:save')
  await app.press('id:success')
  await app.press('id:fail')
  await app.clock!.runFor(300)
  expect(icon('save')).toEqual([])
  expect(app.texts('id:spoken').join('')).toBe('')
})

test('Button done：切换语言不撤勾、不重新计时或播报', async () => {
  const { app, icon } = await start()
  await app.press('id:ok')
  await app.clock!.runFor(900)
  await app.press('id:locale')
  await app.clock!.runFor(400)
  expect(icon('save')).toEqual(['check'])
  expect(app.texts('id:spoken').join('').trim()).toBe('zh-CN zh-CN')
  await app.clock!.runFor(250)
  await app.clock!.runFor(250)
  expect(icon('save')).toEqual([])
})

test('Button 示例：加载仍叫原来的动作，保存成功再试失败只报错', async () => {
  const app = await open('./fixtures/button-done-example.tsx', { platform: 'macos', width: 460, height: 220, clock: {} })
  const id = 'id:demo-button-done'
  await app.waitFor(id)
  app.clock!.pause()
  const check = (busy: boolean) => {
    expect(app.texts(id)).toEqual(['保存'])
    expect(app.accessibility(id)?.name).toBe('保存')
    expect(app.accessibility(id)?.busy).toBe(busy)
  }
  for (const [key, name] of [['sync', '同步'], ['generate', '生成']]) {
    const button = app.accessibility('id:demo-button-' + key)
    expect(button?.busy).toBe(true)
    expect(button?.name).toBe(name)
  }
  check(false)
  await app.press(id)
  check(true)
  await app.clock!.runFor(1800)
  check(false)
  expect(app.shows(id + '-icon-check')).toBe(true)
  await app.press('id:demo-button-fail')
  await app.press(id)
  check(true)
  await app.clock!.runFor(1800)
  check(false)
  expect(app.shows(id + '-icon-check')).toBe(false)
  expect(app.shows('text:保存失败，请重试')).toBe(true)
})

test('Button done：从一整行数据里取值，别的字段刷新，亮着的勾不提前收走', async () => {
  const { app, icon } = await start()
  await app.press('id:row-ok')
  await app.clock!.runFor(300)
  expect(icon('row')).toEqual(['check'])
  for (let i = 0; i < 3; i++) {
    await app.press('id:row-seen')
    await app.clock!.runFor(200)
    expect(icon('row')).toEqual(['check'])
  }
  await app.clock!.runFor(700)
  await app.clock!.runFor(250)
  expect(icon('row')).toEqual([])
})

test('Button done：当场做完的给次数，每成功一次打一回勾、念一遍；亮着时再成功，重新计时', async () => {
  const { app, icon } = await start()
  await app.press('id:times')
  await app.clock!.runFor(300)
  expect(icon('times')).toEqual(['check'])
  expect(app.texts('id:spoken').join('').trim()).toBe('zh-CN')
  await app.clock!.runFor(900)
  await app.press('id:times')
  expect(app.texts('id:spoken').join('').trim()).toBe('zh-CN zh-CN')
  await app.clock!.runFor(1200)
  expect(icon('times')).toEqual(['check'])
  await app.clock!.runFor(400)
  await app.clock!.runFor(250)
  expect(icon('times')).toEqual([])
  await app.press('id:times')
  await app.clock!.runFor(300)
  expect(icon('times')).toEqual(['check'])
})

test('Button done：页面切走以后才做完的，不念；切回来也不补勾', async () => {
  const { app, icon } = await start()
  await app.press('id:far-busy')
  await app.clock!.runFor(300)
  await app.press('id:hide')
  await app.press('id:far-ok')
  await app.clock!.runFor(300)
  await app.press('id:hide')
  await app.clock!.runFor(300)
  expect(icon('paged')).toEqual([])
  expect(app.texts('id:spoken').join('')).toBe('')
  // 看得见的时候再成功一次，照常打勾、照常念
  await app.press('id:far-busy')
  await app.clock!.runFor(300)
  await app.press('id:far-ok')
  await app.clock!.runFor(300)
  expect(icon('paged')).toEqual(['check'])
  expect(app.texts('id:spoken').join('').trim()).toBe('zh-CN')
})
