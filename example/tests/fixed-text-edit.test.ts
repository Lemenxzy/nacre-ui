import { expect, test } from 'nsh/test'
import type { RichStepJSON } from 'nsh/base'
import { fixedTextLength, fixedTextSteps, guardFixedText, singleLine } from '../../src/fixedTextEdit'
import type { FixedTextValue } from '../../src/fixedTextEdit'

const FIXED = '转人工'
const CHIP = '\u0001'
type Tr = { steps: RichStepJSON[]; selection?: { type: string; anchor?: number; head?: number }; origin?: string }

/** 把改动照编辑器的规矩落到「前段 + 固定文字 + 后段」上：每一步都在上一步的结果上算位置 */
function apply(value: FixedTextValue, tr: Tr): string {
  let line = value.before + CHIP + value.after
  for (const step of tr.steps) {
    const from = Math.max(0, Number(step.from) - 1)
    const to = Math.min(line.length, Number(step.to) - 1)
    const nodes = (step.slice as { content?: { text?: string; type: string; content?: { text?: string }[] }[] } | undefined)?.content ?? []
    const text = nodes.map((node) => (node.type === 'fixedText' ? CHIP : node.text ?? (node.content ?? []).map((child) => child.text ?? '').join(''))).join('')
    line = line.slice(0, from) + text + line.slice(to)
  }
  return line
}

const replace = (from: number, to: number, text = ''): RichStepJSON =>
  text ? { stepType: 'replace', from, to, slice: { content: [{ type: 'text', text }] } } : { stepType: 'replace', from, to }

function edit(value: FixedTextValue, steps: RichStepJSON[], options: { caret?: number; maxLength?: number; origin?: string } = {}) {
  const caret = options.caret ?? 1
  const tr = guardFixedText({ steps, origin: options.origin ?? 'input' }, { value, fixedText: FIXED, maxLength: options.maxLength, selection: { type: 'text', anchor: caret, head: caret } })
  const line = tr ? apply(value, tr as Tr) : value.before + CHIP + value.after
  return { line: line.replace(CHIP, '|'), caret: tr?.selection?.head, tr }
}

const PASTE = { origin: 'paste' }
const VALUE = { before: '点击 ', after: ' 联系' }
// 位置：前段 1–4，固定文字 4–5，后段 5–8
test('全选后删除、打字、粘贴：固定文字留着，只动前后两段', () => {
  expect(edit(VALUE, [replace(0, 9)]).line).toBe('|')
  expect(edit(VALUE, [replace(1, 8, '好')]).line).toBe('好|')
  expect(edit(VALUE, [replace(1, 8, '请点转人工找我')], PASTE).line).toBe('请点|找我')
  // 选区从固定文字开始，新打的字排到它后面
  expect(edit(VALUE, [replace(4, 8, '好')]).line).toBe('点击 |好')
})

test('选中一部分跨过固定文字：两边选中的字删掉，光标停在断开的地方', () => {
  expect(edit(VALUE, [replace(3, 6)])).toMatchObject({ line: '点击|联系', caret: 3 })
  expect(edit(VALUE, [replace(3, 6, 'x')])).toMatchObject({ line: '点击x|联系', caret: 4 })
})

test('光标贴着固定文字退格、向后删：越过它，内容不变', () => {
  expect(edit(VALUE, [replace(4, 5)], { caret: 5 })).toMatchObject({ line: '点击 | 联系', caret: 4 })
  expect(edit(VALUE, [replace(4, 5)], { caret: 4 })).toMatchObject({ line: '点击 | 联系', caret: 5 })
})

test('两段都空时粘贴整句，不多出一份固定文字', () => {
  expect(edit({ before: '', after: '' }, [replace(2, 2, '请点转人工找我')], PASTE).line).toBe('请点|找我')
  expect(edit({ before: '', after: '' }, [replace(1, 1, '转人工')], PASTE).line).toBe('|')
  // 已经有字时，粘进来的同名文字就是普通字
  expect(edit(VALUE, [replace(8, 8, '转人工')], PASTE).line).toBe('点击 | 联系转人工')
  // 只选了后段的全部字，没有选到固定文字：也是普通字
  expect(edit({ before: '', after: 'Ax' }, [replace(2, 4, '左转人工右')], PASTE).line).toBe('|左转人工右')
})

test('打字、组字打出和固定文字一样的字：是普通字，留在光标那一边', () => {
  expect(edit({ before: '', after: '' }, [replace(2, 2, '转人工')]).line).toBe('|转人工')
  expect(edit({ before: '', after: '' }, [replace(1, 1, '甲转人工乙')]).line).toBe('甲转人工乙|')
  expect(edit(VALUE, [replace(1, 8, '转人工')]).line).toBe('转人工|')
})

test('到了上限一个字也收不下：光标和选区留在原处', () => {
  const full = { before: 'A', after: '' }
  expect(edit(full, [replace(3, 3, 'x')], { caret: 3, maxLength: 1 })).toMatchObject({ line: 'A|', caret: 3 })
  expect(edit(full, [replace(2, 2, 'x')], { caret: 2, maxLength: 1 })).toMatchObject({ line: 'A|', caret: 2 })
  // 再按退格是越过固定文字，不是删掉前面的字
  expect(edit(full, [replace(2, 3)], { caret: 3, maxLength: 1 })).toMatchObject({ line: 'A|', caret: 2 })
})

