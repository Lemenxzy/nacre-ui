// covers: SidebarAccount
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { separatedTextContent } from 'nacre-ui/testing'

test('SidebarAccount：点入口弹出账号菜单，选「挂起」后状态文字变；关闭后菜单消失', async () => {
  const app = await openPage('sidebar')
  await app.waitFor('id:demo-account')
  expect(app.texts()).toContain(separatedTextContent(['在线', '01:24:08']))
  await app.press('id:demo-account')
  await app.waitFor('id:demo-account-menu')
  await app.press('id:demo-account-menu >> text:挂起')
  await app.waitUntil(() => app.texts().includes(separatedTextContent(['挂起', '不接新会话'])))
  if (app.shows('id:demo-account-menu')) await app.press('id:demo-account-close')
  await app.waitFor('id:demo-account-menu', { state: 'gone' })
})
