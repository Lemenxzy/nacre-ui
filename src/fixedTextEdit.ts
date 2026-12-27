import type { RichNodeJSON, RichSelectionJSON, RichStepJSON, RichTransactionJSON } from 'nsh/base'
import { charLength, truncateChars } from './format'

/** 固定文字前后、用户写的两段字 */
export type FixedTextValue = { before: string; after: string }

/** 固定文字在编辑器文档里的节点名 */
export const FIXED_NODE = 'fixedText'

type Side = 'before' | 'after'
type Caret = { side: Side; offset: number }

/**
 * 单行：换行和制表收成一个空格，首尾的换行直接去掉（从终端、表格复制来的一行常带着）。
 * 每段空白只看一遍：写成一条带 `\s*` 的正则，遇到几万个连着的空格会反复回溯，粘贴时卡住
 */
export function singleLine(text: string): string {
  const breaks = (at: number) => text[at] === '\n' || text[at] === '\r'
  let start = 0
  let end = text.length
  while (start < end && breaks(start)) start += 1
  while (end > start && breaks(end - 1)) end -= 1
  return text.slice(start, end).replace(/\s+/g, (blank) => (/[\r\n\t]/.test(blank) ? ' ' : blank))
}

/** 文档 = 一个段落：前段文字 + 固定文字 + 后段文字 */
export function readFixedText(doc: RichNodeJSON): FixedTextValue {
  const value = { before: '', after: '' }
  let side: Side = 'before'
  for (const child of doc.content?.[0]?.content ?? []) {
    if (child.type === FIXED_NODE) side = 'after'
    else value[side] += child.text ?? ''
  }
  return value
}

const textNode = (text: string): RichNodeJSON[] => (text === '' ? [] : [{ type: 'text', text }])

export function fixedTextDoc(value: FixedTextValue, fixedText: string): RichNodeJSON {
  return {
    type: 'doc',
    content: [{
      type: 'paragraph',
      content: [...textNode(singleLine(value.before)), { type: FIXED_NODE, attrs: { text: fixedText } }, ...textNode(singleLine(value.after))],
    }],
  }
}

/** 两段合计的字数，按码点算（😀 算 1）。只用来计数，算位置用 `fixedTextEnd` */
export const fixedTextLength = (value: FixedTextValue): number => charLength(value.before) + charLength(value.after)

/** 句末在文档里的位置，按 UTF-16 算（😀 占 2） */
export const fixedTextEnd = (value: FixedTextValue): number => 2 + value.before.length + value.after.length

/** 在 `i` 处断开会不会把一个表情切成两半：半个字交给编辑器会抛错 */
export const splitsEmoji = (text: string, i: number): boolean => i > 0 && i < text.length && /[\udc00-\udfff]/.test(text[i])

/** 段落内容从位置 1 开始；固定文字占一个位置 */
const toPosition = (before: string, caret: Caret): number => 1 + caret.offset + (caret.side === 'after' ? before.length + 1 : 0)

/** 插入的内容，按里面带着的固定文字拆开，几段正文之间隔一个空格；`blocks` 是几段 */
export function readSlice(step: RichStepJSON): { parts: string[]; blocks: number } {
  const parts = ['']
  let blocks = 0
  const walk = (nodes: RichNodeJSON[] | undefined) => {
    for (const node of nodes ?? []) {
      if (node.type === FIXED_NODE) parts.push('')
      else if (node.text !== undefined) parts[parts.length - 1] += node.text
      else {
        if (parts[parts.length - 1] !== '' && node.content?.length) parts[parts.length - 1] += ' '
        blocks += 1
        walk(node.content)
      }
    }
  }
  walk((step.slice as { content?: RichNodeJSON[] } | undefined)?.content)
  return { parts, blocks }
}

