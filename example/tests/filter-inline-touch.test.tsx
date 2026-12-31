// covers: FilterBar, FilterChip
import type { App } from 'nsh/test'
import { expect, open, test } from './app'
import { windowTest } from './window'

const NAMES = { 'zh-CN': '问题类型', 'zh-HK': '問題類型', en: 'Issue type', 'ja-JP': '問題の種類' }
const VALUES = { 'zh-CN': '入金 +1', 'zh-HK': '入金 +1', en: 'Deposit +1', 'ja-JP': '入金 +1' }
const OPTIONS = { 'zh-CN': '交易', 'zh-HK': '交易', en: 'Trading', 'ja-JP': '取引' }
const WIDTHS = [320, 336, 360, 390, 430]
const tools = ['filter-refresh', 'filter-clear-all', 'filter-export']
const middle = (box: { y: number; height: number }) => box.y + box.height / 2

// 触屏图标按钮和芯片都要按补足 44 后的范围算。清除是芯片内部的操作，另核它与旁边工具的距离。
function checkTargets(app: App, ids: string[]) {
  const bar = app.layout('id:record-filter-bar')!
  const choice = app.layout('id:filter-refresh')!.height - 4
  const hits = ids.map((id) => {
    const box = app.layout(`id:${id}`)!
    const chip = id.startsWith('filter-chip-')
    // 芯片和「更多」只补上下；工具四边都补。芯片换行长高，上下仍按原来单行的高度补。
    const slop = Math.max(0, Math.ceil((44 - (chip ? choice : box.height)) / 2))
    const side = chip || id === 'filter-more' ? 0 : slop
    return { id, x: box.x - side, y: box.y - slop, width: box.width + 2 * side, height: box.height + 2 * slop }
  })
  for (const [at, hit] of hits.entries()) {
    expect([hit.id, hit.x >= bar.x, hit.x + hit.width <= bar.x + bar.width]).toEqual([hit.id, true, true])
    const overlap = hits.slice(at + 1).filter((b) => hit.x < b.x + b.width && b.x < hit.x + hit.width && hit.y < b.y + b.height && b.y < hit.y + hit.height)
    expect([hit.id, overlap.map((b) => b.id)]).toEqual([hit.id, []])
  }
  const last = app.layout('id:filter-export')!
  expect(last.x + last.width).toBeCloseTo(bar.x + bar.width - 12, 0)
}

