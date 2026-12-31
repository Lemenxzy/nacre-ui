import { Overlay, Text, View, cleanup, context, createMotion, effect, keymap, signal, untracked, windowSize } from 'nsh'
import { FOCUS_HOST, FOCUS_OUTLINE_INSET, FOCUS_OUTLINE_PART_INSET, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { ScrollArea } from './ScrollArea'
import { FLOAT_CLASS, floatStyle } from './surface'
import { SurfaceScopeContext, useSurfaceBind } from './Activity'
import { SurfaceToneContext } from './cardSurface'
import { Collapsible } from 'nsh/base'
import type { JSX, PressEvent, ViewRef } from 'nsh'
import type { IconName } from './Icon'
import { Presence, SPRING, motionRecipe, EASE } from './motion'
import type { PresenceKind } from './Pill'
import { MENU_NOTE, MENU_ROW, MenuRowBody, hasMenuMark, menuActionRow, withReasonRow } from './menuRow'
import { bindMenuKeys, createMenuStops, focusOnPointer, markMenuStop } from './menuKeys'
import type { MenuStop, MenuStops } from './menuKeys'
import { menuItemDisabled, menuItemLabel, menuItemReason } from './menu'
import type { MenuEntry } from './menu'
import type { Leave } from './motion'
import { createLeaveFocus } from './leaveFocus'
import { closeOnce, leavingPointer } from './leaveGuard'
import { TEXT_SIZE, TOUCH } from './textSize'
import { present, slot } from './slot'
import { SeparatedText } from './SeparatorDot'
import { joinText, textParts, type PartedText } from '../text'
import { textTooltip } from './HelpTip'
import { fullText } from './fullText'

export { MenuMark } from './menuRow'

/** 文字前 16 宽的标识，四选一：`presence` 状态圆点（坐席状态项）、`icon` 图标、`swatch` 色点（主题色项，传颜色值）、`mark` 一两个字的字块（语言项） */
export type GrowMenuMark = { presence?: PresenceKind; icon?: IconName; swatch?: string; mark?: string }
/**
 * 与系统菜单项同形（`nsh/desktop` 的 `MenuItem` 可直接传）：`type: 'separator'` 是分隔线；带 `submenu` 的在桌面上从所在行右侧弹出（ADR 0025），
 * 手机上原地展开（触控菜单里子菜单占面板的位置，同 NSH 的 Menu）；
 * `destructive` 危险项红字，`shortcut` 行尾快捷键（同 DropdownMenu 的 MenuEntry）
 */
export type GrowMenuItem = Omit<MenuEntry, 'leading' | 'submenu'> & GrowMenuMark & {
  /** 允许在同一菜单里连续勾选多条热线。 */
  keepOpen?: boolean
  submenu?: readonly GrowMenuEntry[]
}
/** 条件项可写成 `cond && { … }`，假值跳过（与系统菜单一致） */
export type GrowMenuEntry = GrowMenuItem | null | undefined | false

export type GrowMenuProps = {
  /** 菜单开着没有 */
  open: boolean
  /** 收起菜单：选了一项、点外面、按 Esc 或 Tab */
  onClose: () => void
  /** 菜单的内容。带 `submenu` 的在桌面从右侧弹出，手机上原地展开；组标题写 `type: 'heading'`，分隔线写 `type: 'separator'` */
  items: readonly GrowMenuEntry[]
  /** 面板底部那一行，用 `GrowMenuFooter` 或 `GrowMenuTrigger` 的 `variant="footer"`：和触发行同位同内容，按下收起。向下展开时不给 */
  footer?: JSX.Element
  /** 面板左缘离窗口左边的距离。向上长时和 `bottom` 一起给，底边对齐触发行 */
  left?: number
  /** 面板底边离窗口底的距离 */
  bottom?: number
  /** 面板顶边离窗口顶的距离。向下展开时和 `right` 一起给，子菜单改从左侧弹出 */
  top?: number
  /** 面板右缘离窗口右边的距离 */
  right?: number
  /** 面板的宽 */
  width: number
  /** 面板的 testID；内容区是 `${testID}-content`，滚动区是 `${testID}-scroll`，侧边子菜单是 `${testID}-submenu` */
  testID?: string
  /**
   * 收起后把键盘焦点还给谁，一般是触发行（WCAG 2.4.3）。点外面收起的，点的是输入框就归它，点的是空白处才还（窗口的根要有 `OverlayScope` 才分得出）；它已经滚出画面就不还，免得页面跟着滚回去。
   * 收起时焦点早就在外面别处的，留在那里
   */
  returnFocus?: () => ViewRef | undefined
  /**
   * 打开后把焦点放到第一个能选的行上。键盘打开时（`PressEvent.clickCount === 0`）给 true；指针打开时不给，菜单先不亮哪一行
   * @default false
   */
  focusFirst?: boolean
}

/** 手机：同一时间只原地展开一个子菜单（再点收起） */
type Accordion = { open: () => GrowMenuItem | null; toggle: (item: GrowMenuItem) => void }

/**
 * 桌面：子菜单从所在行右侧弹出（NSH Design Guides「Nest menu items with Submenu」，ADR 0025 取代 ADR 0008 的原地展开）。
 * 指针在父行上停 HOVER_MS 弹出、移到别的行上 HOVER_MS 收起；点按、Enter / Space、→ 打开，键盘打开时焦点进第一项；← / Esc 只收子菜单、焦点回父行。
 */
type Cascade = {
  open: () => { item: GrowMenuItem; anchor: ViewRef } | null
  show: (item: GrowMenuItem, anchor: ViewRef, focusFirst: boolean) => void
  hoverOver: (item: GrowMenuItem | null, anchor?: ViewRef) => void
  close: (refocus: boolean) => void
  /**
   * 点外面收起：只收这一个子菜单，而且推迟 DISMISS_MS。onPressOutside 在按下时就触发，当场卸下子菜单会让这次按下的手势被取消，
   * 落在主菜单另一个父行上的点按就丢了（headless 实测约两成）；推迟后那一行先把子菜单换成它的，这里看到换了就不收
   */
  dismiss: (item: GrowMenuItem) => void
}
const HOVER_MS = 120
const DISMISS_MS = 150

/** 面板上缘离窗口顶至少这么多：让开标题条（48）里的红绿灯 */
const TOP_CLEARANCE = 52
/** 底行（触发行）48 + 它上面的分隔线 1 + 面板上下边框 2 */
const FOOTER_HEIGHT = 51

/** 行高 32、行区内缩 4（mx-1）；行的样式、标识与勾和 MenuContent 共用（menuRow.tsx） */
const ROW = `${MENU_ROW} mx-1`
const REASON_ROW = withReasonRow(ROW)

const FooterStops = context<MenuStops | undefined>(undefined)

/** 收起行在所有可用菜单项之后，与 Tab 顺序一致。触发器在菜单外时只向调用方交出 ref。 */
function footerFocus(label: () => string, viewRef?: (node: ViewRef) => void) {
  const stops = FooterStops()
  let node: ViewRef | undefined
  /** 按 Tab 单独停到这一行：画焦点环；方向键走到时它和菜单行一样只铺底 */
  const tabbed = signal(false)
  const stop: MenuStop = { ref: () => node, reachable: () => !!node, label, onArrive: (byTab) => tabbed.set(byTab) }
  if (stops) {
    stops.footer = stop
    cleanup(() => { if (stops.footer === stop) stops.footer = undefined })
  }
  return {
    ref: (view: ViewRef) => { node = view; viewRef?.(view) },
    onFocus: stops ? () => markMenuStop(stops, stop) : undefined,
    onMouseMove: stops ? () => {
      tabbed.set(false)
      focusOnPointer(stops, stop)
    } : undefined,
    inMenu: !!stops,
    tabbed,
  }
}

/** 收起行的底和焦点环：四边各内缩 4，和菜单行左右对齐 */
function FooterFeedback(props: { testID?: string; inMenu: boolean; tabbed: () => boolean }) {
  return (
    <View testID={props.testID ? `${props.testID}-feedback` : undefined} accessibilityElementsHidden
      class={`absolute inset-1 rounded-(--r-menu-item) group-active:bg-menu-current ${props.tabbed() ? FOCUS_OUTLINE_PART_INSET : ''}`}
      classList={{ 'group-hover:bg-menu-current': !props.inMenu, 'group-focus:bg-menu-current': !props.tabbed() }}
      style={{ pointerEvents: 'none' }} />
  )
}

function Row(props: { item: GrowMenuItem; onClose: () => void; stops: MenuStops; shown: () => boolean; accordion: Accordion; cascade?: Cascade; nested?: boolean; checkSlot?: boolean; markSlot: boolean }) {
  const cascading = () => !TOUCH && props.cascade !== undefined && props.item.submenu !== undefined
  const expanded = () => (cascading() ? props.cascade?.open()?.item === props.item : props.accordion.open() === props.item)
  let content: ViewRef | undefined
  let ref: ViewRef | undefined
  let unbindRight: (() => void) | undefined
  cleanup(() => unbindRight?.())
  const follow = useSurfaceBind()
  const submenu = () => props.item.submenu
  // 组标题（状态摘要、「主题色」）：小字、次要色、不响应、键盘跳过
  if (props.item.type === 'heading') {
    return <Text class={`${MENU_NOTE} mx-1 ${props.nested ? 'pl-6' : ''}`}>{props.item.label}</Text>
  }
  // 没有 onSelect 的叶子项与显式 disabled 一样：键盘跳过、读屏报禁用、点了不响应（与 DropdownMenu 同一份判断）
  const off = () => menuItemDisabled(props.item)
  const stop: MenuStop = { ref: () => ref, reachable: () => props.shown() && !off(), label: () => props.item.label ?? '' }
  props.stops.list.push(stop)
  cleanup(() => {
    const index = props.stops.list.indexOf(stop)
    if (index >= 0) props.stops.list.splice(index, 1)
  })
  const row = (
    <View
      // 菜单行语义同 MenuContent：有勾的是 menuitemcheckbox（才报勾选），其余 menuitem；子菜单行报展开
      role={!submenu() && props.item.checked !== undefined ? 'menuitemcheckbox' : 'menuitem'}
      ref={(view: ViewRef) => (ref = view)}
      onFocus={() => {
        markMenuStop(props.stops, stop)
        // → 打开侧边子菜单并进第一项（WAI-ARIA 菜单）
        if (cascading()) unbindRight = follow(() => keymap.bind({ right: () => { if (ref && !off()) props.cascade?.show(props.item, ref, true) } }))
      }}
      onBlur={() => { unbindRight?.(); unbindRight = undefined }}
      onMouseMove={() => {
        focusOnPointer(props.stops, stop)
        // 置灰的父行和别的行一样：不展开，停在上面会收掉已经开着的子菜单
        props.cascade?.hoverOver(cascading() && !off() ? props.item : null, ref)
      }}
      accessibilityLabel={menuItemLabel(props.item)}
      accessibilityState={submenu() ? { expanded: expanded(), disabled: off() } : props.item.checked !== undefined ? { checked: props.item.checked, disabled: off() } : { disabled: off() }}
      disabled={off()}
      onPress={(event: PressEvent) => {
        if (off()) return
        if (cascading()) {
          // 键盘（clickCount 0）打开时焦点进第一项；指针打开时焦点留在父行
          if (ref) props.cascade?.show(props.item, ref, event.clickCount === 0)
          return
        }
        if (submenu()) {
          props.accordion.toggle(props.item)
          // 面板限高时展开的那组可能落在可视区外：等它排好版，滚到整组可见
          if (expanded()) content?.reveal({ vertical: 'nearest' })
          return
        }
        const keepOpen = props.item.keepOpen
        props.item.onSelect?.()
        if (!keepOpen) props.onClose()
      }}
      class={`${menuActionRow(menuItemReason(props.item) ? REASON_ROW : ROW, props.item.destructive)} ${props.nested ? 'pl-6' : ''} ${POINTER}`}
    >
      <MenuRowBody item={props.item} markSlot={props.markSlot} checkSlot={props.checkSlot} expanded={submenu() ? (cascading() ? () => false : expanded) : undefined} />
    </View>
  )
  return (
    <If when={cascading() ? undefined : submenu()} else={row}>
      {(items) => (
        // 子菜单原地展开（面板跟着长高），不再弹第二层
        <Collapsible open={expanded()} reveal revealSpring={SPRING.crispFast} content={<View ref={(view: ViewRef) => (content = view)} class="pb-1">{rows(items(), props.onClose, props.stops, () => props.shown() && expanded(), props.accordion, true)}</View>}>
          {row}
        </Collapsible>
      )}
    </If>
  )
}

function rows(items: readonly GrowMenuEntry[], onClose: () => void, stops: MenuStops, shown: () => boolean, accordion: Accordion, nested = false, cascade?: Cascade): JSX.Element {
  const kept = items.filter((item): item is GrowMenuItem => Boolean(item))
  // 同一组里有可勾的项时，没勾的行也留勾列：行尾的 detail、快捷键竖向对齐（同 DropdownMenu）
  const checkSlot = kept.some((item) => item.type !== 'separator' && !item.submenu && item.checked !== undefined)
  // 任一项有标识，没标识的行也留出同宽的位：文字从同一条竖线起
  const markSlot = kept.some((item) => item.type !== 'separator' && item.type !== 'heading' && hasMenuMark(item))
  return kept.map((item) => (item.type === 'separator' ? <View class="h-px my-1 bg-border" /> : <Row item={item} onClose={onClose} stops={stops} shown={shown} accordion={accordion} cascade={cascade} nested={nested} checkSlot={checkSlot} markSlot={markSlot} />))
}

/** 在调用处的上下文里（收起行要的 FooterStops）把插槽缓存成一份，交给 children 同时用于判断与渲染 */
function SlotScope(props: { read: () => unknown; children: (value: () => unknown) => JSX.Element }) {
  const value = slot(props.read)
  return props.children(value)
}

function Panel(props: GrowMenuProps & { leave: Leave }) {
  // 以最终大小直接出现、收起整块淡出，同其他菜单（popup.menu：不做进场，ADR 0020）。不再从触发行变宽高与圆角（ADR 0020：原地变形读成夸张）。
  // 退场只动透明度、不位移不缩放：底行与触发行同位同内容，一动就和底下的触发行错开叠影
  const timing = motionRecipe('popup.menu')
  const motion = createMotion()
  // ↑↓ / Home / End / 首字母在可点的行之间走（menuKeys.ts，与 MenuContent 共用）；菜单开着时这些键归菜单
  const stops = createMenuStops()
  const opened = signal<GrowMenuItem | null>(null)
  const accordion: Accordion = { open: opened, toggle: (item) => opened.update((current) => (current === item ? null : item)) }
  // 桌面侧边子菜单：开着时同一套按键（bindMenuKeys）改走子菜单的行
  const sideOpen = signal<{ item: GrowMenuItem; anchor: ViewRef } | null>(null)
  const subStops = createMenuStops()
  let focusSubFirst = false
  let hoverTimer: ReturnType<typeof setTimeout> | undefined
  let dismissTimer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => { clearTimeout(hoverTimer); clearTimeout(dismissTimer) })
  const cascade: Cascade = {
    open: sideOpen,
    show: (item, anchor, focusFirst) => {
      clearTimeout(hoverTimer)
      focusSubFirst = focusFirst
      if (untracked(sideOpen)?.item !== item) {
        subStops.list.length = 0
        subStops.current = undefined
        sideOpen.set({ item, anchor })
      } else if (focusFirst) {
        subStops.list.find((stop) => untracked(stop.reachable))?.ref()?.focus()
      }
    },
    hoverOver: (item, anchor) => {
      clearTimeout(hoverTimer)
      const current = untracked(sideOpen)
      if (item && anchor && current?.item !== item) hoverTimer = setTimeout(() => cascade.show(item, anchor, false), HOVER_MS)
      else if (!item && current) hoverTimer = setTimeout(() => cascade.close(false), HOVER_MS)
    },
    dismiss: (item) => {
      clearTimeout(dismissTimer)
      dismissTimer = setTimeout(() => { if (untracked(sideOpen)?.item === item) sideOpen.set(null) }, DISMISS_MS)
    },
    close: (refocus) => {
      clearTimeout(hoverTimer)
      const current = untracked(sideOpen)
      if (!current) return
      sideOpen.set(null)
      if (refocus) current.anchor.focus()
    },
  }
  // 窗口矮、项多时面板不顶出窗口：项区限高、内部滚动，底行始终留在原位
  const down = () => props.top !== undefined
  const maxHeight = () => (down() ? Math.max(120, windowSize().height - (props.top ?? 0) - 8) : Math.max(120, windowSize().height - (props.bottom ?? 0) - TOP_CLEARANCE - FOOTER_HEIGHT))
  // 子菜单贴哪一侧：向上长的面板在窗口左侧，子菜单从右缘弹出；向下展开的面板贴窗口右缘，子菜单从左缘弹出
  const side = (): SubmenuSide => (down() ? { right: (props.right ?? 0) + props.width - 4 } : { left: (props.left ?? 0) + props.width - 4 })
  const close = closeOnce(props.leave, () => props.onClose())
  let inside = false
  let insideSub = false
  const focus = createLeaveFocus({ overlay: true, loose: true, inside: () => inside || insideSub, home: () => props.returnFocus?.() })
  /** 按 Esc、Tab 收起的不是选了一项，没有连按的第二下 */
  const cancel = () => {
    focus.escaped()
    close()
  }
  const pressAway = closeOnce(props.leave, () => {
    focus.pressedOutside()
    props.onClose()
  })
  bindMenuKeys(() => (sideOpen() ? subStops : stops), cancel, focus.scope)
  effect(() => {
    if (props.leave.leaving()) focus.leave(true)
  })
  if (untracked(() => props.focusFirst === true)) {
    // 推到下一拍：浮层挂载当拍同步 focus 在真窗口里落空（FINDINGS 53）
    const first = setTimeout(() => stops.list.find((stop) => untracked(stop.reachable))?.ref()?.focus(), 0)
    cleanup(() => clearTimeout(first))
  }
  effect(() => {
    if (!props.leave.leaving()) return
    const exit = timing.exit
    if (exit.duration === 0) return props.leave.done()
    // 曲线读配方（popup.menu 的 exit = ease-exit），和其他菜单同一条，不另写 easeIn
    motion.play({ keyframes: { opacity: [1, 0] }, duration: exit.duration, easing: [...EASE[exit.easing]] as [number, number, number, number] }).then(props.leave.done, props.leave.done)
  })
  return (
    <Overlay onPressOutside={pressAway} onCancel={cancel} accessibilityState={focus.sealed()} class="absolute" style={{ ...(down() ? { top: props.top, right: props.right } : { left: props.left, bottom: props.bottom }), ...leavingPointer(props.leave) }}>
      {/* 收起行在 Provider 里建（footerFocus 要读到 stops），且只建一份 */}
      <SurfaceScopeContext.Provider value={focus.scope}>
      <FooterStops.Provider value={stops}>
      {/* 菜单的面是 popover：底行里的头像状态点按它画外圈，不跟着菜单外面的图标栏 */}
      <SurfaceToneContext.Provider value="popover">
      <SlotScope read={() => props.footer}>{(footer) => (
      <View
        testID={props.testID}
        role="menu"
        onFocusIn={() => {
          inside = true
          focus.changed()
        }}
        onFocusOut={() => {
          inside = false
          focus.changed()
        }}
        class={FLOAT_CLASS}
        style={[floatStyle(), motion.style, { width: props.width }]}
      >
        <View testID={props.testID ? `${props.testID}-content` : undefined}>
          <ScrollArea fade testID={props.testID ? `${props.testID}-scroll` : undefined} style={{ maxHeight: maxHeight() }}>
            <View class="py-1">{rows(props.items, close, stops, () => true, accordion, false, TOUCH ? undefined : cascade)}</View>
          </ScrollArea>
          <If when={present(footer())}>
            <View class="h-px bg-border" />
          </If>
        </View>
        <If when={present(footer())}>{footer() as JSX.Element}</If>
      </View>
      )}</SlotScope>
      </SurfaceToneContext.Provider>
      </FooterStops.Provider>
      <If when={sideOpen()}>
        {(sub) => (
          <SidePanel testID={props.testID ? `${props.testID}-submenu` : undefined} item={sub().item} anchor={sub().anchor} side={side()}
            stops={subStops} focusFirst={focusSubFirst} onClose={close} onInside={(on) => { insideSub = on; focus.changed() }} cascade={cascade} leave={props.leave} sealed={focus.sealed()} />
        )}
      </If>
      </SurfaceScopeContext.Provider>
    </Overlay>
  )
}

