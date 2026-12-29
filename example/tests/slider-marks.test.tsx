// covers: Slider
import { expect, open, test } from './app'
import { openPage } from './gallery'

const MARKS = [
  { key: 'a', value: 50.4, tone: 'destructive', label: '未核实身份，00:50' },
  { key: 'b', value: 80, tone: 'warning', label: '语速过快，01:20' },
]
const bar = (platform: 'macos' | 'ios', params: object = {}, extra: object = {}) =>
  open('./fixtures/slider-marks.tsx', { ...extra, platform, colorScheme: 'light', width: 420, height: 300, host: { params: { marks: MARKS, ...params } } })
type App = Awaited<ReturnType<typeof bar>>
const log = (app: App) => app.texts('id:log')[0]

for (const platform of ['macos', 'ios'] as const) {
  // 滑条正中是 50，标记 a 在 50.4：从正中按下就落在它旁边
  test(`${platform}：按在标记上，值跳到标记的位置，再告诉调用方按了哪个`, async () => {
    const app = await bar(platform)
    await app.drag('id:bar', { x: 1, y: 0 })
    await app.waitUntil(() => log(app) === '按a')
    expect(app.texts('id:value')).toEqual(['50.4'])
    // 值已经在标记上，再按一次照样算
    await app.drag('id:bar', { x: 1, y: 0 })
    await app.waitUntil(() => log(app) === '按a 按a')
  })

  // 按过一个标记再按一遍时，把手就在它旁边。手抖一下，滑条不报改值、松手后照样报「改完了」
  test(`${platform}：把手压在标记旁边时按它，手抖一点也停在标记上，不跳回把手原来的位置`, async () => {
    for (const shake of [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }]) {
      const app = await bar(platform, { value: 49 })
      await app.drag('label:录音进度', shake)
      await app.waitUntil(() => log(app) === '按a')
      await app.wait(150)
      expect(log(app)).toBe('按a')
      expect(app.texts('id:value')).toEqual(['50.4'])
    }
  })

  // 录音条在 onChangeEnd 和 onMarkPress 里都会跳：两个都报就跳两次，分段的录音会来回换段
  test(`${platform}：照录音条的接法，按一次标记只跳一次，拖一次也只跳一次`, async () => {
    const marks = [{ key: 'a', value: 50, label: '未核实身份，00:50' }]
    const far = await bar(platform, { player: true, marks, value: 10 })
    await far.drag('id:bar', { x: 1, y: 0 })
    await far.waitUntil(() => log(far) !== '-')
    await far.wait(150)
    expect(log(far)).toBe('跳48')
    // 把手现在压在标记旁边，手抖一下再按一遍
    await far.drag('id:bar', { x: 1, y: 0 })
    await far.waitUntil(() => log(far) !== '跳48')
    await far.wait(150)
    expect(log(far)).toBe('跳48 跳48')
    await far.drag('label:录音进度', { x: 60, y: 0 })
    await far.waitUntil(() => log(far) !== '跳48 跳48')
    await far.wait(150)
    expect(log(far)).toBe('跳48 跳48 跳68')
  })

  test(`${platform}：没给 onMarkPress，按标记照常报改完了`, async () => {
    const app = await bar(platform, { plain: true })
    await app.drag('id:bar', { x: 1, y: 0 })
    await app.waitUntil(() => log(app) !== '-')
    await app.wait(150)
    expect(log(app)).toBe('到50.4')
  })

  test(`${platform}：没给 onMarkPress，把手正压着标记时按它，手抖一点也只报一次，停在标记上`, async () => {
    for (const shake of [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }]) {
      const app = await bar(platform, { plain: true, value: 50 })
      expect(app.viewStyle('id:bar-mark-a')?.opacity).toBe(0)
      await app.drag('label:录音进度', shake)
      await app.waitUntil(() => log(app) !== '-')
      await app.wait(150)
      expect(log(app)).toBe('到50.4')
      expect(app.texts('id:value')).toEqual(['50.4'])
    }
  })

  // 滑块就在标记 a 上：按下的点和 a 重合
  test(`${platform}：从标记上开始拖，走到松手的地方；停在另一个标记上也不算按了它`, async () => {
    const app = await bar(platform, { value: 50 })
    await app.drag('label:录音进度', { x: 60, y: 0 })
    await app.waitUntil(() => log(app) === '到70')
    await app.drag('label:录音进度', { x: 30, y: 0 })
    await app.waitUntil(() => log(app) !== '到70')
    expect(log(app)).toBe('到70 到80')
  })

  test(`${platform}：按在离标记远的地方不算按标记`, async () => {
    const app = await bar(platform, { value: 30 })
    await app.drag('label:录音进度', { x: 1, y: 0 })
    await app.wait(200)
    expect(log(app)).not.toContain('按')
  })
}

/** 屏幕上写着的标记名字 */
const names = (app: App) => app.texts().filter((text) => text.startsWith('离正中'))
/** 夹具里一秒 3 个点，滑条正中是 50：离正中几个点的一个标记 */
const off = (key: string, points: number, extra: object = {}) => ({ key, value: 50 + points / 3, label: `离正中 ${points}`, ...extra })

