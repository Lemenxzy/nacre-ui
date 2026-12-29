// 图标页签栏的「更多」：放得下几个、拖过来插到哪
import { expect, test } from 'nsh/test'
import { detachPanel, dropPlace, fitEntries } from '../../src/dockFit'
import type { Side } from '../../src/dockFit'

const TEN = 'abcdefghij'.split('').map((panel) => [panel])
const MORE = 32
const room = (tabs: number) => tabs * 32 - 4
const text = (entries: readonly (readonly string[])[], shown: readonly number[]) => shown.map((index) => entries[index]!.join('+')).join(' ')

test('放得下就全放，差 1 点也不切：整个收起来，再给「更多」让出位置', () => {
  expect(fitEntries(TEN, 'a', room(10), MORE)).toHaveLength(10)
  // 十个要 316，315 放不下；「更多」占 32，剩 283 放得下八个（252）
  expect(text(TEN, fitEntries(TEN, 'a', room(10) - 1, MORE))).toBe('a b c d e f g h')
  expect(text(TEN, fitEntries(TEN, 'a', room(8) + MORE, MORE))).toBe('a b c d e f g h')
  expect(text(TEN, fitEntries(TEN, 'a', room(8) + MORE - 1, MORE))).toBe('a b c d e f g')
})

test('还没量到宽时先全放', () => {
  expect(fitEntries(TEN, 'a', 0, MORE)).toHaveLength(10)
})

test('当前条目被挤掉时，换到露着的最后一位；没有当前条目时不留', () => {
  expect(text(TEN, fitEntries(TEN, 'j', room(8) + MORE, MORE))).toBe('a b c d e f g j')
  expect(text(TEN, fitEntries(TEN, null, room(8) + MORE, MORE))).toBe('a b c d e f g h')
  // 连体的宽，要多让几个
  const wide = [...TEN.slice(0, 7), ['h', 'i', 'j']]
  expect(text(wide, fitEntries(wide, 'i', room(8) + MORE, MORE))).toBe('a b c d e h+i+j')
  // 窄到只剩当前条目，也还在
  expect(text(TEN, fitEntries(TEN, 'j', 10, MORE))).toBe('j')
})

test('连体条目整个收，不拆开；它放不下时，后面窄的也不越过它提前露出来', () => {
  const joined = [...TEN.slice(0, 7), ['h', 'i'], ['j']]
  expect(text(joined, fitEntries(joined, 'a', room(8) + MORE, MORE))).toBe('a b c d e f g')
})

test('拆出来插到谁前面：原来的条目空了就没了，连体的剩下几枚还在一起', () => {
  expect(detachPanel([['a'], ['b', 'c'], ['d']], 'b', 'a')).toEqual([['b'], ['a'], ['c'], ['d']])
  expect(detachPanel([['a'], ['b', 'c'], ['d']], 'a', null)).toEqual([['b', 'c'], ['d'], ['a']])
  expect(detachPanel([['a'], ['b', 'c'], ['d']], 'b', 'c')).toEqual([['a'], ['b'], ['c'], ['d']])
})

const fit = (width: number) => (entries: readonly (readonly string[])[], current: string | null) => fitEntries(entries, current, width, MORE)
/** 拖完露着的是哪些；放回原处、不收时是 null */
function after(entries: string[][], current: string, panel: string, target: string, side: Side, width = room(8) + MORE) {
  const at = fit(width)(entries, current).findIndex((index) => entries[index]!.includes(target))
  const place = dropPlace(entries, current, panel, at, side, fit(width))
  if (!place || place.stay) return place && 'stay'
  const next = detachPanel(entries, panel, place.before)
  return `${place.side}: ${text(next, fit(width)(next, current))}`
}

test('放在哪就插在哪；插进去会马上收起来的，往左让', () => {
  expect(after(TEN, 'a', 'j', 'd', 'before')).toBe('before: a b c j d e f g')
  expect(after(TEN, 'a', 'j', 'd', 'after')).toBe('after: a b c d j e f g')
  // 最后一枚的右边会掉进「更多」，改在它左边
  expect(after(TEN, 'a', 'j', 'h', 'after')).toBe('before: a b c d e f g j')
  expect(after(TEN, 'a', 'i', 'h', 'after')).toBe('before: a b c d e f g i')
  // 本来就露着的，拖到最后一枚右边放得下
  expect(after(TEN, 'a', 'b', 'h', 'after')).toBe('after: a c d e f g h b')
  expect(after(TEN, 'a', 'b', 'a', 'after')).toBe('stay')
})

test('当前条目借了最后一位时，拖到它左右都插在它前面', () => {
  expect(after(TEN, 'j', 'i', 'j', 'before')).toBe('before: a b c d e f i j')
  expect(after(TEN, 'j', 'i', 'j', 'after')).toBe('before: a b c d e f i j')
  expect(after(TEN, 'j', 'b', 'j', 'before')).toBe('before: a c d e f g b j')
  // 本来就挨着，排法不变
  expect(after(TEN, 'j', 'g', 'j', 'before')).toBe('before: a b c d e f g j')
})

test('从当前的连体条目里拆出来，不指望它变成当前条目', () => {
  const joined = [['a', 'b'], ...TEN.slice(2)]
  // 拆之前正好全放得下，拆开多一道间隙就放不下了；b 不是当前条目时，插在 i 右边会看不见
  expect(after(joined, 'b', 'b', 'i', 'after', 315)).toBe('before: a c d e f g h b')
})

test('不管拖哪枚、放在哪，放完都露在外面，线画的地方和结果对得上', () => {
  const layouts = [TEN, [['a'], ['b', 'c'], ['d'], ['e'], ['f', 'g', 'h'], ['i'], ['j']]]
  for (const entries of layouts) for (const current of ['a', 'f', 'j']) for (const width of [100, 150, 200, 252, 284, 315, 316]) {
    const measure = fit(width)
    const shown = measure(entries, current)
    for (const panel of entries.flat()) for (const [at, index] of shown.entries()) for (const side of ['before', 'after'] as const) {
      const place = dropPlace(entries, current, panel, at, side, measure)
      if (!place || place.stay) continue
      const next = detachPanel(entries, panel, place.before)
      const view = measure(next, current).map((one) => next[one]!)
      const mine = view.findIndex((entry) => entry.length === 1 && entry[0] === panel)
      const where = `${entries.map((entry) => entry.join('+')).join(' ')} 当前 ${current} 宽 ${width}：${panel} 放到 ${entries[index]!.join('+')} 的 ${side}`
      expect(mine >= 0 ? where : `${where} 看不见了`).toBe(where)
      // 线那一侧挨着的就是指着的条目；它让出位置收起来的不算
      const pointed = entries[index]!.filter((one) => one !== panel)
      const beside = view[place.side === 'before' ? mine + 1 : mine - 1]
      const kept = view.some((entry) => entry.some((one) => pointed.includes(one)))
      expect(!kept || beside?.some((one) => pointed.includes(one)) ? where : `${where} 不挨着`).toBe(where)
    }
  }
})
