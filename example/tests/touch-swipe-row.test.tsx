// covers: SwipeRow
import { expect, open, test } from 'nsh/test'

// 收起时动作层平移在行外、对读屏隐藏；无头布局不算平移，所以看动作是否进了读屏树
const revealed = (app: Awaited<ReturnType<typeof open>>, selector: string) => app.accessibility(selector) !== null

for (const platform of ['ios', 'android'] as const) {
  test(`${platform}：左滑过阈值露出动作，点动作先收起再回调`, async () => {
    const app = await open('./fixtures/touch-swipe-row.tsx', { platform })
    await app.waitFor('id:row-a')
    expect(revealed(app, 'id:row-a-flag')).toBe(false)
    await app.drag('id:row-a', { x: -220, y: 0 })
    expect(revealed(app, 'id:row-a-flag')).toBe(true)
    expect(revealed(app, 'id:row-a-delete')).toBe(true)
    await app.press('id:row-a-delete')
    expect(app.texts()).toContain('delete-a')
    await app.waitUntil(() => !revealed(app, 'id:row-a-delete'))
  })

  // 松手按位置加 0.2s 惯性投影判断：测试的拖动每帧 10pt，短短一下也是快滑，会按惯性展开
  test(`${platform}：向右滑不展开；快滑按惯性展开，再向右滑收起`, async () => {
    const app = await open('./fixtures/touch-swipe-row.tsx', { platform })
    await app.waitFor('id:row-a')
    await app.drag('id:row-a', { x: 60, y: 0 })
    expect(revealed(app, 'id:row-a-flag')).toBe(false)
    await app.drag('id:row-a', { x: -20, y: 0 })
    expect(revealed(app, 'id:row-a-flag')).toBe(true)
    await app.drag('id:row-a', { x: 60, y: 0 })
    expect(revealed(app, 'id:row-a-flag')).toBe(false)
  })

  test(`${platform}：同时只开一行；展开时点行只收起，不触发行的点按`, async () => {
    const app = await open('./fixtures/touch-swipe-row.tsx', { platform })
    await app.waitFor('id:row-a')
    await app.drag('id:row-a', { x: -220, y: 0 })
    await app.drag('id:row-b', { x: -220, y: 0 })
    expect(revealed(app, 'id:row-b-flag')).toBe(true)
    expect(revealed(app, 'id:row-a-flag')).toBe(false)
    await app.press('id:body-a')
    expect(app.texts()).toContain('closed-a')
    expect(revealed(app, 'id:row-b-flag')).toBe(false)
    await app.press('id:body-a')
    expect(app.texts()).toContain('closed-a,open-a')
  })

  test(`${platform}：慢拖短距离后松手弹回，不展开；慢拖过半则展开`, async () => {
    const app = await open('./fixtures/touch-swipe-row.tsx', { platform })
    await app.waitFor('id:row-a')
    await app.dragAndHold('id:row-a', { x: -40, y: 0 })
    await app.wait(300)
    await app.drop()
    await app.wait(400)
    expect(revealed(app, 'id:row-a-flag')).toBe(false)
    await app.dragAndHold('id:row-a', { x: -120, y: 0 })
    await app.wait(300)
    await app.drop()
    await app.waitUntil(() => revealed(app, 'id:row-a-flag'))
  })

  test(`${platform}：展开的行被移除后，点另一行第一下照常触发`, async () => {
    const app = await open('./fixtures/touch-swipe-row.tsx', { platform })
    await app.waitFor('id:row-a')
    await app.drag('id:row-a', { x: -220, y: 0 })
    expect(revealed(app, 'id:row-a-flag')).toBe(true)
    await app.press('id:remove-a')
    await app.waitUntil(() => app.count('id:row-a') === 0)
    await app.press('id:body-b')
    expect(app.texts()).toContain('open-b')
  })
}

// 无头环境里只有桌面平台能用 Tab 走焦点；组件不分平台，这里用 macOS 测外接键盘
test('SwipeRow：收起的行里看不见的按钮不占键盘停靠点；展开后能停上去', async () => {
  const app = await open('./fixtures/touch-swipe-row.tsx', { platform: 'macos', width: 390, height: 600 })
  await app.waitFor('id:row-a')
  // 移除 a、第 a 行、第 b 行：中间没有「标记」「删除」
  for (let i = 0; i < 3; i++) await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(app.texts('id:log')).toEqual(['open-b'])
  await app.drag('id:row-b', { x: -220, y: 0 })
  await app.waitUntil(() => revealed(app, 'id:row-b-flag'))
  await app.keyboard.press('tab')
  await app.keyboard.press('enter')
  expect(app.texts('id:log')).toEqual(['open-b,flag-b'])
})

test('SwipeRow：defaultOpen 挂上就展开；禁用的动作按不动，换别的行打开后也一样', async () => {
  const app = await open('./fixtures/touch-swipe-open.tsx', { platform: 'ios' })
  await app.waitFor('id:swipe-open')
  expect(revealed(app, 'id:swipe-open-end')).toBe(true)
  await app.drag('id:swipe-locked', { x: -260, y: 0 })
  await app.waitUntil(() => revealed(app, 'id:swipe-locked-end'))
  expect(revealed(app, 'id:swipe-open-end')).toBe(false)
  expect(app.enabled('id:swipe-locked-end')).toBe(false)
  expect(app.enabled('id:swipe-locked-pending')).toBe(true)
  expect(app.accessibility('id:swipe-body-locked')?.role).toBe('button')
  expect(app.accessibility('id:swipe-body-locked')?.label).toBe('周可欣，由二线支持接待，不能结束')
})
