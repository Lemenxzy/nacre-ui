// covers: Collapse
import { expect, open } from './app'
import { realTest } from './real'

const web = await realTest('./fixtures/collapse-focus-web.tsx', 'web')

web('网页：展开途中焦点进入文末，首次有焦点的画面能点到该按钮，收起后焦点交回标题', async () => {
  const app = await open('./fixtures/collapse-focus-web.tsx', { width: 420, height: 480, reducedMotion: false, clock: null, realTime: '量焦点进入折叠区的第一个浏览器画面' })
  await app.waitFor('id:toggle')
  await app.press('id:toggle')
  await app.waitUntil(() => !!app.texts('id:frame').join(''))
  expect(app.texts('id:frame')).toEqual(['可见'])
  await app.keyboard.press('space')
  expect(app.texts('id:count')).toEqual(['1'])
  await app.keyboard.press('k')
  await app.keyboard.press('tab')
  await app.keyboard.press('space')
  expect(app.texts('id:count')).toEqual(['11'])
})
