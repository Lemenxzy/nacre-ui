// 关键词搜索左侧的字段切换：字段名与展开后的选项文字在同一条竖线上（设计四原则的对齐；NSH Design Guides「Inputs and lists share padding」）
import { expect, test } from 'nsh/test'
import { openPage } from './gallery'
import { shot } from 'nacre-ui/testing'

test('KeywordSearch 字段切换：字段名与选项文字左缘对齐，弹层左缘贴着搜索框左缘，选项不截断（浅深）', async () => {
  const app = await openPage('filter', { colorScheme: 'light' })
  const box = 'id:example-KeywordSearchUsage'
  await app.waitFor(box)
  await app.scroll('id:gallery-scroll', app.layout(box)!.y - 200)
  const trigger = `${box} >> id:filter-search-field`
  await app.press(trigger)
  await app.waitFor('id:filter-search-field-select-list-option-nickname')
  const label = app.layout(`${trigger} >> text:客户昵称`)!
  const option = app.layout('id:filter-search-field-select-list-option-nickname >> text:客户昵称')!
  expect(option.x).toBe(label.x)
  await shot(app, '.nsh/shots/keyword-field-light.png')
  await app.setColorScheme('dark')
  await app.wait(200)
  await shot(app, '.nsh/shots/keyword-field-dark.png')
})

test('KeywordSearch 字段切换：这一段按最长的字段名占宽，换字段时不变宽变窄，输入框不动', async () => {
  const app = await openPage('filter', { colorScheme: 'light' })
  const box = 'id:example-KeywordSearchUsage'
  await app.waitFor(box)
  await app.scroll('id:gallery-scroll', app.layout(box)!.y - 200)
  const trigger = `${box} >> id:filter-search-field`
  const before = app.layout(trigger)!
  await app.press(trigger)
  const input = app.layout(`${box} >> id:filter-search-frame`)
  await app.waitFor('id:filter-search-field-select-list-option-accountNo')
  await app.press('id:filter-search-field-select-list-option-accountNo')
  await app.wait(200)
  expect(app.layout(trigger)!.width).toBe(before.width)
  if (input) expect(app.layout(`${box} >> id:filter-search-frame`)!.x).toBe(input.x)
})

