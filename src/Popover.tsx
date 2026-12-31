import { View, cleanup, context, effect, inputModality, signal, untracked } from 'nsh'
import { Popover as BasePopover } from 'nsh/base'
import type { OpenChangeReason } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { FOCUS_OUTLINE_INSET, popupMotion } from './motion'
import { FLOAT_CLASS, FLOAT_INSET, floatStyle } from './surface'
import { useConfirmSurface } from './keyboardHolder'
import { PopupOnTop, trackPopup } from './menu'
import { useOverlayWindow } from './overlayWindow'
import { EdgeSlotContext } from './edgeSlot'
import { EscapeClose, SurfaceScopeContext, WindowFocusContext, useWindowKeymap } from './Activity'
import { EscapeFirstContext, createEscapeFirst } from './escapeFirst'
import { SurfaceToneContext } from './cardSurface'
import { SurfaceLockContext, createSurfaceLock, useSurfaceLock } from './surfaceLock'
import { fillSlot, isView } from './slot'
import { withTriggerBusy } from './triggerBusy'
import { FirstField } from './firstField'
import type { FieldNode } from './firstField'
import { PopupFocus, refocusField } from './focusMemory'
import type { Focusable } from './focusMemory'
import { createLeaveFocus } from './leaveFocus'
import { useViewport } from './viewport'
import { TOUCH } from './textSize'
import { PressAreaContext } from './pressArea'
import { FieldDetails } from './Field'

/**
 * 内容登记打开时焦点给谁，等原生浮层完成定位后再聚焦。该给谁会变的（菜单里勾选的那一行），登记的 `focus` 里现挑。
 * `last` 为真时它只是兜底（菜单此刻一行都不能选）：卡片里有输入框的先给输入框。登记它的那一段卸掉时自己撤下
 */
export const PopoverInitialFocus = context<((node: InitialFocus) => void) | undefined>(undefined)
type InitialFocus = Focusable & { last?: () => boolean }

/**
 * 这块浮层里不止一处能按（筛选面板：清空、每行的 ×、返回）：里面的组合框、日历不自己接 Tab，焦点照画面的先后一站站走，走出去由 Popover 收。
 * 平时组合框一按 Tab 就收起、日历的 Tab 在自己里面转，旁边的按钮键盘都走不到
 */
export const PopoverTabWalks = context(false)

/**
 * 浮层里的内容要自己收起浮层时用（MenuContent 的 Tab、选完收起）：等于用户按了 Esc（原因 `cancel`），焦点回到触发器。
 * 不在 Popover 里时是 undefined
 */
export const PopoverClose = context<(() => void) | undefined>(undefined)
/** 外层浮层是否开着：嵌在浮层里的下拉（ComboboxPopover）在外层收起时跟着收起。NSH 0.9 起外层 Popover 关上后里面开着的浮层仍留在屏幕上（FINDINGS 168） */
export const PopoverOpen = context<(() => boolean) | undefined>(undefined)
/** 浮层落的那一侧放得下多高（每次定位后更新，定位前是 undefined）：里面可能很长的列表按它限高、自己滚动（MenuContent、触控菜单） */
export const PopoverRoom = context<(() => number | undefined) | undefined>(undefined)

export type PopoverPlacement = 'top' | 'bottom' | 'left' | 'right'

/** 浮层每次定位后的结果：实际落在哪一侧（放不下会换到对面），那一侧离窗口边还剩多大 */
export type PopoverPosition = { placement: PopoverPlacement; available: { width: number; height: number } }

/**
 * 函数式触发器拿到的东西：`open` 读开合（交给 `expanded` / `pressed`），`ref` 交给 `viewRef`，关闭后焦点回到它；不接就回到触发器自己。
 * `press` 只在触发器里面还分几块时用（可按的 `Card`：主按压区和角上的操作并排），交给能按的那一块的 `onPress`；Button、IconButton 不用
 */
export type PopoverTriggerState = { open: () => boolean; ref: (node: ViewRef) => void; press: () => void }

