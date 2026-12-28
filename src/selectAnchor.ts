import type { ViewRef } from 'nsh'
import type { TagTone } from './Tag'
/**
 * SelectMenu 和它里面的 SelectTrigger 共享开合状态，桌面还共享下拉对齐所需的两个尺寸：
 * - minWidth：触发器至少要多宽。触发器容得下最长的选项，浮层就总能与它同宽、左沿对齐，贴着窗口右缘也不会因为比触发器宽被挤着左移
 *   （原生弹出按钮同样按最长项定宽）；
 * - onWidth：触发器量到的真实宽度。浮层按它定宽，不按外面那层容器（容器可能被父布局拉宽）。
 * 组件只执行一次、触发器在 SelectMenu 的函数体里同步建出来，所以用一个建造期间有效的变量传，不走 context
 */
export type TriggerAnchor = {
  open: () => boolean
  minWidth?: () => number
  onWidth?: (width: number) => void
  /** 当前值是状态时的颜色：触发器在值前面画同一个状态点 */
  tone?: () => TagTone | undefined
  /** 选项里有状态色：菜单每行文字前留一列点位，触发器显示值时也留同一列，两边文字仍左对齐（下拉对齐铁规） */
  toned?: () => boolean
  /** 触发器是字段式（凸起、撑满所在行）：浮层与它同宽，行尾勾对着箭头；有选项读不全时才比它宽 */
  onField?: (field: boolean, textInset: () => number) => void
  /** 触发器自己写了 `block`：外层没写也按整行排，不然内外两层都按内容收，触发器只剩内边距那么宽 */
  onBlock?: () => void
  /** 没选时触发器上写的占位字。读屏名由外层定，外层拿到它才念得出「请选择」 */
  onPlaceholder?: (read: () => string | undefined) => void
}

let pending: TriggerAnchor | undefined

/** SelectMenu 调：在 build 期间建出来的 SelectTrigger 都拿到这份约定 */
export function withTriggerAnchor<T>(anchor: TriggerAnchor, build: () => T): T {
  const previous = pending
  pending = anchor
  try {
    return build()
  } finally {
    pending = previous
  }
}

/** SelectTrigger 在函数体里调一次：不在 SelectMenu 里时是 undefined */
export function takeTriggerAnchor(): TriggerAnchor | undefined {
  return pending
}

/**
 * DropdownMenu `selectLike` 与它触发器里的 Button 之间的约定（同上，建造期间有效的变量，不走 context）：
 * Button 把自己与宽报上来，菜单的浮层左沿贴着它（下拉对齐铁规：显示当前值并写回所选值的菜单也算下拉）；选项从菜单左边排，不对齐值
 */
export type ValueAnchor = {
  /** 按钮本身：菜单量它在窗口里的左右沿（不量外面可能被父布局拉宽的那层） */
  onTrigger: (node: ViewRef) => void
  onWidth: (width: number) => void
  /** 值至少留这么宽（最长的可选项），换值时按钮不变宽变窄 */
  valueMinWidth: () => number
  /**
   * 按钮是字段式（行尾上下箭头 chevrons-up-down）：报上箭头的左缘与宽（离按钮左沿），菜单行尾的勾对着它（下拉对齐铁规）；
   * 按钮至少 `fieldMinWidth` 宽（菜单要的宽），浮层与它同宽，勾才落得到箭头的竖线上
   */
  onTrail: (x: number, width: number) => void
  fieldMinWidth: () => number
}

let pendingValue: ValueAnchor | undefined

/** DropdownMenu 调：build 期间第一个建出来的 Button 拿到这份约定 */
export function withValueAnchor<T>(anchor: ValueAnchor, build: () => T): T {
  const previous = pendingValue
  pendingValue = anchor
  try {
    return build()
  } finally {
    pendingValue = previous
  }
}

/** Button 在函数体里调一次：只给第一个取的人（触发器里再套的按钮不抢），不在 selectLike 的 DropdownMenu 里时是 undefined */
export function takeValueAnchor(): ValueAnchor | undefined {
  const anchor = pendingValue
  pendingValue = undefined
  return anchor
}
