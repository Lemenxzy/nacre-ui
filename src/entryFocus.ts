import { cleanup, signal, untracked } from 'nsh'
import type { FieldNode } from './firstField'
import { TOUCH } from './textSize'

/**
 * 浮层打开、整块换内容时，焦点放哪（组件标准 3.21）：里面的输入框自己拿了焦点（autoFocus）就不动；
 * 没有就进第一个输入框；一个输入框也没有，危险确认落在「取消」上（3.26），别的落在浮层这块面上。
 * `content` 说现在放的是哪一份内容：同一个浮层里整块换内容的给它
 */
export function createEntryFocus(surface: () => FieldNode | undefined, content: () => unknown = () => undefined) {
  let field: FieldNode | undefined
  let safe: FieldNode | undefined
  /** 上面两个是哪一份内容里的 */
  let owner = untracked(content)
  /** 内容整块换掉以后，上一份登记的已经不在了。新的一份建好时就会来登记，比外面的 effect 早，所以每次用到时现比 */
  const refresh = () => {
    const now = untracked(content)
    if (now === owner) return
    owner = now
    field = safe = undefined
  }
  /** 焦点从别处进到浮层里几次了 */
  let arrivals = 0
  /** 焦点停在浮层这块面上：平台的模态层一打开就先放在这，不算有人接管 */
  let onSurface = false
  const ring = signal(false)
  let frame = 0
  const cancel = () => cancelAnimationFrame(frame)
  cleanup(cancel)
  return {
    /** 交给 `FirstField.Provider`，收里面第一个能填的输入框。手机上进输入框会把键盘顶起来，不收 */
    register: TOUCH ? undefined : (node: FieldNode) => {
      refresh()
      field ??= node
    },
    /** 交给 `SafeButton.Provider`，收危险确认里的「取消」 */
    registerSafe: TOUCH ? undefined : (node: FieldNode) => {
      refresh()
      safe ??= node
    },
    /** 接在浮层根的 `onFocusIn` 上 */
    arrived: () => { arrivals++ },
    /** 接在浮层根的 `onFocus`、`onBlur` 上 */
    surfaceFocused: (on: boolean) => {
      onSurface = on
      if (!on) ring.set(true)
    },
    /** 浮层这块面拿着焦点时要不要画环。刚打开、马上要交给里面的「取消」或输入框时不画，免得整张卡先闪一圈（组件标准 3.23） */
    surfaceRing: ring,
    /** 把焦点放进去。隔两帧再看：autoFocus 要等画出来才生效，真窗口里「焦点进来了」还要再晚一帧才报，早了会把它抢走 */
    enter: () => {
      cancel()
      const before = arrivals
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          refresh()
          const to = arrivals === before || onSurface ? (field ?? safe ?? surface()) : undefined
          to?.focus()
          if (!to || to === surface()) ring.set(true)
        })
      })
    },
    cancel,
  }
}

/** 里面没有输入框时，焦点落脚的那块面（抽屉、推入的一层）：平时 Tab 停不到，要落的那一下才能停，焦点一走就收回 */
export function createLanding() {
  const on = signal(false)
  let node: FieldNode | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  const cancel = () => clearTimeout(timer)
  cleanup(cancel)
  return {
    /** 接在这块面的 `focusable` 上 */
    focusable: () => (on() ? true : undefined),
    ref: (view: FieldNode) => { node = view },
    /** 接在这块面的 `onBlur` 上 */
    left: () => on.set(false),
    /** 先变成能停的，下一拍再把焦点放上去 */
    focus: () => {
      on.set(true)
      timer = setTimeout(() => node?.focus(), 0)
    },
    cancel,
  }
}