for (const [platform, reach] of [['macos', 12], ['ios', 22]] as const) {
  test(`${platform}：按在标记旁边 ${reach - 1} 个点也跳过去，左右一样；超出命中区不算（2.14 命中）`, async () => {
    for (const side of [1, -1]) {
      const app = await bar(platform, { marks: [off('a', side * (reach - 1))] })
      await app.drag('id:bar', { x: 0, y: 0 })
      await app.waitUntil(() => log(app) === '按a')
      const out = await bar(platform, { marks: [off('a', side * (reach + 1.5))] })
      await out.drag('id:bar', { x: 0, y: 0 })
      await out.wait(200)
      expect(log(out)).not.toContain('按')
    }
  })

  test(`${platform}：两个标记相距 16，从中点分开，按在哪一侧就跳哪一个（2.14 命中）`, async () => {
    for (const [left, right, hit] of [[-7, 9, '按a'], [-9, 7, '按b']] as const) {
      const app = await bar(platform, { marks: [off('a', left), off('b', right)] })
      await app.drag('id:bar', { x: 0, y: 0 })
      await app.waitUntil(() => log(app) !== '-')
      expect(log(app)).toBe(hit)
    }
  })

  test(`${platform}：拖动经过标记、停在标记旁边都不跳，途中也没有哪个亮着`, async () => {
    // 从正中往右拖 90：经过 a，松手时离 b 5 个点
    const app = await bar(platform, { value: 50, marks: [off('a', 45), off('b', 95)] })
    await app.dragAndHold('label:录音进度', { x: 90, y: 0 })
    expect(['a', 'b'].map((key) => app.shows(`id:bar-mark-${key}-lit`))).toEqual([false, false])
    await app.drop()
    await app.waitUntil(() => log(app) !== '-')
    await app.wait(150)
    expect(log(app)).toMatch(/^到(79|80|81)$/)
  })

  test(`${platform}：按住还没松手，会跳到的那个标记亮着，把手压着它也看得见；松手跳过去，把手停在上面就不画了`, async () => {
    const app = await bar(platform, { value: 50, marks: [off('a', 5), off('b', -40)] })
    expect(app.viewStyle('id:bar-mark-a')?.opacity).toBe(0)
    await app.dragAndHold('id:bar', { x: 0, y: 0 })
    await app.waitFor('id:bar-mark-a-lit')
    expect(app.shows('id:bar-mark-b-lit')).toBe(false)
    expect(app.viewStyle('id:bar-mark-a')?.opacity).not.toBe(0)
    await app.drop()
    await app.waitUntil(() => log(app) === '按a')
    expect(app.viewStyle('id:bar-mark-a')?.opacity).toBe(0)
    // 松手以后不再亮着，名字也没留下
    await app.wait(300)
    expect([app.shows('id:bar-mark-a-lit'), names(app)]).toEqual([false, []])
  })

  test(`${platform}：从标记上开始拖，拖起来它就不亮了，名字也收起`, async () => {
    const app = await bar(platform, { value: 50, marks: [off('a', 0)] })
    await app.dragAndHold('id:bar', { x: 0, y: 0 })
    await app.waitFor('id:bar-mark-a-lit')
    await app.drop()
    await app.waitUntil(() => log(app) === '按a')
    await app.dragAndHold('id:bar', { x: 60, y: 0 })
    await app.wait(300)
    expect([app.shows('id:bar-mark-a-lit'), names(app)]).toEqual([false, []])
    await app.drop()
  })

  // 拖把手才带得动原生滑条。竖着滑开时手指横着也会偏一点，值跟着变过，取消要放回去
  test(`${platform}：按住标记竖着滑开再松手就是取消：一次也不跳，值没变过（2.14 ③）`, async () => {
    for (const params of [{ player: false }, { player: true }]) {
      const app = await bar(platform, { ...params, value: 50, marks: [off('a', 5)] })
      for (const by of params.player ? [{ x: 3, y: 30 }] : [{ x: 3, y: 30 }, { x: 12, y: -60 }]) {
        await app.dragAndHold('label:录音进度', by)
        await app.wait(120)
        expect([app.shows('id:bar-mark-a-lit'), names(app)]).toEqual([false, []])
        await app.drop()
        await app.wait(120)
        expect([log(app), app.texts('id:value')[0]]).toEqual(['-', '50'])
      }
      // 取消以后再拖一次，照常报一次
      await app.drag('label:录音进度', { x: 60, y: 0 })
      await app.waitUntil(() => log(app) !== '-')
      await app.wait(150)
      expect(log(app)).toMatch(/^[到跳](69|70|71)$/)
    }
  })

  // 滑条接住的手势，外层滚动区不会来拿：手机上竖着滑屏，手指横着偏出命中区很平常
  test(`${platform}：按住标记竖着滑很远、横着也偏出了命中区，松手一个回调都没有`, async () => {
    for (const [x, y] of [[24, 150], [30, 150], [40, -200]] as const) {
      const app = await bar(platform, { trace: true, value: 50, marks: [off('a', 5)] })
      const at = (part: number) => ({ x: 5 + x * part, y: 5 + y * part })
      await app.touch([{ id: 1, actions: [{ type: 'down', target: 'label:录音进度', position: at(0) }, ...[0.1, 0.4, 0.7, 1].map((part) => ({ type: 'move', position: at(part) }) as const), { type: 'up' }] }])
      await app.wait(150)
      expect([x, y, log(app), app.texts('id:value')[0]]).toEqual([x, y, '-', '50'])
    }
  })

  test(`${platform}：斜着拖照平常拖；旁边没有标记时竖着滑开，和没有标记的滑条一样`, async () => {
    for (const [marks, by, end] of [[[off('a', 5)], { x: 60, y: 30 }, /^到(69|70|71)$/], [[off('a', 60)], { x: 0, y: 30 }, /^到50$/]] as const) {
      const app = await bar(platform, { value: 50, marks })
      await app.drag('label:录音进度', by)
      await app.waitUntil(() => log(app) !== '-')
      await app.wait(150)
      expect(log(app)).toMatch(end)
    }
  })

  test(`${platform}：先竖着滑开再横着拖、先横着拖再竖着偏，都照平常拖`, async () => {
    for (const path of [[[0, 20], [60, 20]], [[60, 0], [60, 90]]] as const) {
      const app = await bar(platform, { value: 50, marks: [off('a', 5)] })
      const at = (x: number, y: number) => ({ x: x + 5, y: y + 5 })
      await app.touch([{ id: 1, actions: [{ type: 'down', target: 'label:录音进度', position: at(0, 0) }, ...path.map(([x, y]) => ({ type: 'move', position: at(x, y) }) as const), { type: 'up' }] }])
      await app.waitUntil(() => log(app) !== '-')
      await app.wait(150)
      expect(log(app)).toMatch(/^到(69|70|71)$/)
    }
  })

  test(`${platform}：竖着滑开又滑回标记上，松手也不跳`, async () => {
    const app = await bar(platform, { marks: [off('a', 5)] })
    const at = (y: number) => ({ x: platform === 'ios' ? 162 : 157, y })
    await app.touch([{ id: 1, actions: [{ type: 'down', target: 'id:bar', position: at(12) }, { type: 'move', position: at(60) }, { type: 'move', position: at(12) }] }])
    await app.wait(200)
    expect([app.shows('id:bar-mark-a-lit'), names(app)]).toEqual([false, []])
    await app.touch([{ id: 1, actions: [{ type: 'up' }] }])
    await app.wait(200)
    expect(log(app)).toBe('-')
  })

  // 竖着和按钮一样：没离开滑条就还算按着。滑条高 24（手机 44），从正中按下去
  test(`${platform}：按住标记竖着抖一下，没离开滑条的照样跳；从滑条边上按下去的，抖 2 也不算离开`, async () => {
    const x = platform === 'ios' ? 162 : 157
    const tall = reach * 2
    for (const [from, to, hit] of [[tall / 2, tall - 1, '按a'], [tall / 2, 1, '按a'], [tall - 1, tall + 1, '按a'], [1, -1, '按a'], [tall / 2, tall + 2, '-'], [tall / 2, -2, '-']] as const) {
      const app = await bar(platform, { marks: [off('a', 5)] })
      await app.touch([{ id: 1, actions: [{ type: 'down', target: 'id:bar', position: { x, y: from } }, { type: 'move', position: { x, y: to } }, { type: 'up' }] }])
      await app.wait(150)
      expect([from, to, log(app)]).toEqual([from, to, hit])
    }
  })

  test(`${platform}：拖的时候一直比 45 度还陡，横着出了标记的命中区就算拖，松手停在那里`, async () => {
    const app = await bar(platform, { value: 50, marks: [off('a', 5)] })
    const at = (x: number, y: number) => ({ x: x + 5, y: y + 5 })
    await app.touch([{ id: 1, actions: [{ type: 'down', target: 'label:录音进度', position: at(0, 0) }, ...[[10, 13], [30, 39], [60, 78]].map(([x, y]) => ({ type: 'move', position: at(x!, y!) }) as const), { type: 'up' }] }])
    await app.waitUntil(() => log(app) !== '-')
    await app.wait(150)
    expect(log(app)).toMatch(/^到(69|70|71)$/)
  })

  // onChange 记「正在拖到哪」、跳转以后清掉的接法。取消时如果报过 onChange，它就一直等着一个「改完了」，进度条停住不走
  test(`${platform}：按住标记滑开取消以后，播放接着走，进度条跟着走`, async () => {
    const app = await bar(platform, { draft: true, value: 50, marks: [off('a', 5)] })
    const now = () => app.accessibility('label:录音进度')?.value
    await app.dragAndHold('label:录音进度', { x: 3, y: 40 })
    await app.keyboard.press('f5')
    await app.drop()
    await app.wait(120)
    expect([log(app), app.texts('id:value')[0], String(now())]).toEqual(['-', '58', '58'])
    // 照常拖一次，也还是跟着手走、松手跳一次
    await app.drag('label:录音进度', { x: 60, y: 0 })
    await app.waitUntil(() => log(app) !== '-')
    expect(log(app)).toMatch(/^跳(77|78|79)$/)
  })

  test(`${platform}：没有标记、标记离得远，回调的顺序和值都和不给 marks 时一样；从标记旁拖起来，也是一样的几次`, async () => {
    const paths = { 原地松手: [[1, 0]], 横拖: [[20, 0], [60, 0]], 慢慢拖起来: [[2, 0], [3, 0], [60, 0]], 竖滑: [[0, 60]], 斜拖又折回: [[40, 10], [60, 50], [30, 0]] } as const
    for (const [name, path] of Object.entries(paths)) {
      const seen: (string | undefined)[] = []
      for (const params of [{ bare: true }, { marks: [] }, { marks: [off('a', 90)] }, ...(name.includes('拖') ? [{ marks: [off('a', 5)] }] : [])]) {
        const app = await bar(platform, { value: 50, trace: true, ...params })
        const at = (x: number, y: number) => ({ x: x + 5, y: y + 5 })
        await app.touch([{ id: 1, actions: [{ type: 'down', target: 'label:录音进度', position: at(0, 0) }, ...path.map(([x, y]) => ({ type: 'move', position: at(x, y) }) as const), { type: 'up' }] }])
        await app.wait(120)
        seen.push(log(app))
      }
      expect([name, ...seen.slice(1)]).toEqual([name, ...seen.slice(1).map(() => seen[0])])
    }
  })

  test(`${platform}：按住标记不报改值，松手才报一次，值就是标记的位置`, async () => {
    const app = await bar(platform, { trace: true, marks: [off('a', 5)] })
    const x = platform === 'ios' ? 162 : 157
    await app.touch([{ id: 1, actions: [{ type: 'down', target: 'id:bar', position: { x, y: 12 } }, { type: 'move', position: { x: x + 2, y: 12 } }] }])
    await app.wait(120)
    expect(log(app)).toBe('-')
    await app.touch([{ id: 1, actions: [{ type: 'up' }] }])
    await app.waitUntil(() => log(app) !== '-')
    await app.wait(120)
    expect(log(app)).toMatch(/^改51\.\d+ 按a$/)
    // 旁边没有标记的，按下去就报，不等松手
    const away = await bar(platform, { trace: true, marks: [off('a', 90)] })
    await away.touch([{ id: 1, actions: [{ type: 'down', target: 'label:录音进度', position: { x: 5, y: 5 } }, { type: 'move', position: { x: 7, y: 5 } }, { type: 'move', position: { x: 8, y: 5 } }] }])
    await away.waitUntil(() => log(away) !== '-')
    await away.touch([{ id: 1, actions: [{ type: 'up' }] }])
  })

  test(`${platform}：从标记旁拖起来以后，走一步报一步，不攒到松手`, async () => {
    const app = await bar(platform, { trace: true, value: 50, marks: [off('a', 5)] })
    const at = (x: number) => ({ x: x + 5, y: 5 })
    const seen: number[] = []
    await app.touch([{ id: 1, actions: [{ type: 'down', target: 'label:录音进度', position: at(0) }] }])
    for (const x of [30, 60, 90]) {
      await app.touch([{ id: 1, actions: [{ type: 'move', position: at(x) }] }])
      await app.wait(80)
      seen.push(Number(app.texts('id:value')[0]))
    }
    expect(seen.map((now) => Math.round(now / 10) * 10)).toEqual([60, 70, 80])
    await app.touch([{ id: 1, actions: [{ type: 'up' }] }])
    await app.waitUntil(() => log(app).includes('到'))
  })

  test(`${platform}：按在命中区里，手抖 2 到了外面再松手：和没有标记的滑条一样，先报改值再报改完了`, async () => {
    const seen: string[] = []
    // 按在把手靠右的地方，离正中 4 左右：标记刚好还够得着，往左挪 2 就够不着了
    const press = [{ type: 'down', target: 'label:录音进度', position: { x: 5, y: 5 } }] as const
    const near = await bar(platform, { trace: true, value: 50, marks: [off('a', reach + 4)] })
    await near.touch([{ id: 1, actions: [...press, { type: 'up' }] }])
    await near.waitUntil(() => log(near).endsWith('按a'))
    for (const params of [{ bare: true }, { marks: [off('a', reach + 4)] }]) {
      const app = await bar(platform, { trace: true, value: 50, ...params })
      await app.touch([{ id: 1, actions: [...press, { type: 'move', position: { x: 3, y: 5 } }, { type: 'up' }] }])
      await app.waitUntil(() => log(app).includes('到'))
      await app.wait(120)
      seen.push(log(app)!)
    }
    expect(seen[0]).toMatch(/^改(\S+) 到\1$/)
    expect(seen[1]).toBe(seen[0])
  })

  // 标记往里收了半个把手，滑条外面按不到：少掉的那一截补到里面
  test(`${platform}：开头和末尾的标记，命中区一样是 ${reach * 2}；旁边有别的标记时从中点分开（2.14 命中）`, async () => {
    const wide = platform === 'ios' ? 324 : 314
    const half = platform === 'ios' ? 12 : 7
    // 从滑条的哪一头量、离那一头多远、按到哪个
    for (const [end, from, hit] of [[0, 1, '按a'], [0, reach * 2 - 1, '按a'], [0, reach * 2 + 1.5, '-'], [100, 1, '按a'], [100, reach * 2 - 1, '按a'], [100, reach * 2 + 1.5, '-']] as const) {
      const app = await bar(platform, { marks: [{ key: 'a', value: end, label: '靠头' }] })
      await tap(app, end ? wide - from : from)
      expect([end, from, log(app)]).toEqual([end, from, hit])
    }
    // 旁边 15 处还有一个：中点两侧各归各的
    const marks = [{ key: 'a', value: 0, label: '靠头' }, { key: 'b', value: 5, label: '旁边' }]
    for (const [from, hit] of [[half + 6.5, '按a'], [half + 8.5, '按b']] as const) {
      const app = await bar(platform, { marks })
      await tap(app, from)
      expect(log(app)).toBe(hit)
    }
  })
}