for (const lang of ['zh-CN', 'zh-HK', 'en', 'ja-JP'] as const) {
  const bar = (params = {}, fontScale = 1, width = 600) => open('./fixtures/filter-inline-touch.tsx', { host: { params: { lang, ...params } }, width, height: 480, fontScale, colorScheme: 'light' })

  test(`平铺筛选（${lang}）：窄屏长值留在芯片内，清除和刷新可分别触发`, async () => {
    const app = await bar()
    const whole = app.layout('id:filter-chip-created-value')!.width
    for (const width of [360, 320, 336, 344, 369, 370, 375, 390, 430]) {
      await app.setViewport(width, 340)
      const chips = app.layout('id:filter-chips')!
      const issue = app.layout('id:filter-chip-issue')!
      const created = app.layout('id:filter-chip-created')!
      for (const id of tools) expect(middle(app.layout(`id:${id}`)!)).toBeCloseTo(middle(issue), 0)
      expect(created.y).toBeGreaterThan(issue.y + issue.height)
      checkTargets(app, [...tools, 'filter-chip-issue', 'filter-chip-created'])
      checkTargets(app, [...tools, 'filter-clear-issue', 'filter-clear-created'])
      for (const key of ['issue', 'created']) {
        const face = app.layout(`id:filter-chip-${key}`)!
        const clear = app.layout(`id:filter-clear-${key}`)!
        const value = app.layout(`id:filter-chip-${key}-value`)!
        expect(value.width).toBeGreaterThan(0)
        expect(face.x + face.width).toBeLessThanOrEqual(chips.x + chips.width)
        expect(value.x + value.width).toBeLessThanOrEqual(clear.x)
        expect(clear.x + clear.width).toBeLessThanOrEqual(face.x + face.width)
      }
      const date = 'id:filter-chip-created-value'
      expect(app.texts(date).join('')).toBe('2026-11-01 – 11-20')
      expect(app.accessibility('id:filter-chip-created')?.label).toContain('2026-11-01 – 2026-11-20')
      if (width >= 360) expect([width, app.layout(date)!.width]).toEqual([width, whole])
    }
    await app.setViewport(360, 340)
    await app.press('id:filter-clear-issue')
    expect(app.shows('id:filter-chip-issue-value')).toBe(false)
    expect(app.shows('id:filter-chip-created-value')).toBe(true)
    await app.press('id:filter-refresh')
    expect(app.shows('id:filter-chip-issue-value')).toBe(true)
  })

  test(`平铺筛选（${lang}）：没有选值时，更多和收起都能按到，工具不会盖住它`, async () => {
    const app = await bar({ folded: true })
    // 外边距和边框共 34，窗口 354 到 370 对应筛选栏 320 到 336。
    for (const width of [320, 336, 354, 357, 360, 363, 366, 370, 390]) {
      await app.setViewport(width, 340)
      for (const expanded of [false, true]) {
        expect([width, app.shows('id:filter-chip-reason')]).toEqual([width, expanded])
        const more = app.layout('id:filter-more')!
        const first = app.layout('id:filter-chip-way')!
        const refresh = app.layout('id:filter-refresh')!
        expect(middle(refresh)).toBeCloseTo(middle(first), 0)
        if (!expanded && !app.shows('id:filter-chip-result') && first.x + first.width + 12 + more.width <= refresh.x - 12) {
          expect(middle(more)).toBeCloseTo(middle(first), 0)
        }
        checkTargets(app, [...tools, 'filter-chip-way', 'filter-more', ...(expanded ? ['filter-chip-reason', 'filter-chip-result'] : [])])
        await app.press('id:filter-more')
      }
      expect(app.shows('id:filter-chip-reason')).toBe(false)
    }
  })

  test(`平铺筛选（${lang}）：放不下才显示名称和选中数，点开能改，放宽恢复原文`, async () => {
    const app = await bar()
    const face = 'id:filter-chip-issue'
    const value = face + '-value'
    expect(app.texts(value).join('')).toBe(VALUES[lang])
    const full = app.layout(face)!.width
    const whole = app.layout(value)!.width
    for (const width of [...WIDTHS, 375, 412, 320]) {
      await app.setViewport(width, 340)
      const chip = app.layout(face)!
      const space = app.layout('id:filter-refresh')!.x - 12 - chip.x
      const fits = full <= space
      expect([width, app.texts(value).join('')]).toEqual([width, fits ? VALUES[lang] : '2'])
      if (fits) expect(app.layout(value)!.width).toBe(whole)
      expect(chip.width).toBeLessThanOrEqual(space)
      expect(app.accessibility(face)?.label).toBe(`${NAMES[lang]}${fits ? '' : ' 2'}${lang === 'en' ? ': ' : '：'}${VALUES[lang]}`)
    }
    expect(app.texts(value).join('')).toBe('2')
    await app.press(face)
    const other = `id:filter-editor-issue >> text:${OPTIONS[lang]}`
    await app.waitFor(other)
    await app.press(other)
    expect(['1', VALUES[lang].split(' ')[0]]).toContain(app.texts(value).join(''))
    await app.keyboard.press('escape')
    await app.setViewport(430, 340)
    expect(app.texts(value).join('')).toBe(VALUES[lang].split(' ')[0])
  })

  test(`平铺筛选（${lang}）：不带日期，四个工具始终在右上，短写也放不下时条件另起一行`, async () => {
    const app = await bar({ extra: true })
    for (const width of WIDTHS) {
      await app.setViewport(width, 340)
      const chip = app.layout('id:filter-chip-issue')!
      const refresh = app.layout('id:filter-refresh')!
      checkTargets(app, [...tools, 'filter-extra', 'filter-chip-issue'])
      expect(middle(refresh)).toBeLessThanOrEqual(middle(chip))
      if (width === 430) expect(middle(refresh)).toBeCloseTo(middle(chip), 0)
    }
    await app.press('id:filter-clear-all')
    expect(app.shows('id:filter-chip-issue-value')).toBe(false)
    await app.press('id:filter-refresh')
    expect(app.shows('id:filter-chip-issue-value')).toBe(true)
  })

  test(`平铺筛选（${lang}）：紧凑档的更多、条件和工具各有完整点击区`, async () => {
    const app = await bar({ folded: true, compact: true })
    for (const width of [354, 320, 328, 336, 360, 370, 390]) {
      await app.setViewport(width, 440)
      const first = app.layout('id:filter-chip-way')!
      expect(middle(app.layout('id:filter-refresh')!)).toBeCloseTo(middle(first), 0)
      checkTargets(app, ['filter-more', 'filter-chip-way', ...tools])
      await app.press('id:filter-more')
      checkTargets(app, ['filter-more', 'filter-chip-way', 'filter-chip-reason', 'filter-chip-result', ...tools])
      await app.press('id:filter-more')
    }
  })

  for (const compact of [false, true]) {
    test(`平铺筛选（${lang}，${compact ? '紧凑' : '默认'}）：放大到 1.2，收起长名称的多选项后仍看得见读屏报出的数量`, async () => {
      const app = await bar({ folded: true, compact }, 1.2, 354)
      await app.press('id:filter-more')
      const face = 'id:filter-chip-reason'
      await app.press(face)
      const editor = 'id:filter-editor-reason >> text:'
      await app.waitFor(editor + OPTIONS[lang])
      await app.press(editor + VALUES[lang].split(' ')[0])
      await app.press(editor + OPTIONS[lang])
      await app.keyboard.press('escape')
      await app.press('id:filter-more')
      for (const width of [354, 320, 336, 360, 390]) {
        await app.setViewport(width, 480)
        const chip = app.layout(face)!
        const read = app.accessibility(face)!.label!
        const brief = / 2[:：]/.test(read)
        if (lang === 'en' && width <= 354) expect(brief).toBe(true)
        expect(read).toContain(VALUES[lang])
        const value = app.layout(face + '-value')
        expect([width, app.texts(face + '-value').join(''), !!value && !value.hidden && !value.clipped && value.width > 5]).toEqual([width, brief ? '2' : VALUES[lang], true])
        expect(value!.y + value!.height).toBeLessThanOrEqual(chip.y + chip.height)
        expect(value!.x + value!.width).toBeLessThanOrEqual(app.layout('id:filter-clear-reason')!.x)
        checkTargets(app, ['filter-chip-reason', 'filter-more', ...tools])
      }
      await app.setViewport(840, 480)
      expect(app.texts(face + '-value').join('')).toBe(VALUES[lang])
    })
  }
}

windowTest('紧凑档第一枚和更多上下挨着，边界两侧各点一下，分别打开条件和更多', async () => {
  const app = await open('./fixtures/filter-inline-touch.tsx', { host: { params: { lang: 'zh-CN', folded: true, compact: true } }, width: 320, height: 440 })
  const first = app.layout('id:filter-chip-way')!
  const more = app.layout('id:filter-more')!
  expect(middle(more) - middle(first)).toBeCloseTo(44, 0)
  await app.press('id:filter-chip-way', { position: { x: 24, y: first.height / 2 + 21 } })
  expect(app.shows('id:filter-editor-way')).toBe(true)
  await app.keyboard.press('escape')
  await app.press('id:filter-more', { position: { x: 24, y: more.height / 2 - 21 } })
  expect(app.shows('id:filter-chip-reason')).toBe(true)
})