export type PopoverProps = {
  /** 开着吗（受控）：在 `onOpenChange` 里改它 */
  open: boolean
  /**
   * 要开 / 要关，带原因（nsh/base 的 `OpenChangeReason`）：`triggerPress` 点触发器、`pressOutside` 点外面、`cancel` Esc 或用 Tab 走出浮层。
   * 内容里自己关（选完、点「取消」）直接把 `open` 设成 false，不经这里
   */
  onOpenChange: (open: boolean, reason: OpenChangeReason) => void
  /**
   * 触发器，按下开合。写成函数时拿到 `{ open, ref, press }`：`open()` 交给 `expanded`（读屏「已展开」）与 `pressed`；
   * `press` 只给可按的 `Card` 的 `onPress`。只调用一次。关闭后焦点回到触发器自己，两种写法都一样；要回到它里面的某一块（可按的 `Card`、一行里的某颗按钮），或者最外层是条件渲染时，
   * 把 `ref` 交给那一块的 `viewRef`（Button / IconButton / SelectTrigger / Tag / Card 都有）
   */
  trigger: JSX.Element | ((state: PopoverTriggerState) => JSX.Element)
  /** 落在触发器哪一侧，默认下；放不下时换到对面 */
  placement?: PopoverPlacement
  /** 沿那一侧怎么对齐，默认 start */
  align?: 'start' | 'center' | 'end'
  /** 与触发器的间距，默认 4 */
  offset?: number
  /**
   * 按另一个视图定位（只管位置，按下开合、关闭后归焦仍是触发器）：触发器只是外框里的一段时（条件胶囊的「字段 值」，× 在同一个描边框里），
   * 交外框，浮层外缘贴着外框外缘。不给时贴着触发器
   */
  anchor?: ViewRef
  /**
   * 面的种类，决定进退场（`popupMotion`）与内缩：
   * `menu` 一列可选的行（选值、筛选、选项列表）：直接出现、淡出，内缩桌面 4、手机 6；
   * `card` 内容卡（表单、日历、说明、面板）：从触发器那一侧浮出来，内缩 12。
   * @default 'card'
   */
  surface?: 'menu' | 'card'
  /** 内容自己排内边距（带标题栏、分隔线通栏的面板；自带内缩的列表）：面不再内缩 */
  flush?: boolean
  /** 只管手机：手机上的浮层是玻璃，大块内容（日历）浮在密集文字上时给 true 换成不透明面，免得底下的字透成重影。桌面的浮层本来就不透明 */
  solid?: boolean
  /** 子菜单接管显示时暂时隐藏整张面，保留挂载与定位（避免半透明面叠影） */
  obscured?: boolean
  /** 面的宽度（pt）；不给时随内容 */
  width?: number
  /**
   * 关闭后焦点回到触发器，默认 true。点外面关的，点的是输入框就归它，点的是空白处照样回（窗口的根要有 `OverlayScope` 才分得出）；触发器已经滚出画面就不回，免得页面跟着滚回去。
   * 关闭时焦点早就在外面别处的，留在那里。关闭的同时把焦点送去了别处的，不会抢回来；
   * 接了 `ref` 的分不出这一种，照样回到触发器，要送去别处时给 false
   */
  returnFocus?: boolean
  /** 默认 true；等接口时给 false：Esc、点外面、再点触发器都不关，也不调 onOpenChange。里面的 `ConfirmPopover` 在等接口、`FormPane` 在保存时不用给，自动这样 */
  dismissible?: boolean
  /** 每次定位后回调（打开、窗口缩放）：内容按 `available.height` 限高、超出内部滚动时用 */
  onPosition?: (position: PopoverPosition) => void
  /**
   * 打开且内容已渲染后回调：要把焦点交给某一项时在这里 `focus()` 它（拿内容里的 `viewRef`）。
   * 不给时，菜单、日期范围、树形选项由它们自己挑；`card` 面里别的内容进第一个输入框（手机上不进，免得顶起键盘），没有输入框就停在浮层上，下一次 Tab 到第一项
   */
  onOpen?: () => void
  /** 面的 testID */
  testID?: string
  /** 读屏对浮层的称呼（「转接给…」「自定义时间」）；不给时用触发器的名字 */
  accessibilityLabel?: string
  /** 内容，每次打开时创建，收起到一半又打开的也重新创建 */
  children?: JSX.Element
}

/**
 * 挂在触发器上的浮层（nsh/base Popover 的库包装）：玻璃面（FLOAT_CLASS + floatStyle）、按 surface 取进退场与内缩、
 * 开着时让出表格的全局方向键（trackPopup）、card 面打开时没人接管焦点就把焦点放进第一个输入框或浮层本身、关闭后焦点回到触发器。Esc 与点外面关闭由原语负责，原因经 onOpenChange 带出。
 * 一列动作用 DropdownMenu，选值用 SelectMenu / Combobox；这里放其余的：表单、日历、面板、说明卡。
 */
