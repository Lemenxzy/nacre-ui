// covers: Button, FilterChip, Tag
import { expect, open, test } from './app'
import type { App } from 'nsh/test'
import { MODES, SKINS, apart, contrast, over, parse } from './color'
import type { RGBA, Vars } from './color'

// 行尾的主色文字按钮、生效的筛选芯片、三种标签：六套皮肤浅深，字压在会出现的底上都到 4.5。
// 按住时的样子测试里读不到（FINDINGS 476），用「开着」代替
const FIXTURE = './fixtures/brand-marks.tsx'
const GROUNDS = {
  '内容底': ['background'],
  '指针停着的行': ['background', 'hover-tint'],
  '打开着的行': ['background', 'selected-tint'],
  '主列表打开着的行': ['background', 'row-selected'],
  '键盘走到的行': ['background', 'menu-current'],
}
const TINTED = ['success', 'warning', 'destructive', 'info'] as const
const fixture = (platform: 'macos' | 'ios' = 'macos') => open(FIXTURE, { platform, ...(platform === 'macos' ? { width: 700, height: 420 } : {}), colorScheme: 'light' })
const painted = (hex = '#00000000') => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')},${parseInt(hex.slice(7) || 'ff', 16) / 255})`
const fill = (app: App, id: string) => painted(app.viewStyle(`id:${id}`)!.backgroundColor ?? undefined)
const ink = (app: App, id: string, text: string) => painted(app.spanStyle(`id:${id} >> text:${text}`)!.color)
const edge = (app: App, id: string) => painted(app.viewStyle(`id:${id}-edge`)!.borderColors![0])
const alpha = (value: string) => Number(parse(value)[3].toFixed(2))
const laid = (colors: Vars, layers: string[]) => layers.slice(1).reduce((under, token) => over(colors[token], under), parse(colors[layers[0]]))
const wash = (color: string, share: number, ground: RGBA) => { const [r, g, b] = parse(color); return over(`rgba(${r},${g},${b},${share})`, ground) }

test('六套皮肤浅深：行操作、生效的筛选、三种标签的字都到 4.5，停上去和开着看得出变化', async () => {
  const app = await fixture()
  const wrong: string[] = []
  let groups = 0
  for (const skin of Object.keys(SKINS)) {
    await app.waitFor(`text:${skin}`)
    for (const mode of MODES) {
      groups++
      await app.setColorScheme(mode)
      await app.hover('id:skin')
      const colors = SKINS[skin][mode]
      const read = (what: string, value: number) => {
        if (value < 4.5) wrong.push(`${what} ${skin} ${mode} ${value.toFixed(2)}`)
      }
      const look = (id: string) => ({ fill: fill(app, id), edge: edge(app, id), ink: ink(app, id, '编辑') })
      const [rest, opened] = [look('ink'), look('ink-open')]
      await app.hover('id:ink')
      const hovered = look('ink')
      if (alpha(rest.fill) !== 0 || alpha(hovered.fill) !== 0.1) wrong.push(`${skin} ${mode} 行操作的底 ${rest.fill} → ${hovered.fill}`)
      const chip = { fill: fill(app, 'chip-on'), ink: ink(app, 'chip-on', '开户') }
      read('筛选', contrast(parse(chip.ink), over(chip.fill, parse(colors.background))))
      for (const [place, layers] of Object.entries(GROUNDS)) {
        const ground = laid(colors, layers)
        const edged = (one: typeof rest) => over(one.edge, over(one.fill, ground))
        for (const one of [rest, hovered, opened]) read('行操作', contrast(parse(one.ink), over(one.fill, ground)))
        if (apart(edged(hovered), edged(rest)) < 0.025) wrong.push(`${skin} ${mode} ${place} 停上去和平常 ${apart(edged(hovered), edged(rest)).toFixed(4)}`)
        if (apart(edged(opened), edged(hovered)) < 0.015) wrong.push(`${skin} ${mode} ${place} 开着和停上去 ${apart(edged(opened), edged(hovered)).toFixed(4)}`)
        for (const variant of ['status', 'level'] as const) for (const tone of TINTED) {
          const under = mode === 'dark' ? parse(colors.background) : ground
          read(`标签`, contrast(parse(ink(app, `${variant}-${tone}`, '标签')), wash(colors[tone], mode === 'dark' ? 0.14 : 0.1, under)))
        }
        for (const id of ['status-neutral', 'status-quiet', 'level-neutral', 'level-quiet', 'category-neutral', 'status-brand', 'level-brand']) read('标签', contrast(parse(ink(app, id, '标签')), over(fill(app, id), ground)))
      }
    }
    await app.press('id:next')
  }
  expect(groups).toBe(12)
  expect(wrong).toEqual([])
})

test('行操作的主色字：禁用没有边，破坏性的仍是红字，尺寸和普通 ghost 一样', async () => {
  const app = await fixture()
  await app.waitFor('id:ink')
  expect(alpha(edge(app, 'ink'))).toBe(0)
  await app.hover('id:ink-off')
  expect([alpha(edge(app, 'ink-off')), alpha(fill(app, 'ink-off'))]).toEqual([0, 0])
  expect(app.accessibility('id:ink')?.role).toBe('button')
  expect(ink(app, 'ink-danger', '编辑')).toBe(painted(SKINS.olo.light['danger-action-text'] + 'ff'))
  expect(SKINS.olo.light['destructive-text']).toBe('#a52b3a')
  await app.setColorScheme('dark')
  expect(ink(app, 'ink-danger', '编辑')).toBe(painted(SKINS.olo.dark['danger-action-deep'] + 'ff'))
  const size = (id: string) => { const { width, height } = app.layout(`id:${id}`)!; return [width, height] }
  for (const id of ['ink-open', 'ink-off', 'ink-danger']) expect([id, size(id)]).toEqual([id, size('plain')])
})

test('手机：行操作的主色字平常没有底和边，开着都有', async () => {
  const app = await fixture('ios')
  await app.waitFor('id:ink')
  expect([alpha(fill(app, 'ink')), alpha(edge(app, 'ink'))]).toEqual([0, 0])
  expect([alpha(fill(app, 'ink-open')), alpha(edge(app, 'ink-open'))]).toEqual([0.1, 0.45])
})

test('筛选芯片：有值时换主色的底、边和字，条件名常规、值半粗；没有值时不变', async () => {
  const app = await fixture()
  await app.waitFor('id:chip-on')
  const colors = SKINS.olo.light
  expect(fill(app, 'chip-on')).toBe(painted(colors['brand-subtle'] + 'ff'))
  expect(ink(app, 'chip-on', '开户')).toBe(painted(colors['brand-text-selected'] + 'ff'))
  expect(app.spanStyle('id:chip-on >> text:开户')!.fontWeight).toBe(600)
  expect(fill(app, 'chip-off')).not.toBe(fill(app, 'chip-on'))
})

test('标签：状态整圆，等级和分类圆角 6；分类不分色调；三种一样高', async () => {
  const app = await fixture()
  await app.waitFor('id:status-success')
  const corner = (id: string) => app.viewStyle(`id:${id}`)!.cornerRadii?.[0] ?? 0
  const height = (id: string) => app.layout(`id:${id}`)!.height
  expect(corner('status-neutral')).toBeGreaterThanOrEqual(height('status-neutral') / 2)
  expect([corner('level-neutral'), corner('category-neutral')]).toEqual([6, 6])
  expect(ink(app, 'category-destructive', '标签')).toBe(ink(app, 'category-neutral', '标签'))
  expect(new Set(['status', 'level', 'category'].map((variant) => height(`${variant}-success`))).size).toBe(1)
})
