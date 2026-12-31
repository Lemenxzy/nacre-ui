// covers: TitleSelect, PaneHeader, CallPanelHeader, TextField, DonutChart
// 放不下时次要的先让、主要的后让，让到最后出省略号，不压到旁边（组件标准 6.6）；一组文字在圆心里左右居中（2.6）
import { expect, open, test } from './app'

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

// 原来占位的最后一个字被切掉一半；后来出了省略号，却在输入框上面盖了一层接悬停的，右键点不到输入框
test('TextField：占位放不下时出省略号，悬停看全文；放得下、没有占位、写了字都不出提示', async () => {
  const app = await start()
  const full = app.texts('id:natural')[0]!
  const natural = app.layout('id:natural')!.width
  // 停上去，屏上多出一份全文，就是提示出来了。量宽的那行字藏着，不算屏上多出来的一句
  const tipped = async () => {
    await app.hover('id:natural')
    await app.wait(300)
    await app.hover('id:fit')
    await app.wait(800)
    return app.texts().filter((text) => text === full).length === 2
  }
  const cut = async (room: number) => {
    // 左右内边距各 12、描边各 1
    await app.host.send('width', room + 26)
    await app.wait(50)
    return tipped()
  }
  expect(await cut(natural + 20)).toBe(false)
  expect(await cut(natural)).toBe(false)
  expect(await cut(natural - 6)).toBe(true)
  // 占位拿掉以后框里什么都不剩：原来量到的还是上一句的宽，会留下一个「…」
  await app.host.send('hint', '')
  await app.wait(50)
  expect([await tipped(), app.shows('text:…')]).toEqual([false, false])
  await app.host.send('hint', full)
  await app.wait(50)
  expect(await tipped()).toBe(true)
  await app.type('id:fit', '林')
  expect([app.value('id:fit'), await tipped()]).toEqual(['林', false])
})

// 上面那条是拿掉、填字，这条是直接换一句：量宽的那行字没有重新出现过，要跟着新的一句再量
test('TextField：占位换成放得下的就不出提示，再换成另一句长的，悬停看到的是新的那句', async () => {
  const app = await start()
  /** 停上去，屏上多出几份这一句 */
  const tips = async (text: string) => {
    const shown = () => app.texts().filter((one) => one === text).length
    await app.hover('id:natural')
    await app.wait(300)
    const before = shown()
    await app.hover('id:fit')
    await app.wait(800)
    return shown() - before
  }
  await app.host.send('width', app.layout('id:natural')!.width - 6 + 26)
  await app.wait(50)
  expect(await tips(app.texts('id:natural')[0]!)).toBe(1)
  for (const [text, count] of [['姓名', 0], ['请输入客户在证件上的正式全名，和护照一致', 1]] as const) {
    await app.host.send('hint', text)
    await app.wait(50)
    expect([text, await tips(text)]).toEqual([text, count])
  }
})

// 原来两行字左边对齐，短的那行偏在一边
test('环形图：圆心里自己给的几行字，每行都在圆心正中', async () => {
  const app = await start()
  const center = middle(app, 'id:donut')
  for (const id of ['id:donut-value', 'id:donut-label']) expect(Math.abs(middle(app, id) - center)).toBeLessThanOrEqual(0.5)
  // 短的那行按自己的字宽摆：被拉成和长的一样宽，字就从左边起了
  expect(app.layout('id:donut-label')!.width).toBeLessThan(app.layout('id:donut-value')!.width - 4)
})
