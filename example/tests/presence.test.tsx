// covers: PresenceDot, Pill
import { expect, open, test } from 'nsh/test'
import { openPage } from './gallery'

test('PresenceDot 与 Pill：胶囊带文字；单独放的点把状态写进读屏名', async () => {
  const app = await openPage('presence')
  await app.waitFor('id:example-PresencePills')
  for (const label of ['在线', '小休', '离线', '暂停派单']) expect(app.texts()).toContain(label)
  for (const label of ['在线', '小休', '离线']) expect(app.count(`label:${label}`)).toBeGreaterThan(0)
  expect(app.count('id:example-PresenceInverse >> text:优先')).toBe(2)
})

test('PresenceDot：旁边写着同样的字时不给名字，读屏不会念两遍', async () => {
  const app = await open('./fixtures/presence-names.tsx', { platform: 'macos', width: 300, height: 200 })
  await app.waitFor('id:named')
  expect(app.accessibility('id:named')?.label).toBe('在线')
  expect(app.accessibility('id:silent')?.name ?? '').toBe('')
})
