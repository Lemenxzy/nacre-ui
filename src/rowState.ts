import { context } from 'nsh'

/**
 * 内容所在的行是否处于选中底色上（ListRow selected）。行内要换一档颜色才够对比度的文字读它，
 * 例如 Highlight 的命中段在选中底上换 brand-text-selected。默认不在选中行里
 */
export const RowSelectedContext = context<() => boolean>(() => false)

/** 行尾操作正浮在内容右端（ListRow 的 actions 悬停或聚焦才显现）。贴着右缘的时间读它，自己让开，不露出半个字 */
export const RowCoveredContext = context<() => boolean>(() => false)

/** 所在的行能拖动排序（ReorderRow）：`lifted` 是整行正浮着，`lane` 是给行首抓手让出以后，内容从行左缘多远开始（没有抓手是 0） */
export const RowReorderContext = context<{ lifted: () => boolean; lane: () => number } | null>(null)
