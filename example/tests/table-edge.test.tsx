// covers: QueryTable
import { expect, open, test } from 'nsh/test'

test('固定列的分隔线：行不满一屏时停在最后一行，满了画到底，没有行时只有表头那一段；左右一样', async () => {
  const app = await open('./fixtures/table-edge.tsx', { platform: 'macos', width: 600, height: 460 })
  const bottom = (selector: string) => { const box = app.layout(selector)!; return box.y + box.height }
  await app.waitFor('text:客户3')
  await app.wait(300)
  // 最后一行的字上下居中，行的下沿离字的中线半个行高
  const row = app.layout('text:客户2')!.y - app.layout('text:客户1')!.y
  const last = app.layout('text:客户3')!
  for (const side of ['start', 'end']) {
    expect(Math.abs(bottom(`id:table-edge-${side}`) - (last.y + last.height / 2 + row / 2))).toBeLessThan(2)
  }

  await app.press('id:rows-40')
  await app.waitFor('text:客户6')
  await app.wait(100)
  for (const side of ['start', 'end']) expect(bottom(`id:table-edge-${side}`)).toBe(bottom('id:table-table'))

  await app.press('id:rows-0')
  await app.waitFor('id:table-empty')
  await app.wait(100)
  const head = app.layout('text:工单号')!
  for (const side of ['start', 'end']) expect(bottom(`id:table-edge-${side}`)).toBeLessThan(head.y + head.height + 20)
})
