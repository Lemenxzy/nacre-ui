import { expect, test } from 'nsh/test'
import type { RichSelectionJSON, RichTransactionJSON } from 'nsh/base'
import { guardFixedText } from '../../src/fixedTextEdit'
import { createFixedTextReplay } from '../../src/fixedTextReplay'
import { act, apply, at, press, selected, sequences, show, text } from './fixtures/fixedTextKeys'
import type { Key, State } from './fixtures/fixedTextKeys'

/** 每个键按下时，前面的键才提交了一部分：`lag[i]` 是第 i 个键按下时还有几笔没提交 */
function queued(start: State, keys: Key[], lag: number[], still = false): { state: State; lost: boolean } {
  let tick = 1
  const clock = () => (still ? 100 : tick++)
  const versions = createFixedTextReplay(clock)
  const waiting: { tr: RichTransactionJSON; edits: number }[] = []
  let state = start
  /** 文字换过几次：编辑器只认这个，光标、选区变了它不管 */
  let edits = 0
  let lost = false
  const settle = (keep: number) => {
    while (waiting.length > keep) {
      const { tr, edits: made } = waiting.shift()!
      const guard = (next: RichTransactionJSON) => guardFixedText(next, { value: text(state), selection: selected(state), fixedText: '转人工' })
      const write = (next: RichTransactionJSON) => {
        if (next === tr && made !== edits) return false
        const { line } = state
        state = apply(state, next)
        if (state.line !== line) edits += 1
        return true
      }
      if (!versions.submit(tr, text(state), selected(state), guard, write)) lost = true
    }
  }
  keys.forEach((key, i) => {
    settle(lag[i])
    const tr = press(state, key, clock())
    if (tr) waiting.push({ tr, edits })
  })
  settle(0)
  return { state, lost }
}

const lagging = (keys: Key[]) => keys.map((_, i) => i)
/** 几个键全部攒着一起到 */
const burst = (start: State, keys: Key[], still = false) => {
  const { state, lost } = queued(start, keys, lagging(keys), still)
  return lost ? '丢了' : show(state)
}

test('连按攒着一起到：和一个一个按的结果一样', () => {
  expect(burst(at('ab|cde', 7), ['back', 'back', 'back'])).toBe('ab|')
  expect(burst(at('ab|cdefgh', 7), ['back', 'back', 'back'])).toBe('ab|fgh')
  expect(burst(at('ab|cdefgh', 5), ['del', 'del', 'del'])).toBe('ab|cgh')
  expect(burst(at('ab|cde', 7), ['x', 'y', 'back'])).toBe('ab|cdex')
  expect(burst(at('ab|cde', 7), ['x', 'left', 'back', 'y'])).toBe('ab|cdyx')
  expect(burst(at('ab|cde', 7), ['all', 'x', 'y'])).toBe('xy|')
})

test('前一个键只挪了光标或选区，后一个键按新的光标做', () => {
  expect(burst(at('ab|cde', 7), ['shift+left', 'x'])).toBe('ab|cdx')
  expect(burst(at('ab|cde', 7), ['all', 'x'])).toBe('x|')
  expect(burst(at('ab|cde', 4), ['back', 'x'])).toBe('abx|cde')
  expect(burst(at('ab|cde', 7), ['left', 'back'])).toBe('ab|ce')
})

test('光标已在行首、行尾，再按 Home、End：排队时也算数', () => {
  expect(burst(at('abcd|', 1), ['x', 'home', 'y'])).toBe('yxabcd|')
  expect(burst(at('ab|cd', 6), ['left', 'end', 'y'])).toBe('ab|cdy')
  expect(burst(at('ab|cd', 6), ['x', 'end', 'y'])).toBe('ab|cdxy')
  expect(burst(at('ab|cd', 6), ['shift+home', 'shift+home', 'x'])).toBe('x|')
  // 没有积压、按得飞快时也不会当成更早一版上的左右键
  expect(show(queued(at('ab|cdefg', 8), ['cmd+del', 'end', 'x'], [0, 0, 0], true).state)).toBe('ab|cdefx')
})

test('⌘Delete 删到行尾：前面排着左移，也从新的光标删到行尾', () => {
  expect(burst(at('ab|cd ef', 5), ['left', 'cmd+del', 'y'])).toBe('ab|y')
  expect(burst(at('ab|联系客服', 5), ['home', 'cmd+del', 'y'])).toBe('y|')
  expect(burst(at('ab|cd', 2), ['left', 'cmd+del', 'y'])).toBe('y|')
  // 后面只剩一个词时，和 ⌥Delete（删一个词）交来的一样，分不出是哪个：按少删的来
  expect(burst(at('ab|foo bar', 8), ['home', 'cmd+del', 'y'])).toBe('y|foo bar')
})

