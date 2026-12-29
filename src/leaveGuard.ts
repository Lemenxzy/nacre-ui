import { cleanup, effect, keymap, untracked } from 'nsh'
import type { PressEvent } from 'nsh'
import type { Leave } from './motion'

const nothing = () => {}

/** 绑在窗口上的不算：⌘⏎，和没有控件接的回车、空格。后绑的先响应，所以抢先接下来；焦点在控件上、在输入框里的回车和空格照常 */
const holdWindow = () => {
  const submit = keymap.bind({ 'mod+enter': nothing }, { when: 'always', forFocus: true })
  const loose = keymap.bind({ enter: nothing, 'shift+enter': nothing, space: nothing, 'shift+space': nothing }, { when: 'notEditing' })
  return () => {
    submit()
    loose()
  }
}

/** 焦点在哪个控件上，回车、空格都不算。输入框里的空格是打字，照常 */
const holdFocused = () => {
  const enter = keymap.bind({ enter: nothing, 'shift+enter': nothing }, { when: 'always', forFocus: true })
  const space = keymap.bind({ space: nothing, 'shift+space': nothing }, { when: 'notEditing', forFocus: true })
  return () => {
    enter()
    space()
  }
}

/**
 * 从现在起按下的回车、空格、⌘⏎ 都不算，返回放开它的函数。浮层开始收起时接上、收完放开（组件标准 3.18）：
 * 连按两下回车只执行一次，第二下也不会落到刚拿回焦点的触发器或输入框上，把关掉的又打开、把草稿发出去
 */
export function holdPresses(): () => void {
  const bound = holdWindow()
  const focused = holdFocused()
  return () => {
    bound()
    focused()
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

/** 该拦的时候接上，不该拦的时候放开 */
const latch = (bind: () => () => void) => {
  let off: (() => void) | undefined
  return (on: boolean) => {
    if (on) off ??= untracked(bind)
    else {
      off?.()
      off = undefined
    }
  }
}

/**
 * 不挡住页面的浮层收起的途中，哪些回车、空格、⌘⏎ 不算（组件标准 3.18）。每次开始收起都 `hold`，收完或又打开时 `release`，卸下也会放开：
 * - 焦点在正在收起的面里（`inside`）的一直不算，走出去又走回来的也一样；
 * - 收起时人还在里面操作（`hold(true)`）的，绑在窗口上的到收完都不算：面里绑的 ⌘⏎ 卸下才解除，刚按 Esc 取消的紧接着就被它提交了；
 * - 焦点到了外面的控件上，只有可能是连按的第二下才不算：它还在路上，会把刚拿回焦点的按钮又打开。
 *   按 Esc 收起的没有第二下，收起以前先叫 `single`，焦点一到外面就放开，紧接着按的回车、空格归外面的控件。
 *
 * 是不是按回车收起的不去猜，不认得的一律拦到收完：按 ⌘⏎ 时 `inputModality` 不变，等接口的隔了很久才收。
 * `inside` 变了就叫 `check`
 */
export function createPressHold(inside: () => boolean): { single: () => void; hold: (mine: boolean) => void; check: () => void; release: () => void } {
  const bound = latch(holdWindow)
  const focused = latch(holdFocused)
  let closing = false
  let within = false
  let second = false
  let once = false
  const check = () => {
    bound(closing && (within || inside()))
    focused(closing && (second || inside()))
  }
  const release = () => {
    closing = false
    check()
  }
  cleanup(release)
  return {
    single: () => {
      once = true
      // 没有跟着收起的（先问要不要保存），不留到下一次
      setTimeout(() => { once = false }, 0)
    },
    hold: (mine) => {
      closing = true
      within = mine
      second = mine && !once
      check()
    },
    check,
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