/** 按一下滑条里离左边 `x` 的地方 */
async function tap(app: App, x: number) {
  await app.touch([{ id: 1, actions: [{ type: 'down', target: 'id:bar', position: { x, y: 12 } }, { type: 'up' }] }])
  await app.wait(100)
}

test('按着比指着再深一档，松手退回去；浅色深色都是', async () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    const app = await open('./fixtures/slider-marks.tsx', { platform: 'macos', colorScheme, width: 420, height: 300, host: { params: { marks: [off('a', 11)] } } })
    const tint = () => app.viewStyle('id:bar-mark-a-lit')?.backgroundColor
    await app.hover('id:bar')
    await app.waitFor('id:bar-mark-a-lit')
    const hovered = tint()
    expect(hovered).toBeTruthy()
    await app.dragAndHold('id:bar', { x: 0, y: 0 })
    await app.wait(100)
    expect(tint()).toBeTruthy()
    expect(tint()).not.toEqual(hovered)
    await app.drop()
  }
})

test('名字第一个等 500 才出，变色不等；开着以后换一个、刚离开又到一个，马上出', async () => {
  const app = await bar('macos', { marks: [off('a', 5), off('b', 60)] }, { clock: {} })
  app.clock!.pause()
  const after = async (ms: number) => {
    await app.clock!.runFor(ms)
    return names(app)
  }
  await app.hover('id:bar')
  expect([app.shows('id:bar-mark-a-lit'), await after(480)]).toEqual([true, []])
  expect(await after(40)).toEqual(['离正中 5'])
  await app.hover('id:bar-mark-b')
  expect(await after(20)).toEqual(['离正中 60'])
  // 离开不到 300 又回来，不用再等；过了 300 就从头等
  await app.hover('id:log')
  await after(200)
  await app.hover('id:bar')
  expect(await after(20)).toEqual(['离正中 5'])
  await app.hover('id:log')
  await after(400)
  await app.hover('id:bar')
  expect(await after(480)).toEqual([])
  expect(await after(40)).toEqual(['离正中 5'])
})

