import { context } from 'nsh'
import { TOUCH } from './textSize'

/**
 * 勾选框、单选圈的悬停和按下（组件标准 3B）：接指针的是外面一整块点击区，变深的是里面看得见的那一块。
 * 点击区挂 `group`，里面用下面几段类，悬停、按下各深一档。点击区禁用时 `group-hover` 照样会来，所以每段都用 `group-disabled` 换回平常的颜色。
 * 勾选框摆在列表行里时，最近的 `group` 是行最外面那一层，它不带禁用，再按行的点击区 `list-row` 换回一次
 */

/** 没选中的边：对底至少 3.36 */
export const CHOICE_EDGE = 'border-control-border group-hover:border-muted-foreground group-active:border-foreground group-disabled:border-control-border group-disabled/list-row:border-control-border'
/** 没选中的边，铺在打开着的行、键盘当前行上：行底深一档，`control-border` 对它只有 2.7–2.9，换成正文色的 50%，对底至少 3.2 */
export const CHOICE_EDGE_ON_TINT = 'border-foreground/50 group-hover:border-foreground/70 group-active:border-foreground group-disabled:border-foreground/50 group-disabled/list-row:border-foreground/50'
/** 勾选框所在的那一行现在铺着选中、当前那一档的底吗。表格的勾选列、列表行、树形的行给 */
export const ChoiceOnTint = context<(() => boolean) | undefined>(undefined)
/** 勾上、半选的框：边和底同色 */
export const CHOICE_BOX_ON = TOUCH
  ? 'bg-primary-solid border-primary-solid group-active:bg-primary-solid-pressed group-active:border-primary-solid-pressed group-disabled:bg-primary-solid group-disabled:border-primary-solid group-disabled/list-row:bg-primary-solid group-disabled/list-row:border-primary-solid'
  : 'bg-primary border-primary group-hover:bg-primary-hover group-hover:border-primary-hover group-active:bg-primary-pressed group-active:border-primary-pressed group-disabled:bg-primary group-disabled:border-primary group-disabled/list-row:bg-primary group-disabled/list-row:border-primary'
/** 选中的单选圈 */
export const CHOICE_RING_ON = 'border-primary group-hover:border-primary-hover group-active:border-primary-pressed group-disabled:border-primary group-disabled/list-row:border-primary'
/** 单选圈中间的点 */
export const CHOICE_DOT = TOUCH
  ? 'bg-primary-solid group-active:bg-primary-solid-pressed group-disabled:bg-primary-solid group-disabled/list-row:bg-primary-solid'
  : 'bg-primary group-hover:bg-primary-hover group-active:bg-primary-pressed group-disabled:bg-primary group-disabled/list-row:bg-primary'
/** 整行能点的行：悬停铺浅底，按下再深一档。禁用的行 NSH 不给 hover、active，不用另外关 */
export const CHOICE_ROW = 'hover:bg-hover-tint active:bg-selected-tint'
