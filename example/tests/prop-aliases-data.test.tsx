// covers: ColumnSettingsButton, SortMenu, Pager, Progress, RatioBar, SegmentBar, BarList, ChartLegend, StatCard, StatCardGroup, StatStrip, SectionHeader, ListRow, IconBadge, TouchGroup, TouchRow
// 数据展示、筛选、表格类组件按组件标准 §1 改名：新名生效，弃用的旧名仍兼容且效果相同
import { expect, open, test } from 'nsh/test'

const openCase = (kind: string) => open('./fixtures/prop-aliases-data.tsx', { platform: 'macos', colorScheme: 'light', width: 900, height: 640, storage: { case: kind } })

test('列设置：只有图标、行高、开合，新旧写法一样起作用', async () => {
  const app = await openCase('table')
  for (const [side, label] of [['new', '新'], ['old', '旧']] as const) {
    const button = `id:columns-${side} >> id:column-settings`
    await app.waitFor(button)
    expect(app.accessibility(button)?.label).toBe('列')
    expect(app.layout(button)!.width).toBe(24)
    await app.press(button)
    await app.waitFor('id:column-settings-density')
    expect(app.texts('id:open').join('')).toContain(`${label}开`)
    await app.press('id:column-settings-density-compact')
    await app.waitFor(`text:${label}行高 compact`)
    await app.press('id:column-settings-save')
    await app.waitFor('id:column-settings-panel', { state: 'gone' })
    expect(app.texts('id:open').join('')).toContain(`${label}关`)
  }
})

test('排序菜单、分页条：compact 和新的 variant 摆出来一样', async () => {
  const app = await openCase('table')
  await app.waitFor('id:sort-new-trigger')
  for (const id of ['sort-new-trigger', 'sort-old-trigger']) {
    expect(app.layout(`id:${id}`)!.width).toBe(28)
    expect(app.accessibility(`id:${id}`)?.label).toBe('排序字段')
  }
  for (const id of ['pager-new', 'pager-old']) {
    expect(app.shows(`id:${id}-pagination`)).toBe(true)
    expect(app.shows(`id:${id}-total`)).toBe(false)
  }
})

test('图表：旧的颜色名、label 和新写法读出来、画出来都一样', async () => {
  const app = await openCase('chart')
  await app.waitFor('id:ratio-new')
  for (const id of ['ratio', 'progress', 'segments']) {
    const names = ['new', 'old'].map((side) => app.accessibility(`id:${id}-${side}`)?.label ?? app.accessibility(`id:${id}-${side}`)?.children?.[0]?.label)
    expect(names[0]).toBeTruthy()
    expect(names[1]).toBe(names[0])
  }
  const color = (id: string) => app.viewStyle(`id:${id}`)!.backgroundColor
  const seen = new Set<string>()
  for (const id of ['segment-soft-bar', 'segment-muted-bar', 'segment-series-bar']) {
    const pair = [id.replace(/(-bar)?$/, '-new$1'), id.replace(/(-bar)?$/, '-old$1')].map(color)
    expect(pair[0]).toBeTruthy()
    expect(pair[1]).toBe(pair[0])
    seen.add(pair[0]!)
  }
  // 三种颜色是真的不一样，不是都没生效
  expect(seen.size).toBeGreaterThanOrEqual(3)
})

test('指标卡：好坏、涨跌、拼接、行内字号，旧写法和新写法画出来一样', async () => {
  const app = await openCase('stat')
  await app.waitFor('id:good-new-trend')
  const pill = (id: string) => app.viewStyle(`id:${id}-trend`)!.backgroundColor
  for (const id of ['good', 'bad', 'rise', 'fall']) expect([id, pill(`${id}-old`)]).toEqual([id, pill(`${id}-new`)])
  // 变好、变差、涨是三种颜色，不是都没生效
  expect(new Set(['good-new', 'bad-new', 'rise-new'].map(pill)).size).toBe(3)
  // 拼成一块：两格紧挨着，不留间距
  for (const side of ['new', 'old']) {
    const a = app.layout(`id:join-${side}-a`)!
    const b = app.layout(`id:join-${side}-b`)!
    expect(Math.abs(b.x - (a.x + a.width))).toBeLessThanOrEqual(1)
  }
  for (const size of ['xs', 'sm']) expect(app.layout(`id:${size}-old`)!.height).toBe(app.layout(`id:${size}-new`)!.height)
  expect(app.layout('id:xs-new')!.height).toBeLessThan(app.layout('id:sm-new')!.height)
})

