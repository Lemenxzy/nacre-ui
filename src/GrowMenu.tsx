import { Overlay, Text, View, cleanup, context, createMotion, effect, keymap, signal, untracked, windowSize } from 'nsh'
import { FOCUS_RING, POINTER } from './motion'
import { TRANSITION } from './motionTokens'
import { ScrollArea } from './ScrollArea'
import { FLOAT_CLASS, floatStyle } from './surface'
import { Collapsible } from 'nsh/base'
import type { JSX, PressEvent, ViewRef } from 'nsh'
import type { IconName } from './Icon'
import { Presence, SPRING, motionRecipe, EASE } from './motion'
import type { PresenceKind } from './Pill'
import { MENU_NOTE, MENU_ROW, MenuRowBody, hasMenuMark, withReasonRow } from './menuRow'
import { bindMenuKeys, createMenuStops, focusOnPointer, markMenuStop } from './menuKeys'
import type { MenuStop, MenuStops } from './menuKeys'
import { menuItemDisabled, menuItemLabel, menuItemReason } from './menu'
import type { MenuEntry } from './menu'
import type { Leave } from './motion'
import { TEXT_SIZE, TOUCH } from './textSize'
import { present, slot } from './slot'
import { SeparatedText } from './SeparatorDot'
import { textParts, type PartedText } from '../text'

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
  open: boolean
  onClose: () => void
  items: readonly GrowMenuEntry[]
  /** 面板底部那一行：与触发行同一个位置、同一个内容，按下收起（向上长时用；向下展开时不给） */
  footer?: JSX.Element
  /**
   * 面板在窗口里的位置与宽度。向上长（侧栏底部的账号行）：给 left + bottom，底边对齐触发行；
   * 向下展开（工具栏右侧的坐席入口，ADR 0028）：给 top + right，顶边落在触发器下方、右缘对齐触发器，子菜单改从面板左侧弹出
   */
  left?: number
  bottom?: number
  top?: number
  right?: number
  width: number
  testID?: string
  /** 收起后把键盘焦点交还的触发元素（WCAG 2.4.3：焦点回到触发点，与 DropdownMenu 一致） */
  returnFocus?: () => ViewRef | undefined
  /**
   * 打开后把焦点放到第一个可用行（显示当前行）：键盘（Enter / Space，`PressEvent.clickCount === 0`）打开时给 true，
   * 同 DropdownMenu；指针打开时不给，macOS 菜单不预先高亮（2026-11-27 组件交互复评：键盘打开后看不到当前行）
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
  const stop: MenuStop = { ref: () => node, reachable: () => !!node, label }
  if (stops) {
    stops.footer = stop
    cleanup(() => { if (stops.footer === stop) stops.footer = undefined })
  }
  return {
    ref: (view: ViewRef) => { node = view; viewRef?.(view) },
    onFocus: stops ? () => markMenuStop(stops, stop) : undefined,
    onMouseMove: stops ? () => focusOnPointer(stops, stop) : undefined,
    inMenu: !!stops,
  }
}

/** 焦点提示画在可点击区域内，和弹层的边框及分隔线留出间距。 */
function FooterFeedback(props: { testID?: string; account?: boolean; inMenu: boolean }) {
  return (
    <View testID={props.testID ? `${props.testID}-feedback` : undefined} accessibilityElementsHidden
      class={`absolute inset-y-1 inset-x-1 rounded-(--r-menu-item) border border-transparent group-focus:bg-menu-current group-active:bg-menu-current group-focus-visible:border-menu-indicator`}
      classList={{ 'group-hover:bg-menu-current': !props.inMenu }}
      style={{ pointerEvents: 'none' }} />
  )
}

