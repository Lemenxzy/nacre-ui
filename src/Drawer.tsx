import { Overlay, View, cleanup, context, createAnimatedValue, effect, inputModality, reduceMotion, signal, untracked } from 'nsh'
import type { Accessor, Bounds, JSX, MotionSpec, Point, ViewRef } from 'nsh'
import { IconButton } from './IconButton'
import { PaneHeader } from './PaneHeader'
import { SurfaceLockContext, createSurfaceLock, useSurfaceLock } from './surfaceLock'
import type { PaneHeaderCopy } from './PaneHeader'
import { popupOpen } from './menu'
import { FOCUS_HOST, FOCUS_OUTLINE_PART, FOCUS_OUTLINE_PART_INSET, presenceMotion, reducedFade, springMotion } from './motion'
import type { Leave } from './motion'
import { drawerShadowStyle, splitGripClass, splitThumbClass } from './surface'
import { joinText, uiText } from '../text'
import type { PartedText } from '../text'
import { EscapeClose, useWindowKeymap } from './Activity'
import { EscapeFirstContext, createEscapeFirst } from './escapeFirst'
import { SurfaceToneContext } from './cardSurface'
import { createEntryFocus, createLanding } from './entryFocus'
import { FirstField } from './firstField'
import { FieldDetails } from './Field'
import { focusLoose } from './focusMemory'
import { windowFocused } from './keyboardHolder'
import { createPressHold, leavingPointer } from './leaveGuard'
import { useOverlayWindow } from './overlayWindow'

export const DRAWER_MIN = 480
const PAGE_MIN = 360
/** 焦点停在左缘时，按一次左右方向键改多少宽 */
const KEY_STEP = 16

/** 滑入滑出：右移 32 + 淡入淡出；减少动态效果时只淡 80ms */
export function drawerSlide(reduced: boolean, dir: 'in' | 'out'): MotionSpec {
  const spec = dir === 'in' ? springMotion({ opacity: [0, 1], translateX: [32, 0] }, 'glide') : springMotion({ opacity: [1, 0], translateX: [0, 32] }, 'crispFast')
  return reducedFade(spec, reduced)
}

export type DrawerProps = {
  /** 想要的宽度；放不下时先压到 `room - pageMin`，最小 `minWidth`，任何时候不超过 `room` */
  width: number
  /**
   * 所在区域的宽度，调用方量好传进来；0 表示还没量到
   * @default 0
   */
  room?: number
  /**
   * 用户改了宽度：拖左缘松手时，或焦点停在左缘按左右方向键（每次 16）。把新宽度存下来，再从 `width` 传回来。
   * 不给就不能改宽，左缘没有把手
   */
  onWidthChange?: (width: number) => void
  /**
   * 最窄多少
   * @default 480
   */
  minWidth?: number
  /**
   * 左侧至少给页面留的宽度
   * @default 360
   */
  pageMin?: number
  /**
   * 拖宽把手的读屏名
   * @default '调整宽度'
   */
  handleAccessibilityLabel?: string
  /** 读屏对这块面的称呼。不给时用里面 DrawerHeader 的标题 */
  accessibilityLabel?: string
  /**
   * 打开时把键盘焦点移进抽屉：里面有输入框进第一个输入框，没有就落在抽屉这块面上。页面一进来就开着的抽屉给 false
   * @default true
   */
  autoFocus?: boolean
  /**
   * 收起时焦点还在抽屉里，或者点在空白处、谁也没拿着，就交给谁：打开它的那个按钮或那一行。NSH 查不到打开前焦点在哪，不给就留在窗口上。
   * 按里面的按钮要把焦点送去别处再收起（比如送进输入框），让它返回那个控件；只在按钮里调 `focus()`，会被这里交还的盖掉
   */
  returnFocus?: () => ViewRef | undefined
  /** 现在是第几层，从 1 数。进下一层、返回上一层时焦点重新交给抽屉，读屏读新一层的标题；只有一层时不用给 */
  level?: number
  /** 外面 `Presence` 给的退场句柄：给了，收起时先滑出再卸载 */
  leave?: Leave
  /** 抽屉面板的节点，要量它、往里滚动时用 */
  surfaceRef?: (node: ViewRef) => void
  /**
   * 要收起：Esc（`cancel`）或在抽屉外按下（`pressOutside`，带落点的窗口坐标，调用方可再按区域筛）。
   * 落在抽屉上的按下不报；库里有对话框、浮层开着时 Esc 与按下都不报（这一下只关它）。
   * 里面的表单正在保存（FormPane busy、useDrawerLock）时也不报。
   * 不给就不监听：同一窗口叠着几块时只给当前那块
   */
  onDismiss?: (reason: 'cancel' | 'pressOutside', at?: Point) => void
  /** 根节点的标识；拖宽把手是 `<testID>-grip` */
  testID?: string
  /** 抽屉里的内容：DrawerHeader，加一块自己滚动的正文 */
  children?: JSX.Element
}

