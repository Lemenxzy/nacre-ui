// covers: LongPressMenu
import { expect, open, test } from 'nsh/test'
import type { AccessibilityNode, App } from 'nsh/test'

/** 菜单读屏树里名字为 label 的那一行（行首在线点也带同名，按 menuitem 角色挑行本身） */
function menuRow(app: App, label: string): AccessibilityNode | undefined {
  const walk = (node: AccessibilityNode | null | undefined): AccessibilityNode | undefined => {
    if (!node) return undefined
    if (node.label === label && (node.role === 'menuitem' || node.role === 'menuitemradio')) return node
    for (const child of node.children ?? []) {
      const hit = walk(child)
      if (hit) return hit
    }
    return undefined
  }
  return walk(app.accessibility('id:touch-menu'))
}

const openIos = () => open('./fixtures/touch-menus.tsx', { colorScheme: 'light', platform: 'ios', width: 402, height: 874 })

test('触控端 DropdownMenu：点按钮，菜单锚在按钮下方，当前项打勾，选一项执行并收起', async () => {
  const app = await openIos()
  await app.press('id:status-trigger')
  await app.waitFor('id:touch-menu')
  const trigger = app.layout('id:status-trigger')
  const menu = app.layout('id:touch-menu')
  // 锚在触发器下方：菜单顶不高于按钮底
  expect(Number(menu?.y)).toBeGreaterThanOrEqual(Number(trigger?.y) + Number(trigger?.height))
  expect(menuRow(app, '在线')?.checked).toBe('true')
  expect(menuRow(app, '小休')?.checked).toBe('false')
  await app.press('id:touch-menu >> text:小休')
  await app.waitFor('id:touch-menu', { state: 'gone' })
  await app.waitUntil(() => app.texts().includes('break'))
})

test('触控端 DropdownMenu 的 testID：行区是 `${testID}-list`、可选的行是 `${testID}-item-${n}`（不数组标题），选一项照常写回', async () => {
  const app = await openIos()
  await app.press('id:named-trigger')
  await app.waitFor('id:named-list')
  expect(app.shows('id:named-item-0 >> text:在线')).toBe(true)
  expect(app.shows('id:named-item-1 >> text:小休')).toBe(true)
  await app.press('id:named-item-1')
  await app.waitFor('id:named-list', { state: 'gone' })
  await app.waitUntil(() => app.texts().includes('break'))
})

test('触控端 DropdownMenu 的项 testID：写了就用它，别的项增减时不变；没写的仍按序号', async () => {
  const app = await openIos()
  await app.press('id:stable-trigger')
  await app.waitFor('id:stable-list')
  expect(app.shows('id:stable-first >> text:第一项')).toBe(true)
  expect(app.shows('id:stable-extra >> text:附加项')).toBe(true)
  expect(app.shows('id:stable-item-2 >> text:最后一项')).toBe(true)
  await app.press('id:stable-first')
  await app.waitFor('id:stable-list', { state: 'gone' })
  await app.press('id:stable-toggle')
  await app.press('id:stable-trigger')
  await app.waitFor('id:stable-list')
  expect(app.shows('id:stable-first >> text:第一项')).toBe(true)
  expect(app.shows('id:stable-extra')).toBe(false)
  expect(app.shows('id:stable-item-1 >> text:最后一项')).toBe(true)
  await app.press('id:stable-first')
  await app.waitFor('id:stable-list', { state: 'gone' })
})

test('触控端 DropdownMenu 子菜单：点父行原地换成子项、不收起，返回行回到上一级，选子项写回并收起', async () => {
  const app = await openIos()
  await app.press('id:nested-trigger')
  await app.waitFor('id:nested-list')
  await app.press('id:nested-item-1')
  await app.waitFor('id:nested-back')
  expect(app.shows('id:nested-item-1-sub-item-0 >> text:小休')).toBe(true)
  expect(app.shows('id:nested-item-1-sub-item-1 >> text:会议')).toBe(true)
  expect(app.shows('text:在线')).toBe(false)
  await app.press('id:nested-back')
  await app.waitFor('id:nested-item-0')
  await app.press('id:nested-item-1')
  await app.press('id:nested-item-1-sub-item-1')
  await app.waitFor('id:nested-list', { state: 'gone' })
  await app.waitUntil(() => app.shows('id:nested-trigger >> text:meeting'))
})

test('触控端 DropdownMenu：没有可选项时点按不弹空面板', async () => {
  const app = await openIos()
  await app.press('id:empty-trigger')
  await app.wait(300)
  expect(app.shows('id:touch-menu')).toBe(false)
})

