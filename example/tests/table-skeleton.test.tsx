// covers: QueryTable
// 骨架和真表同一套几何：每条灰条的左缘就是真文字的左缘，数据到了只换内容、不挪位
import { expect, open, test } from 'nsh/test'

const fixture = () => open('./fixtures/table-skeleton.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 420 })

test('首次加载：首列灰条和表头文字左缘对齐，有没有勾选列都一样', async () => {
  const app = await fixture()
  for (const id of ['plain', 'picks']) {
    await app.waitFor(`id:${id}-table-loading-bar-name`)
    for (const [key, title] of [['name', '姓名'], ['id', '编号']] as const) {
      const bar = app.layout(`id:${id}-table-loading-bar-${key}`)!
      expect([id, key, bar.x]).toEqual([id, key, app.layout(`id:${id}-table >> text:${title}`)!.x])
    }
  }
  // 数据到了，真文字还在灰条那条竖线上
  const before = app.layout('id:picks-table-loading-bar-name')!.x
  await app.press('id:arrive')
  await app.waitFor('id:picks-table >> text:客户 1')
  expect(app.layout('id:picks-table >> text:客户 1')!.x).toBe(before)
})

test('换一份结果：盖上来的骨架，首列灰条和下面的真文字左缘对齐', async () => {
  const app = await fixture()
  await app.press('id:arrive')
  await app.waitFor('id:plain-table >> text:客户 1')
  const text = { plain: app.layout('id:plain-table >> text:客户 1')!.x, picks: app.layout('id:picks-table >> text:客户 1')!.x }
  await app.press('id:replace')
  for (const id of ['plain', 'picks'] as const) {
    await app.waitFor(`id:${id}-reloading-bar-name`)
    expect([id, app.layout(`id:${id}-reloading-bar-name`)!.x]).toEqual([id, text[id]])
  }
})
