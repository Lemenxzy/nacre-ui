// covers: Dock, DockTabs, DockIconTab, DockDragPreview, DockDropIndicator
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import type { GalleryApp } from './gallery'
import { shot } from 'nacre-ui/testing'

type A11y = { role?: string; label?: string; selected?: boolean; children?: A11y[] }

const all = (node: A11y | null | undefined): A11y[] => (node ? [node, ...(node.children ?? []).flatMap(all)] : [])
// DockArea 的 tab 自身不带名字，读屏名在 renderTab 给的内容上（DockIconTab 的 label）
const tabName = (tab: A11y) => tab.label || all(tab).find((n) => n.label)?.label
const changes = (app: GalleryApp) => app.texts().find((t) => t.startsWith('布局变化'))
const target = (app: GalleryApp) => app.texts().find((t) => t.startsWith('落点'))
const rect = (app: GalleryApp, id: string) => app.layout(`id:${id}`)!

async function openDock(height?: number) {
  const app = await openPage('dock', { height })
  await app.waitFor('id:dock-demo-tab-member')
  return app
}

test('Dock：每组一个 tablist，页签读面板全称，当前页签 selected，内容是 tabpanel；工具栏贴页签栏右端', async () => {
  const app = await openDock()
  const nodes = all(app.accessibility('id:dock-demo') as A11y)
  expect(nodes.filter((n) => n.role === 'tablist')).toHaveLength(3)
  expect(nodes.filter((n) => n.role === 'tabpanel').length).toBeGreaterThanOrEqual(3)
  const tabs = nodes.filter((n) => n.role === 'tab')
  expect(tabs.map(tabName)).toEqual(['客户资料', 'AI 助手', '知识库', '小记', '快捷语'])
  expect(tabs.map((n) => !!n.selected)).toEqual([true, false, false, true, true])
  const member = rect(app, 'dock-demo-tab-member')
  const copilot = rect(app, 'dock-demo-tab-copilot')
  expect(copilot.y).toBe(member.y)
  expect(copilot.x - member.x).toBe(32)
  const more = rect(app, 'dock-demo-more-member')
  const group = rect(app, 'dock-demo-panel-member')
  expect(more.y).toBe(member.y)
  expect(group.x + group.width - (more.x + more.width)).toBe(16)
})

test('Dock：点页签切换当前面板并报 onLayoutChange', async () => {
  const app = await openDock()
  expect(app.shows('id:dock-demo-panel-member')).toBe(true)
  expect(changes(app)).toBe('布局变化 0')
  await app.press('id:dock-demo-tab-copilot')
  await app.waitFor('text:布局变化 1')
  expect(app.shows('id:dock-demo-panel-copilot')).toBe(true)
  expect(app.shows('id:dock-demo-panel-member')).toBe(false)
  const tabs = all(app.accessibility('id:dock-demo') as A11y).filter((n) => n.role === 'tab')
  expect(tabs.find((n) => tabName(n) === 'AI 助手')?.selected).toBe(true)
  expect(tabs.find((n) => tabName(n) === '客户资料')?.selected).toBeFalsy()
})

test('Dock：左右、上下两条分隔条都读作可调节，名字是 handleAccessibilityLabel', async () => {
  const app = await openDock()
  const handles = all(app.accessibility('id:dock-demo') as A11y).filter((n) => n.label === '调整面板大小')
  expect(handles).toHaveLength(2)
  expect(handles.every((n) => n.role === 'adjustable')).toBe(true)
})

test('Dock：拖动中出现放置提示与拖动预览并报落点，松手后都消失、布局变成新的分组', async () => {
  const app = await openDock()
  const panel = rect(app, 'dock-demo-panel-quickReply')
  const tab = rect(app, 'dock-demo-tab-knowledge')
  await app.dragAndHold('id:dock-demo-tab-knowledge', {
    x: panel.x + panel.width / 2 - (tab.x + tab.width / 2),
    y: panel.y + panel.height - 20 - (tab.y + tab.height / 2),
  })
  expect(app.shows('id:dock-drop-indicator')).toBe(true)
  expect(app.shows('id:dock-drag-preview')).toBe(true)
  expect(app.texts()).toContain('知识库')
  expect(target(app)).toBe('落点 bottom')
  await app.drop()
  await app.wait(100)
  expect(app.shows('id:dock-drop-indicator')).toBe(false)
  expect(app.shows('id:dock-drag-preview')).toBe(false)
  expect(changes(app)).toBe('布局变化 1')
  expect(app.shows('id:dock-demo-panel-knowledge')).toBe(true)
  expect(rect(app, 'dock-demo-panel-knowledge').y).toBeGreaterThan(rect(app, 'dock-demo-panel-quickReply').y)
})

const detached = (app: GalleryApp) => app.texts().find((t) => t.startsWith('拖出'))
const barTabs = (app: GalleryApp) => all(app.accessibility('id:dock-tabs-demo') as A11y).filter((n) => n.role === 'tab')

