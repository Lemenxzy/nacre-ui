import { View, context, effect, untracked } from 'nsh'
import { Popover as BasePopover } from 'nsh/base'
import type { OpenChangeReason } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { FOCUS_RING_INSET, popupMotion } from './motion'
import { FLOAT_CLASS, FLOAT_INSET, floatStyle } from './surface'
import { trackPopup } from './menu'
import { EdgeSlotContext } from './edgeSlot'
import { EscapeClose } from './Activity'
import { SurfaceToneContext } from './cardSurface'

/** 内容可以登记首个焦点，等原生浮层完成定位后再聚焦。 */
export const PopoverInitialFocus = context<((ref: ViewRef) => void) | undefined>(undefined)

/**
 * 浮层里的内容要自己收起浮层时用（MenuContent 的 Tab、选完收起）：等于用户按了 Esc（原因 `cancel`），焦点回到触发器。
 * 不在 Popover 里时是 undefined
 */
export const PopoverClose = context<(() => void) | undefined>(undefined)
/** 外层浮层是否开着：嵌在浮层里的下拉（ComboboxPopover）在外层收起时跟着收起。NSH 0.9 起外层 Popover 关上后里面开着的浮层仍留在屏幕上（FINDINGS 168） */
export const PopoverOpen = context<(() => boolean) | undefined>(undefined)

export type PopoverPlacement = 'top' | 'bottom' | 'left' | 'right'

/** 浮层每次定位后的结果：实际落在哪一侧（放不下会换到对面），那一侧离窗口边还剩多大 */
export type PopoverPosition = { placement: PopoverPlacement; available: { width: number; height: number } }

/** 函数式触发器拿到的东西：`open` 读开合（交给 `expanded` / `pressed`），`ref` 交给触发器的 `viewRef`，关闭后焦点回到它 */
export type PopoverTriggerState = { open: () => boolean; ref: (node: ViewRef) => void }

export type PopoverProps = {
  /** 开着吗（受控）：在 `onOpenChange` 里改它 */
  open: boolean
  /**
   * 要开 / 要关，带原因（nsh/base 的 `OpenChangeReason`）：`triggerPress` 点触发器、`pressOutside` 点外面、`cancel` Esc。
   * 内容里自己关（选完、点「取消」）直接把 `open` 设成 false，不经这里
   */
  onOpenChange: (open: boolean, reason: OpenChangeReason) => void
  /**
   * 触发器，按下开合。写成函数时拿到 `{ open, ref }`：`open()` 交给 `expanded`（读屏「已展开」）与 `pressed`；
   * `ref` 交给触发器的 `viewRef`（Button / IconButton / SelectTrigger 都有），关闭后焦点才回得去。只调用一次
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
   * `menu` 一列可选的行（选值、筛选、选项列表）：菜单档动效，内缩 6（外圆角 14 − 6 = 行圆角 8）；
   * `card` 内容卡（表单、日历、说明、面板）：内容卡档动效，内缩 12。默认 card
   */
  surface?: 'menu' | 'card'
  /** 内容自己排内边距（带标题栏、分隔线通栏的面板；自带内缩的列表）：面不再内缩 */
  flush?: boolean
  /** 不透明面：大块内容（日历）浮在密集文字上时用，玻璃会把底下的字透成重影 */
  solid?: boolean
  /** 子菜单接管显示时暂时隐藏整张面，保留挂载与定位（避免半透明面叠影） */
  obscured?: boolean
  /** 面的宽度（pt）；不给时随内容 */
  width?: number
  /** 关闭后焦点回到触发器，默认 true；点外面关的不回（焦点跟着指针去了别处）。要函数式触发器把 `ref` 交给 `viewRef` */
  returnFocus?: boolean
  /** 每次定位后回调（打开、窗口缩放）：内容按 `available.height` 限高、超出内部滚动时用 */
  onPosition?: (position: PopoverPosition) => void
  /**
   * 打开且内容已渲染后回调：要把焦点移进浮层时在这里 `focus()` 第一项（拿内容里的 `viewRef`）。
   * 触发器旁边有吃 ⏎ / 方向键的编辑器时用，免得浮层开着按键还落到编辑器上
   */
  onOpen?: () => void
  /** 面的 testID */
  testID?: string
  /** 读屏对浮层的称呼（「转接给…」「自定义时间」） */
  accessibilityLabel?: string
  /** 内容，每次打开时创建 */
  children?: JSX.Element
}

