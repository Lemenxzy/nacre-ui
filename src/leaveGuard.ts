import { cleanup, effect, keymap, untracked } from 'nsh'
import type { PressEvent } from 'nsh'
import type { Leave } from './motion'

const nothing = () => {}

/**
 * 从现在起按下的回车、空格、⌘⏎ 都不算，返回放开它的函数。浮层开始收起时接上、收完放开（组件标准 3.18）：
 * 连按两下回车只执行一次，第二下也不会落到刚拿回焦点的触发器或输入框上，把关掉的又打开、把草稿发出去。
 * 控件自己会接回车和空格，调用方也会绑 ⌘⏎ 提交；后绑的先响应，所以在窗口上抢先接下来。输入框里的空格是打字，照常
 */
export function holdPresses(): () => void {
  const enter = keymap.bind({ enter: nothing, 'shift+enter': nothing, 'mod+enter': nothing }, { when: 'always', forFocus: true })
  const space = keymap.bind({ space: nothing, 'shift+space': nothing }, { when: 'notEditing', forFocus: true })
  return () => {
    enter()
    space()
  }
}

/** 组件体里调用：`leave` 开始收起就接管按键，收完或又打开时放开。指针那边用 `leavingPointer` */
export function holdPressesOnLeave(leave: Leave | undefined): void {
  effect(() => {
    if (leave?.leaving()) return untracked(holdPresses)
  })
}

/**
 * 开始收起以后，里面不再接点击，点击穿过去归下面一层。写在 `style` 的最后：
 * 没有遮罩的写在浮层最外面那一层（`Overlay`），点击直接给页面，只写在里面那块面上会停在 `Overlay` 自己身上；
 * 带遮罩的写在卡片、面板上，遮罩不写，撤完以前继续挡着，双击的第二下落在遮罩上，不漏到底下的页面
 */
export function leavingPointer(leave: Leave | undefined): { pointerEvents?: 'none' } {
  return leave?.leaving() ? { pointerEvents: 'none' } : {}
}

/** 收起的途中又按 Esc、又点遮罩或 ×：一次收起只叫一次 `onClose` */
export function closeOnce<A extends unknown[]>(leave: Leave | undefined, close: (...args: A) => void): (...args: A) => void {
  return (...args) => {
    if (!untracked(() => leave?.leaving())) close(...args)
  }
}

/**
 * 同上，给没有 `leave` 的浮层（NSH 自己管进退场的）：收起时 `hold`，收完（`onClose`）或又打开时 `release`；卸下也会放开
 */
export function createPressHold(): { hold: () => void; release: () => void } {
  let held: (() => void) | undefined
  const release = () => {
    held?.()
    held = undefined
  }
  cleanup(release)
  return {
    hold: () => {
      release()
      held = untracked(holdPresses)
    },
    release,
  }
}

/**
 * 点遮罩关。双击按钮打开浮层时，第二下正好落在刚出来的遮罩上，那一下不算（组件标准 3.18）。
 * 看这一串点击的第一下点在哪：从遮罩上开始的，第几下都算，保存中点过一下没关、存完马上再点也关得掉。
 * 每打开一次建一个新的
 */
export function scrimPress(close: () => void): (e: PressEvent) => void {
  let began = false
  return (e) => {
    if (e.clickCount < 2) began = true
    if (began) close()
  }
}