test('指针只是路过标记，名字不出', async () => {
  const app = await bar('macos', { marks: [off('a', 5), off('b', 60)] }, { clock: {} })
  app.clock!.pause()
  for (const at of ['id:bar', 'id:bar-mark-b', 'id:log']) {
    await app.hover(at)
    await app.clock!.runFor(300)
    expect(names(app)).toEqual([])
  }
  await app.clock!.runFor(600)
  expect(names(app)).toEqual([])
})

test('点完标记名字收起，指针没走就不再出；离开再回来才重新算', async () => {
  const app = await bar('macos', { marks: [off('a', 5)] })
  await app.hover('id:bar')
  await app.waitFor('text:离正中 5')
  await app.drag('id:bar', { x: 0, y: 0 })
  await app.waitUntil(() => log(app) === '按a')
  await app.waitFor('text:离正中 5', { state: 'gone' })
  await app.wait(800)
  expect(names(app)).toEqual([])
  await app.hover('id:log')
  await app.hover('id:bar')
  await app.waitFor('text:离正中 5')
})

test('指针停在标记旁：它亮起来，上面写着名字；换到另一个跟着换，离开就没了（2.14 ③）', async () => {
  const app = await bar('macos', { marks: [off('a', 11), off('b', 100)] })
  const lit = () => ['a', 'b'].filter((key) => app.shows(`id:bar-mark-${key}-lit`))
  await app.hover('id:bar')
  await app.waitFor('text:离正中 11')
  expect(lit()).toEqual(['a'])
  await app.hover('id:bar-mark-b')
  await app.waitFor('text:离正中 100')
  await app.waitFor('text:离正中 11', { state: 'gone' })
  expect(lit()).toEqual(['b'])
  await app.hover('id:log')
  await app.waitFor('text:离正中 100', { state: 'gone' })
  expect(lit()).toEqual([])
})

