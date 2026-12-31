import { cleanup, signal, untracked } from 'nsh'
import type { Accessor } from 'nsh'
import { createSurfaceScope } from './Activity'
import type { SurfaceScope } from './Activity'
import { fieldOutside, focusLoose, refocusField, watchFields } from './focusMemory'
import type { Focusable } from './focusMemory'
import { windowFocused } from './keyboardHolder'
import { createPressHold } from './leaveGuard'
import { popupAbove, popupsOpened } from './menu'
import { useOverlayWindow } from './overlayWindow'
import { TOUCH } from './textSize'
import { inSight } from './viewport'
import type { Viewport } from './viewport'

/**
 * 按在外面以后，这么久以内收起的都算点外面收起的（毫秒）。调用方收之前常常先量一下位置、等一拍，隔一两帧才收：
 * 当成别的收法，焦点会从刚点中的输入框抢回来。更久的和这一下没有关系
 */
const AWAY = 200

export type LeaveFocusOptions = {
  /** 键盘焦点此刻在面里 */
  inside: () => boolean
  /** 收起后焦点还给谁，返回 undefined 就不还 */
  home: () => Focusable | undefined
  /** 画在 `Overlay` 里：macOS 上自己占一个小窗口，键盘跟着小窗口走。抽屉画在页面里，不给 */
  overlay?: boolean
  /**
   * 收起时谁也没拿着焦点也还，哪怕焦点从来没进来过（组件标准 3.21）。
   * 没有触发器、打开时不挪焦点的（FloatingLayer）不给，只还进来过的
   */
  loose?: boolean
  /**
   * 不是点外面收起的，也先看清焦点有没有被送去别处，再还。里面的按钮、`onOpenChange` 里都可能刚把焦点送去外面的输入框，
   * 这时还没报上来，当场还会盖掉它（FINDINGS 494）。不给就当场还：要送去别处的，由 `home` 返回那一个
   */
  late?: () => boolean
  /** 它上面又开了别的浮层，焦点归那一层。不给时看它建好以后又开过的，自己也登记了浮层的（`trackPopup`）要给 */
  covered?: () => boolean
  /** 打开它的控件被哪块滚动区裁着（`useViewport`），不给就只看窗口。点外面收起时，看不见的不还 */
  viewport?: Viewport
  /** 建好时还没打开（一直挂着的气泡）。打开以前卸掉的，焦点不归它还 */
  closed?: boolean
  /** 听不听得到按在外面，默认听得到。听不到的（来电卡）不记「刚才在里面」：记了没有谁来清 */
  hears?: () => boolean
}

/** 按在面外的那一刻。键盘在不在面的手里，外面拿着焦点的输入框是谁，一共开过几个浮层 */
export type PressOutside = { had: boolean; field: Focusable | null; popups: number }

export type LeaveFocus = {
  /** 放进 `SurfaceScopeContext`，包住内容 */
  scope: SurfaceScope
  /** 收起以后整块面不接键盘，写在最外面那一层的 `accessibilityState` 上：Tab 走不进、`focus()` 放不进，正拿着的焦点放出来 */
  sealed: Accessor<{ disabled: true } | undefined>
  /** 焦点进出面时叫 */
  changed: () => void
  /** 按在面里。真窗口里用鼠标按里面的按钮，焦点会离开又不落到别处，光看 `inside` 会当成已经移走 */
  pressedInside: () => void
  /** 按下那一刻的样子。量完位置才知道按没按在外面的，按下时先取一份，量完交给 `pressedOutside`：量的那一会儿焦点可能已经走了 */
  atPress: () => PressOutside
  /** 按在面外，收起以前叫。不给 `press` 就取此刻的 */
  pressedOutside: (press?: PressOutside) => void
  /** 按了 Esc，收起以前叫：没有连按的第二下，焦点一到外面，回车、空格就归外面 */
  escaped: () => void
  /**
   * 按 Tab 走出去了，问调用方收不收：`ask` 里当场收起的，焦点还给打开它的控件；不肯收（正在改名）的不还，键盘接着往外走。已经收起、卸下的不问。
   * 不要在事件处理里直接叫，放进微任务：事件处理里收起要等整段跑完才算，调用方随后把焦点送去别处的会被盖掉
   */
  walkedOut: (ask: () => void) => void
  /** 键盘还在它手里：焦点在里面；或者刚才在里面、按过里面，现在谁也没拿着 */
  engaged: () => boolean
  /** 开始收起。点外面收起的不看 `always`；别的 `always` 为真时，看不出键盘在谁手里也还，明摆着在外面别处的才不还 */
  leave: (always?: boolean) => void
  /** 动画放完、卸下了 */
  gone: () => void
  /** 又打开了：回到没收起的样子 */
  opened: () => void
}

