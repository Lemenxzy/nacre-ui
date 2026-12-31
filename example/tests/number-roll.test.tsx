// covers: Badge, Pager
import { expect, open, test } from './app'

const start = async (reducedMotion = false) => {
  const app = await open('./fixtures/number-roll.tsx', { platform: 'macos', width: 460, height: 160, clock: {}, reducedMotion })
  await app.waitFor('id:list-next')
  app.clock!.pause()
  const read = (page: number) => {
    expect(app.accessibility('id:count')?.name).toBe(`未读 ${page}`)
    expect(app.texts('id:list-page')).toEqual([`${page} / 42`])
    expect(app.accessibility('id:list-page')?.name).toBe(`第 ${page} 页`)
  }
  // 一层是一位：旧数字、新数字，前面都带着透明的前几位。徽标没有单独标出滚动层，按整段和各层一起核对
  const check = (page: number, layers: string[][] = []) => {
    read(page)
    expect(app.texts('id:count')).toEqual([[String(page), ...layers.flat()].join('')])
    expect(app.count('id:list-page-roll')).toBe(layers.length)
    expect(app.texts('id:list-page-roll')).toEqual(layers.map((layer) => layer.join('')))
  }
  return { app, check }
}

test('Badge 和页码：加一只滚个位，进位滚两位，读到的始终是整段', async () => {
  const { app, check } = await start()
  check(18)
  await app.press('id:list-next')
  check(19, [['18', '19']])
  await app.clock!.runFor(400)
  check(19)
  await app.press('id:list-next')
  check(20, [['1', '2'], ['29', '20']])
  await app.clock!.runFor(400)
  check(20)
})

test('Badge 和页码：减少动态效果直接换成整段新数字', async () => {
  const { app, check } = await start(true)
  await app.press('id:list-next')
  check(19)
})
