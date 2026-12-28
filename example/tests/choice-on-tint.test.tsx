// covers: CheckMark, ListRow, TreeEditor
import { expect, open, test } from 'nsh/test'
import { over, ratio, rgba } from './contrast'

// 打开着的行、当前的行底深一档，平常那档边线压在上面只有 2.5 到 2.9，看不出这里有个能勾的框（组件标准 4.2）
for (const mode of ['light', 'dark'] as const) test(`没勾的框在打开着的行、当前的行里，边对行底照样有 3∶1（${mode === 'light' ? '浅色' : '深色'}）`, async () => {
  const app = await open('./fixtures/choice-on-tint.tsx', { platform: 'macos', colorScheme: mode, width: 480, height: 640, reducedMotion: true })
  await app.waitFor('id:filter-tree-cs')
  await app.keyboard.press('tab')
  await app.keyboard.press('down')
  const paper = rgba(app.viewStyle('id:page')!.backgroundColor!)
  const tint = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor ?? '#00000000'
  await app.waitUntil(() => tint('filter-tree-cs-row') !== '#00000000')
  const edge = (row: string, mark: string) => {
    const ground = over(tint(row), paper)
    return ratio(over(app.viewStyle(`id:${mark}`)!.borderColors![0]!, ground), ground)
  }
  for (const id of ['plain', 'opened', 'flush', 'found', 'walked']) expect(edge(`${id}-fill`, `${id}-box`)).toBeGreaterThanOrEqual(3)
  for (const id of ['cs', 'hk']) expect(edge(`filter-tree-${id}-row`, `filter-tree-${id}-box`)).toBeGreaterThanOrEqual(3)
})

test('停在禁用的行上，勾选框和平常一个样；能点的行照样深一档（3.7）', async () => {
  const app = await open('./fixtures/choice-on-tint.tsx', { platform: 'macos', width: 480, height: 640, reducedMotion: true })
  const look = (id: string) => { const style = app.viewStyle(`id:${id}-box`)!; return `${style.borderColors![0]} ${style.backgroundColor}` }
  for (const [id, changes] of [['usable', true], ['left', false], ['stays', false]] as const) {
    await app.hover('id:filter-tree-cs-row')
    await app.wait(200)
    const before = look(id)
    await app.hover(`id:${id}-box`)
    await app.wait(200)
    expect(`${id} ${look(id) !== before}`).toBe(`${id} ${changes}`)
  }
})
