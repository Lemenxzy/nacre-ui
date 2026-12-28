import { Overlay, Text, View, pixelRatio, safeArea, signal, untracked, windowSize } from 'nsh'
import type { JSX, ScrollRef, ViewRef } from 'nsh'
import type { DropdownEntry, DropdownMenuProps } from '../DropdownMenu'
import { ChosenRow, chosenInView } from '../chosenRow'
import { LONG_DETAIL_MIN, longDetail } from '../dropdownFit'
import { closeOnce, leavingPointer } from '../leaveGuard'
import { Icon } from '../Icon'
import { menuItemDisabled, menuItemLabel, menuItemReason } from '../menu'
import type { MenuEntry } from '../menu'
import { MenuLeadSlot, createMenuLead } from '../menuLead'
import type { MenuLead } from '../menuLead'
import { WithMenuReason } from '../menuRow'
import { Popover, PopoverRoom } from '../Popover'
import { ScrollArea } from '../ScrollArea'
import { fillSlot } from '../slot'
import { MOTION, Presence, presenceMotion } from '../motion'
import type { Leave } from '../motion'
import { FLOAT_CLASS, FLOAT_INSET, floatStyle, glassControlStyle } from '../surface'
import { TEXT_SIZE } from '../textSize'
import { hairline } from './list'

/** 四个角的圆角（点），键名同 style 的 borderXxxRadius；LongPressMenu 的 anchorRadius 给四角不一的锚点用（如 nacre-ui/chat 的 bubbleRadii） */
export type CornerRadii = { borderTopLeftRadius: number; borderTopRightRadius: number; borderBottomLeftRadius: number; borderBottomRightRadius: number }

/** 触控菜单的面宽：放得下「清理已关闭」这类四五个字加图标，长文案截断 */
const PANEL = 'min-w-48 max-w-72'
const TOUCH_ROW = 44
/** 行区限高的下限：4 行半，浮层才会换到空位大的那一侧 */
const MIN_HEIGHT = 198
/** 菜单面上下的描边和内缩（FLOAT_INSET 6） */
const PANEL_CHROME = 14

function entriesOf(items: readonly DropdownEntry[]): MenuEntry[] {
  return items.filter((item): item is MenuEntry => Boolean(item))
}

/** 触控菜单面板的默认 testID：同一时刻只开一个菜单，测试用 `id:touch-menu >> label:复制` 点项 */
export const TOUCH_MENU_TEST_ID = 'touch-menu'

/**
 * 触控菜单的行列表：行高 44（--menu-item-h 在手机皮肤上是 44）、图标 18、正文字号；按下给淡底。
 * 选一项先收起再执行（执行里可能推页面、弹确认，收起在前不压着它们）。勾在行尾固定列，和桌面菜单一致。
 * 放不下全部的行时在里面滚动，还能往下滚的那一边淡出，打开时已勾选的一项在眼前；子菜单的返回行不跟着滚
 */
