import type { ScrollbarTheme } from 'nsh/base'
import { TRANSITION } from './motionTokens'
import { CellRoom } from './table/cellRoom'

/**
 * macOS 覆盖式滚动条（访达 / Safari）：滚动时出现、停下后淡出；平时无轨道、滑块 5pt；
 * 指针停在条上时滑块加粗到 7pt 并加深、出现浅轨道，拖动中保持
 */
const BAR = `group ${TRANSITION.color} hover:bg-scroll-track`
const THUMB = `rounded-full bg-scroll-thumb ${TRANSITION.color} group-hover:bg-scroll-thumb-hover group-active:bg-scroll-thumb-hover`

const theme: ScrollbarTheme = {
  mode: 'scrolling',
  motion: { idle: 1200, enter: 120, exit: 300 },
  minThumbLength: 36,
  vertical: {
    // scale-allow: 覆盖式滚动条照 macOS 11pt 轨道
    class: `absolute inset-y-0 right-0 w-[11px] py-[3px] pr-0.5 pl-1 hover:pl-0.5 ${BAR}`,
    thumbClass: THUMB,
  },
  horizontal: {
    // scale-allow: 覆盖式滚动条照 macOS 11pt 轨道
    class: `absolute inset-x-0 bottom-0 h-[11px] px-[3px] pb-0.5 pt-1 hover:pt-0.5 ${BAR}`,
    thumbClass: THUMB,
  },
}

export const scrollbarTheme = (): ScrollbarTheme => theme

/**
 * 组件体里调用，取滚动区该用的滚动条。在表格的格子里，包括从格子里打开的气泡、对话框，用 NSH 默认的那条：
 * 自己画的这条会让同一格里的东西都收不到指针，对话框里的按钮按不动，点到的是底下的行（FINDINGS 93）
 */
export const useScrollbar = (): ScrollbarTheme | true => (CellRoom() ? true : theme)