test('手机按住标记：上方写出它的名字，手指盖不住；松手跳过去，名字收起（2.14 ③）', async () => {
  const app = await bar('ios', { marks: [off('a', 11), off('b', -60)] })
  await app.dragAndHold('id:bar', { x: 0, y: 0 })
  await app.waitFor('text:离正中 11')
  expect(names(app)).toEqual(['离正中 11'])
  await app.wait(200)
  // 滑条高 44，按在正中：字的下沿离手指按着的那一点至少 40
  const at = app.layout('id:bar')!
  const name = app.layout('text:离正中 11')!
  expect(at.y + at.height / 2 - (name.y + name.height)).toBeGreaterThanOrEqual(40)
  expect(log(app)).toBe('-')
  await app.drop()
  await app.waitUntil(() => log(app) === '按a')
  await app.waitFor('text:离正中 11', { state: 'gone' })
})

test('手机上名字按下就出，不等 500', async () => {
  const app = await bar('ios', { marks: [off('a', 5)] }, { clock: {} })
  app.clock!.pause()
  await app.touch([{ id: 1, actions: [{ type: 'down', target: 'id:bar' }] }])
  await app.clock!.runFor(60)
  expect(names(app)).toEqual(['离正中 5'])
})

test('手机按住标记再拖走：名字收起，拖回来也不再出，松手不算按了它（2.14 ③）', async () => {
  const app = await bar('ios', { value: 50, marks: [off('a', 5)] })
  const middle = { x: 162, y: 22 }
  await app.touch([{ id: 1, actions: [{ type: 'down', target: 'id:bar', position: middle }] }])
  await app.waitFor('text:离正中 5')
  await app.touch([{ id: 1, actions: [{ type: 'move', position: { x: 172, y: 22 } }] }])
  await app.waitFor('text:离正中 5', { state: 'gone' })
  await app.touch([{ id: 1, actions: [{ type: 'move', position: middle }] }])
  await app.wait(150)
  expect([names(app), app.shows('id:bar-mark-a-lit')]).toEqual([[], false])
  await app.touch([{ id: 1, actions: [{ type: 'up' }] }])
  await app.wait(150)
  expect(names(app)).toEqual([])
  expect(log(app)).not.toContain('按')
})

test('手机按在相距 16 的两个标记之间：名字写的和松手跳到的是同一个，手指挪过中点就换', async () => {
  const marks = [off('a', -7), off('b', 9)]
  const at = (x: number) => ({ x: 162 + x, y: 22 })
  for (const [from, to, first, then, hit] of [[0, 4, '离正中 -7', '离正中 9', '按b'], [3, -3, '离正中 9', '离正中 -7', '按a']] as const) {
    const app = await bar('ios', { marks })
    await app.touch([{ id: 1, actions: [{ type: 'down', target: 'id:bar', position: at(from) }] }])
    await app.waitFor(`text:${first}`)
    expect(names(app)).toEqual([first])
    await app.touch([{ id: 1, actions: [{ type: 'move', position: at(to) }] }])
    await app.waitFor(`text:${then}`)
    expect(names(app)).toEqual([then])
    await app.touch([{ id: 1, actions: [{ type: 'up' }] }])
    await app.waitUntil(() => log(app) !== '-')
    expect(log(app)).toBe(hit)
  }
})