export function Popover(props: PopoverProps) {
  const onTop = trackPopup(() => props.open)
  const placement = () => props.placement ?? 'bottom'
  const motion = () => popupMotion(props.surface ?? 'card', placement())
  let triggerRef: ViewRef | undefined
  /**
   * 眼下这份内容登记的，登记的那个卸掉时撤下。`initial` 是内容自己挑的首个焦点；`fields` 是里面的输入框：打开时没人接管焦点就进第一个，
   * 不用再按一下 Tab 才能打字（组件标准 3.21），手机上会把键盘顶起来，不做
   */
  let landing: { initial?: InitialFocus; fields: FieldNode[] } = { fields: [] }
  /** 内容层（card 面）：打开时没人接管焦点就聚焦它，下一次 Tab 落在浮层第一项，而不是排到整页 Tab 序列末尾（WCAG 2.4.3） */
  let surfaceRef: ViewRef | undefined
  let parking: ViewRef | undefined
  const parked = signal(false)
  /** 内容里已有焦点（输入框 autoFocus、内容自己聚焦）：不再抢 */
  let focusInside = false
  /** 焦点此刻在内容里 */
  let engaged = false
  /** 焦点停在等接口的占位上，也算在它手里 */
  let waiting = false
  /** 收起的动画还没放完：面还在屏幕上，连按的第二下由它拦着 */
  const closing = signal(false)
  /** 里面有确认在等接口、表单在保存：用户收不掉这一层。收掉再打开，就能对同一条再确认一次 */
  const lock = createSurfaceLock()
  const stuck = () => props.dismissible === false || lock.locked()
  /** 收起后焦点还给谁。触发器直接写成元素、没人交 `ref` 的，它自己就是 nsh/base 接按下的那个视图 */
  const home = () => (untracked(() => props.returnFocus ?? true) ? (triggerRef ?? (isView(trigger) ? trigger : undefined)) : undefined)
  const focus = createLeaveFocus({
    overlay: true,
    loose: true,
    inside: () => engaged || waiting,
    covered: () => !onTop(),
    home,
    viewport: useViewport(),
    closed: !untracked(() => props.open),
    late: () => triggerRef === undefined,
  })
  const owner = PopupFocus()
  const card = () => (props.surface ?? 'card') === 'card'
  let frame = 0
  /**
   * 打开后隔两帧再放焦点。macOS 真窗口里浮层要先挪进自己的小窗口，当拍就放的话，输入框报了焦点、键盘还留在原来的窗口，
   * 打字和再点它都没有反应（FINDINGS 451）。内容自己放的（autoFocus、onOpen 里调 focus()）这时替它再放一次
   */
  const settleFocus = (fallback: boolean) => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (!untracked(() => props.open)) return
        if (focusInside) refocusField(window)
        else if (fallback) (landing.fields[0] ?? surfaceRef)?.focus()
      })
    })
  }
  cleanup(() => cancelAnimationFrame(frame))
  /** 内容还挂着 */
  let mounted = false
  /** 整个气泡已经卸下 */
  let removed = false
  cleanup(() => { removed = true })
  /** 内容自己挑的首个焦点。只拿得出兜底的，卡片里又有输入框，就不算 */
  const picked = () => (card() && landing.fields[0] && landing.initial?.last?.() ? undefined : landing.initial)
  const arrive = () => {
    if (props.onOpen) props.onOpen()
    else picked()?.focus()
    if (!removed) settleFocus(!props.onOpen && !picked() && card())
  }
  /** 刚按下的键是 Tab：焦点随后离开浮层，就是用键盘走出去了。内容自己把焦点交出去（开对话框）、窗口失去焦点都不算 */
  let tabbing = false
  const state: PopoverTriggerState = {
    open: () => props.open,
    ref: (node) => {
      triggerRef = node
    },
    press: () => change(!props.open, 'triggerPress'),
  }
  const { trigger, busy, name } = withTriggerBusy(() => fillSlot<PopoverTriggerState, JSX.Element>(props.trigger, state))
  // 排在触发器后面：自定义触发器里也可能有浮层，等接口的确认要的是外面这一个
  const window = useOverlayWindow()
  const keyboard = useConfirmSurface(window, onTop, () => {
    parked.set(true)
    parking?.focus()
  }, closing)
  const wait = (on: boolean) => {
    waiting = on
    focus.changed()
    if (on) return keyboard?.entered()
    parked.set(false)
    keyboard?.left()
  }
  /** 微任务里抛的错到不了外面的错误边界，交给 effect 再抛一次。气泡自己已经跟着卸掉的，effect 也没了，照原样往外抛 */
  const failed = signal<{ error: unknown } | undefined>(undefined)
  effect(() => {
    const thrown = failed()
    if (thrown) throw thrown.error
  })
  const soon = (run: () => void) => queueMicrotask(() => {
    try {
      run()
    } catch (error) {
      if (removed) throw error
      failed.set({ error })
    }
  })
  /** 内容的第几份。收起到一半又打开，nsh/base 接着用旧的那份、也不再报打开；这时重新建一份，和收完再打开一样 */
  const copy = signal(0)
  // 开 → 关时归焦：Esc、内容里关（选完、取消）都回触发器；点外面关的看焦点去了哪
  let wasOpen = untracked(() => props.open)
  effect(() => {
    const open = props.open
    const was = wasOpen
    wasOpen = open
    if (was !== open) closing.set(!open)
    if (was && !open) focus.leave(true)
    if (was || !open) return
    focus.opened()
    if (!mounted) return
    focusInside = false
    const fresh = untracked(copy) + 1
    copy.set(fresh)
    // 等新的那份建好。轮到时可能又收起了、又换了一份、整个卸下了
    soon(() => { if (!removed && mounted && untracked(copy) === fresh && untracked(() => props.open)) arrive() })
  })
  const room = signal<number | undefined>(undefined)
  const inner = createEscapeFirst()
  const change = (open: boolean, reason: OpenChangeReason) => {
    if (untracked(open ? busy : stuck)) return
    if (reason === 'pressOutside') focus.pressedOutside()
    props.onOpenChange(open, reason)
  }
  const cancel = () => change(false, 'cancel')
  const escape = () => {
    focus.escaped()
    cancel()
  }
  // 外层对话框也绑着 Esc，后绑的先收到：不能关的这段时间由这里吞掉，不让它关掉外层。
  // 上面又开了别的浮层、焦点在别的窗口时不吞，那一下归它们
  const keys = useWindowKeymap()
  const windowFocused = WindowFocusContext()
  effect(() => {
    if (props.open && stuck() && onTop() && windowFocused()) return keys.bind('escape', () => void inner.take(), { when: 'always' })
  })
  // 等接口的气泡在对话框、抽屉里：点到外层的遮罩也不能把它一起关了
  useSurfaceLock(() => props.open && props.dismissible === false)
  const inset = () => (props.flush ? '' : props.surface === 'menu' ? FLOAT_INSET : 'p-3')
  const Content = () => {
    const own: typeof landing = { fields: [] }
    landing = own
    const offerInitial = (node: InitialFocus) => {
      own.initial = node
      cleanup(() => { if (own.initial === node) own.initial = undefined })
    }
    const offerField = (node: FieldNode) => {
      own.fields.push(node)
      cleanup(() => own.fields.splice(own.fields.indexOf(node), 1))
    }
    return (
      <PopoverInitialFocus.Provider value={offerInitial}>
        <FirstField.Provider value={TOUCH ? undefined : offerField}>{props.children}</FirstField.Provider>
      </PopoverInitialFocus.Provider>
    )
  }
  const popover = (
    <BasePopover
      open={props.open}
      // 不能关的时候也要收到 Esc：里面可能有要先收的。关不关由 change 定
      closeOnPressOutside={!stuck()}
      onOpenChange={(e) => {
        if (e.reason !== 'cancel') change(e.open, e.reason)
        else if (!inner.take()) escape()
      }}
      onPosition={(e) => {
        room.set(e.available.height)
        props.onPosition?.({ placement: e.placement, available: e.available })
      }}
      onOpen={() => {
        mounted = true
        arrive()
      }}
      onClose={() => {
        mounted = false
        closing.set(false)
        focus.gone()
      }}
      placement={placement()}
      align={props.align ?? 'start'}
      offset={props.offset ?? 4}
      margin={8}
      popupClass={`${FLOAT_CLASS} ${motion().transition} ${props.obscured ? 'opacity-0' : ''}`}
      popupStyle={{
        ...floatStyle(props.solid === true),
        ...(props.width !== undefined ? { width: props.width } : {}),
      }}
      popupStartingClass={motion().starting}
      popupEndingClass={motion().ending}
      trigger={trigger}
      anchor={props.anchor}
    >
      {/* 内缩放在内层：Popover 的面量尺寸时把 popupClass 的内边距算进来与否随原语变（Menu 不算，FINDINGS 65），放内层两边都对 */}
      <View
        testID={props.testID}
        ref={(node) => {
          surfaceRef = node
          focusInside = false
          engaged = false
        }}
        // card 面可聚焦：把 Tab 序列接进浮层的起点。它是真实的停靠点（反向 Tab 也会停在这里），所以画内描焦点环，也一定有角色和名字；
        // menu 面自己不停，角色由里面的菜单、选项列表报
        role={card() ? 'dialog' : undefined}
        focusable={card() ? true : undefined}
        accessibilityState={focus.sealed()}
        onFocusIn={() => {
          focusInside = true
          engaged = true
          focus.changed()
          owner?.onFocusIn?.()
          keyboard?.entered()
        }}
        onKeyDown={(e) => {
          tabbing = e.key === 'Tab'
        }}
        // 松开时焦点还在里面：只是在里面走了一步。不清的话，之后代码把焦点挪走（切走页面）也会当成走出去了，跟着收起
        onKeyUp={(e) => {
          if (e.key === 'Tab') tabbing = false
        }}
        // Tab 走出浮层就收起，焦点回到触发器（组件标准 3.21）：不收的话浮层还开着，键盘已经在页面别处
        onFocusOut={() => {
          engaged = false
          focus.changed()
          owner?.onFocusOut?.()
          keyboard?.left()
          const left = tabbing && untracked(inputModality) !== 'pointer' && untracked(() => props.open)
          tabbing = false
          if (!left) return
          soon(() => { if (!engaged) focus.walkedOut(cancel) })
        }}
        accessibilityLabel={props.accessibilityLabel ?? (card() ? name() : undefined)}
        class={`${inset()} ${card() ? FOCUS_OUTLINE_INSET : ''}`}
        // 环贴着浮层 1pt 描边的内侧，圆角比外框小 1 才同心
        style={card() ? { borderRadius: TOUCH ? 13 : 9 } : undefined}
      >
        <PopoverClose.Provider value={cancel}>
          <PopoverOpen.Provider value={() => props.open}>
            <PopoverRoom.Provider value={room}>
              {/* 浮层不在触发器所在的行、卡片里：行尾槽位（edgeSlot.ts）、可按容器的登记（pressArea.ts）、外面那个字段的标签和报错（Field.tsx）都到这里为止 */}
              <EdgeSlotContext.Provider value={undefined}><PressAreaContext.Provider value={undefined}><FieldDetails.Provider value={undefined}><EscapeClose.Provider value={() => escape}><EscapeFirstContext.Provider value={() => inner}><PopupOnTop.Provider value={onTop}><SurfaceLockContext.Provider value={lock}><SurfaceToneContext.Provider value="popover"><SurfaceScopeContext.Provider value={focus.scope}><Each of={[copy()]} key={(n) => n}>{() => <Content />}</Each></SurfaceScopeContext.Provider></SurfaceToneContext.Provider></SurfaceLockContext.Provider></PopupOnTop.Provider></EscapeFirstContext.Provider></EscapeClose.Provider></FieldDetails.Provider></PressAreaContext.Provider></EdgeSlotContext.Provider>
            </PopoverRoom.Provider>
          </PopoverOpen.Provider>
        </PopoverClose.Provider>
      </View>
    </BasePopover>
  )
  if (!keyboard) return popover
  /*
    等接口时按钮都不可点，焦点停在页面里的这一处。零尺寸或对读屏隐藏的视图接不住焦点。
    不留在浮层里：macOS 真窗口里浮层是单独的小窗口，焦点在里面时，点页面上的输入框也打不进字（FINDINGS 336）；对按钮调 `blur()` 也不行，键盘还归那个小窗口。
    用鼠标点的确认，焦点还在「取消」上，留着的话失败后按回车就按到它（FINDINGS 500）。
    没有 OverlayScope 的窗口还靠它知道焦点去了别处：离开这里就是。
    外面包一层，占位才在触发器的左上角：不包就落在外面那一列的开头，开头滚出了画面的，焦点一过去，macOS 会把页面滚回那里
  */
  return (
    <View>
      {popover}
      <If when={props.open}>
        <View
          ref={(node) => { parking = node; waiting = false }}
          focusable={parked()}
          accessibilityLabel={parked() ? props.accessibilityLabel : undefined}
          class="absolute size-px"
          onFocusIn={() => wait(true)}
          onFocusOut={() => wait(false)}
        />
      </If>
    </View>
  )
}
