import type { RichNodeJSON, RichSelectionJSON, RichStepJSON, RichTransactionJSON } from 'nsh/base'

/**
 * 固定文字输入框的按键模型，给单元测试和真实编辑器的随机测试共用：
 * `press` 照编辑器的样子交改动，`act` 是一个键单独按下该有的结果，`sequences` 随机出一串按键和积压
 */
export const CHIP = '\ufffc'
export type State = { line: string; anchor: number; head: number; /** 全选：选区从段落外面算起 */ all?: boolean }
export type Key = 'x' | 'y' | 'back' | 'del' | 'left' | 'right' | 'home' | 'end' | 'shift+left' | 'shift+right' | 'shift+home' | 'shift+end' | 'all' | /** 删到行尾 */ 'cmd+del'

export const at = (line: string, caret: number): State => ({ line: line.replace('|', CHIP), anchor: caret, head: caret })
export const show = (state: State): string => state.line.replace(CHIP, '|')
export const text = ({ line }: State) => ({ before: line.split(CHIP)[0], after: line.split(CHIP)[1] })
export const selected = ({ anchor, head, all }: State): RichSelectionJSON => (all ? { type: 'all' } : { type: 'text', anchor, head })

const span = ({ anchor, head }: State) => [Math.min(anchor, head), Math.max(anchor, head)]
const next = (line: string, position: number) => Array.from(line.slice(position - 1))[0]?.length ?? 0
const prev = (line: string, position: number) => Array.from(line.slice(0, position - 1)).at(-1)?.length ?? 0
const inline = (typed: string): RichNodeJSON[] => (typed ? [{ type: 'text', text: typed }] : [])

/**
 * 按下一个键时编辑器交来的改动：位置全按此刻的内容和光标算。写法照 macOS 上记下来的。
 * 没处可去的左右键、没字可删的退格不交，返回 null；没挪动的 Home、End 和全选照样交
 */
export function press(state: State, key: Key, time: number): RichTransactionJSON | null {
  const { line, anchor, head, all } = state
  const [from, to] = span(state)
  const range = from !== to
  const step = (a: number, b: number, typed = ''): RichTransactionJSON => ({
    steps: [{ stepType: 'replace', from: a, to: b, ...(typed && { slice: { content: inline(typed) } }) }], time,
  })
  /** 全选后改的是整个段落 */
  const whole = (typed = ''): RichTransactionJSON => ({
    steps: [{ stepType: 'replace', from: 0, to: line.length + 2, slice: { content: [{ type: 'paragraph', ...(typed && { content: inline(typed) }) }] } }], time,
  })
  const jump = (a: number, h: number): RichTransactionJSON => ({ steps: [], selection: { type: 'text', anchor: a, head: h }, time })
  const move = (a: number, h: number) => (!all && a === anchor && h === head ? null : jump(a, h))
  switch (key) {
    case 'back': return all ? whole() : range ? step(from, to) : from === 1 ? null : step(from - prev(line, from), from)
    case 'del': return all ? whole() : range ? step(from, to) : to > line.length ? null : step(to, to + next(line, to))
    case 'cmd+del': return all ? whole() : range ? step(from, to) : to > line.length ? null : step(to, line.length + 1)
    case 'left': return range ? move(from, from) : move(head - prev(line, head), head - prev(line, head))
    case 'right': return range ? move(to, to) : move(head + next(line, head), head + next(line, head))
    case 'home': return jump(1, 1)
    case 'end': return jump(line.length + 1, line.length + 1)
    case 'shift+left': return all ? move(anchor, head) : move(anchor, head - prev(line, head))
    // 全选的一头在段落外面：Shift + 左键收回到句末，Shift + 右键没处可去
    case 'shift+right': return all ? null : move(anchor, head + next(line, head))
    case 'shift+home': return jump(anchor, 1)
    case 'shift+end': return jump(anchor, line.length + 1)
    case 'all': return { steps: [], selection: { type: 'all' }, time }
    default: return all ? whole(key) : step(from, to, key)
  }
}

/** 一个键单独按下的结果。固定文字删不掉：单独退格、向后删时光标越过它；被选中盖住时留着，选区从它开始的话新字排到它后面 */
export function act(state: State, key: Key): State {
  const { line } = state
  const tr = press(state, key, 0)
  if (!tr) return state
  if (tr.steps.length === 0) {
    const { type, anchor = 1, head = anchor } = tr.selection as RichSelectionJSON
    return type === 'all' ? { line, anchor: 1, head: line.length + 1, all: true } : { line, anchor, head }
  }
  const [step] = tr.steps
  const from = Math.max(1, Number(step.from))
  const to = Math.min(line.length + 1, Number(step.to))
  const typed = key === 'x' || key === 'y' ? key : ''
  const removed = line.slice(from - 1, to - 1)
  const caret = (position: number, text = line): State => ({ line: text, anchor: position, head: position })
  if (removed === CHIP && typed === '') return caret(state.head === to && state.anchor === to ? from : to)
  const [left, right] = removed.startsWith(CHIP) ? [CHIP, ''] : ['', removed.includes(CHIP) ? CHIP : '']
  return caret(from + left.length + typed.length, line.slice(0, from - 1) + left + typed + right + line.slice(to - 1))
}

