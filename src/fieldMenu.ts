import { context, token } from 'nsh'
import { menuItemHeight } from './controlMetrics'
import { controlBase } from './style'
import { TOUCH } from './textSize'

// 文字的起点包含浮层描边 1 和行外边距 4。只改变左侧，右侧的勾仍与触发器箭头同轴。
// 估宽缓存只记文字宽度，每次布局再取当前内边距，换主题时不必重扫所有选项。
export const fieldTextInset = () => Number(token('field-px-sm'))
// 行左距默认 8（px-2），跟着字段内边距相对本端默认值的差量走；触控默认字段内边距 10 时同样是 8
export function fieldMenu(inset = fieldTextInset) {
  const row = () => Math.max(0, 8 + inset() - controlBase('sm', TOUCH).field)
  return {
    row,
    search: () => row() + 4,
    extra: () => row() - 8,
  }
}

export const defaultFieldMenu = fieldMenu()
export const ComboFieldMenu = context(defaultFieldMenu)

/** 组标题一行的高（各列表的 groupClass 都是 h-7） */
const GROUP_H = 28
/** 列表放到这么高还不滚动：默认密度正好 8 行（组件标准 9.7），别的密度能放下的行数不一定是 8 */
const LIST_LIMIT = 256

/** 本地搜索留下的选项，口径同 nsh/base 的 Select 和 Command：标题或别名里有搜索词就算，不分大小写 */
export function* menuMatches<T extends { label: string; keywords?: readonly string[] }>(options: Iterable<T>, query: string): Generator<T> {
  const word = query.trim().toLowerCase()
  for (const option of options) {
    if (!word || option.label.toLowerCase().includes(word) || option.keywords?.some((text) => text.toLowerCase().includes(word))) yield option
  }
}

/** 列表从上到下每一块的高：相邻同组的前面有一行组标题，`rowHeight` 给自定义行的高 */
export function* menuBlocks<T extends { label: string; group?: string }>(options: Iterable<T>, rowHeight?: (option: T) => number): Generator<number> {
  let group: string | undefined
  for (const option of options) {
    if (option.group && option.group !== group) yield GROUP_H
    group = option.group
    yield Math.max(menuItemHeight(), rowHeight?.(option) ?? 0)
  }
}

/**
 * 列表占多高。放得下就是全部行的高；放不下（scrolls）停在某一行的正中，露出半行字，看得出下面还有（组件标准 6.11）。
 * 数到停下的那一行为止，选项上万也只看前面几行
 */
export function menuListHeight(blocks: Iterable<number>): { height: number; scrolls: boolean } {
  let top = 0
  for (const height of blocks) {
    const middle = top + height / 2
    if (middle >= LIST_LIMIT) return { height: middle, scrolls: true }
    top += height
  }
  return { height: top, scrolls: false }
}