/** 从末尾起截掉 `count` 个字 */
function trimParts(parts: string[], count: number): string[] {
  const out = [...parts]
  for (let i = out.length - 1; i >= 0 && count > 0; i -= 1) {
    const length = charLength(out[i])
    out[i] = truncateChars(out[i], Math.max(0, length - count))
    count -= length
  }
  return out
}

const isDeletion = (step: RichStepJSON): boolean => readSlice(step).parts.join('') === ''

type Outcome = {
  value: FixedTextValue
  caret: Caret
  /** 编辑器原样执行就是这个结果，不用改写 */
  clean: boolean
  /** 新加了几个字 */
  added: number
}

/**
 * 把一笔改动里的每一步依次落到文字上。`text` 是去掉固定文字的整句，`cut` 是固定文字在里面的位置。
 * 固定文字被盖住时留在原处：选区从它开始的，新打的字排到它后面，否则排到它前面。
 */
function simulate(value: FixedTextValue, steps: RichStepJSON[], fixedText: string, pasted: boolean, trim = 0): Outcome {
  let text = value.before + value.after
  let cut = value.before.length
  let present = true
  let side: Side = 'before'
  let clean = trim === 0
  let caret = cut
  let added = 0

  for (const step of steps) {
    const size = text.length + (present ? 1 : 0)
    // 0 和末尾是段落的边界，夹到段落内容里
    const rawFrom = Math.min(size, Math.max(0, Number(step.from) - 1))
    const rawTo = Math.min(size, Math.max(rawFrom, Number(step.to) - 1))
    const covered = present && rawFrom <= cut && rawTo > cut
    const from = present && rawFrom > cut ? rawFrom - 1 : rawFrom
    const to = present && rawTo > cut ? rawTo - 1 : rawTo

    const slice = readSlice(step)
    let parts = slice.parts.map(singleLine)
    // 带段落的内容只有换掉整个段落时能原样交，放进段落里要取出里面的字
    const nested = slice.blocks > 0 && Number(step.from) > 0
    if (nested || slice.blocks > 1 || parts.some((part, i) => part !== slice.parts[i])) clean = false
    if (present && !covered && parts.length > 1) {
      // 固定文字还在，再带进来的只当普通字
      parts = [parts.join(fixedText)]
      clean = false
    } else if (parts.length > 2) {
      parts = [parts[0], parts.slice(1).join(fixedText)]
      clean = false
    }
    // 粘贴整句：剪贴板里是纯文字。盖住了固定文字、或者两段本来就空着，就按第一处固定字样拆回两段。
    // 打字、组字和只换一部分时，同样的字就是普通字
    const whole = pasted && (covered || (present && text === ''))
    if (whole && parts.length === 1 && fixedText !== '' && parts[0].includes(fixedText)) {
      const at = parts[0].indexOf(fixedText)
      parts = [parts[0].slice(0, at), parts[0].slice(at + fixedText.length)]
      clean = false
    }
    if (trim > 0) parts = trimParts(parts, trim)
    const typed = parts.join('')
    added = charLength(typed)

    // 改动落在固定文字的哪一边；刚好挨着时，固定文字在就看位置，不在就沿用它被盖住时定的一边
    if (covered) side = rawFrom === cut ? 'after' : 'before'
    else if (present) side = rawTo <= cut ? 'before' : 'after'
    else if (from < cut) side = 'before'
    else if (to > cut) side = 'after'

    text = text.slice(0, from) + typed + text.slice(to)
    if (parts.length === 2) {
      cut = from + parts[0].length
      side = 'after'
      present = true
    } else {
      if (covered) present = false
      if (from < cut) cut = Math.max(from, cut - (to - from))
      if (side === 'before') cut += typed.length
    }
    caret = from + typed.length
  }

  return {
    value: { before: text.slice(0, cut), after: text.slice(cut) },
    caret: side === 'before' ? { side, offset: caret } : { side, offset: caret - cut },
    clean: clean && present,
    added,
  }
}

