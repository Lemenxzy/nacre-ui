import { context } from 'nsh'

/**
 * 内容所在的行是否处于选中底色上（ListRow selected）。行内要换一档颜色才够对比度的文字读它，
 * 例如 Highlight 的命中段在选中底上换 brand-text-selected。默认不在选中行里
 */
export const RowSelectedContext = context<() => boolean>(() => false)