test('字数上限只数前后两段，按码点截新加的字，不动原有的字', () => {
  expect(edit(VALUE, [replace(8, 8, '一二三四五')], { maxLength: 8 }).line).toBe('点击 | 联系一二')
  expect(edit(VALUE, [replace(8, 8, '😀😀😀')], { maxLength: 8 }).line).toBe('点击 | 联系😀😀')
  expect(edit(VALUE, [replace(1, 8, '一二转人工三四')], { maxLength: 3, ...PASTE }).line).toBe('一二|三')
  // 外部填进来的内容已经超长：还能删，不能再加
  expect(edit(VALUE, [replace(8, 8, '好')], { maxLength: 3 }).line).toBe('点击 | 联系')
  expect(edit(VALUE, [replace(7, 8)], { maxLength: 3 }).line).toBe('点击 | 联')
})

test('拖动选中的字：固定文字跟着走，超长的内容搬动时不丢字', () => {
  const chip = { type: 'fixedText', attrs: { text: FIXED } }
  // 「击 [固定文字]」拖到句末
  expect(edit(VALUE, [replace(2, 5), { stepType: 'replace', from: 5, to: 5, slice: { content: [{ type: 'text', text: '击 ' }, chip] } }]).line).toBe('点 联系击 |')
  expect(edit(VALUE, [replace(1, 3), replace(6, 6, '点击')], { maxLength: 3 }).line).toBe(' | 联系点击')
})

test('换行收成空格，撤销原样执行', () => {
  expect(edit(VALUE, [replace(8, 8, '第一行\n第二行\n')]).line).toBe('点击 | 联系第一行 第二行')
  const undo = { steps: [replace(1, 1, '很长很长很长')], origin: 'history' }
  expect(guardFixedText(undo, { value: VALUE, fixedText: FIXED, maxLength: 2, selection: undefined })).toBe(undo)
})

test('随机改动：固定文字始终只有一个，字数不越过上限，位置和编辑器一致', () => {
  let seed = 7
  const random = (n: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed % n
  }
  const pieces = ['', 'a', '好', '😀', '转人工', '一二三四', 'x转人工y', '\n', '甲\n乙', ' ']
  let value: FixedTextValue = { before: '', after: '' }
  for (let i = 0; i < 4000; i++) {
    let raw = value.before + CHIP + value.after
    const steps: RichStepJSON[] = []
    // 编辑器给的位置不会落在一个表情中间
    const snap = (at: number) => (/[\udc00-\udfff]/.test(raw[at] ?? '') ? at + 1 : at)
    for (let k = random(4) === 0 ? 2 : 1; k > 0; k -= 1) {
      const from = snap(random(raw.length + 1))
      const to = random(3) === 0 ? raw.length : snap(Math.min(raw.length, from + random(4)))
      const text = pieces[random(pieces.length)]
      steps.push(replace(from + 1, to + 1, text))
      raw = raw.slice(0, from) + text + raw.slice(to)
    }
    const before = fixedTextLength(value)
    const { line, caret, tr } = edit(value, steps, { origin: random(2) === 0 ? 'paste' : 'input', caret: 1 + random(value.before.length + value.after.length + 2), maxLength: 12 })
    const parts = line.split('|')
    expect(parts.length).toBe(2)
    expect(line.includes(CHIP) || line.includes('\n')).toBe(false)
    const next = { before: parts[0], after: parts[1] }
    expect(fixedTextLength(next) <= Math.max(12, before)).toBe(true)
    if (tr?.selection) expect(caret! >= 1 && caret! <= line.length + 1).toBe(true)
    // 外部改值算出来的步骤走到同一个结果
    expect(apply(value, { steps: fixedTextSteps(value, next) }).replace(CHIP, '|')).toBe(line)
    value = next
  }
})

test('换行、制表收成一个空格：几万个连着的空白也立刻收完', () => {
  expect(singleLine('\r\n甲 \t 乙\n\n丙  丁\n')).toBe('甲 乙 丙  丁')
  expect(singleLine(' \n甲\n ')).toBe(' 甲 ')
  // 和原来的写法逐个对照
  const before = (text: string) => text.replace(/^[\r\n]+|[\r\n]+$/g, '').replace(/\s*[\r\n\t]+\s*/g, ' ')
  let seed = 7
  const random = (n: number) => (seed = (seed * 16807) % 2147483647) % n
  for (let k = 0; k < 5000; k++) {
    const text = Array.from({ length: random(9) }, () => ['甲', ' ', ' ', '\n', '\r', '\t', '\u3000'][random(7)]).join('')
    expect([text, singleLine(text)]).toEqual([text, before(text)])
  }
  for (const blank of [' ', '\n']) {
    const started = Date.now()
    expect(singleLine(`甲${blank.repeat(100_000)}乙`).length).toBe(blank === ' ' ? 100_002 : 3)
    expect(Date.now() - started < 500).toBe(true)
  }
})