async function hits(ref: ViewRef | undefined, p: Point): Promise<boolean> {
  const m = await ref?.measure()
  if (!m) return false
  const { x, y } = m.pagePosition
  return p.x >= x && p.x <= x + m.bounds.size.width && p.y >= y && p.y <= y + m.bounds.size.height
}

/**
 * 抽屉的内容里调用：`busy` 为真时抽屉关不掉——Esc、点外面不报 onDismiss，DrawerHeader 的返回、上一条、下一条、关闭都禁用。
 * 放在 Dialog 里时，对话框的 Esc、点遮罩同样不生效；两者都不在时什么都不做。FormPane 的 busy 已经接好
 */
export function useDrawerLock(busy: () => boolean): void {
  useSurfaceLock(busy)
}

type PressListener = (at: Point) => void

const DrawerAreaContext = context<((listener: PressListener) => () => void) | undefined>(undefined)

/** DrawerHeader 把标题报给所在的抽屉，抽屉没有自己的读屏名时用它 */
const DrawerTitleContext = context<((title: Accessor<string>) => () => void) | undefined>(undefined)

export type DrawerAreaProps = {
  /** 根节点的布局类 */
  class?: string
  /** 这块区域的节点 */
  areaRef?: (node: ViewRef) => void
  /** 区域排好版时报它的位置和大小，宽度传给 Drawer 的 `room` */
  onLayout?: (e: { bounds: Bounds }) => void
  /** 页面和抽屉 */
  children?: JSX.Element
}

/** 包住页面和抽屉，替里面的抽屉听「在外面按下」：抽屉自己只能用 Overlay 的 onPressOutside 听，它会截走右键，页面和抽屉里都弹不出右键菜单（FINDINGS 210） */
export function DrawerArea(props: DrawerAreaProps) {
  const listeners = new Set<PressListener>()
  const listen = (listener: PressListener) => {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  }
  return (
    <View
      ref={(node) => props.areaRef?.(node)}
      class={props.class}
      onLayout={(e) => props.onLayout?.(e)}
      onTouchStartCapture={(e) => listeners.forEach((listener) => listener({ x: e.pageX, y: e.pageY }))}
    >
      <DrawerAreaContext.Provider value={listen}>{props.children}</DrawerAreaContext.Provider>
    </View>
  )
}

/**
 * 浮在页面右侧的一块面，不压暗页面，页面露出的部分照样能点。只占右侧自己那一块，不铺满宽的透明层：
 * 满宽层（含 pointerEvents box-none 的 ResizablePanelGroup）会挡住页面点击。
 *
 * 焦点：打开时移进抽屉（`autoFocus`），收起时交还给 `returnFocus`。里面没有输入框时落在抽屉这块面上，环画在里面；按 Tab 走到里面第一个控件之后，
 * 这块面就不再是停靠点。面板不是模态的，Tab 走得出去。
 *
 * 改宽：左缘 9 宽的一条能拖，悬停、按下、拖动时中间的小胶囊逐级变长；也能用 Tab 停到，左右方向键改。
 */