export function TouchMenuList(props: { entries: readonly MenuEntry[]; testID?: string; itemTestID?: string; inverse?: boolean; maxHeight?: number; onDone: () => void }) {
  // 点了带子菜单的行：面板原地换成子菜单的项，顶上一行返回（同 NSH Menu 在手机上的 Submenu）
  const parent = signal<{ item: MenuEntry; row: number } | null>(null)
  const entries = () => parent()?.item.submenu ?? props.entries
  const rowIndex = (index: number) => entries().slice(0, index).filter((e) => e.type !== 'separator' && e.type !== 'heading').length
  const lead = createMenuLead(entries)
  const room = PopoverRoom()
  /** 行区最高多高：外面给的，或浮层那一侧的空位减去面的描边和内缩；子菜单再减返回行 */
  const maxHeight = () => {
    const available = room?.()
    const all = props.maxHeight ?? (available === undefined ? undefined : available - PANEL_CHROME)
    return all === undefined ? undefined : Math.max(MIN_HEIGHT, all) - (parent() ? TOUCH_ROW : 0)
  }
  let scroll: ScrollRef | undefined
  const chosen = chosenInView()
  chosen.arm(true)
  const show = (next: { item: MenuEntry; row: number } | null) => {
    chosen.arm(next !== null)
    parent.set(next)
    scroll?.scrollTo({ y: 0, animated: false })
  }
  const itemTestID = () => {
    const open = parent()
    return props.itemTestID && open ? `${props.itemTestID}-item-${open.row}-sub` : props.itemTestID
  }
  return (
    <View role="menu" testID={props.testID ?? TOUCH_MENU_TEST_ID} class={PANEL}>
      <If when={parent()}>
        {(open) => (
          <View
            role="button"
            testID={props.itemTestID ? `${props.itemTestID}-back` : undefined}
            accessibilityLabel={open().item.label}
            onPress={() => show(null)}
            class="h-(--menu-item-h) px-3 rounded-(--r-menu-item) flex-row items-center gap-3"
            classList={{ 'active:bg-menu-current': !props.inverse, 'active:bg-background/15': !!props.inverse }}
          >
            <Icon name="chevron-left" size={18} color={props.inverse ? 'background' : 'muted-foreground'} />
            <Text class={`flex-1 truncate ${TEXT_SIZE.body} font-medium`} classList={{ 'text-popover-foreground': !props.inverse, 'text-background': !!props.inverse }}>{open().item.label}</Text>
          </View>
        )}
      </If>
      <ChosenRow.Provider value={chosen.offer}>
        <ScrollArea fade scrollRef={(node) => { scroll = node }} style={{ maxHeight: maxHeight() }}>
          <Each of={[...entries()]} key={(_, index) => index}>
            {(item, index) => (
              <If
                when={item().type === 'separator'}
                else={
                  <If when={item().type !== 'heading'} else={<Text class={`px-3 py-1.5 truncate ${TEXT_SIZE.small}`} classList={{ 'text-muted-foreground': !props.inverse, 'text-background/70': !!props.inverse }}>{item().label}</Text>}>
                    <TouchMenuRow testID={item().testID ?? (itemTestID() ? `${itemTestID()}-item-${rowIndex(index())}` : undefined)} item={item()} lead={lead} inverse={!!props.inverse} onDone={props.onDone} onOpen={() => show({ item: item(), row: rowIndex(index()) })} />
                  </If>
                }
              >
                {/* 分隔线同系统 UIMenu（列表页接待状态菜单）：系统 separator 色的发丝线，不用 bg-border（玻璃底上发白） */}
                <View class="my-1 mx-3" style={{ height: hairline() }} classList={{ 'bg-separator': !props.inverse, 'bg-background/15': !!props.inverse }} />
              </If>
            )}
          </Each>
        </ScrollArea>
      </ChosenRow.Provider>
    </View>
  )
}

function TouchMenuRow(props: { testID?: string; item: MenuEntry; lead: MenuLead; inverse: boolean; onDone: () => void; onOpen: () => void }) {
  const destructive = () => props.item.destructive === true
  const disabled = () => menuItemDisabled(props.item)
  const reason = () => menuItemReason(props.item)
  const offerChosen = ChosenRow()
  let row: ViewRef | undefined
  const line = () => (
    <>
      <MenuLeadSlot lead={props.lead} item={props.item} color={destructive() ? 'destructive-text' : props.inverse ? 'background' : 'foreground'} />
      <Text class={`${longDetail(props.item.detail) ? 'grow shrink basis-auto min-w-0' : 'flex-1'} truncate ${TEXT_SIZE.body}`} classList={{ 'text-popover-foreground': !destructive() && !props.inverse, 'text-background': !destructive() && props.inverse, 'text-destructive-text': destructive() }}>
        {props.item.label}
      </Text>
      <If when={props.item.detail}>{(text) => <Text class={`${longDetail(text()) ? 'truncate' : 'shrink-0'} ${TEXT_SIZE.small}`} style={longDetail(text()) ? { flexShrink: 1000, minWidth: LONG_DETAIL_MIN } : undefined} classList={{ 'text-muted-foreground': !props.inverse, 'text-background/70': props.inverse }}>{text()}</Text>}</If>
      <If when={props.item.external === true}><View testID="menu-external" class="w-5 h-5 items-center justify-center"><Icon name="external-link" size={18} color={props.inverse ? 'background' : 'muted-foreground'} /></View></If>
      {/* 能打勾的行才留勾位：不能打勾的行，补充说明、外链图标贴到行的右缘，和别的行的勾同一条线（同桌面） */}
      <If when={props.item.checked !== undefined}>
        <View class="w-5 h-5 items-center justify-center">
          <If when={props.item.checked === true}>
            <Icon name="check" size={18} color="selection-indicator" />
          </If>
        </View>
      </If>
      <If when={props.item.submenu}>
        <Icon name="chevron-right" size={14} color={props.inverse ? 'background' : 'muted-foreground'} />
      </If>
    </>
  )
  return (
    <View
      testID={props.testID}
      ref={(view: ViewRef) => (row = view)}
      onLayout={offerChosen && untracked(() => props.item.checked) === true ? () => { if (row) offerChosen(row) } : undefined}
      role={props.item.checked !== undefined ? 'menuitemradio' : 'menuitem'}
      accessibilityLabel={menuItemLabel(props.item)}
      accessibilityState={{ disabled: disabled(), checked: props.item.checked }}
      disabled={disabled()}
      onPress={() => {
        if (props.item.submenu) return props.onOpen()
        const run = props.item.onSelect
        props.onDone()
        run?.()
      }}
      class={`${reason() ? 'min-h-(--menu-item-h) py-2' : 'h-(--menu-item-h)'} px-3 rounded-(--r-menu-item) flex-row items-center gap-3`}
      classList={{ 'active:bg-menu-current': !disabled() && !props.inverse, 'active:bg-background/15': !disabled() && props.inverse, 'opacity-40': disabled() && !reason() }}
    >
      <WithMenuReason reason={reason()} line={line} lead={props.lead.slot() ? props.lead.width() : undefined} gap="gap-3" inverse={props.inverse} />
    </View>
  )
}