function Row(props: { item: GrowMenuItem; onClose: () => void; stops: MenuStops; shown: () => boolean; accordion: Accordion; cascade?: Cascade; nested?: boolean; checkSlot?: boolean }) {
  const cascading = () => !TOUCH && props.cascade !== undefined && props.item.submenu !== undefined
  const expanded = () => (cascading() ? props.cascade?.open()?.item === props.item : props.accordion.open() === props.item)
  let content: ViewRef | undefined
  let ref: ViewRef | undefined
  let unbindRight: (() => void) | undefined
  cleanup(() => unbindRight?.())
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
        if (cascading()) unbindRight = keymap.bind({ right: () => { if (ref && !off()) props.cascade?.show(props.item, ref, true) } })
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
      class={`${menuItemReason(props.item) ? REASON_ROW : ROW} ${props.nested ? 'pl-6' : ''} ${POINTER}`}
    >
      <MenuRowBody item={props.item} markSlot={hasMenuMark(props.item)} checkSlot={props.checkSlot} expanded={submenu() ? (cascading() ? () => false : expanded) : undefined} />
    </View>
  )
  return (
    <If when={cascading() ? undefined : submenu()} else={row}>
      {(items) => (
        // 子菜单原地展开（面板跟着长高），不再弹第二层
        <Collapsible open={expanded()} reveal revealSpring={SPRING.glide} content={<View ref={(view: ViewRef) => (content = view)} class="pb-1">{rows(items(), props.onClose, props.stops, () => props.shown() && expanded(), props.accordion, true)}</View>}>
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
  return kept.map((item) => (item.type === 'separator' ? <View class="h-px my-1 bg-border" /> : <Row item={item} onClose={onClose} stops={stops} shown={shown} accordion={accordion} cascade={cascade} nested={nested} checkSlot={checkSlot} />))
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
  bindMenuKeys(() => (sideOpen() ? subStops : stops), props.onClose)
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
    <Overlay onPressOutside={props.onClose} onCancel={props.onClose} class="absolute" style={down() ? { top: props.top, right: props.right } : { left: props.left, bottom: props.bottom }}>
      {/* 收起行在 Provider 里建（footerFocus 要读到 stops），且只建一份 */}
      <FooterStops.Provider value={stops}>
      <SlotScope read={() => props.footer}>{(footer) => (
      <View
        testID={props.testID}
        role="menu"
        class={FLOAT_CLASS}
        style={[floatStyle(), motion.style, { width: props.width }]}
      >
        <View testID={props.testID ? `${props.testID}-content` : undefined}>
          <ScrollArea fade testID={props.testID ? `${props.testID}-scroll` : undefined} style={{ maxHeight: maxHeight() }}>
            <View class="py-1">{rows(props.items, props.onClose, stops, () => true, accordion, false, TOUCH ? undefined : cascade)}</View>
          </ScrollArea>
          <If when={present(footer())}>
            <View class="h-px bg-border" />
          </If>
        </View>
        <If when={present(footer())}>{footer() as JSX.Element}</If>
      </View>
      )}</SlotScope>
      </FooterStops.Provider>
      <If when={sideOpen()}>
        {(sub) => (
          <SidePanel testID={props.testID ? `${props.testID}-submenu` : undefined} item={sub().item} anchor={sub().anchor} side={side()}
            stops={subStops} focusFirst={focusSubFirst} onClose={props.onClose} cascade={cascade} />
        )}
      </If>
    </Overlay>
  )
}

/** 侧边子菜单：贴着主面板右缘弹出，第一项与父行同高；放不下就往上收，不出窗口 */
type SubmenuSide = { left: number } | { right: number }

function SidePanel(props: { testID?: string; item: GrowMenuItem; anchor: ViewRef; side: SubmenuSide; stops: MenuStops; focusFirst: boolean; onClose: () => void; cascade: Cascade }) {
  const top = signal<number | null>(null)
  const height = signal(0)
  void props.anchor.measure().then((m) => {
    // 子菜单自己的上内边距（py-1）让第一项与父行对齐
    if (m) top.set(m.pagePosition.y - 6)
  })
  if (props.focusFirst) {
    // 推到下一拍：浮层挂载当拍同步 focus 在真窗口里落空（FINDINGS 53）
    const first = setTimeout(() => props.stops.list.find((stop) => untracked(stop.reachable))?.ref()?.focus(), 0)
    cleanup(() => clearTimeout(first))
  }
  // ← 只收子菜单，焦点回父行（Esc 由 Overlay onCancel 收这一层）
  keymap.bind({ left: () => props.cascade.close(true) })
  const clampedTop = () => {
    const y = top()
    if (y === null) return 0
    return Math.max(TOP_CLEARANCE, Math.min(y, windowSize().height - height() - 8))
  }
  // 原因是一句话，不折行会把面板撑到窗口边：有原因时最宽 320，同 DropdownMenu。没有原因的子菜单仍随内容
  const capped = () => (props.item.submenu ?? []).some((item) => Boolean(item) && menuItemReason(item as GrowMenuItem) !== undefined)
  return (
    <Overlay onPressOutside={() => props.cascade.dismiss(props.item)} onCancel={() => props.cascade.close(true)} class="absolute" style={{ ...props.side, top: clampedTop(), opacity: top() === null ? 0 : 1 }}>
      <View testID={props.testID} role="menu" accessibilityLabel={props.item.label} class={`${FLOAT_CLASS} min-w-48`} classList={{ 'max-w-80': capped() }} style={floatStyle()}
        onLayout={(e) => height.set(e.bounds.size.height)}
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
  let wasOpen = untracked(() => props.open)
  effect(() => {
    const open = props.open
    if (wasOpen && !open) props.returnFocus?.()?.focus()
    wasOpen = open
  })
  const close = () => {
    props.onClose()
  }
  return (
    <Presence when={props.open}>
      {(_, leave) => <Panel open onClose={close} items={props.items} footer={props.footer} left={props.left} bottom={props.bottom} top={props.top} right={props.right} width={props.width} testID={props.testID} focusFirst={props.focusFirst} leave={leave} />}
    </Presence>
  )
}

export type GrowMenuFooterProps = {
  /** 行首：和触发行同一个头像 / 图标（28） */
  leading: JSX.Element
  title: string
  /** 副行（状态与时长）；几段时传数组，段间画分隔圆点 */
  subtitle?: PartedText
  /** 副行的语气：warning 是连接中断这类要注意的状态 */
  subtitleTone?: 'muted' | 'warning'
  /** 按下收起菜单 */
  onPress: () => void
  accessibilityLabel?: string
  testID?: string
}

/**
 * GrowMenu 的底行：与触发行同位、同内容（头像 + 名字 + 状态），48 高；按下收起。
 * ↑↓ 和 Tab 都可到达，End 直接定位；键盘聚焦时显示内描环。
 */
export function GrowMenuFooter(props: GrowMenuFooterProps) {
  const focus = footerFocus(() => props.accessibilityLabel ?? props.title)
  return (
    <View
      role="button"
      ref={focus.ref}
      onFocus={focus.onFocus}
      onMouseMove={focus.onMouseMove}
      testID={props.testID}
      accessibilityLabel={props.accessibilityLabel ?? props.title}
      onPress={() => props.onPress()}
      class={`group relative h-12 pl-2 pr-2 gap-2 flex-row items-center ${POINTER}`}
    >
      <FooterFeedback testID={props.testID} account inMenu={focus.inMenu} />
      {props.leading}
      <View class="flex-1 min-w-0 justify-center" style={{ pointerEvents: 'none' }}>
        <Text class={`truncate ${TEXT_SIZE.body} font-medium text-sidebar-foreground`}>{props.title}</Text>
        <If when={textParts(props.subtitle ?? '').length > 0}>
          <SeparatedText
            class={`truncate ${TEXT_SIZE.small} tabular-nums`}
            classList={{ 'text-warning-text': props.subtitleTone === 'warning', 'text-muted-foreground': props.subtitleTone !== 'warning' }}
            parts={props.subtitle ?? ''}
          />
        </If>
      </View>
    </View>
  )
}

export type GrowMenuTriggerProps = {
  label: string
  expanded?: boolean
  /** 菜单内的收起行，焦点提示左右各内缩 4pt、上下各 4pt。 */
  footer?: boolean
  /** 内容左内缩，触发行默认 4pt，菜单底行默认 12pt（行区内缩 4 + 行内边距 8）。原地展开时可传触发内容的实际偏移。 */
  inset?: number
  /** sm 28 紧凑入口、md 32 侧栏行、lg 36（图标栏的格：菜单底行与 36 格同高同心） */
  size?: 'sm' | 'md' | 'lg'
  onPress: (event: PressEvent) => void
  viewRef?: (node: ViewRef) => void
  testID?: string
  /** 自定义状态点、文字、计时和箭头；不额外包 Text */
  children?: JSX.Element
}

/** 28pt 的自定义状态触发行；同一份内容可用于 GrowMenu 的 footer。 */
export function GrowMenuTrigger(props: GrowMenuTriggerProps) {
  const focus = footerFocus(() => props.label, (node) => props.viewRef?.(node))
  return <View role="button" testID={props.testID} ref={focus.ref} onFocus={focus.onFocus} onMouseMove={focus.onMouseMove}
    accessibilityLabel={props.label} accessibilityState={{ expanded: props.expanded }} onPress={(e) => props.onPress(e)}
    class={`group relative shrink min-w-0 ${TOUCH || props.size === 'md' ? 'h-(--control-h-md)' : props.size === 'lg' ? 'h-9' : 'h-(--control-h-sm)'} flex-row items-center ${props.size === 'sm' || props.size === undefined ? 'gap-1.5' : 'gap-2'} ${props.footer ? 'pr-3.5' : `pr-1 rounded-(--r-detail-md) hover:bg-hover-tint active:bg-selected-tint ${TRANSITION.color} ${FOCUS_RING}`} ${POINTER}`}
    style={{ paddingLeft: props.inset ?? (props.footer ? 12 : 4) }}>
    <If when={props.footer}><FooterFeedback testID={props.testID} inMenu={focus.inMenu} /></If>
    {props.children}
  </View>
}
