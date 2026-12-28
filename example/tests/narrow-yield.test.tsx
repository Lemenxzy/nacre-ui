// covers: TitleSelect, PaneHeader, CallPanelHeader, TextField, DonutChart
// 放不下时次要的先让、主要的后让，让到最后出省略号，不压到旁边（组件标准 6.6）；一组文字在圆心里左右居中（2.6）
import { expect, open, test } from 'nsh/test'

type App = Awaited<ReturnType<typeof open>>
const start = async () => {
  const app = await open('./fixtures/narrow-yield.tsx', { platform: 'macos', width: 480, height: 640, host: {} })
  await app.waitFor('id:switch-title')
  return app
}
const right = (app: App, id: string) => {
  const box = app.layout(id)!
  return box.x + box.width
}
const middle = (app: App, id: string) => {
  const box = app.layout(id)!
  return box.x + box.width / 2
}

// 原来按最长的选项留死了宽度，长标题把箭头和计数顶出栏头
test('标题切换：选项比栏头还宽时标题让，箭头和计数留在栏头里；换成短的，两样都不挪', async () => {
  const app = await start()
  const edge = right(app, 'id:switch-bar') - 16
  expect(right(app, 'id:switch-detail')).toBeLessThanOrEqual(edge)
  expect(right(app, 'id:switch-title')).toBeLessThan(app.layout('id:switch-detail')!.x)
  expect(right(app, 'id:switch-title >> text:机构客户的在线留言和工单')).toBeLessThan(right(app, 'id:switch-title') - 12)
  const before = [app.layout('id:switch-title')!.width, app.layout('id:switch-detail')!.x]
  await app.press('id:switch-title')
  await app.press('id:switch-title-menu-item-1')
  await app.waitFor('id:switch-title >> text:电话')
  expect([app.layout('id:switch-title')!.width, app.layout('id:switch-detail')!.x]).toEqual(before)
})

// 原来标题和热线名一起缩，英文的标题先出了省略号
test('来电表头：热线名放不下时只有它让，标题照原宽写全', async () => {
  const app = await start()
  const title = app.layout('id:call >> text:Incoming call')!
  const meta = app.layout('id:call >> text:Hong Kong new accounts and deposits hotline')!
  expect(title.width).toBeGreaterThan(70)
  expect(meta.x).toBeGreaterThanOrEqual(title.x + title.width + 8)
  expect(meta.x + meta.width).toBeLessThanOrEqual(right(app, 'id:call') - 15)
})

// 原来占位的最后一个字被切掉一半
test('TextField：占位放不下时出省略号，悬停看全文，点上去照样能写；放得下、写了字都不盖', async () => {
  const app = await start()
  const natural = app.layout('id:natural')!.width
  const covered = async (room: number) => {
    // 左右内边距各 12、描边各 1
    await app.host.send('width', room + 26)
    await app.wait(50)
    return app.shows('id:fit-placeholder-tip')
  }
  expect(await covered(natural + 20)).toBe(false)
  // 量宽的那行字藏着，不算屏上多出来的一句：等「提示没了」的用例不会被它骗到
  expect(app.texts().filter((text) => text === app.texts('id:natural')[0]).length).toBe(1)
  expect(await covered(natural)).toBe(false)
  expect(await covered(natural - 6)).toBe(true)
  // 占位拿掉以后框里什么都不剩：原来量到的还是上一句的宽，会留下一个「…」
  await app.host.send('hint', '')
  await app.waitUntil(() => !app.shows('id:fit-placeholder-tip'))
  await app.host.send('hint', app.texts('id:natural')[0])
  await app.waitFor('id:fit-placeholder-tip')
  await app.press('id:fit-placeholder-tip')
  await app.type('id:fit', '林')
  expect(app.value('id:fit')).toBe('林')
  await app.waitUntil(() => !app.shows('id:fit-placeholder-tip'))
})

// 原来两行字左边对齐，短的那行偏在一边
test('环形图：圆心里自己给的几行字，每行都在圆心正中', async () => {
  const app = await start()
  const center = middle(app, 'id:donut')
  for (const id of ['id:donut-value', 'id:donut-label']) expect(Math.abs(middle(app, id) - center)).toBeLessThanOrEqual(0.5)
  // 短的那行按自己的字宽摆：被拉成和长的一样宽，字就从左边起了
  expect(app.layout('id:donut-label')!.width).toBeLessThan(app.layout('id:donut-value')!.width - 4)
})