/** 侧边子菜单：贴着主面板右缘弹出，第一项与父行同高；放不下就往上收，不出窗口 */
type SubmenuSide = { left: number } | { right: number }

function SidePanel(props: { testID?: string; item: GrowMenuItem; anchor: ViewRef; side: SubmenuSide; stops: MenuStops; focusFirst: boolean; onClose: () => void; onInside: (on: boolean) => void; cascade: Cascade; leave: Leave; sealed?: { disabled: true } }) {
  // 带着焦点卸掉时不报焦点离开
  cleanup(() => props.onInside(false))
  const top = signal<number | null>(null)
  const height = signal(0)
  void props.anchor.measure().then((m) => {
    // 第一项与父行同高：往上让出子菜单自己的上内边距（py-1）和 1 的描边
    if (m) top.set(m.pagePosition.y - 5)
  })
  if (props.focusFirst) {
    // 推到下一拍：浮层挂载当拍同步 focus 在真窗口里落空（FINDINGS 53）
    const first = setTimeout(() => props.stops.list.find((stop) => untracked(stop.reachable))?.ref()?.focus(), 0)
    cleanup(() => clearTimeout(first))
  }
  // ← 只收子菜单，焦点回父行（Esc 由 Overlay onCancel 收这一层）
  useSurfaceBind()(() => keymap.bind({ left: () => props.cascade.close(true) }))
  const clampedTop = () => {
    const y = top()
    if (y === null) return 0
    return Math.max(TOP_CLEARANCE, Math.min(y, windowSize().height - height() - 8))
  }
  // 原因是一句话，不折行会把面板撑到窗口边：有原因时最宽 320，同 DropdownMenu。没有原因的子菜单仍随内容
  const capped = () => (props.item.submenu ?? []).some((item) => Boolean(item) && menuItemReason(item as GrowMenuItem) !== undefined)
  return (
    <Overlay onPressOutside={() => props.cascade.dismiss(props.item)} onCancel={() => props.cascade.close(true)} accessibilityState={props.sealed} class="absolute" style={{ ...props.side, top: clampedTop(), opacity: top() === null ? 0 : 1, ...leavingPointer(props.leave) }}>
      <View testID={props.testID} role="menu" accessibilityLabel={props.item.label} class={`${FLOAT_CLASS} min-w-48`} classList={{ 'max-w-80': capped() }} style={floatStyle()}
        onLayout={(e) => height.set(e.bounds.size.height)}
        onFocusIn={() => props.onInside(true)}
        onFocusOut={() => props.onInside(false)}
        onMouseMove={() => props.cascade.hoverOver(props.item, props.anchor)}>
        <View class="py-1">{rows(props.item.submenu ?? [], props.onClose, props.stops, () => true, { open: () => null, toggle: () => {} })}</View>
      </View>
    </Overlay>
  )
}

