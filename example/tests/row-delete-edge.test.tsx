// covers: Button, RowActionsCell, SelectionBar
import { expect, open, test } from './app'
import type { App } from 'nsh/test'
import { MODES, SKINS, apart, contrast, over, parse } from './color'

// 行尾、批量操作的「删除」（组件标准 3.28）：平常只有红字，停上去才铺 10% 的红底，之后底不再加深，按下和确认框开着靠一圈红边。
// 按住时的样子测试里读不到（FINDINGS 476），这里用「开着」代替：标准定了两态一样
const FIXTURE = './fixtures/row-delete-edge.tsx'
/** 按钮会压着的底，从下往上叠。表格自己铺 background，放进卡片里，行也是压在它上面 */
const GROUNDS = {
  '窗口底': ['background'],
  '指针停着的行': ['background', 'hover-tint'],
  '打开着的行': ['background', 'selected-tint'],
  '键盘走到的行': ['background', 'danger-action-current'],
  '卡片': ['card'],
  '卡片里指针停着的行': ['card', 'hover-tint'],
  '浮层': ['popover'],
}
/** 屏幕上量到的颜色，写成 color.ts 认得的样子 */
const painted = (hex = '#00000000') => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')},${parseInt(hex.slice(7) || 'ff', 16) / 255})`
const look = (app: App, id: string) => ({
  fill: painted(app.viewStyle(`id:${id}`)!.backgroundColor ?? undefined),
  edge: painted(app.viewStyle(`id:${id}-edge`)!.borderColors![0]),
  ink: painted(app.spanStyle(`id:${id} >> text:删除`)!.color!),
})
const alpha = (app: App, id: string) => Number((parse(look(app, id).edge)[3]).toFixed(2))

test('七种位置、十二组颜色：每一态的红字都到 4.5，停上去、开着都看得出变化（3.28、3.2、3.3、3.5）', async () => {
  const app = await open(FIXTURE, { platform: 'macos', width: 400, height: 360, colorScheme: 'light' })
  const wrong: string[] = []
  let groups = 0
  for (const skin of Object.keys(SKINS)) {
    await app.waitFor(`text:${skin}`)
    for (const mode of MODES) {
      groups++
      await app.setColorScheme(mode)
      await app.hover('id:skin')
      const rest = look(app, 'xs')
      const opened = look(app, 'xs-open')
      await app.hover('id:xs')
      const hovered = look(app, 'xs')
      if (parse(rest.fill)[3] !== 0 || Number(parse(hovered.fill)[3].toFixed(2)) !== 0.1) wrong.push(`${skin} ${mode} 底 ${rest.fill} → ${hovered.fill}`)
      const colors = SKINS[skin][mode]
      // 显式 pressed 是打开态。真实按下到松开另用指针在真窗取样。
      const soft = (id: string) => {
        const fill = parse(painted(app.viewStyle(`id:${id}`)!.backgroundColor ?? undefined))
        const ink = parse(painted(app.spanStyle(`id:${id} >> text:删除`)!.color!))
        return [Number(fill[3].toFixed(2)), ...fill.slice(0, 3), ...ink]
      }
      const want = (opacity: number, name: string) => [opacity, ...parse(colors['danger-action']).slice(0, 3), ...parse(colors[name])]
      const normal = want(0.1, 'danger-action-text')
      expect(soft('xs-flat')).toEqual(normal)
      expect(soft('xs-flat-open')).toEqual(want(mode === 'dark' ? 0.28 : 0.2, 'danger-action-deep'))
      await app.hover('id:xs-flat')
      expect(soft('xs-flat')).toEqual(want(mode === 'dark' ? 0.18 : 0.15, 'danger-action-deep'))
      if (mode === 'dark') {
        const fill = (id: string) => painted(app.viewStyle(`id:${id}`)!.backgroundColor ?? undefined)
        for (const place of ['background', 'card', 'popover']) {
          const ground = parse(colors[place])
          const held = over(fill('xs-flat-open'), ground)
          const gap = apart(over(fill('xs-flat'), ground), held)
          const ratio = contrast(parse(colors['danger-action-deep']), held)
          if (gap < 0.025 || ratio < 4.5) wrong.push(`${skin} ${place} 打开和悬停差 ${gap}，字 ${ratio}`)
        }
      }
      await app.hover('id:skin')
      expect(soft('xs-flat')).toEqual(normal)
      for (const [place, layers] of Object.entries(GROUNDS)) {
        const ground = layers.slice(1).reduce((under, token) => over(colors[token], under), parse(colors[layers[0]]))
        const seen = (one: typeof rest) => ({ text: contrast(parse(one.ink), over(one.fill, ground)), edge: over(one.edge, over(one.fill, ground)) })
        const states = { 平常: seen(rest), 停上去: seen(hovered), 开着: seen(opened) }
        for (const [name, one] of Object.entries(states)) if (one.text < 4.5) wrong.push(`${skin} ${mode} ${place} ${name} 字 ${one.text.toFixed(2)}`)
        const steps: [string, number, number][] = [
          ['停上去和平常', apart(states.停上去.edge, states.平常.edge), 0.025],
          ['开着和停上去', apart(states.开着.edge, states.停上去.edge), 0.015],
          ['开着和平常', apart(states.开着.edge, states.平常.edge), 0.025],
        ]
        for (const [name, gap, least] of steps) if (gap < least) wrong.push(`${skin} ${mode} ${place} ${name} 差 ${gap.toFixed(4)}`)
      }
    }
    await app.press('id:next')
  }
  expect(groups).toBe(12)
  expect(wrong).toEqual([])
})

