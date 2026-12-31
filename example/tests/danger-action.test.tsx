// covers: Button, MenuContent, QueryTable
import { expect, open, test } from './app'
import { readPng } from './png'
import { windowTest } from './window'

const start = (menu = false) => open('./fixtures/danger-action.tsx', { platform: 'macos', width: 640, height: 500, host: { params: { menu } }, reducedMotion: true, colorScheme: 'dark' })

test('鲸紫深色菜单的普通项、可用危险项和禁用项分开高亮', async () => {
  const app = await start(true)
  await app.waitFor('id:inspect')
  const current = (id: string) => app.viewStyle('id:' + id)?.backgroundColor
  await app.hover('id:inspect')
  expect(current('inspect')).toBe(current('ordinary'))
  await app.keyboard.press('down')
  expect(current('remove')).toBe(current('action'))
  expect(app.spanStyle('id:remove >> text:删除')!.color).toBe('#ff8684ff')
  await app.hover('id:disabled')
  expect(app.accessibility('id:disabled')?.disabled).toBe(true)
  expect(current('disabled')).not.toBe(current('action'))
  await app.hover('id:remove')
  expect(current('remove')).toBe(current('action'))
  await app.keyboard.press('up')
  expect(current('inspect')).toBe(current('ordinary'))
})

windowTest('鲸紫深色下只给持续态画 1pt 内边，行尾可见且可用时才换键盘行的底', async () => {
  const app = await start()
  await app.waitFor('id:table-action-0-remove')
  await app.hover('id:title')
  const box = (id: string) => app.layout('id:' + id)!
  // 各端的色彩配置不同，参照块和按钮在同一张图上取色。0.5pt 在内边上，1.5pt 已经是底。
  const shot = async () => {
    const { width, at } = readPng(await app.window('main').screenshot())
    const scale = width / 640
    return (id: string, offset = 0) => {
      const b = box(id)
      return at(Math.floor(scale * (b.x + offset)), Math.floor(scale * (b.y + b.height / 2)))
    }
  }
  expect(app.shows('id:table-action-2-remove')).toBe(false)
  expect(app.accessibility('id:table-action-3-remove')?.disabled).toBe(true)
  let sample = await shot()
  const gap = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])))
  expect(gap(sample('held', 0.5), sample('stroke', 4))).toBeLessThan(4)
  expect(gap(sample('held', 1.5), sample('fill', 4))).toBeLessThan(4)
  expect(gap(sample('rest', 0.5), sample('rest', 1.5))).toBeLessThan(4)
  // 键盘当前行的底在「查看」左边 7pt 取，避开按钮、字和分隔线。
  for (const [index, expected] of ['action', 'ordinary', 'ordinary', 'ordinary'].entries()) {
    const id = 'table-action-' + index + '-view'
    await app.keyboard.press('down')
    sample = await shot()
    expect(gap(sample(id, -7), sample(expected, 4))).toBeLessThan(4)
    if (index === 0) {
      await app.host.send('open', 0)
      await app.wait(100)
      sample = await shot()
      expect(gap(sample(id, -7), sample('selected', 4))).toBeLessThan(4)
      await app.host.send('open', -1)
      await app.wait(100)
    }
  }
})