/**
 * 原地弹出的菜单：在触发行的位置向上弹出一块面板，底行与触发行同位同内容（看起来触发行没动）；直接出现、收起时整块淡出。
 * 用在侧栏底部的账号行这类「入口自己变成菜单」的地方；普通下拉、右键仍用系统菜单。
 */
export function GrowMenu(props: GrowMenuProps) {
  return (
    <Presence when={props.open}>
      {(_, leave) => <Panel open onClose={props.onClose} returnFocus={props.returnFocus} items={props.items} footer={props.footer} left={props.left} bottom={props.bottom} top={props.top} right={props.right} width={props.width} testID={props.testID} focusFirst={props.focusFirst} leave={leave} />}
    </Presence>
  )
}

export type GrowMenuFooterProps = {
  /** 行首，和触发行同一个头像或图标，28 以内；中心和上面各行的图标在同一条竖线上 */
  leading: JSX.Element
  /** 名字 */
  title: string
  /** 名字下面一行（状态与时长）；几段时传数组，段间画分隔圆点 */
  subtitle?: PartedText
  /**
   * 那一行的语气，`warning` 是连接中断这类要留意的。`muted` 是 neutral 的旧名
   * @default 'neutral'
   */
  subtitleTone?: 'neutral' | 'warning' | 'muted'
  /** 按下：收起菜单 */
  onPress: () => void
  /** 读屏名，要带上看得见的名字；不给用 `title` 和下面那一行 */
  accessibilityLabel?: string
  /** 根节点的布局类 */
  class?: string
  /** 整行的 testID；悬停和焦点的那块底是 `${testID}-feedback` */
  testID?: string
}