test('手机上按住被系统打断（外层跟着手指滚起来了）：名字收起，不跳，值没变过', async () => {
  const app = await bar('ios', { value: 50, marks: [off('a', 5)] })
  await app.touch([{ id: 1, actions: [{ type: 'down', target: 'label:录音进度', position: { x: 12, y: 12 } }, { type: 'move', position: { x: 16, y: 12 } }] }])
  await app.waitFor('text:离正中 5')
  await app.touch([{ id: 1, actions: [{ type: 'cancel' }] }])
  await app.waitFor('text:离正中 5', { state: 'gone' })
  await app.wait(100)
  expect([log(app), app.texts('id:value')[0]]).toEqual(['-', '50'])
})

test('手机上按住两头的标记：名字整个留在屏幕里', async () => {
  const label = '没说明收费标准就让客户确认，00:00'
  for (const value of [0, 100]) {
    const app = await bar('ios', { marks: [{ key: 'a', value, label }], edge: true })
    const screen = app.layout('id:bar')!.width
    await app.touch([{ id: 1, actions: [{ type: 'down', target: 'id:bar', position: { x: value ? screen - 12 : 12, y: 22 } }] }])
    await app.waitFor(`text:${label}`)
    await app.wait(200)
    // 气泡左右内边距 8
    const name = app.layout(`text:${label}`)!
    expect(name.x - 8).toBeGreaterThanOrEqual(4)
    expect(name.x + name.width + 8).toBeLessThanOrEqual(screen - 4)
  }
})

test('名字写出来以后，读屏还是只念标记自己那一遍', async () => {
  const read = (app: App) => app.accessibility()!.children.filter((node) => node.label === '离正中 5').map((node) => node.role)
  const phone = await bar('ios', { marks: [off('a', 5)] })
  await phone.touch([{ id: 1, actions: [{ type: 'down', target: 'id:bar' }] }])
  const mac = await bar('macos', { marks: [off('a', 5)] })
  await mac.hover('id:bar')
  for (const app of [phone, mac]) {
    await app.waitFor('text:离正中 5')
    await app.wait(200)
    expect(read(app)).toEqual(['button'])
  }
})

test('按了不会跳的标记，指着没有变化：离得远、滑条禁用、没有接任何回调', async () => {
  for (const params of [{ marks: [off('a', 14)] }, { marks: [off('a', 0)], disabled: true }, { marks: [off('a', 0)], still: true }]) {
    const app = await bar('macos', params)
    await app.hover('id:bar')
    await app.wait(200)
    expect([app.shows('id:bar-mark-a-lit'), names(app)]).toEqual([false, []])
  }
})

test('按过标记以后，键盘和拖动照常报改完了', async () => {
  const app = await bar('macos', { value: 50 })
  await app.drag('id:bar', { x: 0, y: 0 })
  await app.waitUntil(() => log(app) === '按a')
  await app.keyboard.press('tab')
  await app.keyboard.press('right')
  // 焦点走开时一定已经报过
  await app.keyboard.press('tab')
  await app.waitUntil(() => log(app) === '按a 到51')
  await app.drag('label:录音进度', { x: 60, y: 0 })
  await app.waitUntil(() => log(app) === '按a 到51 到71')
})

const keys = async (app: App, ...all: string[]) => {
  for (const key of all) {
    await app.keyboard.press(key)
    await app.wait(40)
  }
}

test('滑条聚焦时按 ⌥← / ⌥→ 跳到上一个、下一个标记，和按标记一样；到头了不动，方向键照常走一步', async () => {
  const app = await bar('macos')
  await keys(app, 'tab', 'alt+left')
  expect(log(app)).toBe('-')
  await keys(app, 'alt+right')
  expect([log(app), app.texts('id:value')[0]]).toEqual(['按a', '50.4'])
  await keys(app, 'alt+right', 'alt+right')
  expect([log(app), app.texts('id:value')[0]]).toEqual(['按a 按b', '80'])
  await keys(app, 'alt+left', 'alt+left')
  expect([log(app), app.texts('id:value')[0]]).toEqual(['按a 按b 按a', '50.4'])
  // 用方向键走开以后，按现在的位置找。「改完了」在松开按键时报，焦点走开时一定已经报过
  await keys(app, 'home', 'tab', 'shift+tab', 'alt+right', 'right', 'tab')
  expect(log(app)).toBe('按a 按b 按a 到0 按a 到51')
})

// 录音条按了标记会提前 2 秒开播：标记在 30，停在 28
test('⌥← / ⌥→ 逐个走完挨在一起、叠在一起的标记，不因为提前开播来回跳同一个；从别处跳开后，按新的位置找（2.14 ②）', async () => {
  const marks = [20, 30, 31, 31, 60].map((value, index) => ({ key: `${index}`, value, label: `第 ${index} 处` }))
  const app = await bar('macos', { player: true, marks, value: 25 })
  await keys(app, 'tab', 'alt+right', 'alt+right', 'alt+right', 'alt+right', 'alt+right')
  expect(log(app)).toBe('跳28 跳29 跳29 跳58')
  await keys(app, 'alt+left', 'alt+left', 'alt+left', 'alt+left', 'alt+left')
  expect(log(app)).toBe('跳28 跳29 跳29 跳58 跳29 跳29 跳28 跳18')
  await keys(app, 'alt+right', 'alt+right', 'f2', 'alt+right')
  expect(log(app)).toBe('跳28 跳29 跳29 跳58 跳29 跳29 跳28 跳18 跳28 跳29 跳18')
})

