// covers: TouchGroup, TouchRow, TouchValueRow
import { expect, open, test } from './app'
import type { App } from 'nsh/test'

type Node = ReturnType<App['layoutTree']>[number]
const FIXTURE = './fixtures/touch-grouped-rows.tsx'
const ROWS = ['plain', 'value', 'content', 'leading', 'field', 'wrapped', 'last']

async function start(width = 390) {
  const app = await open(FIXTURE, { platform: 'ios', colorScheme: 'light', width, height: 844 })
  await app.waitFor('id:last')
  return app
}
/** 从根到这个 testID 的一串节点 */
function path(nodes: Node[], id: string): Node[] | undefined {
  for (const node of nodes) {
    if (node.testID === id) return [node]
    const rest = path(node.children, id)
    if (rest) return [node, ...rest]
  }
}
const right = (frame: { x: number; width: number }) => frame.x + frame.width

for (const width of [320, 390]) {
  test(`宽 ${width}：一行标题、一行值的行高 48，有说明或字多了才变高`, async () => {
    const app = await start(width)
    for (const id of ROWS) expect([id, Math.round(app.layout(`id:${id}`)!.height)]).toEqual([id, 48])
    // 自己排版的内容上下各 12
    const row = app.layout('id:content')!
    expect(Math.round(app.layout('id:content-text')!.y - row.y)).toBe(12)
  })
}

test('行间的线从文字起点画到卡片右边，最后一行没有线', async () => {
  const app = await start()
  const tree = app.layoutTree()
  const body = app.layout('id:group-body')!
  for (const id of ROWS) {
    // 线是外层铺的底，里层的行盖住其余部分
    const [line, row] = path(tree, id)!.slice(-2)
    expect([id, right(line.frame), right(row.frame)]).toEqual([id, right(body), right(body)])
    expect([id, row.frame.x]).toEqual([id, body.x])
    const below = line.frame.y + line.frame.height - (row.frame.y + row.frame.height)
    if (id === 'last') expect(below).toBe(0)
    else {
      expect([id, below > 0 && below <= 1]).toEqual([id, true])
      const text = { plain: '会话信息', value: '通知', content: '客户备注', leading: '小记', field: '状态', wrapped: '外层画线' }[id]!
      expect([id, line.frame.x]).toEqual([id, app.layout(`id:${id} >> text:${text}`)!.x])
    }
  }
})

test('贴着卡片左右边点，整行照样响应', async () => {
  const app = await start()
  for (const id of ROWS.slice(0, -1)) {
    const { width } = app.layout(`id:${id}`)!
    for (const x of [2, 14, width - 14, width - 2]) {
      await app.press('id:plain')
      if (id === 'plain') await app.press('id:value')
      await app.press(`id:${id}`, { position: { x, y: 24 } })
      expect([x, app.texts('id:pressed')]).toEqual([x, [id]])
    }
  }
})

test('弹层里的分组：线同样画到右边', async () => {
  const app = await start()
  await app.press('id:last')
  await app.waitFor('id:sheet-b')
  const parent = path(app.layoutTree(), 'sheet-a')!.at(-2)!
  const row = parent.children.findIndex((node) => node.testID === 'sheet-a')
  const line = parent.children[row + 1]!
  expect(line.frame.height).toBeLessThanOrEqual(1)
  expect(right(line.frame)).toBe(right(parent.children[row]!.frame))
  expect(line.frame.x).toBe(app.layout('id:sheet-a >> text:甲')!.x)
})

test('行尾的箭头就是图标库的 chevron-right，和行尾留 16，在行里上下居中', async () => {
  const app = await start()
  const images = (node: Node): Node[] => [...(node.type === 'image' ? [node] : []), ...node.children.flatMap(images)]
  const tree = app.layoutTree()
  const own = images(path(tree, 'chevron')!.at(-1)!)[0]!.frame
  for (const id of ['plain', 'field']) {
    const row = path(tree, id)!.at(-1)!
    const [arrow] = images(row).slice(-1)
    expect([id, arrow!.frame.width, arrow!.frame.height]).toEqual([id, own.width, own.height])
    expect([id, right(row.frame) - right(arrow!.frame)]).toEqual([id, 16])
    expect(Math.abs(arrow!.frame.y + arrow!.frame.height / 2 - (row.frame.y + row.frame.height / 2))).toBeLessThanOrEqual(0.5)
  }
})
