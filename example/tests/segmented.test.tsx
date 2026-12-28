// covers: Segmented
import { expect, open, test } from 'nsh/test'

const openFixture = async () => {
  const app = await open('./fixtures/segmented-fit.tsx', { platform: 'macos', width: 560, height: 520 })
  await app.waitFor('id:plain-c')
  return app
}

test('Segmented：放不下全部选项时整条换成下拉，选项文字不截断；宽够了换回分段，选的值不变', async () => {
  const app = await openFixture()
  await app.press('id:narrow')
  await app.waitFor('id:plain-c', { state: 'gone' })
  await app.waitFor('id:filled-c', { state: 'gone' })
  await app.waitFor('id:pages-c', { state: 'gone' })
  expect(app.layout('id:plain')!.width).toBeLessThanOrEqual(130)
  expect(app.layout('id:filled')!.width).toBe(130)

  await app.press('id:plain')
  await app.waitFor('id:plain-list-option-b')
  expect(app.shows('text:电话与留言 12')).toBe(true)
  await app.press('id:plain-list-option-b')
  await app.waitUntil(() => app.texts('id:value').join('') === 'b')

  await app.press('id:wide')
  await app.waitFor('id:plain-b')
  expect(app.accessibility('id:plain-b')?.checked).toBe('true')
  expect(app.accessibility('id:filled-b')?.checked).toBe('true')
  await app.waitFor('id:pages-a')
})

test('Segmented：fill 变窄后还放得下，就一直是分段，不会先换成下拉', async () => {
  const app = await openFixture()
  await app.press('id:middle')
  await app.waitUntil(() => app.layout('id:filled')!.width === 260)
  await app.wait(200)
  expect(app.shows('id:filled-c')).toBe(true)
})

test('Segmented：外面比下拉按钮还窄，按钮跟着收，不盖到外面去', async () => {
  const app = await openFixture()
  await app.press('id:tiny')
  await app.waitFor('id:plain-c', { state: 'gone' })
  await app.wait(300)
  expect(app.layout('id:plain')!.width <= 60).toBe(true)
  expect(app.layout('id:filled')!.width <= 60).toBe(true)
})

test('Segmented：放不下换成下拉后，计数从 12 变 13 不重新挂载，正开着的菜单留着', async () => {
  const app = await openFixture()
  await app.press('id:narrow')
  await app.waitFor('id:plain-c', { state: 'gone' })
  await app.press('id:soon')
  await app.press('id:plain')
  await app.waitFor('id:plain-list-option-b')
  await app.waitUntil(() => app.texts('id:plain-list-option-b').join('').includes('13'))
  await app.wait(300)
  expect(app.shows('id:plain-list-option-b')).toBe(true)
  await app.press('id:plain-list-option-b')
  await app.waitUntil(() => app.texts('id:plain').join('').includes('13'))
  expect(app.shows('id:plain-c')).toBe(false)
})

test('Segmented：宽度随内容，整组换成更长、更短的名字而外面放得下，一直是分段，停在上面的焦点不丢', async () => {
  const app = await openFixture()
  await app.waitFor('id:metric-second')
  const width = () => app.layout('id:metric')!.width
  const short = width()
  const rename = async (label: string) => {
    // 名字在 300ms 后自己换：先按下按钮，再把焦点放到分段上
    await app.press('id:rename')
    await app.press('id:focus-metric')
    await app.waitUntil(() => app.texts('id:metric').join('').includes(label))
    await app.wait(200)
  }
  // 中途换过下拉的话，分段会拆掉重建，焦点就不在上面了，方向键也就换不动
  await rename('AI 自助解决率')
  expect(width()).toBeGreaterThan(short)
  await app.keyboard.press('right')
  await app.waitUntil(() => app.accessibility('id:metric-second')?.checked === 'true')
  await rename('满意度')
  expect(width()).toBe(short)
  await app.keyboard.press('left')
  await app.waitUntil(() => app.accessibility('id:metric-first')?.checked === 'true')
})

test('Segmented：换成下拉后，计数多出几位，正开着的菜单留着；改得放得下了，等菜单收起再换回分段', async () => {
  const app = await openFixture()
  await app.press('id:narrow')
  await app.waitFor('id:plain-c', { state: 'gone' })
  await app.press('id:soon-many')
  await app.press('id:plain')
  await app.waitUntil(() => app.texts('id:plain-list-option-b').join('').includes('1200'))
  await app.wait(300)
  expect(app.shows('id:plain-list-option-b')).toBe(true)
  await app.press('id:plain-list-option-b')
  await app.waitFor('id:plain-list-option-b', { state: 'gone' })

  await app.press('id:soon-none')
  await app.press('id:plain')
  await app.waitUntil(() => app.texts('id:plain-list-option-b').join('') === '乙')
  await app.wait(300)
  expect(app.shows('id:plain-list-option-b')).toBe(true)
  await app.keyboard.press('escape')
  await app.waitFor('id:plain-c')
  expect(app.accessibility('id:plain-b')?.checked).toBe('true')
})

test('Segmented：分段和下拉互换，停在上面的焦点跟着过去', async () => {
  const app = await openFixture()
  await app.press('id:narrow-soon')
  await app.press('id:focus-plain')
  await app.waitFor('id:plain-c', { state: 'gone' })
  await app.wait(100)
  await app.keyboard.press('enter')
  await app.waitFor('id:plain-list-option-b')
  await app.keyboard.press('escape')
  await app.waitFor('id:plain-list-option-b', { state: 'gone' })
  await app.press('id:wide-soon')
  await app.press('id:focus-plain')
  await app.waitFor('id:plain-c')
  await app.wait(100)
  await app.keyboard.press('right')
  await app.waitUntil(() => app.texts('id:value').join('') === 'b')
})

test('Segmented：整组禁用又换成下拉，只淡一次', async () => {
  const app = await openFixture()
  await app.press('id:off')
  const opacity = (selector: string) => Math.round((app.viewStyle(selector)?.effectiveOpacity ?? 0) * 100) / 100
  expect(opacity('id:plain-b')).toBe(0.4)
  await app.press('id:narrow')
  await app.waitFor('id:plain-c', { state: 'gone' })
  expect(opacity('id:plain')).toBe(0.4)
})