test('⌥← / ⌥→：刚跳完就从别处跳开，马上按新的位置找；跨段加载时位置先退回段首再到位，不算跳开', async () => {
  const marks = [20, 40, 60].map((value) => ({ key: `${value}`, value, label: `第 ${value} 秒` }))
  // 录音条的接法会提前 2 秒开播，普通接法正好停在标记上，两种都要对
  for (const [params, there, next] of [[{ player: true }, '跳58', '跳18'], [{}, '按60', '按20']] as const) {
    const app = await bar('macos', { ...params, marks, value: 50 })
    await keys(app, 'tab', 'alt+right')
    expect(log(app)).toBe(there)
    // 60 后面没有标记，5 前面也没有
    await keys(app, 'f2', 'alt+left')
    expect(log(app)).toBe(there)
    await keys(app, 'alt+right')
    expect(log(app)).toBe(`${there} ${next}`)
  }
  const far = await bar('macos', { player: true, marks, value: 30 })
  await keys(far, 'tab', 'alt+right', 'f3')
  await far.waitUntil(() => far.texts('id:value')[0] === '38')
  await keys(far, 'alt+right')
  expect(log(far)).toBe('跳38 跳58')
})

// 跳转要等一下才改值的接法：标记在 20，值 100 毫秒以后才到 18
test('⌥← / ⌥→：值晚一点才到，也按到了以后的位置找', async () => {
  const marks = [8, 20, 30, 40].map((value) => ({ key: `${value}`, value, label: `第 ${value} 秒` }))
  const at = (app: App, value: number) => app.waitUntil(() => app.texts('id:value')[0] === `${value}`)
  // 到了 6，再从别处跳到 5：前面最近的又是 8
  const near = await bar('macos', { slow: true, marks, value: 2 })
  await keys(near, 'tab', 'alt+right')
  await at(near, 6)
  await keys(near, 'f4')
  await at(near, 4)
  await keys(near, 'alt+right')
  expect(log(near)).toBe('按8 按8')
  // 还没到就接着按，从会到的那个往前数；都到了再往回走
  const back = await bar('macos', { slow: true, marks, value: 50 })
  await keys(back, 'tab', 'alt+left', 'alt+left')
  expect(log(back)).toBe('按40 按30')
  await at(back, 28)
  await keys(back, 'alt+right')
  expect(log(back)).toBe('按40 按30 按40')
})

// 调用方没有按说好的改值时，也不能跳过几个、往回跳
test('⌥← / ⌥→：已经停在标记上又按了它一次，值没变；接着从别处跳开，按新的位置找', async () => {
  const marks = [20, 30, 40].map((value) => ({ key: `${value}`, value, label: `第 ${value} 秒` }))
  const app = await bar('macos', { player: true, marks, value: 25 })
  await app.press('id:bar-mark-30')
  await app.press('id:bar-mark-30')
  expect(log(app)).toBe('跳28 跳28')
  // 按完再 Tab 进来：真窗口里用鼠标按过滑条，焦点就不在它上面了（FINDINGS 478）
  await keys(app, 'tab', 'f2', 'alt+right')
  expect(log(app)).toBe('跳28 跳28 跳18')
})

test('⌥← / ⌥→：按了没跳成，接着播远了，按现在的位置找，不往回跳', async () => {
  const marks = [40, 60, 80].map((value) => ({ key: `${value}`, value, label: `第 ${value} 秒` }))
  const app = await bar('macos', { stuck: true, marks, value: 50 })
  await keys(app, 'tab', 'alt+left', 'f5', 'f5', 'alt+right')
  expect(log(app)).toBe('按40 按80')
})

test('⌥←：往回跳晚一点才到、落在标记后面，再播几秒，⌥← 先回到这个标记', async () => {
  const marks = [20, 40].map((value) => ({ key: `${value}`, value, label: `第 ${value} 秒` }))
  const app = await bar('macos', { slow: true, after: 2, marks, value: 60 })
  await keys(app, 'tab', 'alt+left')
  await app.waitUntil(() => app.texts('id:value')[0] === '42')
  await keys(app, 'f5', 'alt+left')
  expect(log(app)).toBe('按40 按40')
})

test('按住标记滑开取消以后，⌥→ 还从原来停着的那个标记往后找', async () => {
  const marks = [30, 31, 60].map((value) => ({ key: `${value}`, value, label: `第 ${value} 秒` }))
  const app = await bar('macos', { player: true, marks, value: 25 })
  await keys(app, 'tab', 'alt+right')
  await app.dragAndHold('label:录音进度', { x: 3, y: 40 })
  await app.drop()
  await app.wait(120)
  expect(log(app)).toBe('跳28')
  await keys(app, 'alt+right')
  expect(log(app)).toBe('跳28 跳29')
})

test('⌥← / ⌥→：没给 onMarkPress 就报改完了；停用、没有标记时没有反应', async () => {
  const plain = await bar('macos', { plain: true })
  await keys(plain, 'tab', 'alt+right')
  expect([log(plain), plain.texts('id:value')[0]]).toEqual(['到50.4', '50.4'])
  for (const params of [{ disabled: true }, { late: true }, { bare: true }]) {
    const app = await bar('macos', params)
    await keys(app, 'tab', 'alt+right', 'alt+left')
    expect([log(app), app.texts('id:value')[0]]).toEqual(['-', '10'])
  }
})

