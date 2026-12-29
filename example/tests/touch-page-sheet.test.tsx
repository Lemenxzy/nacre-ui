// covers: TouchPageSheet
import type { App } from 'nsh/test'
import { expect, open, test } from './app'
import { realTest } from './real'

for (const platform of ['ios', 'android'] as const) {
  test(`${platform}：表单弹层没填内容时完成不可点，填了完成交值并收起`, async () => {
    const app = await open('./fixtures/touch-page-sheet.tsx', { colorScheme: 'light', platform })
    await app.press('id:open-note')
    await app.waitFor('id:note-input')
    await expect(app.press('id:note-done')).rejects.toMatchObject({ code: 'ERR_NSH_TEST_DISABLED' })
    await app.type('id:note-input', '明天回电')
    await app.press('id:note-done')
    await app.waitFor('id:note-input', { state: 'gone' })
    expect(app.texts()).toContain('明天回电')
  })

  test(`${platform}：取消收起弹层，不交值`, async () => {
    const app = await open('./fixtures/touch-page-sheet.tsx', { colorScheme: 'light', platform })
    await app.press('id:open-note')
    await app.waitFor('id:note-input')
    await app.type('id:note-input', '草稿')
    await app.press('id:note-cancel')
    await app.waitFor('id:note-input', { state: 'gone' })
    expect(app.texts()).not.toContain('草稿')
  })
}

for (const platform of ['ios', 'android'] as const) {
  test(`${platform}：弹层里推入下一页，返回回到根页`, async () => {
    const app = await open('./fixtures/touch-page-sheet-pages.tsx', { colorScheme: 'light', platform })
    await app.press('id:open-sheet')
    await app.press('id:push-detail')
    await app.waitFor('id:detail-body')
    await app.back()
    await app.waitFor('id:detail-body', { state: 'gone' })
    await app.waitFor('id:push-detail')
  })
}

// 推入页的底色只铺内容区：顶栏留在弹层底色上，和抓手一截连成一片，否则顶部会断成两色（安卓客户资料的备注页）
test('android：推入页有自己的底色时，抓手一截和顶栏仍是弹层底色', async () => {
  const app = await open('./fixtures/touch-page-sheet-pages.tsx', { colorScheme: 'light', platform: 'android' })
  await app.press('id:open-sheet')
  await app.waitFor('id:push-detail')
  // NSH Sheet 的面板没有 testID：按「只有上面两角是圆角」在视图里找
  const panelId = Array.from({ length: 80 }, (_, i) => `view:${i}`).find((id) => {
    const radii = app.viewStyle(id)?.cornerRadii
    return !!radii && radii[0]! > 0 && radii[2] === 0
  })
  expect(panelId).toBeTruthy()
  const panel = () => app.viewStyle(panelId!)?.backgroundColor
  const root = panel()
  expect(root).toBeTruthy()
  await app.press('id:push-detail')
  await app.waitFor('id:detail-body')
  expect(panel()).toBe(app.viewStyle('id:page-detail')?.backgroundColor)
  expect(panel()).toBe(root)
  await app.back()
  await app.waitFor('id:detail-body', { state: 'gone' })
  expect(panel()).toBe(root)
})

const BACK = './fixtures/touch-page-sheet-back.tsx'
for (const [name, back, label] of [['没给 back', undefined, '返回'], ['名字是空白', '  ', '返回'], ['给了名字', '回到资料', '回到资料']] as const) {
  test(`android：推入页的返回，${name}时读「${label}」，按一下只退一页`, async () => {
    const app = await open(BACK, { colorScheme: 'light', platform: 'android', locale: 'zh-CN', host: { params: back === undefined ? {} : { back } } })
    await app.waitFor('id:edit-body')
    const button = `id:page-edit >> label:${label}`
    expect([app.accessibility(button)?.role, app.accessibility(button)?.name]).toEqual(['button', label])
    await app.press(button)
    await app.waitFor('id:edit-body', { state: 'gone' })
    expect([app.texts('id:popped'), app.shows('id:detail-body')]).toEqual([['1'], true])
    await app.press(`id:page-detail >> label:${label}`)
    await app.waitFor('id:detail-body', { state: 'gone' })
    expect(app.texts('id:popped')).toEqual(['2'])
  })
}