test('LongPressMenu：点按交给内容，长按（内容接 openMenu）弹菜单；禁用项点不动，选一项执行并收起', async () => {
  const app = await openIos()
  await app.press('id:row-body')
  await app.waitUntil(() => app.texts().includes('tap'))
  expect(app.shows('id:touch-menu')).toBe(false)
  await app.longPress('id:row-body')
  await app.waitFor('id:touch-menu')
  expect(menuRow(app, '不可用')?.disabled).toBe(true)
  await app.press('id:touch-menu >> text:删除')
  await app.waitFor('id:touch-menu', { state: 'gone' })
  await app.waitUntil(() => app.texts().includes('tap,delete'))
})

test('LongPressMenu：没有可选项时长按不响应', async () => {
  const app = await openIos()
  await app.longPress('id:plain')
  await app.wait(300)
  expect(app.shows('id:touch-menu')).toBe(false)
})

test('LongPressMenu：长按后整屏压暗、按住的内容留亮，菜单贴在内容下方；点蒙层只收起、不落到下面', async () => {
  const app = await openIos()
  await app.longPress('id:row-body')
  await app.waitFor('id:touch-menu')
  const row = app.layout('id:row-body')
  const scrim = app.layout('id:touch-menu-scrim')
  const menu = app.layout('id:touch-menu')
  // 蒙层从内容底边往下铺，内容本身不压暗
  expect(Math.abs(Number(scrim?.y) - (Number(row?.y) + Number(row?.height)))).toBeLessThan(1)
  expect(Number(menu?.y)).toBeGreaterThanOrEqual(Number(row?.y) + Number(row?.height))
  await app.press('id:touch-menu-scrim')
  await app.waitFor('id:touch-menu', { state: 'gone' })
  await app.waitFor('id:touch-menu-scrim', { state: 'gone' })
  expect(app.texts().includes('-')).toBe(true)
})

test('LongPressMenu anchor + align end：整行接长按，只留亮锚点那块（蒙层从气泡底边起、不是整行底边），菜单右沿贴气泡右沿；锚点装饰叠在蒙层上同位', async () => {
  const app = await openIos()
  await app.longPress('id:anchored-bubble')
  await app.waitFor('id:touch-menu')
  const row = app.layout('id:anchored-row')
  const bubble = app.layout('id:anchored-bubble')
  const scrim = app.layout('id:touch-menu-scrim')
  const menu = app.layout('id:touch-menu')
  const bubbleBottom = Number(bubble?.y) + Number(bubble?.height)
  expect(bubbleBottom).toBeLessThan(Number(row?.y) + Number(row?.height) - 1)
  expect(Math.abs(Number(scrim?.y) - bubbleBottom)).toBeLessThan(1)
  // 菜单行区在面板里内缩 FLOAT_INSET，右沿离气泡右沿不超过这一圈
  const menuRight = Number(menu?.x) + Number(menu?.width)
  const bubbleRight = Number(bubble?.x) + Number(bubble?.width)
  expect(Math.abs(menuRight - bubbleRight)).toBeLessThan(8)
  expect(Number(menu?.x)).toBeGreaterThan(Number(bubble?.x) - Number(menu?.width))
  // 伸出锚点框外的装饰（气泡尾巴）叠在蒙层上，和锚点同一位置：右下角伸出 6
  const decor = app.layout('id:anchored-decor')
  expect(Math.abs(Number(decor?.x) + Number(decor?.width) - (bubbleRight + 6))).toBeLessThan(1)
  expect(Math.abs(Number(decor?.y) + Number(decor?.height) - bubbleBottom)).toBeLessThan(1)
  await app.press('id:touch-menu-scrim')
  await app.waitFor('id:touch-menu', { state: 'gone' })
})

for (const [name, body] of [['variant="inverse"', 'inverse-body'], ['旧写法 scrim={false} inverse', 'inverse-old-body']] as const) {
  test(`LongPressMenu ${name}：不压蒙层，点外面只收起`, async () => {
    const app = await openIos()
    const dimmed = async (id: string) => {
      await app.longPress(`id:${id}`)
      await app.waitFor('id:touch-menu')
      const color = app.viewStyle('id:touch-menu-scrim')?.backgroundColor
      await app.press('id:touch-menu-scrim')
      await app.waitFor('id:touch-menu', { state: 'gone' })
      return color !== undefined
    }
    expect(await dimmed(body)).toBe(false)
    expect(await dimmed('row-body')).toBe(true)
    expect(app.texts().includes('-')).toBe(true)
  })
}