test('标记叠在一起：按下去算最近的，一样近算严重的；读屏每个都念得到（2.14 ④）', async () => {
  const app = await bar('macos', { marks: [{ key: 'red', value: 51, tone: 'destructive', label: '红' }, { key: 'plain', value: 51, label: '灰' }, { key: 'near', value: 50, tone: 'warning', label: '橙' }] })
  await app.drag('id:bar', { x: 0, y: 0 })
  await app.waitUntil(() => log(app) === '按near')
  for (const [key, name] of [['red', '红'], ['plain', '灰'], ['near', '橙']]) expect(app.accessibility(`id:bar-mark-${key}`)?.name).toBe(name)
  const same = await bar('macos', { marks: [{ key: 'red', value: 50, tone: 'destructive', label: '红' }, { key: 'plain', value: 50, label: '灰' }] })
  await same.drag('id:bar', { x: 0, y: 0 })
  await same.waitUntil(() => log(same) === '按red')
})

test('标记完全重叠、又一样严重：指着写的、按下去跳的，每次都是传进来的最后一个（2.14 ④）', async () => {
  const same = (keys: string[]) => keys.map((key) => ({ key, value: 50, tone: 'warning', label: `离正中 ${key}` }))
  for (const [order, last] of [[['a', 'b', 'c'], 'c'], [['c', 'b', 'a'], 'a']] as const) {
    const app = await bar('macos', { marks: same([...order]) })
    await app.hover('id:bar')
    await app.waitFor(`text:离正中 ${last}`)
    expect(names(app)).toEqual([`离正中 ${last}`])
    await app.drag('id:bar', { x: 0, y: 0 })
    await app.waitUntil(() => log(app) === `按${last}`)
    await app.drag('id:bar', { x: 0, y: 0 })
    await app.waitUntil(() => log(app) === `按${last} 按${last}`)
  }
})

test('轻重不同的标记高矮也不同：灰度下看得出哪个更严重', async () => {
  const app = await bar('macos', { marks: [{ key: 'plain', value: 30, label: '灰' }, { key: 'warn', value: 60, tone: 'warning', label: '橙' }, { key: 'red', value: 80, tone: 'destructive', label: '红' }] })
  const box = (key: string) => app.layout(`id:bar-mark-${key}`)!
  expect(box('warn').height - box('plain').height).toBeGreaterThanOrEqual(4)
  expect(box('red').height - box('warn').height).toBeGreaterThanOrEqual(4)
  for (const key of ['warn', 'red']) expect(box(key).y + box(key).height / 2).toBe(box('plain').y + box('plain').height / 2)
})

test('标记晚一点才来：先给空数组，来了就能按；读屏激活标记也一样', async () => {
  const app = await bar('macos', { late: true })
  expect(app.shows('id:bar-mark-b')).toBe(false)
  await app.press('id:load')
  await app.waitFor('id:bar-mark-b')
  await app.press('id:bar-mark-b')
  await app.waitUntil(() => log(app) === '按b')
  expect(app.texts('id:value')).toEqual(['80'])
})

// 无头运行能越过 pointerEvents 直接按到标记上，松手和标记自己的 onPress 谁先到不一定
test('直接按标记本身，每按一次只跳一次', async () => {
  const marks = [{ key: 'a', value: 30, label: '甲' }, { key: 'b', value: 60, label: '乙' }, { key: 'c', value: 90, label: '丙' }]
  const app = await bar('macos', { player: true, marks })
  const jumps: string[] = []
  for (const at of [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1]) {
    await app.press(`id:bar-mark-${marks[at]!.key}`)
    jumps.push(`跳${marks[at]!.value - 2}`)
    await app.wait(120)
    expect(log(app)).toBe(jumps.join(' '))
  }
})

test('滑条禁用时标记也按不动', async () => {
  const app = await bar('macos', { disabled: true })
  await app.drag('id:bar', { x: 0, y: 0 }).catch(() => {})
  await app.press('id:bar-mark-b').catch(() => {})
  await app.wait(200)
  expect(log(app)).toBe('-')
})

for (const platform of ['macos', 'ios'] as const) {
  test(`${platform}：两头的标记和把手停在那里时的中心对齐，不伸出轨道`, async () => {
    const app = await bar(platform, { value: 50, marks: [{ key: 'start', value: 0, label: '开头' }, { key: 'end', value: 120, label: '超出范围' }] })
    const knob = app.layout('label:录音进度')!.width
    const track = app.layout('id:bar')!
    const center = (key: string) => { const box = app.layout(`id:bar-mark-${key}`)!; return box.x + box.width / 2 - track.x }
    expect(Math.abs(center('start') - knob / 2)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(center('end') - (track.width - knob / 2))).toBeLessThanOrEqual(0.5)
  })
}

test('文档的「标记」示例：按标记、点清单里的一行、拖动松手，播放位置都跳过去（2.14 ①）', async () => {
  const app = await openPage('slider')
  const playing = () => app.texts('id:slider-marks-playing')[0]
  await app.waitFor('id:slider-marks-mark-speed')
  expect(playing()).toBe('播放位置 0:12')
  await app.press('id:slider-marks-mark-speed')
  await app.waitUntil(() => playing() === '播放位置 1:36')
  for (const [key, at] of [['identity', '0:38'], ['fee', '2:21'], ['speed', '1:36']]) {
    await app.press(`id:slider-marks-row-${key}`)
    await app.waitUntil(() => playing() === `播放位置 ${at}`)
  }
  await app.scroll('id:gallery-scroll', app.layout('id:slider-marks')!.y - 200)
  await app.drag('label:质检录音', { x: -60, y: 0 })
  await app.waitUntil(() => playing() !== '播放位置 1:36')
  // 把手和播放位置是同一刻，没有停在半路
  await app.wait(150)
  expect(app.texts()).toContain(`${playing()!.replace('播放位置 ', '')} / 3:05`)
})