/**
 * 触控端的 DropdownMenu：点触发器，菜单锚在触发器旁弹出（库 Popover，手机上自带透明遮罩，点外面只收起、不落到下面的行）。
 * 与桌面同一份 props；没有悬停展开（openOnHover 在触控端无意义，忽略）。
 */
export function TouchDropdownMenu(props: DropdownMenuProps) {
  const open = signal(false)
  return (
    <Popover
      open={open()}
      // 没有可选项（全是假值、或调用方此刻禁用）时不打开空面板
      onOpenChange={(next) => open.set(next && entriesOf(props.items()).length > 0)}
      placement={props.placement ?? 'bottom'}
      align={props.align ?? 'end'}
      offset={props.offset ?? 6}
      surface="menu"
      trigger={(state) => fillSlot<() => boolean, JSX.Element>(props.trigger, state.open)}
    >
      {/* selectLike 只在桌面生效；testID 同桌面：行区 `${testID}-list`、可选的行 `${testID}-item-${n}` */}
      <TouchMenuList entries={entriesOf(props.items())} testID={props.testID ? `${props.testID}-list` : undefined} itemTestID={props.testID} onDone={() => open.set(false)} />
    </Popover>
  )
}

export type LongPressMenuProps = {
  /** 菜单项，每次长按时取值；全是假值（没有可选项）时长按不响应 */
  items: () => readonly DropdownEntry[]
  /** 外层的布局类：依赖兄弟顺序的样式（`border-b last:border-b-0` 这类分隔线）写在这里，不写在 children 上 */
  class?: string
  /** 包着内容的那一层的 testID；菜单是 `touch-menu`，菜单外面点了收起的那层是 `touch-menu-scrim` */
  testID?: string
  /** 菜单落在内容哪一侧，默认下（放不下换到上） */
  placement?: 'top' | 'bottom'
  /**
   * 外观：
   * `dimmed` 压暗内容以外的屏幕，菜单是玻璃面；
   * `inverse` 不压暗，菜单反色（浅色模式深底白字、深色模式浅底黑字），用在聊天消息这类整屏都是内容的地方，靠反色和背景拉开。
   * 两种都是点外面收起
   * @default 'dimmed'
   */
  variant?: 'dimmed' | 'inverse'
  /** @deprecated 用 `variant`：`scrim={false} inverse` 就是 `variant="inverse"` */
  scrim?: boolean
  /** @deprecated 用 `variant="inverse"` */
  inverse?: boolean
  /**
   * 留亮与定位的锚点：默认是整个内容；给了就按这个视图量位置（聊天消息只亮气泡，不亮整行留白，iOS 上下文菜单的样子）。
   * 长按仍由外层整块接，锚点只决定亮哪一块、菜单贴着谁
   */
  anchor?: () => ViewRef | undefined
  /** 留亮那块的圆角（压暗层在它四角绕开），默认 0；气泡这类四角不一的给四个角（nacre-ui/chat 的 bubbleRadii） */
  anchorRadius?: number | CornerRadii
  /** 叠在蒙层上、与锚点同位同大的装饰（伸出锚点框外、本该一起亮的部分，如角标），长按时取值 */
  anchorDecor?: () => JSX.Element | undefined
  /** 菜单与锚点哪条竖边对齐，默认 start（左沿）；右侧的内容（我方消息）给 end */
  align?: 'start' | 'end'
  /**
   * 内容。内容里有自己接点按的视图（行点了进详情）时写成函数，把拿到的 `openMenu` 交给那个视图的 `onLongPress`：
   * 长按只派给最里层接按压的视图，外层收不到；交给它后长按归菜单，松手也不再算一次点按
   */
  children: JSX.Element | ((openMenu: () => void) => JSX.Element)
}