/** `GrowMenu` 的底行：高 48，和触发行同位同内容（头像、名字、状态），按下收起。↑↓、End 走到它时和菜单行一样铺底，Tab 停到它时画焦点环 */
export function GrowMenuFooter(props: GrowMenuFooterProps) {
  const full = fullText(() => props.title)
  const subtitleClipped = signal(false)
  /** 名字和下面那一行连起来念：「连接中断」只写在第二行，光念名字就听不到 */
  const spoken = () => joinText([props.title, ...textParts(props.subtitle ?? '')])
  const name = () => props.accessibilityLabel ?? spoken()
  const focus = footerFocus(name)
  return (
    <View
      role="button"
      ref={focus.ref}
      onFocus={focus.onFocus}
      onMouseMove={focus.onMouseMove}
      testID={props.testID}
      accessibilityLabel={name()}
      // 文字那一层不接指针，提示挂在整行上
      tooltip={full.truncated() || subtitleClipped() ? textTooltip(spoken()) : undefined}
      onPress={() => props.onPress()}
      class={`group ${FOCUS_HOST} relative h-12 pl-1.5 pr-2 gap-1.5 flex-row items-center ${POINTER} ${props.class ?? ''}`}
    >
      <FooterFeedback testID={props.testID} inMenu={focus.inMenu} tabbed={focus.tabbed} />
      {/* 28 的格：24、28 的头像中心都落在 21（边 1 + 内缩 6 + 14），和上面各行的图标对齐 */}
      <View class="w-7 items-center">{props.leading}</View>
      <View class="flex-1 min-w-0 justify-center" style={{ pointerEvents: 'none' }}>
        <Text class={`truncate ${TEXT_SIZE.body} font-medium text-sidebar-foreground`} onTextLayout={full.onTextLayout}>{props.title}</Text>
        <If when={textParts(props.subtitle ?? '').length > 0}>
          <SeparatedText
            class={`truncate ${TEXT_SIZE.small} tabular-nums`}
            classList={{ 'text-warning-text': props.subtitleTone === 'warning', 'text-muted-foreground': props.subtitleTone !== 'warning' }}
            onTruncate={(clipped) => subtitleClipped.set(clipped)}
            parts={props.subtitle ?? ''}
          />
        </If>
      </View>
    </View>
  )
}