/** 退了几页、整层被要求关几次、现在停在哪一页 */
const at = (app: App) => {
  const page = app.shows('id:edit-body') ? '编辑备注' : app.shows('id:detail-body') ? '备注' : app.shows('id:root') ? '资料' : '关了'
  return `退 ${app.texts('id:popped').join()} 关 ${app.texts('id:closed').join()} ${page}`
}
const openBack = async (platform: 'ios' | 'android', params: Record<string, boolean>) => {
  const app = await open(BACK, { colorScheme: 'light', platform, locale: 'zh-CN', host: { params } })
  await app.waitFor('id:edit-body')
  return app
}
/** 系统返回，无头里量。真机上工具改成按返回钮，没有返回钮时把弹层往下划走，量的就不是这件事了 */
const back = async (app: App) => {
  await app.back()
  await app.wait(800)
}

for (const platform of ['ios', 'android'] as const) {
  test(`${platform}：系统返回一次只退一页，退到根页再返回才关整层`, async () => {
    const app = await openBack(platform, {})
    const steps: string[] = []
    for (let i = 0; i < 3; i++) {
      await back(app)
      steps.push(at(app))
    }
    expect(steps).toEqual(['退 1 关 0 备注', '退 2 关 0 资料', '退 2 关 1 关了'])
  })

  test(`${platform}：不能关的弹层，推入页照样一页一页退，在根页返回也不关`, async () => {
    const app = await openBack(platform, { dismissible: false })
    const steps: string[] = []
    for (let i = 0; i < 4; i++) {
      await back(app)
      steps.push(at(app))
    }
    expect(steps).toEqual(['退 1 关 0 备注', '退 2 关 0 资料', '退 2 关 0 资料', '退 2 关 0 资料'])
  })

  test(`${platform}：没给 onPop 时系统返回留在这一页，不关整层`, async () => {
    const app = await openBack(platform, { pops: false })
    // iOS 的返回钮是系统画的，无头里读不到
    if (platform === 'android') expect(app.count('label:返回')).toBe(0)
    for (let i = 0; i < 2; i++) {
      await back(app)
      expect(at(app)).toBe('退 0 关 0 编辑备注')
    }
  })
}

// 真的用手指从屏幕左边往右划。无头和桌面窗口里没有这个手势，那时报成跳过：
// nsh test tests/touch-page-sheet.test.tsx --filter 右滑 --target ios --headless --device "iPhone 17 Pro"
const swipeTest = await realTest(BACK, 'ios')
swipeTest('ios：右滑到底退一页，滑到一半停住松手不退，都不关整层', async () => {
  const app = await openBack('ios', {})
  // 停住再松，没有速度，只看滑了多远
  await app.dragAndHold('id:edit-edge', { x: 80 })
  await app.wait(300)
  await app.drop()
  await app.wait(1200)
  expect(at(app)).toBe('退 0 关 0 编辑备注')
  await app.drag('id:edit-edge', { x: 330 })
  await app.wait(1200)
  expect(at(app)).toBe('退 1 关 0 备注')
  await app.drag('id:detail-edge', { x: 330 })
  await app.wait(1200)
  expect(at(app)).toBe('退 2 关 0 资料')
  await app.drag('id:root-edge', { x: 330 })
  await app.wait(1200)
  expect(at(app)).toBe('退 2 关 0 资料')
})

swipeTest('ios：没给 onPop 时右滑到底也留在这一页', async () => {
  const app = await openBack('ios', { pops: false })
  await app.drag('id:edit-edge', { x: 330 })
  await app.wait(1200)
  expect(at(app)).toBe('退 0 关 0 编辑备注')
})

test('顶栏的字两端一样大', async () => {
  const sizes: number[] = []
  for (const platform of ['ios', 'android'] as const) {
    const app = await open('./fixtures/touch-page-sheet.tsx', { colorScheme: 'light', platform })
    await app.press('id:open-note')
    await app.waitFor('id:note-cancel')
    sizes.push(app.spanStyle('id:note-cancel >> text:取消').fontSize)
  }
  expect(sizes[0]).toBe(sizes[1])
})