/** 长按时内容在根视图里的位置（`ref.measure()` 的 pagePosition + 尺寸），蒙层按它挖洞、菜单按它定位 */
type Spot = { x: number; y: number; width: number; height: number }

/** 蒙层与菜单离屏幕边、离内容的距离 */
const EDGE = 12
const GAP = 8

/** 对齐到物理像素：四块蒙层拼缝落在半像素上会各自抗锯齿，叠出一道比蒙层浅的细缝 */
const snap = (v: number): number => Math.round(v * pixelRatio()) / pixelRatio()

/**
 * 长按弹出的菜单（触控端的右键菜单，飞书 / iOS 上下文菜单的样子）：长按内容，整屏压暗，按住的内容原地留亮，菜单贴着它弹出。
 * 点按仍交给内容自己（行里的 onPress 先接）；外层兜一个空的 onPress，免得点按冒泡出去。菜单比屏幕高时在里面滚动。
 * 内容里接点按的视图要把 children 函数给的 openMenu 接到自己的 onLongPress 上（见 children）。桌面端原样渲染 children，菜单走右键。
 */
export function LongPressMenu(props: LongPressMenuProps) {
  const spot = signal<Spot | null>(null)
  const entries = signal<MenuEntry[]>([])
  let host: ViewRef | undefined
  const openMenu = () => {
    const next = entriesOf(props.items())
    if (!next.length || !host) return
    entries.set(next)
    void (props.anchor?.() ?? host).measure().then((m) => {
      if (!m) return
      spot.set({ x: m.pagePosition.x, y: m.pagePosition.y, width: m.bounds.size.width, height: m.bounds.size.height })
    })
  }
  const content = fillSlot<() => void, JSX.Element>(props.children, openMenu)
  const inverse = () => (props.variant ? props.variant === 'inverse' : !!props.inverse)
  const scrim = () => (props.variant ? props.variant === 'dimmed' : props.scrim ?? true)
  return (
    // 这一层只接长按、挡住点按，不是能操作的东西：不占 Tab 停靠点（组件标准 3.22）
    <View ref={(r) => (host = r)} testID={props.testID} class={props.class} focusable={false} onPress={() => {}} onLongPress={openMenu}>
      {content}
      <Presence when={spot()}>
        {(at, leave) => <Spotlight spot={at()} entries={entries()} placement={props.placement ?? 'bottom'} align={props.align ?? 'start'} decor={props.anchorDecor?.()} radius={typeof props.anchorRadius === 'number' ? { borderTopLeftRadius: props.anchorRadius, borderTopRightRadius: props.anchorRadius, borderBottomLeftRadius: props.anchorRadius, borderBottomRightRadius: props.anchorRadius } : props.anchorRadius} scrim={scrim()} inverse={inverse()} leave={leave} onClose={() => spot.set(null)} />}
      </Presence>
    </View>
  )
}

/** 反色菜单面：前景色铺底（90%，配背景模糊透一点底下的内容），环用背景色；模糊与投影同浮层一档（不用 Liquid Glass，去掉玻璃底色，底色走类名），圆角同玻璃菜单 */
const INVERSE_FLOAT_CLASS = 'rounded-3xl border border-background/10 bg-foreground/90 overflow-hidden'
function inverseFloatStyle(): Record<string, string> {
  const { backgroundColor: _glass, ...rest } = floatStyle()
  return rest
}

/**
 * 长按菜单的浮层：蒙层是围着内容的四块暗片（内容原地不动、不被压暗，不用复制一份内容浮上来），菜单放在内容下方，放不下换到上方，
 * 内容比屏幕还高（长消息）时压在屏幕内。进场蒙层淡入、菜单从内容那一侧缩放弹出；退场一起淡出。点蒙层收起。
 */