test('停上去、开着，按钮和字都不动，也和没有边的浅红按钮一样大', async () => {
  const app = await open(FIXTURE, { platform: 'macos', width: 400, height: 360 })
  await app.waitFor('id:xs')
  for (const size of ['xs', 'sm']) {
    const box = () => [app.layout(`id:${size}`), app.layout(`id:${size}-label`)]
    const rest = box()
    await app.hover(`id:${size}`)
    expect(alpha(app, size)).toBe(0.25)
    expect(box()).toEqual(rest)
    for (const other of [`${size}-open`, `${size}-flat`]) {
      const { width, height } = app.layout(`id:${other}`)!
      expect([other, width, height]).toEqual([other, rest[0]!.width, rest[0]!.height])
    }
  }
})

test('深色危险次按钮打开确认后保持高亮，内边不移动按钮和文字，Esc 后可用原焦点再次打开', async () => {
  const app = await open(FIXTURE, { platform: 'macos', width: 400, height: 360, colorScheme: 'dark' })
  await app.waitFor('id:trigger')
  await app.hover('id:skin')
  const box = () => [app.layout('id:trigger'), app.layout('id:trigger-label'), app.layout('id:next')]
  const opacity = (id: string) => Number(parse(painted(app.viewStyle(`id:${id}`)!.backgroundColor ?? undefined))[3].toFixed(2))
  const rest = box()
  await app.keyboard.press('tab')
  for (const key of ['space', 'enter'] as const) {
    await app.keyboard.press(key)
    await app.waitFor('id:confirm-confirm')
    expect(app.accessibility('id:trigger')?.pressed).toBe('true')
    expect([opacity('trigger'), opacity('confirm-confirm')]).toEqual([0.28, 0.1])
    expect(box()).toEqual(rest)
    await app.keyboard.press('escape')
    await app.waitFor('id:confirm-confirm', { state: 'gone' })
    expect(app.accessibility('id:trigger')?.pressed).toBe('false')
    expect(opacity('trigger')).toBe(0.1)
    expect(box()).toEqual(rest)
  }
})

test('禁用、提交中，停上去没有边', async () => {
  const app = await open(FIXTURE, { platform: 'macos', width: 400, height: 360 })
  await app.waitFor('id:off')
  for (const id of ['off', 'busy']) {
    await app.hover(`id:${id}`)
    expect([id, alpha(app, id)]).toEqual([id, 0])
  }
})

test('手机：平常没有底也没有边，开着都有', async () => {
  const app = await open(FIXTURE, { platform: 'ios' })
  await app.waitFor('id:sm')
  expect([alpha(app, 'sm'), alpha(app, 'sm-open')]).toEqual([0, 0.45])
  expect([parse(look(app, 'sm').fill)[3], Number(parse(look(app, 'sm-open').fill)[3].toFixed(2))]).toEqual([0, 0.1])
  await app.setColorScheme('dark')
  expect(Number(parse(painted(app.viewStyle('id:sm-flat-open')!.backgroundColor ?? undefined))[3].toFixed(2))).toBe(0.2)
})

test('表格行尾和批量栏的删除：平常没有底，确认气泡开着时有底有边，收起边就没了', async () => {
  const app = await open('./fixtures/row-confirm.tsx', { platform: 'macos', width: 900, height: 700 })
  await app.waitFor('id:table-select-0')
  await app.press('id:table-select-0')
  await app.waitFor('id:record-batch-remove')
  const tint = () => Number(parse(look(app, 'record-batch-remove').fill)[3].toFixed(2))
  expect([tint(), alpha(app, 'record-batch-remove')]).toEqual([0, 0])
  await app.press('id:record-batch-remove')
  await app.waitFor('id:row-confirm')
  expect([tint(), alpha(app, 'record-batch-remove')]).toEqual([0.1, 0.45])
  await app.keyboard.press('escape')
  await app.waitUntil(() => alpha(app, 'record-batch-remove') !== 0.45)
})
