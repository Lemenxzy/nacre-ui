import { context } from 'nsh'

/**
 * 浮层是从谁里面打开的：表格给自己的内容提供，格子里的菜单、下拉、气泡、对话框打开时调它，收起时调返回的函数（menu.ts 的 trackPopup）。
 * popupOpen 只说库里有没有浮层开着：表格放在对话框、气泡里时它一直是真，分不出是不是表格自己的格子打开的
 */
export const PopupOwner = context<(() => () => void) | undefined>(undefined)