/** 编辑器照改动执行，和真的一样挑剔：位置越界、段落里套段落、固定文字不是一个，都抛错 */
export function apply(state: State, tr: RichTransactionJSON): State {
  let { line } = state
  let end = state.head
  for (const step of tr.steps) {
    const from = Number(step.from)
    const to = Number(step.to)
    const content = ((step as RichStepJSON & { slice?: { content?: RichNodeJSON[] } }).slice?.content ?? [])
    const outer = from === 0 && to === line.length + 2
    if (!outer && !(from >= 1 && from <= to && to <= line.length + 1)) throw new Error(`位置越界：${from}–${to}，共 ${line.length}`)
    if (outer ? content.length !== 1 || content[0].type !== 'paragraph' : content.some((node) => node.type === 'paragraph')) throw new Error('段落里套了段落')
    const typed = (outer ? content[0].content ?? [] : content).map((node) => (node.type === 'fixedText' ? CHIP : node.text ?? '')).join('')
    line = outer ? typed : line.slice(0, from - 1) + typed + line.slice(to - 1)
    end = Math.max(1, from) + typed.length
  }
  if (line.split(CHIP).length !== 2) throw new Error('固定文字不是正好一个')
  const { type, anchor = end, head = anchor } = tr.selection ?? { type: 'text' }
  if (type === 'all') return { line, anchor: 1, head: line.length + 1, all: true }
  if (Math.max(anchor, head) > line.length + 1) throw new Error('光标越界')
  return { line, anchor, head }
}

/** `lag[i]`：第 i 个键按下时，前面还有几笔没提交。`quick`：同一毫秒里按下又提交时，是不是也分得清 */
export type Sequence = { start: State; keys: Key[]; lag: number[]; expected: State; quick: boolean }

const KEYS: Key[] = ['x', 'y', 'back', 'back', 'del', 'del', 'left', 'right', 'home', 'end', 'shift+left', 'shift+right', 'shift+home', 'shift+end', 'all']

const sameChange = (a: RichTransactionJSON | null, b: RichTransactionJSON) => a !== null && JSON.stringify(a) === JSON.stringify(b)
const sameState = (a: State, b: State) => a.line === b.line && a.anchor === b.anchor && a.head === b.head && !a.all === !b.all

/** 几种按法交来的改动一模一样时，输入框当成哪一种：左右键最先，其次 Home、End；都不是就谁也不当 */
const GUESS: Key[] = ['left', 'right', 'shift+left', 'shift+right', 'home', 'end']
const guess = (key: Key) => (GUESS.includes(key) ? GUESS.indexOf(key) : GUESS.length)

/** 在 `base` 上按 `key`，会不会被当成另一种按法、在 `now` 上做出不同的结果 */
function mistaken(base: State, now: State, key: Key, tr: RichTransactionJSON): boolean {
  return [...new Set(KEYS)].some((other) => other !== key && guess(other) <= guess(key) && sameChange(press(base, other, 0), tr) && !sameState(act(now, other), act(now, key)))
}

/** 随机出 `count` 串按键。编辑器在旧内容上做不出、或者和另一种按法交来的改动一模一样的，不出 */
export function sequences(seed: number, count: number, length: number): Sequence[] {
  const random = (n: number) => (seed = (seed * 16807) % 2147483647) % n
  const word = (n: number) => Array.from({ length: n }, () => Array.from('abc好😀')[random(5)]).join('')
  const out: Sequence[] = []
  while (out.length < count) {
    const line = word(random(5)) + CHIP + word(random(6))
    const stops = Array.from(line).reduce<number[]>((all, char) => [...all, all.at(-1)! + char.length], [1])
    const start = at(line, stops[random(stops.length)])
    const keys: Key[] = []
    const lag: number[] = []
    let waiting: Key[] = []
    let base = start
    let quick = true
    let held: Key | undefined
    for (let k = 0; k < length; k++) {
      const key = KEYS[random(KEYS.length)]
      const keep = random(waiting.length + 1)
      while (waiting.length > keep) base = act(base, waiting.shift()!)
      const now = keys.reduce(act, start)
      const tr = press(base, key, 0)
      if (!tr || (waiting.length > 0 && mistaken(base, now, key, tr))) {
        lag.length = keys.length
        continue
      }
      // 退格越过固定文字后紧接着向后删（或反过来），和按住不放交来的一样
      if (press(now, key, 0)) {
        if ([held, key].sort().join() === 'back,del' && act(now, key).line === now.line) quick = false
        held = key
      }
      keys.push(key)
      lag.push(keep)
      waiting = [...waiting, key]
    }
    if (keys.length > 1) out.push({ start, keys, lag, expected: keys.reduce(act, start), quick })
  }
  return out
}
