import type { RichSelectionJSON, RichStepJSON, RichTransactionJSON } from 'nsh/base'
import { readSlice, splitsEmoji } from './fixedTextEdit'
import type { FixedTextValue } from './fixedTextEdit'

/**
 * 界面脚本忙的时候，连着按的几个键会一起排队：每一笔的位置都按按下那一刻的内容和光标算，前一笔提交后就过时了。
 * 这里先认出一笔改动是在哪一版上做的，过时的再把同样的动作放到现在的光标上。
 */

/** 一版内容与选区，和它从什么时候起、到什么时候止（毫秒，还没换掉的没有 `until`）。`line` 里固定文字占一格，和文档位置差 1；`whole` 是全选 */
type Moment = { line: string; anchor: number; head: number; from: number; to: number; whole: boolean; since: number; until?: number }

const SLOT = '\ufffc'

/** 选区在文档里的起止位置 */
export const fixedTextRange = (value: FixedTextValue, selection: RichSelectionJSON): { from: number; to: number } => readMoment(value, selection, 0)

function readMoment(value: FixedTextValue, selection: RichSelectionJSON, since: number): Moment {
  const line = value.before + SLOT + value.after
  const whole = selection.type !== 'text'
  const anchor = whole ? 1 : (selection.anchor ?? 1)
  const head = whole ? line.length + 1 : (selection.head ?? anchor)
  return { line, anchor, head, from: Math.min(anchor, head), to: Math.max(anchor, head), whole, since }
}

/** 换掉选中的字或在光标处打字、从光标往前删、往后删；左右键、带 Shift 的左右键，已在句首、句末再按 Home、End，光标挪到别处 */
type Intent = 'here' | 'back' | 'forward' | 'left' | 'right' | 'shift+left' | 'shift+right' | 'edge' | 'jump'
/** 按住不放会连着来的键 */
const HELD: Intent[] = ['back', 'forward', 'left', 'right', 'shift+left', 'shift+right']
/** 一笔改动是在哪一版上做的、要做什么 */
type Basis = { moment: Moment; intent: Intent }

/** 看得见的一个字：带肤色、连字的表情和加了附标的字母都算一个 */
const CHARACTER = /\p{RI}\p{RI}|\p{Emoji}\p{EMod}?\ufe0f?\u20e3?(?:\u200d\p{Emoji}\p{EMod}?\ufe0f?)*\p{M}*|[^]\p{M}*/gu
const characters = (text: string): string[] => text.match(CHARACTER) ?? []
/** 从 `at` 往前或往后走一个字，到头就不动 */
function walk(line: string, at: number, back: boolean): number {
  return back ? at - (characters(line.slice(0, at - 1)).at(-1)?.length ?? 0) : at + (characters(line.slice(at - 1))[0]?.length ?? 0)
}

const isCaret = (moment: Moment) => moment.from === moment.to
/** 句末的位置 */
const lineEnd = (moment: Moment) => moment.line.length + 1
/**
 * 删到句末的那一笔里，词后面还有空白或固定文字，或者有两个连着的汉字：一定是 ⌘Delete（删到行尾）。
 * ⌥Delete 只删到一个词的末尾，汉字一次只删一个；只剩一个词时两者交来的一样
 */
const PAST_WORD = /[\p{L}\p{N}][\s\ufffc]|\p{Script=Han}{2}/u

/** 这笔改动在那一版里的范围；放不进去，就不是在那一版上做的 */
function stepRange(moment: Moment, step: RichStepJSON): { from: number; to: number } | null {
  const end = lineEnd(moment)
  const from = Number(step.from)
  const to = Number(step.to)
  // 全选后替换从段落外面算起：0 到末尾 + 1
  if (from === 0 && to === end + 1) return { from: 1, to: end }
  return from >= 1 && to <= end ? { from, to } : null
}

