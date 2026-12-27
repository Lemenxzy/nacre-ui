import { untracked } from 'nsh'
import type { MenuPoint } from '../menu'
import { originOf } from './rowIdentity'

/** 表格交给行操作的几件事 */
export type TableKeyboard = {
  /** 让出键盘，弹确认框之前调。NSH 0.11.0 起别处 `focus()` 就会接过键盘；更早的版本里点过行的表格一直占着，回车和空格仍进表格（FINDINGS 211） */
  release: () => void
  /** 把键盘拿回来 */
  takeBack: () => void
  /** 所在的页面没有切走 */
  visible: () => boolean
  /** 表格看得见，这条记录也还在表里 */
  shows: (row: unknown) => boolean
}

const tables = new Set<TableKeyboard>()
/** 最近一次右键：哪张表、哪一行、在哪一点。几张表可以画着同一条记录，光看记录分不清是从哪张表来的 */
let menu: { table: TableKeyboard; row: unknown; at: MenuPoint } | undefined

/** 表格登记自己，返回撤销登记的函数 */
export function shareKeyboard(table: TableKeyboard): () => void {
  tables.add(table)
  return () => {
    tables.delete(table)
    if (menu?.table === table) menu = undefined
  }
}

/** 表格里右键了一行，菜单弹在 `at` */
export function openedMenu(table: TableKeyboard, row: unknown, at: MenuPoint): void {
  menu = { table, row, at }
}

/** 应用给的是字符串或没给时没法和表里的行比，只能信那一点 */
const comparable = (row: unknown): boolean => typeof row === 'object' && row !== null

/**
 * 右键菜单是从哪张表弹出来的；不是从表格弹的返回 undefined。
 * 点和记录都要对得上，表格也还看得见：切了页、指针没动又在别的列表上右键，点是同一个，菜单却不是那张表的
 */
export function menuSource(row: unknown, at: MenuPoint | undefined): { shows: () => boolean; takeBack: () => void } | undefined {
  const from = menu
  if (!from || !untracked(from.table.visible)) return undefined
  if (at && (from.at.x !== at.x || from.at.y !== at.y)) return undefined
  if ((!at || comparable(row)) && originOf(from.row) !== originOf(row)) return undefined
  return { shows: () => from.table.shows(from.row), takeBack: () => tables.has(from.table) && from.table.takeBack() }
}

/** 有焦点的窗口里，表格都让出键盘 */
export const releaseTables = (): void => tables.forEach((table) => table.release())