export type GrowMenuTriggerProps = {
  /** 读屏名，必须给；要带上看得见的字（「切换状态，在线」） */
  accessibilityLabel?: string
  /** @deprecated 用 `accessibilityLabel`：这个名字看不见，只给读屏 */
  label?: string
  /** 它打开的菜单开着没有：开着时按下的底一直亮着 */
  expanded?: boolean
  /**
   * `footer` 是放在 `GrowMenu` 底部的收起行：左内缩 12，不带自己的圆角底，焦点提示四边内缩 4
   * @default 'default'
   */
  variant?: 'default' | 'footer'
  /** @deprecated 用 `variant="footer"` */
  footer?: boolean
  /** 内容的左内缩。触发行默认 4，收起行默认 12；原地展开时传触发内容的实际偏移，打开时字不挪位 */
  inset?: number
  /**
   * sm 28 紧凑的入口、md 32 侧栏行、lg 36 图标栏的格；手机上都是 44
   * @default 'sm'
   */
  size?: 'sm' | 'md' | 'lg'
  /** 按不动：整行变淡，读屏报不可用 */
  disabled?: boolean
  /** 按下。`event.clickCount === 0` 是键盘按的，这时给菜单 `focusFirst` */
  onPress: (event: PressEvent) => void
  /** 拿到触发行：量位置、收起后归还焦点 */
  viewRef?: (node: ViewRef) => void
  /** 根节点的布局类 */
  class?: string
  /** 触发行的 testID；`variant="footer"` 时那块底是 `${testID}-feedback` */
  testID?: string
  /** 状态点、文字、计时和箭头，横向排开；触发行和收起行给同一份 */
  children?: JSX.Element
}