function Spotlight(props: { spot: Spot; entries: MenuEntry[]; placement: 'top' | 'bottom'; align: 'start' | 'end'; decor?: JSX.Element; radius?: CornerRadii; scrim: boolean; inverse: boolean; leave: Leave; onClose: () => void }) {
  const dim = presenceMotion(props.leave, { enter: MOTION.fadeIn, exit: () => MOTION.fadeOut, holds: false })
  const panel = presenceMotion(props.leave, { enter: MOTION.popIn, exit: () => MOTION.popOut })
  const panelSize = signal<{ width: number; height: number } | null>(null)
  const s = () => props.spot
  const top = () => snap(s().y)
  const bottom = () => snap(s().y + s().height)
  const left = () => snap(s().x)
  const right = () => snap(s().x + s().width)
  const minY = () => safeArea().top + EDGE
  const maxY = () => windowSize().height - safeArea().bottom - EDGE
  const below = () => {
    const h = panelSize()?.height ?? 0
    const fitsBelow = bottom() + GAP + h <= maxY()
    const fitsAbove = top() - GAP - h >= minY()
    return props.placement === 'bottom' ? fitsBelow || !fitsAbove : !fitsAbove && fitsBelow
  }
  const panelTop = () => {
    const h = panelSize()?.height ?? 0
    const want = below() ? bottom() + GAP : top() - GAP - h
    return Math.min(Math.max(want, minY()), maxY() - h)
  }
  // 菜单左沿跟内容左沿（整行时内容从 0 起，退到屏幕边距），右边放不下往左让；align end 时右沿跟内容右沿
  const panelLeft = () => {
    const w = panelSize()?.width ?? 0
    const want = props.align === 'end' ? right() - w : left()
    return Math.min(Math.max(want, EDGE + safeArea().left), windowSize().width - EDGE - w)
  }
  const close = closeOnce(props.leave, () => props.onClose())
  // 不压暗时四块照样铺着接点按（透明），点外面收起菜单、不落到下面的视图
  // 有圆角时四块只接点按，压暗交给洞口那块的外扩投影（四角跟着圆角绕开，不在气泡圆角外露出四个亮角）
  const rounded = () => !!props.radius && Object.values(props.radius).some((r) => r > 0)
  const DIM = props.scrim && !rounded() ? 'absolute bg-black/30' : 'absolute'
  return (
    // 一收起点击就给下面的页面（组件标准 3.18）
    <Overlay class="absolute inset-0" style={leavingPointer(props.leave)} onCancel={close}>
      <View class="absolute inset-0" style={{ ...dim.style, pointerEvents: 'box-none' }}>
        <View class={DIM} focusable={false} onPress={close} style={{ left: 0, right: 0, top: 0, height: top() }} />
        <View testID={`${TOUCH_MENU_TEST_ID}-scrim`} class={DIM} focusable={false} onPress={close} style={{ left: 0, right: 0, top: bottom(), bottom: 0 }} />
        <View class={DIM} focusable={false} onPress={close} style={{ left: 0, width: left(), top: top(), height: bottom() - top() }} />
        <View class={DIM} focusable={false} onPress={close} style={{ left: right(), right: 0, top: top(), height: bottom() - top() }} />
        {/* 洞里接一下点按：点亮着的内容也是收起，不落到下面的行；有圆角时它外扩一圈投影当蒙层 */}
        <View
          class="absolute"
          focusable={false}
          onPress={close}
          style={{
            left: left(),
            top: top(),
            width: right() - left(),
            height: bottom() - top(),
            // scale-allow: 外扩投影当蒙层，颜色与四块暗片的 bg-black/30 同值（投影只收字面量颜色）
            ...(props.scrim && rounded() ? { ...props.radius, boxShadow: [{ x: 0, y: 0, blur: 0, spread: 4000, color: '#0000004d' }] } : {}),
          }}
        />
        <If when={props.decor}>
          <View class="absolute" style={{ left: left(), top: top(), width: right() - left(), height: bottom() - top(), pointerEvents: 'none' }}>
            {props.decor}
          </View>
        </If>
      </View>
      <View
        class={`absolute ${props.inverse ? INVERSE_FLOAT_CLASS : FLOAT_CLASS.replace('rounded-xl', 'rounded-3xl')} ${FLOAT_INSET}`}
        onLayout={(e) => panelSize.set({ width: e.bounds.size.width, height: e.bounds.size.height })}
        style={{
          ...(props.inverse ? inverseFloatStyle() : glassControlStyle()),
          ...panel.style,
          left: panelLeft(),
          top: panelTop(),
          transformOrigin: `${below() ? 'top' : 'bottom'} ${props.align === 'end' ? 'right' : 'left'}`,
          // 量到尺寸前先藏着：第一帧还不知道放上还是放下（量到后不写 opacity，交给进退场动效）
          ...(panelSize() ? {} : { opacity: 0 }),
        }}
      >
        <TouchMenuList entries={props.entries} inverse={props.inverse} maxHeight={maxY() - minY() - PANEL_CHROME} onDone={close} />
      </View>
    </Overlay>
  )
}
