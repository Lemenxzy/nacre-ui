// covers: AvatarCropper
import { expect, open, test } from './app'
import { openPage } from './gallery'
import { shotOf } from './shotOf'
import { realWindow, windowTest } from './window'

test('AvatarCropper：打开、拖动后确认给出原图里的正方形，出图成功换上头像；取消不出图', async () => {
  const app = await openPage('avatar')
  await app.waitFor('id:example-AvatarCropperExample')
  await app.press('id:avatar-crop-open')
  await app.waitFor('id:avatar-crop-area')
  const area = app.layout('id:avatar-crop-area')!
  expect([area.width, area.height]).toEqual([280, 280])
  expect(app.texts()).toContain('裁剪头像')
  // 缩放滑条停在最小：把手不伸到图片左边外面去。量到的 x 是把手的中心
  const knob = app.layout('label:缩放')!
  expect(knob.x - knob.width / 2).toBeGreaterThanOrEqual(area.x)
  await app.wait(400)
  await shotOf(app, '.nsh/shots/avatar-crop-light.png')
  await app.setColorScheme('dark')
  await app.wait(250)
  await shotOf(app, '.nsh/shots/avatar-crop-dark.png')
  await app.setColorScheme('light')

  // 取消：框关掉，头像不变
  await app.press('id:avatar-crop-cancel')
  await app.waitUntil(() => !app.shows('id:avatar-crop-area'))
  expect(app.texts()).toContain('选好图先裁再上传')

  // 再开、确认：真窗口出 600 的 PNG；无头画不了离屏画布，renderCrop reject，示例退回原图
  await app.press('id:avatar-crop-open')
  await app.waitFor('id:avatar-crop-area')
  await app.press('id:avatar-crop-confirm')
  await app.waitUntil(() => !app.shows('id:avatar-crop-area'), { timeout: 5000 })
  await shotOf(app, '.nsh/shots/avatar-crop-done.png')
  expect(app.texts()).toContain(realWindow ? '已出图 600×600 PNG' : '画不了离屏画布，用原图')
})

test('AvatarCropper：上传中确认不会重复提交，取消和 Esc 照常能用', async () => {
  const app = await open('./fixtures/avatar-crop-upload.tsx', { platform: 'macos', width: 700, height: 600 })
  await app.waitFor('id:crop-area')
  await app.press('id:crop-confirm')
  await app.waitUntil(() => app.accessibility('id:crop-confirm')?.busy === true)
  await app.press('id:crop-confirm')
  expect(app.shows('text:提交 1 次')).toBe(true)
  await app.press('id:crop-cancel')
  await app.waitFor('text:取消 1 次')
  await app.keyboard.press('escape')
  await app.waitFor('text:取消 2 次')
})

/** 放大以后裁的那块离左边多远：`x` 每次按「使用」再读 */
const zoomed = async () => {
  const app = await open('./fixtures/avatar-crop.tsx', { platform: 'macos', width: 700, height: 600 })
  await app.waitFor('id:crop-area')
  await app.drag('label:缩放', { x: 60, y: 0 })
  const x = async () => {
    await app.press('id:crop-confirm')
    return Number(app.texts().find((text) => text.startsWith('左 '))!.slice(2))
  }
  const start = await x()
  return { app, x, start }
}

test('AvatarCropper：拖滑条放大，裁的那块离开左边', async () => {
  expect((await zoomed()).start).toBeGreaterThan(0)
})

// 无头测试不把按键送给视图（nsh 0.11.0）
windowTest('AvatarCropper：焦点在图上时方向键挪图，按住 Shift 一次挪 10', async () => {
  const { app, x, start } = await zoomed()
  const press = async (key: string) => { await app.keyboard.press(key); await app.wait(150) }
  // 从「使用」往后走一圈，下一站就是图
  await press('tab')
  await press('tab')
  for (let i = 0; i < 2; i++) await press('shift+right')
  const moved = await x()
  expect(moved).toBeLessThan(start - 10)
  await press('tab')
  await press('tab')
  // 报出来的是原图里的整数像素，放大以后屏幕上挪 1 不到原图的 1 像素，只按一下看不出来：按够二十下，正好抵掉刚才的两个 10
  for (let i = 0; i < 20; i++) await app.keyboard.press('left')
  await app.wait(150)
  expect(await x()).toBe(start)
})

test('AvatarCropper：图片读不出来时说一声，不留一块空白', async () => {
  const app = await open('./fixtures/avatar-crop.tsx', { platform: 'macos', width: 700, height: 600 })
  await app.waitFor('id:crop-broken')
  expect(app.texts()).toContain('这张图打不开，换一张试试')
})

// 原来预览总在右边，窄的时候只剩一条缝，圆被挤到对话框外面
test('AvatarCropper：并排放不下时预览排到裁剪区下面，都在窗口里', async () => {
  for (const [width, beside] of [[700, true], [375, false]] as const) {
    const app = await open('./fixtures/avatar-crop.tsx', { platform: 'macos', width, height: 720 })
    await app.waitFor('id:crop-previews')
    await app.wait(300)
    const area = app.layout('id:crop-area')!
    const previews = app.layout('id:crop-previews')!
    expect([width, previews.x >= area.x + area.width, previews.y >= area.y + area.height]).toEqual([width, beside, !beside])
    for (const box of [area, previews]) expect([width, box.x >= 0 && box.x + box.width <= width]).toEqual([width, true])
  }
})
