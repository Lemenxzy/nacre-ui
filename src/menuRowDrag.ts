import { context } from 'nsh'
import type { JSX } from 'nsh'
import type { MenuEntry } from './menu'

/**
 * 库内用：下拉菜单里的行能往外拖（DockTabs 收在「更多」里的页签），由摆菜单的组件提供。
 * 拖着的时候菜单得开着，它一收，被拖的那一行没了，拖动跟着断；所以松了手、`moved` 变了才收
 */
export type MenuRowDrag = {
  /** 这一行拖的是什么，不能拖的给 undefined */
  of: (item: MenuEntry) => { value: unknown; preview: () => JSX.Element } | undefined
  /** 拖完会变的值，变了菜单就收起 */
  moved: () => unknown
}

export const MenuRowDragContext = context<MenuRowDrag | undefined>(undefined)
