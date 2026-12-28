import { expect, open, test } from 'nsh/test'
import { realPlatform } from 'nacre-ui/testing'

test('别的窗口的输入框拿过焦点，这个窗口的命令面板关掉后，焦点仍回到这个窗口原来的输入框', async () => {
  const app = await open('./fixtures/focus-windows.tsx', { platform: 'macos', width: 700, height: 500, reducedMotion: true })
  await app.waitFor('id:field-child')
  // 普通无头里几个窗口共用一个焦点（FINDINGS 339），只有真窗各记各的
  if (!(await realPlatform(app))) return
  for (const message of ['activate-main', 'focus-main', 'activate-child', 'focus-child', 'activate-main', 'palette']) {
    await app.host.send(message, {})
    await app.wait(300)
  }
  await app.waitFor('id:palette')
  await app.keyboard.press('escape')
  await app.waitFor('id:palette', { state: 'gone' })
  await app.wait(300)
  await app.keyboard.press('x')
  await app.wait(300)
  expect(`${app.texts('id:typed-main').join('')}|${app.texts('id:typed-child').join('')}`).toBe('x|')
})
