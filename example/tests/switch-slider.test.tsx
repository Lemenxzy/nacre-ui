// covers: Switch, Slider
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('Switch：点击走 onChange(checked)；禁用的开、关都不可点', async () => {
  const app = await openPage('switch')
  await app.waitFor('id:example-SwitchStates')
  expect(app.accessibility('label:开')?.checked).toBe('true')
  await app.press('label:开')
  expect(app.accessibility('label:开')?.checked).toBe('false')
  await app.press('label:开')
  expect(app.accessibility('label:开')?.checked).toBe('true')
  expect(app.enabled('label:禁用开')).toBe(false)
  expect(app.enabled('label:禁用关')).toBe(false)
})

test('Slider：拖动改值并回写；禁用不可拖', async () => {
  const app = await openPage('slider')
  await app.waitFor('id:example-SliderUsage')
  expect(app.texts()).toContain('40')
  await app.drag('label:进度', { x: 60, y: 0 })
  await app.waitUntil(() => !app.texts().includes('40'))
  expect(app.enabled('label:通话录音，不能播放')).toBe(false)
})

test('Switch 反色表面：点击照常切换；禁用不可点', async () => {
  const app = await openPage('switch')
  await app.waitFor('id:example-SwitchInverse')
  const sw = 'label:香港热线上线'
  expect(app.accessibility(sw)?.checked).toBe('true')
  await app.press(sw)
  expect(app.accessibility(sw)?.checked).toBe('false')
  await app.press('label:新加坡热线上线')
  expect(app.accessibility('label:新加坡热线上线')?.checked).toBe('true')
  for (const name of ['禁用关', '禁用开']) expect(app.enabled(`label:inverse ${name}`)).toBe(false)
})

// 把手中心原来走到轨道的端点上：最小、最大时伸出去半个把手，裁图的滑条比图片还宽一截
test('Slider：拖到两头，把手和滑条的边齐平；拖过一半，值也过一半', async () => {
  const app = await open('./fixtures/choice-names.tsx', { platform: 'macos', width: 480, height: 640 })
  await app.waitFor('id:slider-box')
  const box = app.layout('id:slider-box')!
  // 量到的 x 是把手的中心：NSH 按中心摆它，再用变换往回挪半个
  const center = () => app.layout('label:缩放')!.x
  const half = app.layout('label:缩放')!.width / 2
  expect(center() - half).toBe(box.x)
  await app.drag('label:缩放', { x: 113, y: 0 })
  await app.waitFor('text:缩放 50')
  await app.drag('label:缩放', { x: 400, y: 0 })
  await app.waitFor('text:缩放 100')
  expect(center() + half).toBe(box.x + box.width)
})

test('Slider：读屏名改叫 accessibilityLabel，旧名 label 仍读得到', async () => {
  const app = await open('./fixtures/choice-names.tsx', { platform: 'macos', width: 480, height: 640 })
  await app.waitFor('id:slider-old')
  expect(app.accessibility('label:缩放')?.role).toBe('adjustable')
  expect(app.accessibility('label:旧名滑条')?.role).toBe('adjustable')
})