test('区块标题：size="caption" 和 variant="caption" 一样；两个都给以 variant 为准', async () => {
  const app = await openCase('misc')
  await app.waitFor('id:section-new')
  const level = (id: string) => app.accessibility(`id:${id} >> text:录音`)?.level
  expect([level('section-new'), level('section-old'), level('section-both')]).toEqual([4, 4, 3])
  expect(app.layout('id:section-old')!.height).toBe(app.layout('id:section-new')!.height)
})

test('空态：只有一行字的样子、重试行的进行中，旧写法和新写法一样，两个都给时以新名为准', async () => {
  const app = await openCase('misc')
  await app.waitFor('id:empty-new')
  const height = (id: string) => app.layout(`id:${id}`)!.height
  expect(height('empty-old')).toBe(height('empty-new'))
  expect(height('empty-both')).toBeGreaterThan(height('empty-new'))
  expect(['row-new', 'row-old', 'row-both'].map((id) => app.accessibility(`id:${id}-retry`)?.busy)).toEqual([true, true, false])
})

test('行尾操作的焦点：旧的 onFocusIn 照样在焦点进来时调，和新的 onFocusChange 都给时只听新的', async () => {
  const app = await openCase('focus')
  await app.waitFor('id:focus-new-view')
  for (const did of ['新名进', '旧名进', '听新名的']) {
    await app.keyboard.press('tab')
    await app.waitUntil(() => app.texts('id:did').join('') === did)
  }
})

test('行操作的确认：旧的 weight 和新的 variant 一样弹居中对话框，两个都给时听 variant 的', async () => {
  const app = await openCase('confirm')
  for (const [key, dialog] of [['new', true], ['old', true], ['both', false]] as const) {
    await app.press(`id:row-${key}`)
    await app.waitFor(`id:${key}-confirm`)
    // 对话框居中，气泡贴着按钮
    const box = app.layout(`id:${key}`)!
    expect([key, Math.abs(box.x + box.width / 2 - 450) < 2]).toEqual([key, dialog])
    await app.press(`id:${key}-cancel`)
    await app.waitFor(`id:${key}`, { state: 'gone' })
  }
})

test('列表：贴边行、图标底座读屏名、通栏分组、行尾说明颜色，旧写法和新写法一样', async () => {
  const app = await openCase('list')
  await app.waitFor('id:flush-new')
  const fill = (id: string) => app.viewStyle(`id:${id}-fill`)!
  const looks = (id: string) => ({ color: fill(id).backgroundColor, radius: fill(id).cornerRadii ?? null })
  expect(looks('flush-old')).toEqual(looks('flush-new'))
  expect(looks('inset').radius).not.toEqual(looks('flush-new').radius)
  for (const id of ['badge-new', 'badge-old', 'badge-both']) expect([id, app.accessibility(`id:${id}`)?.label]).toEqual([id, '已验证'])
  const lists = app.layout('id:lists')!
  for (const id of ['group-new', 'group-old']) expect([id, app.layout(`id:${id}-body`)!.width]).toEqual([id, lists.width])
  expect(app.layout('id:group-inset-body')!.width).toBeLessThan(lists.width)
  const color = (id: string) => app.spanStyle(`id:${id} >> text:已满`).color
  expect(color('detail-old')).toBe(color('detail-new'))
  expect(color('detail-plain')).not.toBe(color('detail-new'))
})