test('先挪过光标或收过选区，再连着向后删：删的是右边的字', () => {
  const moved: Key[] = ['left', 'left', 'del', 'del']
  expect(show(queued(at('ab|cde', 7), moved, [0, 0, 0, 1]).state)).toBe('ab|c')
  const collapsed: Key[] = ['left', 'shift+left', 'left', 'del', 'del']
  expect(show(queued(at('ab|cde', 7), collapsed, [0, 0, 0, 0, 1]).state)).toBe('ab|c')
})

test('同一毫秒里按下又提交：退格不会变成向后删，左键不会变成右键', () => {
  expect(burst(at('ab|cde', 7), ['back', 'back', 'back'], true)).toBe('ab|')
  expect(burst(at('ab|cdefgh', 7), ['back', 'back', 'back'], true)).toBe('ab|fgh')
  expect(burst(at('ab|cdefgh', 5), ['del', 'del', 'del'], true)).toBe('ab|cgh')
  expect(burst(at('ab|cde', 7), ['x', 'y', 'x'], true)).toBe('ab|cdexyx')
  expect(burst(at('ab|cdefgh', 7), ['left', 'left', 'left', 'x'], true)).toBe('ab|xcdefgh')
  expect(burst(at('ab|cde', 4), ['back', 'back'], true)).toBe('a|cde')
  // 上一笔已经提交、就在这一毫秒里接着按的，也认得出是在新内容上做的
  expect(show(queued(at('ab|cde', 7), ['x', 'back', 'back'], [0, 0, 0], true).state)).toBe('ab|cd')
  expect(show(queued(at('ab|cde', 4), ['left', 'del', 'del'], [0, 0, 0], true).state)).toBe('ab|de')
})

test('外面改了内容，之前按下的字接在现在的光标处', () => {
  let now = 100
  const versions = createFixedTextReplay(() => now)
  const caret = (position: number): RichSelectionJSON => ({ type: 'text', anchor: position, head: position })
  const old = { before: 'ab', after: 'cde' }
  const cleared = { before: '', after: '' }
  const same = (tr: RichTransactionJSON) => tr
  versions.reset({ steps: [] }, old, caret(7), () => true)
  /** 真正写进去的那笔；`current` 是编辑器认不认它从当前内容出发 */
  const written = (tr: RichTransactionJSON, current: boolean, guard = same) => {
    let out: RichTransactionJSON | null = null
    versions.submit(tr, cleared, caret(2), guard, (next) => {
      if (next === tr && !current) return false
      out = next
      return true
    })
    return out as RichTransactionJSON | null
  }
  const typed = { steps: [{ stepType: 'replace', from: 7, to: 7, slice: { content: [{ type: 'text', text: 'x' }] } }], time: 90 }
  // 在旧内容上改中间一段、又不挨着光标的，认不出要做什么，不执行
  const unknown = { steps: [{ ...typed.steps[0], from: 2, to: 3 }], time: 90 }
  expect(written(unknown, false)).toBe(null)
  expect(written(unknown, false, (tr) => ({ ...tr }))).toBe(null)
  expect(written(typed, false)?.steps[0].from).toBe(2)
  // 现在才做的原样执行，哪怕说不出要做什么
  now = 120
  const moved = { steps: [typed.steps[0], typed.steps[0]], time: 120 }
  expect(written(moved, true)).toBe(moved)
})

test('全选已经生效，再攒着按：换掉的是整个段落', () => {
  const all: State = act(at('ab|cde', 7), 'all')
  expect(burst(all, ['x', 'y'])).toBe('xy|')
  expect(burst(all, ['left', 'x'])).toBe('xab|cde')
  expect(burst(all, ['right', 'x'])).toBe('ab|cdex')
  expect(burst(all, ['back', 'x'])).toBe('x|')
  // 全选的一头在段落外面：第一次收回到句末，第二次才少选一个字
  expect(burst(all, ['shift+left', 'shift+left', 'x'])).toBe('x|e')
  expect(burst(at('ab|cde', 7), ['all', 'shift+left', 'shift+left', 'x'])).toBe('x|e')
})

// 一次脚本调用最多跑 2 秒，慢的机器上一口气算不完：分成 20 批，每批之间让出一次
test('随机按键、随机积压：和一个一个按的结果一样', async () => {
  for (let batch = 0; batch < 20; batch++) {
    await new Promise((resolve) => setTimeout(resolve, 0))
    for (const { start, keys, lag, expected, quick } of sequences(11 + batch * 1009, 200, 6)) {
      const slow = queued(start, keys, lag)
      expect([show(start), keys.join(' '), lag.join(''), slow.lost, slow.state]).toEqual([show(start), keys.join(' '), lag.join(''), false, expected])
      // 自动测试按得飞快：按下、提交都在同一毫秒里，但没有积压
      if (!quick) continue
      const fast = queued(start, keys, keys.map(() => 0), true)
      expect([show(start), keys.join(' '), fast.lost, fast.state]).toEqual([show(start), keys.join(' '), false, expected])
    }
  }
})