async function openTabs() {
  const app = await openPage('dock')
  await app.waitFor('id:dock-tabs-demo-member')
  await app.scroll('id:gallery-scroll', Math.max(0, app.layout('id:dock-tabs-demo-member')!.y - 360))
  await app.wait(100)
  return app
}

test('DockTabs：连体与独立条目各是一个 tab，读屏名是面板全称用 + 连起来，当前条目 selected', async () => {
  const app = await openTabs()
  const list = all(app.accessibility('id:dock-tabs-demo') as A11y)
  expect(list.filter((n) => n.role === 'tablist')).toHaveLength(1)
  const tabs = barTabs(app)
  expect(tabs.map((n) => n.label)).toEqual(['客户资料', 'AI 助手 + 小记', '知识库'])
  expect(tabs.map((n) => !!n.selected)).toEqual([true, false, false])
  expect(app.shows('id:dock-tabs-demo-combo-copilot')).toBe(true)
  expect(app.shows('id:dock-tabs-demo-combo-member')).toBe(false)
})

// 放不下就能横向滚动，拖到边缘会自动滚走，下面拖动测试的落点就不准了
test('DockTabs：示例里四枚图标都露在外面，不被页签栏裁掉', async () => {
  const app = await openTabs()
  const panels = ['member', 'copilot', 'note', 'knowledge']
  expect(panels.filter((panel) => rect(app, `dock-tabs-demo-${panel}`).clipped)).toEqual([])
})

test('DockTabs：点连体条目里的任一图标切到该条目，报它的第一个面板', async () => {
  const app = await openTabs()
  await app.press('id:dock-tabs-demo-note')
  await app.wait(100)
  const tabs = barTabs(app)
  expect(tabs.map((n) => !!n.selected)).toEqual([false, true, false])
  await app.press('id:dock-tabs-demo-knowledge')
  await app.wait(100)
  expect(barTabs(app).map((n) => !!n.selected)).toEqual([false, false, true])
})

test('DockTabs：←→ 在条目之间走，连体条目算一个', async () => {
  const app = await openTabs()
  await app.press('id:dock-tabs-demo-member')
  await app.keyboard.press('right')
  await app.wait(100)
  expect(barTabs(app).map((n) => !!n.selected)).toEqual([false, true, false])
  await app.keyboard.press('right')
  await app.wait(100)
  expect(barTabs(app).map((n) => !!n.selected)).toEqual([false, false, true])
  await app.keyboard.press('left')
  await app.wait(100)
  expect(barTabs(app).map((n) => !!n.selected)).toEqual([false, true, false])
})

test('DockTabs：拖到条目左半边报 onDetach 插到它前面，右半边报下一个条目的第一个面板，最后一个条目的右半边报 null', async () => {
  const app = await openTabs()
  // 放下后要等页签按新顺序排好再量坐标，否则下一次拖动会落偏
  const settled = (order: string[]) =>
    app.waitUntil(() => {
      const xs = order.map((v) => rect(app, `dock-tabs-demo-${v}`).x)
      return xs.every((x, i) => i === 0 || x > xs[i - 1]!)
    })
  const drop = async (from: string, to: string, half: 'left' | 'right') => {
    const src = rect(app, from)
    const dst = rect(app, to)
    const x = half === 'left' ? dst.x + 6 : dst.x + dst.width - 6
    await app.dragAndHold(`id:${from}`, { x: x - (src.x + src.width / 2), y: dst.y + dst.height / 2 - (src.y + src.height / 2) })
    await app.waitFor('id:dock-insert-line')
    await app.drop()
    await app.wait(100)
  }
  await drop('dock-tabs-demo-knowledge', 'dock-tabs-demo-member', 'left')
  expect(detached(app)).toBe('拖出 knowledge member')
  expect(app.shows('id:dock-insert-line')).toBe(false)
  expect(barTabs(app).map((n) => n.label)).toEqual(['知识库', '客户资料', 'AI 助手 + 小记'])
  await settled(['knowledge', 'member', 'copilot', 'note'])
  await drop('dock-tabs-demo-member', 'dock-tabs-demo-note', 'right')
  expect(detached(app)).toBe('拖出 member -')
  await settled(['knowledge', 'copilot', 'note', 'member'])
  await drop('dock-tabs-demo-member', 'dock-tabs-demo-knowledge', 'right')
  expect(detached(app)).toBe('拖出 member copilot')
})

test('DockTabs：独立条目的面板拖回自己身上不接收', async () => {
  const app = await openTabs()
  const src = rect(app, 'dock-tabs-demo-member')
  await app.dragAndHold('id:dock-tabs-demo-member', { x: 2, y: 0 })
  expect(app.shows('id:dock-insert-line')).toBe(false)
  await app.drop()
  expect(detached(app)).toBe('拖出 -')
  expect(rect(app, 'dock-tabs-demo-member').x).toBe(src.x)
})

test('Dock：浅色、深色截图', async () => {
  const app = await openDock(1200)
  await shot(app, '.nsh/shots/dock-light.png')
  await app.setColorScheme('dark')
  await app.wait(300)
  await shot(app, '.nsh/shots/dock-dark.png')
  expect(app.shows('id:dock-demo-panel-member')).toBe(true)
})