/** 两段文字的差：只换中间不同的一截，光标映射和撤销都跟着小 */
function diff(from: string, to: string): { start: number; end: number; text: string } | null {
  if (from === to) return null
  let start = 0
  while (start < from.length && start < to.length && from[start] === to[start]) start += 1
  let tail = 0
  while (tail < from.length - start && tail < to.length - start && from[from.length - 1 - tail] === to[to.length - 1 - tail]) tail += 1
  // 不从一个表情的中间断开
  while (splitsEmoji(from, start) || splitsEmoji(to, start)) start -= 1
  while (tail > 0 && (splitsEmoji(from, from.length - tail) || splitsEmoji(to, to.length - tail))) tail -= 1
  return { start, end: from.length - tail, text: to.slice(start, to.length - tail) }
}

const replaceStep = (from: number, to: number, text: string): RichStepJSON =>
  text === '' ? { stepType: 'replace', from, to } : { stepType: 'replace', from, to, slice: { content: textNode(text) } }

/** 把内容改成 `next` 的改动，不碰固定文字；先改后段，前段的位置不受影响 */
export function fixedTextSteps(current: FixedTextValue, next: FixedTextValue): RichStepJSON[] {
  const steps: RichStepJSON[] = []
  const after = diff(current.after, next.after)
  const before = diff(current.before, next.before)
  const base = 2 + current.before.length
  if (after) steps.push(replaceStep(base + after.start, base + after.end, after.text))
  if (before) steps.push(replaceStep(1 + before.start, 1 + before.end, before.text))
  return steps
}

export type FixedTextEdit = {
  value: FixedTextValue
  selection: RichSelectionJSON | undefined
  fixedText: string
  maxLength?: number
}

/**
 * 用户的每笔改动先过这里，返回真正要提交的那笔：原样、改写过的、或 null（丢掉）。
 * 固定文字不会被删、不会变成两个；新增的字不超过上限；内容始终一行。
 */
export function guardFixedText(tr: RichTransactionJSON, state: FixedTextEdit): RichTransactionJSON | null {
  // 撤销、重做回到的都是曾经有效的内容
  if (tr.steps.length === 0 || tr.origin === 'history') return tr
  if (tr.steps.some((step) => step.stepType !== 'replace')) return null
  const { value, fixedText, maxLength } = state
  const pasted = tr.origin === 'paste'
  let next = simulate(value, tr.steps, fixedText, pasted)
  if (maxLength !== undefined) {
    const length = fixedTextLength(next.value)
    // 几步合成一笔的是搬动已有的字：外部填进来的超长内容照样能搬，超出更多就整笔不收
    if (tr.steps.length > 1) {
      if (length > Math.max(maxLength, fixedTextLength(value))) return null
    } else if (length > maxLength && next.added > 0) {
      next = simulate(value, tr.steps, fixedText, pasted, Math.min(length - maxLength, next.added))
    }
  }
  if (next.clean) return tr

  let caret = next.caret
  const steps = fixedTextSteps(value, next.value)
  const { selection } = state
  if (steps.length === 0 && tr.steps.length === 1) {
    const [step] = tr.steps
    // 到了字数上限，一个字也没收下：光标和选区留在原处
    if (next.added === 0 && !isDeletion(step)) return { steps, selection, origin: tr.origin, meta: tr.meta }
    // 光标贴着固定文字退格、向后删：固定文字删不掉，光标越过它，接着按就能删到另一边
    const left = 1 + value.before.length
    if (selection?.type === 'text' && selection.anchor === selection.head && isDeletion(step) && Number(step.from) === left && Number(step.to) === left + 1) {
      caret = selection.head === left ? { side: 'after', offset: 0 } : { side: 'before', offset: value.before.length }
    }
  }
  const position = toPosition(next.value.before, caret)
  return { steps, selection: { type: 'text', anchor: position, head: position }, origin: tr.origin, meta: tr.meta }
}
