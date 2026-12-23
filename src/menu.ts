import { effect, signal, untracked } from 'nsh'
import type { JSX } from 'nsh'
import type { IconName } from './Icon'
import { joinText } from '../text'

/**
 * 菜单项的种类，显式写，不靠字段推断（组件库产品化 P0）：
 * `item`（默认，可省）普通项；`heading` 组标题（小字、次要色、不响应、键盘跳过）；`separator` 分隔线。
 * 原来「没有 onSelect 就是组标题」「禁用且没有 onSelect 就是标题」的推断已去掉：没有 onSelect 的普通项是禁用项
 */
export type MenuEntryType = 'item' | 'heading' | 'separator'

/**
 * 一条菜单项。`icon` 行首 14 图标；`detail` 行尾补充说明（状态、提示，次要色，手机上也画）；`shortcut` 行尾快捷键（muted、tabular，只在桌面画）；`destructive` 危险项红字；`checked` 行尾勾选列打勾（component-standard.md §9）
 */
export type MenuEntry = {
  type?: MenuEntryType
  label?: string
  disabled?: boolean
  checked?: boolean
  destructive?: boolean
  /** 行尾的补充说明：项的状态或提示，不是快捷键；和项名一起进读屏名 */
  detail?: string
  shortcut?: string
  icon?: IconName
  /** 行首自定义内容（在线点、头像），给了就不画 icon；宽度由调用方给 */
  leading?: JSX.Element
  onSelect?: () => void
  /** 这一行的 testID：写了就用它，不写是 `${菜单 testID}-item-${序号}`。按权限、状态增减的菜单写上，别的项增减时它不变 */
  testID?: string
  /** 子菜单：从行旁弹出，→ / Enter 打开、← / Esc 先收子菜单；父行本身不可选，`checked` 表示当前值在子菜单里 */
  submenu?: readonly MenuEntry[]
}

/**
 * 普通项能不能选（DropdownMenu、GrowMenu、触控菜单共用一份判断，component-standard §1）：显式 `disabled`，
 * 或既没有 `onSelect` 也没有子菜单的叶子项都是禁用行——键盘跳过、读屏报 disabled、点了不响应。组标题、分隔线不走这里
 */
export function menuItemDisabled(item: { disabled?: boolean; onSelect?: () => void; submenu?: unknown }): boolean {
  return item.disabled === true || (!item.onSelect && item.submenu === undefined)
}
/** 菜单行的读屏名：项名与 detail 用当前语言的逗号连起来；快捷键不拼进去（和系统菜单一样） */
export function menuItemLabel(item: { label?: string; detail?: string }): string {
  return joinText([item.label, item.detail])
}

export type MenuPoint = { x: number; y: number }

/**
 * 库里开着几个浮层（下拉、筛选编辑器、菜单）。表格这类挂全局方向键 / 回车的组件在有浮层时让出按键，
 * 否则 keymap 先于浮层里的列表收到 ↑↓ ⏎：高亮不动、回车关掉弹层却没选上（keymap 的 when 只分「是否在编辑文字」）
 */
const openPopups = signal(0)

export const popupOpen = (): boolean => openPopups() > 0

/** 登记一个开着的浮层，返回撤销函数（只生效一次） */
export function holdPopup(): () => void {
  openPopups.update((n) => n + 1)
  let held = true
  return () => {
    if (!held) return
    held = false
    openPopups.update((n) => Math.max(0, n - 1))
  }
}

/** 跟着 open 登记 / 撤销；组件卸载时一并撤销 */
export function trackPopup(open: () => boolean): void {
  effect(() => {
    if (!open()) return
    return untracked(holdPopup)
  })
}