/** 带状态点、文字、计时的触发行；同一份内容再用 `variant="footer"` 当 `GrowMenu` 的收起行 */
export function GrowMenuTrigger(props: GrowMenuTriggerProps) {
  const name = () => props.accessibilityLabel ?? props.label ?? ''
  const focus = footerFocus(name, (node) => props.viewRef?.(node))
  const footer = () => (props.variant ?? (props.footer ? 'footer' : 'default')) === 'footer'
  return <View role="button" testID={props.testID} ref={focus.ref} onFocus={focus.onFocus} onMouseMove={focus.onMouseMove}
    accessibilityLabel={name()} accessibilityState={{ expanded: props.expanded, disabled: props.disabled }} disabled={props.disabled} onPress={(e) => props.onPress(e)}
    class={`group relative shrink min-w-0 ${TOUCH || props.size === 'md' ? 'h-(--control-h-md)' : props.size === 'lg' ? 'h-9' : 'h-(--control-h-sm)'} flex-row items-center ${props.size === 'sm' || props.size === undefined ? 'gap-1.5' : 'gap-2'} disabled:opacity-40 ${footer() ? `pr-3 ${FOCUS_HOST}` : `pr-1 rounded-(--r-detail-md) ${TRANSITION.color} ${FOCUS_OUTLINE_INSET}`} ${POINTER} ${props.class ?? ''}`}
    classList={{ 'hover:bg-hover-tint active:bg-selected-tint': !footer() && !props.expanded, 'bg-selected-tint': !footer() && props.expanded === true }}
    style={{ paddingLeft: props.inset ?? (footer() ? 12 : 4) }}>
    <If when={footer()}><FooterFeedback testID={props.testID} inMenu={focus.inMenu} tabbed={focus.tabbed} /></If>
    {props.children}
  </View>
}