export function Drawer(props: DrawerProps) {
  const min = () => props.minWidth ?? DRAWER_MIN
  /** 给页面留够之后最宽能到多少；还没量到区域宽时不限 */
  const max = () => {
    const room = props.room ?? 0
    return room > 0 ? Math.max(min(), room - (props.pageMin ?? PAGE_MIN)) : Infinity
  }
  const size = () => {
    const room = props.room ?? 0
    const want = Math.max(min(), Math.min(props.width, max()))
    return room > 0 ? Math.min(room, want) : want
  }
  const resizeTo = (width: number) => props.onWidthChange?.(Math.round(Math.max(min(), Math.min(max(), width))))
  const slide = (dir: 'in' | 'out') => drawerSlide(untracked(reduceMotion), dir)
  const motion = presenceMotion(props.leave, { enter: slide('in'), exit: () => slide('out') })
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  let surface: ViewRef | undefined
  const lock = createSurfaceLock()
  const dismiss: NonNullable<DrawerProps['onDismiss']> = (reason, at) => {
    if (!untracked(lock.locked) && !untracked(() => props.leave?.leaving())) props.onDismiss?.(reason, at)
  }
  const outside = async (at: Point) => {
    // 按下的时候看，不等量完：这一下按在保存中，量完时刚好存完也不算
    const ignored = untracked(() => props.onDismiss) === undefined || untracked(popupOpen) || untracked(lock.locked)
    if (await hits(surface, at)) return
    pressedInside = false
    pressedOutside = true
    if (!ignored) dismiss('pressOutside', at)
  }
  const cancel = () => {
    pressedOutside = false
    presses.single()
    dismiss('cancel')
  }
  const outer = EscapeFirstContext()
  const inner = createEscapeFirst()
  const area = DrawerAreaContext()
  if (area) cleanup(area((at) => {
    // 这一下按在抽屉里的话，抽屉自己随后会记回来
    pressedInside = false
    void outside(at)
  }))

  // 焦点（component-standard 3.21）。带着焦点的视图被卸掉时 NSH 不报焦点离开，inside 仍是 true：换层、整块卸掉时正好据此交接
  let inside = false
  /** 焦点在左缘的把手上。改成不能改宽时把手跟着卸掉，不报焦点离开 */
  let onGrip = false
  effect(() => {
    if (props.onWidthChange === undefined) onGrip = false
  })
  /** 最近一次按下是不是落在抽屉里。只有听得到外面的按下（在 DrawerArea 里，或能关掉）才记 */
  let pressedInside = false
  /** 最近一次按下是不是落在抽屉外面。焦点要跟着指针走，平台常常先报按下、晚一两帧才报焦点，这时 inside 还是旧的 */
  let pressedOutside = false
  const window = useOverlayWindow()
  /** 窗口的根有 `OverlayScope`，焦点落在外面哪里都查得到 */
  const scoped = windowFocused(window) !== undefined
  /** 人还在抽屉里操作。真窗里用鼠标按里面的按钮，焦点会离开抽屉、又不落到别处，只看 inside 会当成已经移走 */
  const engaged = () => inside || onGrip || (pressedInside && focusLoose(window))
  /** 谁也没拿着焦点：点在空白处、一段字上。点的那一下打开了别的浮层，焦点归它。查不全的窗口里不算：点的可能是直接用的 nsh 输入框，宁可不还，也不抢 */
  const adrift = () => scoped && focusLoose(window) && !untracked(popupOpen)
  /** 收起时焦点归打开抽屉的控件：还在抽屉里，或者谁也没拿着。落在外面别处的不抢 */
  const holding = () => engaged() || adrift()
  let returned = false
  const landing = createLanding()
  const entry = createEntryFocus(() => landing, () => props.level)
  if (untracked(() => props.autoFocus) !== false) entry.enter()
  const giveBack = () => {
    entry.cancel()
    landing.cancel()
    if (returned || !holding()) return
    returned = true
    props.returnFocus?.()?.focus()
  }
  cleanup(giveBack)
  const presses = createPressHold(() => inside || onGrip)
  effect(() => {
    if (!props.leave?.leaving()) return
    // 人已经在外面操作的不接管按键：在外面的输入框里打的空格、回车照常
    presses.hold(!pressedOutside && untracked(holding))
    let frame = 0
    const settle = () => {
      // 右键点外面不挪焦点，人还在里面：接下来和按 Esc 收起的一样
      if (inside || onGrip) {
        presses.single()
        presses.hold(true)
      }
      giveBack()
    }
    // 点外面收起的，等两帧看清楚焦点去了哪：点的是外面的输入框，焦点就留在那里，不抢回来；谁也没接住，照样还回去
    if (pressedOutside) frame = requestAnimationFrame(() => { frame = requestAnimationFrame(settle) })
    else untracked(giveBack)
    return () => {
      cancelAnimationFrame(frame)
      presses.release()
    }
  })
  let level = untracked(() => props.level)
  effect(() => {
    const next = props.level
    if (next === level) return
    level = next
    // 鼠标在里面按过、之后改用键盘走到了外面：焦点在哪查不到，不抢
    if (inside || (engaged() && untracked(inputModality) === 'pointer')) entry.enter()
  })
  const titles = signal<readonly Accessor<string>[]>([])
  const reportTitle = (title: Accessor<string>) => {
    titles.set([...untracked(titles), title])
    return () => titles.set(untracked(titles).filter((one) => one !== title))
  }

  // 拖动中只移动参考线，松手再定宽：NSH 的 pan 只把位移推给动画值，宽度不是动画通道
  const dx = createAnimatedValue(0)
  const dragging = signal(false)
  const pressed = signal(false)
  const keys = useWindowKeymap()
  let unbind: (() => void) | undefined
  const releaseKeys = () => {
    unbind?.()
    unbind = undefined
  }
  cleanup(releaseKeys)

  return (
    <View testID={props.testID} class="absolute top-0 bottom-0 right-0" style={{ width: size(), ...motion.style, ...leavingPointer(props.leave) }}>
      <If when={props.onDismiss !== undefined}>
        <Overlay class="w-0 h-0" onCancel={() => { if (!inner.take()) cancel() }} onPressOutside={area ? undefined : (e) => void outside(e.pagePosition)} />
      </If>
      <View class="absolute top-0 bottom-0 -left-12 w-12" style={{ ...drawerShadowStyle(), pointerEvents: 'none' }} />
      {/* 上右下贴合所在区域、不另起圆角（容器的圆角会裁出来），只靠左缘发丝线与左侧的影子和页面分层 */}
      <View
        ref={(node) => {
          surface = node
          landing.ref(node)
          props.surfaceRef?.(node)
        }}
        role="region"
        accessibilityLabel={props.accessibilityLabel ?? titles().at(-1)?.()}
        focusable={landing.focusable()}
        onTouchStartCapture={() => {
          pressedInside = area !== undefined || props.onDismiss !== undefined
          pressedOutside = false
        }}
        onFocus={() => entry.surfaceFocused(true)}
        onBlur={() => {
          entry.surfaceFocused(false)
          landing.left()
        }}
        onFocusIn={() => {
          inside = true
          pressedOutside = false
          entry.arrived()
          presses.check()
        }}
        onFocusOut={() => {
          inside = false
          presses.check()
        }}
        class={`flex-1 overflow-hidden bg-popover border-l border-foreground/10 ${FOCUS_HOST}`}
      >
        <EscapeClose.Provider value={() => (props.onDismiss === undefined ? undefined : cancel)}>
          {/* 关不掉的抽屉不接 Esc，里面的归外面那一层 */}
          <EscapeFirstContext.Provider value={() => (props.onDismiss === undefined ? outer() : inner)}>
            <DrawerTitleContext.Provider value={reportTitle}>
              <FirstField.Provider value={entry.register}>
                <SurfaceLockContext.Provider value={lock}><FieldDetails.Provider value={undefined}><SurfaceToneContext.Provider value="popover">{props.children}</SurfaceToneContext.Provider></FieldDetails.Provider></SurfaceLockContext.Provider>
              </FirstField.Provider>
            </DrawerTitleContext.Provider>
          </EscapeFirstContext.Provider>
        </EscapeClose.Provider>
        {/* 焦点停在这块面上时的环。单独一层、离边 4：里面的内容铺着底，容器的圆角还会裁掉贴边的环 */}
        <View class={`absolute inset-1 rounded-lg ${FOCUS_OUTLINE_PART_INSET}`} style={{ pointerEvents: 'none' }} />
      </View>
      <If when={props.onWidthChange !== undefined}>
        {/* 左缘的把手：9 宽，以左边那条线为中心（组件标准 §18 的例外：再宽会挡住页面和正文）。左右调整光标同侧栏、右栏的拖动条（§15 D10） */}
        <View
          testID={id('grip')}
          role="adjustable"
          accessibilityLabel={props.handleAccessibilityLabel ?? uiText('ui.drawer.resize')}
          accessibilityValue={{ min: min(), now: Math.round(size()), ...(Number.isFinite(max()) ? { max: max() } : {}) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => resizeTo(size() + (e.actionName === 'increment' ? KEY_STEP : -KEY_STEP))}
          focusable
          class={`absolute top-0 bottom-0 -left-1 w-2.25 group ${FOCUS_HOST}`}
          onFocus={() => {
            onGrip = true
            presses.check()
            releaseKeys()
            unbind = keys.bind({ left: () => resizeTo(size() + KEY_STEP), right: () => resizeTo(size() - KEY_STEP) })
          }}
          onBlur={() => {
            onGrip = false
            presses.check()
            releaseKeys()
          }}
          onTouchStart={() => pressed.set(true)}
          onTouchEnd={() => pressed.set(false)}
          onTouchCancel={() => pressed.set(false)}
          style={{ cursor: 'col-resize' }}
          pan={{ x: dx }}
          onPanStart={() => dragging.set(true)}
          onPanEnd={(e) => {
            dragging.set(false)
            pressed.set(false)
            dx.set(0)
            if (!e.cancelled) resizeTo(size() - e.translation.x)
          }}
        >
          {/* 拖动时这一条跟着指针走：1pt 参考线加中间的小胶囊 */}
          <View class="absolute top-0 bottom-0 left-1 w-px items-center justify-center" classList={{ 'bg-muted-foreground': dragging() }} style={{ transform: [{ translateX: dx }], pointerEvents: 'none' }}>
            <View class={`${dragging() ? splitGripClass('dragging') : pressed() ? splitGripClass('pressed') : splitThumbClass(false)} group-focus-visible/focus:scale-y-100 group-focus-visible/focus:opacity-100 group-focus-visible/focus:bg-muted-foreground ${FOCUS_OUTLINE_PART}`} />
          </View>
        </View>
      </If>
    </View>
  )
}

export type DrawerStepper = {
  /** 上一条的读屏名与悬停提示 */
  prevLabel: string
  /** 下一条的读屏名与悬停提示 */
  nextLabel: string
  /** 看上一条；到头时不给，按钮就不能点 */
  onPrev?: () => void
  /** 看下一条；到头时不给，按钮就不能点 */
  onNext?: () => void
}

export type DrawerHeaderProps = {
  /** 标题；几段时传数组（「会话详情」「#9002」「昵称」），段间画分隔圆点。返回上一层的标签、窗口标题这类纯文字处用 joinText 连 */
  title: PartedText
  /** 标题后一段次要信息（客户抽屉身份区滚出视野后的账户号），muted、等宽数字，空间不够先截断它；几段时传数组 */
  detail?: PartedText
  /** 标题可复制（同 PaneHeader copy）：悬停露出复制图标，点标题复制编号 */
  copy?: PaneHeaderCopy
  /** 第 2 层及以上是「返回 上一层」，第 1 层可以是跨页的「返回 来源页」 */
  back?: { label: string; onPress: () => void }
  /** 翻页和关闭之前的操作，按 sm 档放 Button、IconButton */
  actions?: JSX.Element
  /** 上一条、下一条两个箭头，悬停提示里写 ⌥↑、⌥↓，按键由调用方绑 */
  stepper?: DrawerStepper
  /** 关闭钮的读屏名与悬停提示 */
  closeLabel: string
  /** 按了关闭：收起整个抽屉，多级时整栈一起收 */
  onClose: () => void
  /** 前缀：生成 `-return`、`-title`、`-prev`、`-next`、`-close` */
  testID?: string
}

/** 抽屉的头：标题、翻页、关闭，多级时最左是「返回 上一层」。标题同时是抽屉的读屏名 */
export function DrawerHeader(props: DrawerHeaderProps) {
  const report = DrawerTitleContext()
  if (report) cleanup(report(() => joinText(props.title)))
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  const lock = SurfaceLockContext()
  const locked = () => lock?.locked() === true
  return (
    <PaneHeader
      size="panel"
      title={props.title}
      detail={props.detail}
      copy={props.copy}
      back={props.back && { ...props.back, disabled: locked() }}
      testID={props.testID}
      close={{ label: props.closeLabel, shortcut: 'Esc', disabled: locked(), onPress: () => props.onClose() }}
      actions={
        <>
          {props.actions}
          <If when={props.stepper}>
            {(s) => (
              <>
                <IconButton icon="chevron-up" label={s().prevLabel} shortcut="⌥↑" testID={id('prev')} disabled={locked() || !s().onPrev} onPress={() => s().onPrev?.()} />
                <IconButton icon="chevron-down" label={s().nextLabel} shortcut="⌥↓" testID={id('next')} disabled={locked() || !s().onNext} onPress={() => s().onNext?.()} />
              </>
            )}
          </If>
        </>
      }
    />
  )
}
