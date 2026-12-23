import { Text, signal } from 'nsh'
import { textTooltip } from './HelpTip'
import { MENU_CURRENT_TEXT } from './menuRow'
import { RowSelectedContext } from './rowState'

type Part = { text: string; hit: boolean }

const HIT_UNDERLINE = { textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationThickness: 1, textUnderlineOffset: 2 } as const

/** 按关键字（不区分大小写）切开，命中段落单独成段 */
export function splitByKeyword(text: string, keyword: string): Part[] {
  const k = keyword.trim().toLowerCase()
  if (!k) return [{ text, hit: false }]
  const lower = text.toLowerCase()
  const parts: Part[] = []
  let cursor = 0
  for (let at = lower.indexOf(k); at >= 0; at = lower.indexOf(k, cursor)) {
    if (at > cursor) parts.push({ text: text.slice(cursor, at), hit: false })
    parts.push({ text: text.slice(at, at + k.length), hit: true })
    cursor = at + k.length
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), hit: false })
  return parts
}

/**
 * 默认单行文字，摘要可传 lines={2} 允许换行。命中关键字的部分换品牌文字色并加到 500（Spotlight 的命中也加粗）；不加底色。
 * 只靠颜色时中性主题下命中段对旁边只有 2.5:1（WCAG 1.4.1，2026-11-27 组件交互复评）。高亮不是选中态，不受 §6「选中不改字重」约束。
 * 文字本身已是 500 / 600（标题、主题）时加粗不出差别，命中段再加 1pt 点状下划线（中性主题下命中色对正文只有约 1.3:1）。
 * 在选中行里（RowSelectedContext）换 brand-text-selected：brand-text 叠在 selected-tint 上不到 4.5:1。
 * 在菜单当前行里跟着整行换前景色
 */
export function Highlight(props: {
  text: string
  keyword?: string
  /** 最多显示的行数，默认 1 行。 */
  lines?: 1 | 2
  /** 文字截断时，悬停显示全文。已有整行预览时无需开启。 */
  showFullText?: boolean
  class?: string
  testID?: string
}) {
  const laidOut = signal<string | null>(null)
  const truncated = () => laidOut() !== null && laidOut() !== props.text
  // 命中段只加重不减重：600 的标题里命中段仍是 600
  const hitWeight = () => (/\bfont-(semibold|bold)\b/.test(props.class ?? '') ? 'font-semibold' : 'font-medium')
  // 本来就加粗的文字，命中段靠下划线跳出来
  const weighted = () => /\bfont-(medium|semibold|bold)\b/.test(props.class ?? '')
  const inSelectedRow = RowSelectedContext()
  const hitColor = () => (inSelectedRow() ? 'text-brand-text-selected' : 'text-brand-text')
  return (
    <Text
      testID={props.testID}
      class={`${props.lines === 2 ? 'line-clamp-2' : 'truncate'} ${props.class ?? ''}`}
      onTextLayout={props.showFullText ? (e) => laidOut.set(e.lines.map((line) => line.text).join('')) : undefined}
      tooltip={props.showFullText && truncated() ? textTooltip(props.text) : undefined}
    >
      <Each of={splitByKeyword(props.text, props.keyword ?? '')} key="index">
        {(part) => (
          <Text class={part().hit ? `${hitWeight()} ${hitColor()} ${MENU_CURRENT_TEXT}` : undefined}
            style={part().hit && weighted() ? HIT_UNDERLINE : undefined}>
            {part().text}
          </Text>
        )}
      </Each>
    </Text>
  )
}
