// covers: Presence, Dialog, CommandPalette, MediaViewer, ToastHost, PopLayer, Switch
// 动到一半的样子（组件标准 7.2、D17）：进场没播完就关，从当时的样子往下退，不先闪成全显；退到一半又打开，从退到的样子接着进；开关的圆钮是滑过去的。
// 要看画出来的像素，只在真窗口里测：nsh test <文件> --target macos --headless
import { expect, open } from './app'
import { readPng } from './png'
import { windowTest } from './window'

const start = async (name: string) => {
  const app = await open('./fixtures/leave-early.tsx', { platform: 'macos', colorScheme: 'light', width: 420, height: 300, clock: {}, host: {}, storage: { case: name } })
  await app.waitFor('id:go')
  await app.wait(200)
  const shot = async () => readPng(await app.window('main').screenshot())
  const scale = (await shot()).width / 420
  app.clock!.pause()
  return { app, picture: async () => { const png = await shot(); return (x: number, y: number) => png.at(x * scale, y * scale)[0] } }
}

for (const [name, id] of [['dialog', 'id:dialog'], ['palette', 'id:palette'], ['viewer', 'id:viewer-panel'], ['toast', 'id:toast'], ['pop', 'id:pop']] as const) {
  windowTest(`${name}：刚打开就关，中间不闪成全显；退到一半又打开，接着进`, async () => {
    const { app, picture } = await start(name)
    // 从外面开关，不去点按钮：开着、收着的时候遮罩都挡着它（3.18）
    const flip = () => app.host.send('flip', true)
    const closed = await picture()
    await flip()
    await app.clock!.runFor(400)
    const box = app.layout(id)!
    /** 这一刻有多实：0 看不见，1 完全显出来 */
    const at = async () => (await picture())(box.x + box.width / 2, box.y + 5)
    const full = await at()
    const gone = closed(box.x + box.width / 2, box.y + 5)
    // 两端同色时透明度是 0/0。先确认这一点能区分开关，再用实测两端的亮度算比例。
    expect(Math.abs(gone - full)).toBeGreaterThan(127)
    const share = async () => (gone - (await at())) / (gone - full)
    await flip()
    await app.clock!.runFor(600)
    expect(await share()).toBeLessThan(0.02)
    await flip()
    await app.clock!.runFor(48)
    const seen = [await share()]
    await flip()
    for (let i = 0; i < 3; i++) {
      seen.push(await share())
      await app.clock!.runFor(24)
    }
    const words = `${name} ${seen.map((n) => n.toFixed(2)).join(' ')}`
    expect(`${words} ${seen[0] > 0.03 && seen[0] < 0.97}`).toBe(`${words} true`)
    expect(`${words} ${seen.every((n, i) => i === 0 || n < seen[i - 1] + 0.02)}`).toBe(`${words} true`)
    if (name !== 'toast') {
      // 提示条再发就是新的一条，不接着旧的
      const left = await share()
      await flip()
      const back = await share()
      expect(`${name} ${left.toFixed(2)} ${back.toFixed(2)} ${Math.abs(back - left) < 0.03}`).toBe(`${name} ${left.toFixed(2)} ${back.toFixed(2)} true`)
      await flip()
    }
    await app.clock!.runFor(600)
    expect(await share()).toBeLessThan(0.02)
  })
}

windowTest('开关的圆钮滑过去，不是一按就到另一头', async () => {
  const { app, picture } = await start('switch')
  const box = app.layout('id:switch')!
  /** 圆钮（最亮的一段）的中心离开关左边多远 */
  const thumb = async () => {
    const at = await picture()
    const spots = Array.from({ length: Math.floor(box.width) - 2 }, (_, i) => i + 1)
    const line = spots.map((x) => at(box.x + x, box.y + box.height / 2))
    const top = Math.max(...line)
    const lit = spots.filter((_, i) => line[i] > top - 3)
    return lit.reduce((sum, x) => sum + x, 0) / lit.length
  }
  await app.press('id:go')
  const seen: number[] = []
  for (let i = 0; i < 4; i++) {
    await app.clock!.runFor(24)
    seen.push(await thumb())
  }
  await app.clock!.runFor(600)
  const on = await thumb()
  const words = [...seen, on].map((n) => n.toFixed(1)).join(' ')
  // 量到的是圆钮亮起来以后的位置：头一帧离终点还远，之后一直往前
  expect(`${words} ${on - seen[0] > 5 && on - seen[1] > 2}`).toBe(`${words} true`)
  expect(`${words} ${seen.every((x, i) => i === 0 || x >= seen[i - 1] - 0.5)}`).toBe(`${words} true`)
})
