import { Text, computed } from 'nsh'
import { fullText } from './fullText'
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

/** 一层最多放几段：带提示的文字里子项满 32 个，引擎会让整个应用退出（FINDINGS 431） */
const GROUP = 24

/** 段数超过一层放得下的，分成几组；看得见的只有一两行，两层也放不下的并成最后一段 */
function grouped(parts: Part[]): Part[][] {
  const most = GROUP * GROUP
  const kept = parts.length > most ? [...parts.slice(0, most - 1), { text: parts.slice(most - 1).map((part) => part.text).join(''), hit: false }] : parts
  return Array.from({ length: Math.ceil(kept.length / GROUP) }, (_, i) => kept.slice(i * GROUP, (i + 1) * GROUP))
}

export type HighlightProps = {
  /** 原文，照原样显示，大小写不变 */
  text: string
  /** 要找的字，直接接搜索框的值：不分大小写，每一处命中都高亮；空串或不给时整行没有高亮 */
  keyword?: string
  /**
   * 最多显示几行
   * @default 1
   */
  lines?: 1 | 2
  /**
   * 文字截断时，悬停显示全文。所在的行自己会弹出整条预览时传 false。
   * @default true
   */
  showFullText?: boolean
  /** 整行文字的类：字号、颜色、字重和布局。命中段的颜色、字重由组件定，字重按这里写的加一档 */
  class?: string
  /** 测试用的标识，挂在整行文字上 */
  testID?: string
}

/**
 * 默认单行文字，摘要可传 lines={2} 允许换行。命中关键字的部分换品牌文字色并加到 500（Spotlight 的命中也加粗）；不加底色。
 * 只靠颜色时中性主题下命中段对旁边只有 2.5:1（WCAG 1.4.1，2026-11-27 组件交互复评）。高亮不是选中态，不受 §6「选中不改字重」约束。
 * 文字本身已是 500 / 600（标题、主题）时加粗不出差别，命中段再加 1pt 点状下划线（中性主题下命中色对正文只有约 1.3:1）。
 * 在选中行里（RowSelectedContext）换 brand-text-selected：brand-text 叠在 selected-tint 上不到 4.5:1。
 * 在菜单当前行里跟着整行换前景色
 */
export function Highlight(props: HighlightProps) {
  const full = fullText(() => props.text)
  const wanted = () => props.showFullText !== false
  // 命中段只加重不减重：600 的标题里命中段仍是 600
  const hitWeight = () => (/\bfont-(semibold|bold)\b/.test(props.class ?? '') ? 'font-semibold' : 'font-medium')
  // 本来就加粗的文字，命中段靠下划线跳出来
  const weighted = () => /\bfont-(medium|semibold|bold)\b/.test(props.class ?? '')
  const inSelectedRow = RowSelectedContext()
  const hitColor = () => (inSelectedRow() ? 'text-brand-text-selected' : 'text-brand-text')
  const parts = computed(() => splitByKeyword(props.text, props.keyword ?? ''))
  const pieces = (list: () => Part[]) => (
    <Each of={list()} key="index">
      {(part) => (
        <Text class={part().hit ? `${hitWeight()} ${hitColor()} ${MENU_CURRENT_TEXT}` : undefined}
          style={part().hit && weighted() ? HIT_UNDERLINE : undefined}>
          {part().text}
        </Text>
      )}
    </Each>
  )
  return (
    <Text
      testID={props.testID}
      class={`${props.lines === 2 ? 'line-clamp-2' : 'truncate'} ${props.class ?? ''}`}
      onTextLayout={wanted() ? full.onTextLayout : undefined}
      tooltip={wanted() ? full.tip() : undefined}
    >
      <If when={parts().length > GROUP} else={pieces(parts)}>
        <Each of={grouped(parts())} key="index">{(group) => <Text>{pieces(group)}</Text>}</Each>
      </If>
    </Text>
  )
}