function intentAt(moment: Moment, tr: RichTransactionJSON): Intent | null {
  if (tr.steps.length === 0) {
    if (tr.selection?.type === 'all') return 'jump'
    const { anchor, head } = tr.selection ?? {}
    if (anchor === undefined || head === undefined || Math.max(anchor, head) > lineEnd(moment)) return null
    // 没挪动：左右键没处可去时不交，Home、End（⌘←、⌘→）照样交。停在句中的是折行处的行首或行尾，说不准是哪头
    if (!moment.whole && anchor === moment.anchor && head === moment.head) return head === 1 || head === lineEnd(moment) ? 'edge' : null
    const extending = anchor === moment.anchor && anchor !== head
    if (tr.meta?.pointer || (!extending && anchor !== head)) return 'jump'
    // 全选的一头在段落外面：Shift + 左键先收回到句末，Shift + 右键什么也不交。Shift + End 交来的和前者一样，按前者算
    if (extending && moment.whole) return head === moment.head ? 'shift+left' : 'jump'
    // 选中一段时按左右键，收到选区的一头
    const [left, right] = extending || isCaret(moment) ? [walk(moment.line, moment.head, true), walk(moment.line, moment.head, false)] : [moment.from, moment.to]
    if (head !== left && head !== right) return 'jump'
    return `${extending ? 'shift+' : ''}${head === left ? 'left' : 'right'}` as Intent
  }
  const [step] = tr.steps
  if (tr.steps.length > 1 || step.stepType !== 'replace') return null
  const range = stepRange(moment, step)
  if (!range) return null
  if (range.from === moment.from && range.to === moment.to) return 'here'
  if (!isCaret(moment) || step.slice !== undefined) return null
  return range.to === moment.from ? 'back' : range.from === moment.from ? 'forward' : null
}

/** 收下返回 true；编辑器不收从旧内容出发的改动，返回 false */
type Write = (tr: RichTransactionJSON) => boolean

/** 光标在 `base` 上从原处挪到 `to`，换到现在该在哪 */
function moveHead(base: Moment, now: Moment, to: number, intent: Intent): number {
  if (intent === 'edge') return to === 1 ? 1 : lineEnd(now)
  // 前面排队的已经选中了一段：不带 Shift 的左右键先收到选区的一头
  if (intent === 'left' && !isCaret(now)) return now.from
  if (intent === 'right' && !isCaret(now)) return now.to
  // 全选的一头在段落外面，Shift + 左键先收回到句末
  if (intent !== 'jump') return now.whole ? now.head : walk(now.line, now.head, intent.endsWith('left'))
  // 排队的改动都在光标附近：光标前面的位置不变，后面的离句末一样远
  return to <= base.from ? Math.min(to, now.from) : Math.max(now.line.length - base.line.length + to, now.to)
}

/** 把 `base` 上做的 `tr` 换成在 `now` 上做的同一个动作：打字接在光标处，退格、向后删从光标删同样多，左右键从光标挪一格 */
function rebase(tr: RichTransactionJSON, { moment: base, intent }: Basis, now: Moment): RichTransactionJSON {
  const { origin, meta } = tr
  if (tr.steps.length === 0) {
    // 全选后按 Shift + 右键没处可去，还是全选
    if (tr.selection?.type === 'all' || (now.whole && intent === 'shift+right')) return { steps: [], selection: { type: 'all' }, origin, meta }
    const { anchor = 1, head = anchor } = tr.selection ?? {}
    const extending = anchor === base.anchor && anchor !== head
    const to = moveHead(base, now, head, intent)
    const start = extending ? now.anchor : anchor === head ? to : moveHead(base, now, anchor, 'jump')
    return { steps: [], selection: { type: 'text', anchor: start, head: to }, origin, meta }
  }
  const [step] = tr.steps
  const was = stepRange(base, step)!
  let { from, to } = now
  if (intent !== 'here' && isCaret(now)) {
    const removed = base.line.slice(was.from - 1, was.to - 1)
    const back = intent === 'back'
    if (characters(removed).length === 1) {
      if (back) from = walk(now.line, from, true)
      else to = walk(now.line, to, false)
    } else if (back) from = Math.min(from, was.from)
    else if (was.to === lineEnd(base) && PAST_WORD.test(removed)) to = lineEnd(now)
    else to = Math.min(lineEnd(now), to + removed.length)
    // 位数是按那一版的字算的，落到现在的内容上可能正好在一个表情中间：退到它前面
    if (splitsEmoji(now.line, from - 1)) from -= 1
    if (splitsEmoji(now.line, to - 1)) to -= 1
  }
  const caret = from + readSlice(step).parts.join(SLOT).length
  return { steps: [{ ...step, from, to }], selection: { type: 'text', anchor: caret, head: caret }, origin }
}