/**
 * 不挡住页面的浮层（抽屉、悬浮面板、气泡、账号菜单）收起时，键盘归谁（组件标准 3.18、3.21）。
 *
 * - 按 Esc、按里面的按钮、程序收起的，焦点当场还给打开它的控件，整块面随即不接键盘。
 * - 点外面收起的，先等一等看焦点去了哪：点的是输入框，焦点归它；点的是空白处，谁也没拿到，照样还回去。
 *   打开它的控件已经滚出画面的不还：一得焦页面就滚回它那里，人正看着的地方没了。按 Esc 收起的照旧还。
 *
 * macOS 真窗口里，画在 `Overlay` 里的点空白处，键盘不会离开它的小窗口；点外面的输入框，输入框报了得焦，键盘却还在小窗口手里，
 * 浮层一卸下就全丢了（FINDINGS 336）。所以等的时候一直拦着回车和空格，等到了再替输入框放一次焦点，最后才封上这块面
 */
export function createLeaveFocus(options: LeaveFocusOptions): LeaveFocus {
  const window = useOverlayWindow()
  // 没有 `OverlayScope` 的窗口里查不全：点的可能是直接用的 nsh 输入框，宁可不还，也不抢
  const scoped = windowFocused(window) !== undefined
  const { scope, turn } = createSurfaceScope()
  const sealed = signal(false)
  /**
   * 刚才在里面：焦点进来过，或者按过里面，之后还没按外面。真窗口里按在外面，先报焦点离开、后报按下，
   * 光看焦点会当成早就不在里面了（FINDINGS 336 的反面：键盘其实还在小窗口手里，回车会按到里面的按钮）
   */
  let inside = false
  const hears = () => untracked(() => options.hears?.()) !== false
  /** 点外面收起的 */
  let away: PressOutside | undefined
  let leaving = options.closed === true
  let returned = false
  let walked = false
  /** 已经卸下。带着焦点卸掉的自己收不到焦点离开，`options.inside` 停在旧的上 */
  let removed = false
  let stop: (() => void) | undefined
  const held = () => !removed && options.inside()
  const presses = createPressHold(held)
  /** 建好时一共开过几个浮层 */
  const born = popupsOpened()

  const engaged = () => held() || (inside && focusLoose(window))
  const covered = () => untracked(options.covered ?? (() => popupAbove(window, born)))
  /** 谁也没拿着。点的那一下、或者在它上面又开了别的浮层，焦点归那一个 */
  const nobody = () => scoped && focusLoose(window) && !(away ? popupAbove(window, away.popups) : covered())
  /** 收起时焦点归打开它的控件 */
  const mine = () => engaged() || (options.loose === true && nobody())
  /** 明摆着在外面别人手里。里面又开的浮层，焦点进出也报到这里，算在里面。没有 `OverlayScope` 的窗口只认得出库里的输入框、按钮、行 */
  const elsewhere = () => !engaged() && !focusLoose(window)
  const giveBack = () => {
    if (returned || TOUCH) return
    returned = true
    // 外面套着的面也在收起：焦点由它还给打开它的，还给里面的触发器就跟着一起没了
    if (!scope.outer?.leaving()) options.home()?.focus()
  }
  let homing = 0
  /**
   * 这块面报了离开，再连着三帧都没人拿着，才还。macOS 真窗口里按 Esc，过 17 到 33 毫秒才报离开，
   * 第一帧又当场就到，只数两帧会以为焦点还在
   */
  const giveLater = () => {
    if (TOUCH) return
    let last: boolean | undefined
    let same = 0
    const look = () => {
      homing = requestAnimationFrame(() => {
        const free = held() ? undefined : focusLoose(window)
        same = free === last ? same + 1 : 1
        last = free
        if (free === undefined || same !== 3) look()
        else if (free) giveBack()
      })
    }
    look()
  }
  const atPress = (): PressOutside => ({ had: untracked(engaged), field: fieldOutside(window, scope), popups: popupsOpened() })
  const seal = () => {
    turn(true)
    sealed.set(true)
  }
  /** `seen`：打开它的控件还看得见 */
  const settle = (seen = true) => {
    if (!away) return
    const { had, field } = away
    const now = fieldOutside(window, scope)
    const taken = now !== null && now !== field
    const back = !taken && seen && (held() || ((had || options.loose === true) && nobody()))
    stop?.()
    stop = undefined
    away = undefined
    if (taken && had && options.overlay) refocusField(window)
    if (back) {
      // 谁也没拿走，接下来和按 Esc 收起的一样
      presses.single()
      presses.hold(true)
      giveBack()
    } else presses.hold(false)
    seal()
    if (removed) presses.release()
  }
  /** 平台常常先报按下、晚一两帧才报焦点。登记过的输入框一得焦就知道，别的等两帧；打开它的控件还看不看得见，趁这时量好 */
  const wait = () => {
    const look = inSight(options.home(), options.viewport)
    let over = false
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => void look.then((seen) => { if (!over) settle(seen) }))
    })
    const unwatch = watchFields(window, () => settle())
    stop = () => {
      over = true
      cancelAnimationFrame(frame)
      unwatch()
    }
  }
  const gone = () => {
    removed = true
    // 关了动效的当拍就卸，还没看清焦点去了哪：接着等
    if (!stop) presses.release()
  }
  cleanup(() => {
    cancelAnimationFrame(homing)
    // 没经过收起、整块直接卸掉的，该还的也还
    if (!leaving && untracked(mine)) giveBack()
    gone()
  })
  return {
    scope,
    sealed: () => (sealed() ? { disabled: true } : undefined),
    changed: () => {
      if (!leaving && options.inside()) {
        away = undefined
        // 没有 `OverlayScope` 的窗口里，走到直接用的 nsh 控件上也查不出来，不记
        if (scoped && hears()) inside = true
      }
      presses.check()
    },
    pressedInside: () => {
      if (hears()) inside = true
      if (!leaving) away = undefined
    },
    atPress,
    pressedOutside: (press = atPress()) => {
      if (leaving) return
      away = press
      inside = false
      // 没有跟着收起的（先问要不要保存），不留到下一次
      setTimeout(() => { if (!leaving && away === press) away = undefined }, AWAY)
    },
    escaped: () => {
      if (!leaving) away = undefined
      presses.single()
    },
    walkedOut: (ask) => {
      if (leaving || removed) return
      away = undefined
      walked = true
      try {
        ask()
      } finally {
        walked = false
      }
    },
    engaged,
    leave: (always) => untracked(() => {
      leaving = true
      if (away) {
        turn(true)
        wait()
        // 还没看清焦点去了哪：人刚才在里面的，这时按的回车、空格都不算，面里直接绑在窗口上的也不响
        return presses.hold(away.had)
      }
      const own = mine()
      presses.hold(own)
      if (walked) giveBack()
      else if (own || (always && !elsewhere())) (options.late?.() ? giveLater : giveBack)()
      seal()
    }),
    gone,
    opened: () => {
      cancelAnimationFrame(homing)
      stop?.()
      stop = undefined
      away = undefined
      leaving = returned = removed = inside = false
      presses.release()
      turn(false)
      sealed.set(false)
    },
  }
}
