import { effect, inputModality, keymap, signal, untracked } from 'nsh'
import { useSurfaceBind } from './Activity'
import { MENU_CURRENT_ROW, MENU_PLAIN_ROW } from './menuRow'

const ENTRY_KEYS = ['up', 'down', 'home', 'end', 'enter'] as const

/**
 * 下拉用指针点开时没有当前行：只画指针停着的那行，按了键才画当前行；键盘打开的一开始就画。
 * nsh/base 的 Select 打开时高亮选中的行、Command 高亮第一行，弹层窗口拿到键盘时系统也会把焦点给第一行，所以由这里决定画不画
 */
export const menuRowClass = (): string => (inputModality() === 'keyboard' ? MENU_CURRENT_ROW : MENU_PLAIN_ROW)

/**
 * 指针点开、列表自己停在一行没画出来的首行上时（`waiting` 为真），第一下 ↓、Home、回车只把它亮出来，
 * 不然按 ↓ 会跳过第一行、按回车会选中没看见的行；第一下 ↑、End 到最后一个能选的（`toLast`，组件标准 9.13）
 */
export function revealOnFirstKey(waiting: () => boolean, toLast: () => void): void {
  const revealed = signal(untracked(inputModality) === 'keyboard')
  const follow = useSurfaceBind()
  effect(() => {
    if (revealed() || !waiting()) return
    const reveal = (key: (typeof ENTRY_KEYS)[number]) => () => {
      revealed.set(true)
      if (key === 'up' || key === 'end') toLast()
    }
    return follow(() => keymap.bind(Object.fromEntries(ENTRY_KEYS.map((key) => [key, reveal(key)])), { when: 'always', overFocused: true }))
  })
}