/** 记住编辑器换过的各版内容，把排队时过时的改动换成在当前内容上做的 */
export function createFixedTextReplay(clock: () => number = Date.now) {
  /** 之前的各版，新的在前 */
  let past: Moment[] = []
  let since = 0
  let last: Basis | undefined

  /** 换掉 `now` 这一版。换的途中按下的键，两版都有可能 */
  const replace = (now: Moment, tr: RichTransactionJSON, write: Write): boolean => {
    const started = clock()
    if (!write(tr)) return false
    now.until = clock()
    since = started
    past = [now, ...past].slice(0, 64)
    return true
  }

  /**
   * `tr` 可能是在哪几版上做的，最像的在前。按下之前就换掉的、按下之后才有的都排除，一般只剩一版；
   * 同一毫秒里换过内容才有几个候选。`clean`（不用改写）的先试当前这一版：文字换过的话，编辑器认得出它过时、会拒收。
   * 编辑器认不出的，先看是不是接着上一笔（按住不放）做的；其余从新到旧。
   */
  const candidates = (tr: RichTransactionJSON, now: Moment, clean: boolean): Basis[] => {
    const { time } = tr
    // 撤销、重做不看光标，只能在当前内容上做
    if (tr.origin === 'history') return [{ moment: now, intent: 'here' }]
    if (time !== undefined) past = past.filter((moment) => moment.until! >= time)
    const current = time === undefined || now.since <= time
    const fits = [now, ...past].flatMap((moment) => {
      const intent = time === undefined || moment.since <= time ? intentAt(moment, tr) : null
      return intent ? [{ moment, intent }] : []
    })
    const rank = ({ moment, intent }: Basis) => {
      if (moment === now && intent === 'edge') return 0
      const continues = HELD.includes(intent) && moment === last?.moment && intent === last.intent
      if (continues && !(clean && moment.line !== now.line)) return 0
      return clean && moment === now ? 1 : continues ? 2 : 3
    }
    fits.sort((a, b) => rank(a) - rank(b))
    // 说不出要做什么的（组字、搬动文字）只能原样做；连是不是现在做的都不知道，就得编辑器认得出才行
    return fits.some((basis) => basis.moment === now) || !(current || clean) ? fits : [...fits, { moment: now, intent: 'here' }]
  }

  return {
    /** 用户的一笔改动：`guard` 改写成能提交的样子（原样返回就是不用改写），返回有没有写进去 */
    submit(tr: RichTransactionJSON, value: FixedTextValue, selection: RichSelectionJSON, guard: (tr: RichTransactionJSON) => RichTransactionJSON | null, write: Write): boolean {
      const now = readMoment(value, selection, since)
      const guarded = guard(tr)
      for (const basis of candidates(tr, now, guarded === tr)) {
        const edit = basis.moment === now ? guarded : guard(rebase(tr, basis, now))
        if (!edit) return false
        if (!replace(now, edit, write)) continue
        last = basis
        return true
      }
      return false
    },
    /** 外面改了内容 */
    reset(tr: RichTransactionJSON, value: FixedTextValue, selection: RichSelectionJSON, write: Write) {
      replace(readMoment(value, selection, since), tr, write)
      last = undefined
    },
  }
}