/**
 * 挂在触发器上的浮层（nsh/base Popover 的库包装）：玻璃面（FLOAT_CLASS + floatStyle）、按 surface 取进退场与内缩、
 * 开着时让出表格的全局方向键（trackPopup）、card 面打开时没人接管焦点就把焦点放进浮层（下一次 Tab 到第一项）、关闭后焦点回到触发器。Esc 与点外面关闭由原语负责，原因经 onOpenChange 带出。
 * 一列动作用 DropdownMenu，选值用 SelectMenu / Combobox；这里放其余的：表单、日历、面板、说明卡。
 */
export function Popover(props: PopoverProps) {
  trackPopup(() => props.open)
  const placement = () => props.placement ?? 'bottom'
  const motion = () => popupMotion(props.surface ?? 'card', placement())
  let triggerRef: ViewRef | undefined
  let initialFocus: ViewRef | undefined
  const registerInitialFocus = (ref: ViewRef) => { initialFocus = ref }
  /** 内容层（card 面）：打开时没人接管焦点就聚焦它，下一次 Tab 落在浮层第一项，而不是排到整页 Tab 序列末尾（WCAG 2.4.3） */
  let surfaceRef: ViewRef | undefined
  /** 内容里已有焦点（输入框 autoFocus、内容自己聚焦）：不再抢 */
  let focusInside = false
  const card = () => (props.surface ?? 'card') === 'card'
  let lastReason: OpenChangeReason | null = null
  const state: PopoverTriggerState = {
    open: () => props.open,
    ref: (node) => {
      triggerRef = node
    },
  }
  const trigger = typeof props.trigger === 'function' ? props.trigger(state) : props.trigger
  // 开 → 关时归焦：Esc、内容里关（选完、取消）都回触发器；点外面关的，焦点已随指针去了别处，不抢回来
  let wasOpen = untracked(() => props.open)
  effect(() => {
    const open = props.open
    if (wasOpen && !open && untracked(() => props.returnFocus ?? true) && lastReason !== 'pressOutside') triggerRef?.focus()
    if (open !== wasOpen) lastReason = null
    wasOpen = open
  })
  const inset = () => (props.flush ? '' : props.surface === 'menu' ? FLOAT_INSET : 'p-3')
  return (
    <BasePopover
      open={props.open}
      onOpenChange={(e) => {
        lastReason = e.reason
        props.onOpenChange(e.open, e.reason)
      }}
      onPosition={(e) => props.onPosition?.({ placement: e.placement, available: e.available })}
      onOpen={() => {
        if (props.onOpen) props.onOpen()
        else if (initialFocus) initialFocus.focus()
        else if (card() && !focusInside) surfaceRef?.focus()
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
        }}
        // card 面可聚焦：把 Tab 序列接进浮层的起点。它是真实的停靠点（反向 Tab 也会停在这里），所以画内描焦点环，不留看不见的停点；
        // 只有调用方给了名字时才报 dialog（card 面里也可能包着菜单，如外观弹层，角色交给内容自己报）
        role={card() && props.accessibilityLabel ? 'dialog' : undefined}
        focusable={card() ? true : undefined}
        onFocusIn={() => {
          focusInside = true
        }}
        accessibilityLabel={props.accessibilityLabel}
        class={`${inset()} ${card() ? `rounded-lg ${FOCUS_RING_INSET}` : ''}`}
      >
        <PopoverClose.Provider value={() => props.onOpenChange(false, 'cancel')}>
          <PopoverOpen.Provider value={() => props.open}>
            <PopoverInitialFocus.Provider value={registerInitialFocus}>
              {/* 浮层不在触发器所在行里：行尾槽位（edgeSlot.ts）到这里为止 */}
              <EdgeSlotContext.Provider value={undefined}><EscapeClose.Provider value={() => props.onOpenChange(false, 'cancel')}><SurfaceToneContext.Provider value="popover">{props.children}</SurfaceToneContext.Provider></EscapeClose.Provider></EdgeSlotContext.Provider>
            </PopoverInitialFocus.Provider>
          </PopoverOpen.Provider>
        </PopoverClose.Provider>
      </View>
    </BasePopover>
  )
}
