// covers: Highlight
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('Highlight：命中关键字的那段用品牌文字色（brand-text）并加到 500，不加底色', async () => {
  const app = await openPage('highlight')
  await app.waitFor('id:example-HighlightUsage')
  const hit = app.spanStyle('id:example-HighlightUsage >> text:开户')
  const rest = app.spanStyle('id:example-HighlightUsage >> text:港股')
  expect(hit.backgroundColor ?? null).toBe(null)
  expect(rest.backgroundColor ?? null).toBe(null)
  expect(String(hit.fontWeight)).toBe('500')
  expect(String(rest.fontWeight)).not.toBe('500')
  expect(hit.color === rest.color).toBe(false)
})

test('Highlight：很长时默认截成一行，lines={2} 真的折成两行；加粗的标题里命中段多一条点状下划线', async () => {
  const app = await openPage('highlight')
  await app.waitFor('id:highlight-lines')
  const single = app.layout('id:highlight-truncate')!.height
  expect(app.layout('id:highlight-lines')!.height).toBe(single * 2)
  expect(app.spanStyle('id:highlight-title >> text:开户').underline).toBe(true)
  expect(app.spanStyle('id:highlight-title >> text:港股').underline).toBe(false)
  expect(app.spanStyle('id:highlight-truncate >> text:开户').underline).toBe(false)
})

test('Highlight：一段里命中几十处也照常显示，每一处都标出来（子项过 32 个再直接挂提示，引擎会让整个应用退出；提示要真被截断才挂，真窗口才走得到，FINDINGS 431）', async () => {
  await using app = await open('./fixtures/highlight-many.tsx', { platform: 'macos', width: 480, height: 240 })
  for (const id of ['many-one', 'many-two']) {
    await app.waitFor(`id:${id}`)
    const color = (selector: string) => app.spanStyle(`id:${id} >> ${selector}`).color
    const rest = color('text:0 >> nth=0')
    for (const at of [0, 30, 59]) expect(color(`text:a >> nth=${at}`)).not.toBe(rest)
    expect(app.texts(`id:${id}`)).toHaveLength(1)
  }
})
