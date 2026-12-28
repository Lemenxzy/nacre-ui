// 截断的字悬停看得到全文（组件标准 6.6）。无头排版不截断（FINDINGS 153），只在真窗口里测：nsh test <文件> --target macos --headless
import { expect, open, test } from 'nsh/test'

type App = Awaited<ReturnType<typeof open>>
const flat = (text: string) => text.replace(/\s/g, '')
const start = async () => {
  const app = await open('./fixtures/full-text.tsx', { platform: 'macos', width: 900, height: 900, reducedMotion: true })
  await app.waitFor('id:menu-trigger')
  const headless = await app.window('main').screenshot('.nsh/shots/full-text.png').then(() => false, () => true)
  return headless ? null : app
}
/** 停上去，屏上多出一份全文，就是提示出来了 */
const tips = async (app: App, text: string) => {
  const count = () => app.texts().filter((one) => flat(one) === flat(text)).length
  await app.waitFor(`text:${text}`)
  await app.wait(300)
  const before = count()
  await app.hover(`text:${text}`)
  await app.wait(1200)
  return count() - before
}

test('列表行副标题、气泡名字、选项标签、搜索字段名、表格合计：放不下时悬停看全文', async () => {
  const app = await start()
  if (!app) return
  for (const text of ['这条副标题很长很长，一行放不下，要停上去才看得到全文', '欧阳晓晴（机构客户服务部专属通道的值班同事）', '回复得又快又准确而且很有耐心', '客户在香港账户里的昵称', '本页全部工单的合计时长和条数'])
    expect(`${text} ${await tips(app, text)}`).toBe(`${text} 1`)
})

test('语言卡：语言名放不下时悬停看全文，名字和译名都放不下就一起给', async () => {
  const app = await start()
  if (!app) return
  expect(await tips(app, 'Português (Brasil) e português europeu')).toBe(1)
  const label = 'Српски (ћирилица и латиница)'
  const note = '塞尔维亚语（西里尔字母和拉丁字母两种写法）'
  await app.hover(`text:${label}`)
  await app.wait(1200)
  expect(app.texts().map(flat).filter((one) => one.includes(flat(label)) && one.includes(flat(note))).length).toBe(1)
})

test('列设置的列名、筛选面板两步的标题、菜单的组标题：放不下时悬停看全文', async () => {
  const columns = await start()
  if (!columns) return
  await columns.press('id:column-settings')
  expect(await tips(columns, '客户最近一次登录使用的设备型号和系统版本以及当时所在的城市')).toBe(1)

  const team = '处理过这条会话的全部客服小组和外包团队名称以及它们所属的区域和办公地点'
  const filter = (await start())!
  await filter.press('text:筛选')
  await filter.waitFor('id:filter-field-team')
  expect(await tips(filter, team)).toBe(1)
  await filter.press('id:filter-field-team')
  await filter.waitFor('id:filter-step-team')
  await filter.hover('id:menu-trigger')
  await filter.wait(600)
  expect(await tips(filter, team)).toBe(1)

  const menu = (await start())!
  await menu.press('id:menu-trigger')
  expect(await tips(menu, '下面这些操作会同时通知客户经理和上一位处理人，请先确认再执行')).toBe(1)
})
