import { Text, View, cleanup, inputModality, signal, untracked, windowSize } from 'nsh'
import type { ViewRef } from 'nsh'
import type { GrowMenuMark } from './GrowMenu'
import { menuItemLabel } from './menu'
import type { MenuEntryType } from './menu'
import { MENU_HEADING, MENU_ROW, MenuRowBody, hasMenuMark, menuActionRow } from './menuRow'
import { PopoverClose, PopoverInitialFocus, PopoverRoom } from './Popover'
import { ScrollArea } from './ScrollArea'
import { bindMenuKeys, createMenuStops, focusOnPointer, markMenuStop } from './menuKeys'
import type { MenuStop } from './menuKeys'

/**
 * MenuContent 的一项：`type` 显式区分普通项 / 组标题（`heading`）/ 分隔线（`separator`）；
 * 行首可带标识（`icon` 图标、`swatch` 色点、`presence` 状态点、`mark` 字块，同 GrowMenu）；
 * `value` 与 MenuContent 的 `value` 相等时打勾（也可直接给 `checked`）。
 * 不支持 MenuEntry 的 `disabledReason` 和 `external`：要写不能选的原因、标外链，用 DropdownMenu
 */
export type MenuContentItem = GrowMenuMark & {
  /** 种类：`item`（默认，可省）、`heading` 组标题、`separator` 分隔线 */
  type?: MenuEntryType
  /** 看得见的文字；放不下时省略，悬停看全文 */
  label?: string
  /** 勾选值：与 MenuContent 的 `value` 相等（或在其数组里）时这一项打勾 */
  value?: string
  /** 直接指定勾没勾；给了就不看 `value` */
  checked?: boolean
  /** 禁用：整行淡到 40%，点不动，方向键跳过。原因写进 label（「导出（无权限）」） */
  disabled?: boolean
  /** 危险项：文字和图标标红，放最后 */
  destructive?: boolean
  /** 行尾快捷键的显示（`keymap.label(...)` 的结果），只显示、不绑定 */
  shortcut?: string
  /** 选了这一项；MenuContent 的 `onSelect` 随后调用 */
  onSelect?: () => void
  /** 这一行的 testID：写了就用它，不写是 `${菜单 testID}-item-${序号}` */
  testID?: string
}
/** 条件项写成 `cond && { … }`，假值跳过（与 DropdownMenu、GrowMenu 一致） */
export type MenuContentEntry = MenuContentItem | null | undefined | false

export type MenuContentProps = {
  /** 项：普通项、组标题、分隔线、勾选项 */
  entries: readonly MenuContentEntry[]
  /** 选了一项（项自己的 `onSelect` 先跑） */
  onSelect?: (item: MenuContentItem) => void
  /**
   * 选完要不要收起，默认 true：选完调 `onClose`。外观、主题色这类「连着试几个」的菜单传 false，选了只换勾、菜单留着，
   * Esc、点外面、再点触发器才收起（由外面的 Popover 负责）
   */
  closeOnSelect?: boolean
  /** 选完收起（`closeOnSelect` 为 true 时）：一般是把外面 Popover 的 `open` 设成 false，焦点由 Popover 交回触发器 */
  onClose?: () => void
  /** 勾选值：单选给一个值，多选给数组；项的 `value` 命中就打勾 */
  value?: string | readonly string[]
  /** 宽度（pt）；不给时随外面的面 */
  width?: number
  /** 菜单的 testID；行是 `${testID}-item-${序号}`，项自己写了 `testID` 就用它（序号按 entries 里滤掉假值后的位置数，分隔线、组标题也占号） */
  testID?: string
  /** 读屏对这个菜单的称呼 */
  accessibilityLabel?: string
}

/** 限高的下限：5 行半（1 行 32，上内边距 4） */
const MIN_HEIGHT = 180

/**
 * 可嵌入的菜单内容：一列菜单行（项、组标题、分隔线、勾选项），放进 Popover（`flush`）或别的浮层里用。
 * 行、标识、勾与 GrowMenu 同一套（menuRow.tsx）：勾在行尾，当前行是 menu-current 淡底（只有底色）。
 * 自带 ↑↓ / Home / End / 首字母跳转（menuKeys.ts，与 GrowMenu 共用）；挂着时这些键归它，所以只放在浮层里，不铺在页面上。
 * 浮层那一侧放不下全部的行时在里面滚动，还能往下滚的那一边淡出；打开时已勾选的一项滚到眼前
 * 与 DropdownMenu 的区别：DropdownMenu 自带触发器、选完必收；这里只是内容，`closeOnSelect={false}` 时选了不收
 */
export function MenuContent(props: MenuContentProps) {
  const entries = () => props.entries.filter((entry): entry is MenuContentItem => Boolean(entry))
  const checkedOf = (item: MenuContentItem): boolean | undefined => {
    if (item.checked !== undefined) return item.checked
    if (item.value === undefined || props.value === undefined) return undefined
    return typeof props.value === 'string' ? props.value === item.value : props.value.includes(item.value)
  }
  const markSlot = () => entries().some(hasMenuMark)
  const checkSlot = () => entries().some((item) => item.type !== 'heading' && item.type !== 'separator' && checkedOf(item) !== undefined)
  const stops = createMenuStops()
  /** 每一行在 entries 里的位置，和它打没打勾 */
  const places = new Map<MenuStop, { index: number; checked: () => boolean }>()
  // 没给 onClose 时用所在 Popover 的关闭（标题栏外观弹层）：菜单开着按 Tab 也能收起，焦点回到触发器
  const popoverClose = PopoverClose()
  const close = () => (props.onClose ?? popoverClose)?.()
  bindMenuKeys(stops, props.onClose || popoverClose ? close : undefined)
  /**
   * 放在 Popover 里时登记初始焦点，不然 Popover 会把焦点给整个面板、画一整圈环。
   * 键盘打开的给已勾选的那一行，没有就第一个可用行；指针点开的、一行都不能选的给菜单本身，打开时没有当前行，↓ 从第一行起
   */
  const registerInitialFocus = PopoverInitialFocus()
  let menu: ViewRef | undefined
  /** 焦点停在菜单本身上。平时 Tab 停不到它 */
  const bare = signal(untracked(inputModality) !== 'keyboard')
  const byKeyboard = () => untracked(inputModality) === 'keyboard'
  const pick = () => {
    const rows = stops.list.filter((stop) => untracked(stop.reachable))
    return rows.find((stop) => places.get(stop)?.checked()) ?? rows[0]
  }
  registerInitialFocus?.({
    last: () => !pick(),
    focus: () => {
      const row = byKeyboard() ? pick() : undefined
      stops.current = undefined
      bare.set(!row)
      ;(row?.ref() ?? menu)?.focus()
    },
  })
  // 不知道浮层放得下多高时（不在 Popover 里）按窗口高；先撑到 MIN_HEIGHT，浮层才会换到空位大的那一侧
  const room = PopoverRoom()
  const maxHeight = () => Math.max(MIN_HEIGHT, (room?.() ?? windowSize().height - 16) - 2)
  /** 已勾选的那一行：鼠标打开时没有当前行，靠它把已选的一项滚到眼前（组件标准 9.12） */
  let checkedRow: ViewRef | undefined
  let revealed = false
  const reveal = (height: number) => {
    if (revealed || height <= 0) return
    revealed = true
    checkedRow?.reveal({ vertical: 'center', animated: false })
  }
  const select = (item: MenuContentItem) => {
    item.onSelect?.()
    props.onSelect?.(item)
    if (props.closeOnSelect ?? true) props.onClose?.()
  }

  function Row(p: { item: MenuContentItem; index: number }) {
    let ref: ViewRef | undefined
    const disabled = () => p.item.disabled === true
    const stop: MenuStop = { ref: () => ref, reachable: () => !disabled(), label: () => p.item.label ?? '' }
    // 按在 entries 里的位置插进方向键序列（entries 变了、中间新长出一行时顺序也对）；卸载时拿掉
    const checked = () => checkedOf(p.item)
    places.set(stop, { index: p.index, checked: () => untracked(checked) === true })
    const at = stops.list.findIndex((other) => (places.get(other)?.index ?? 0) > p.index)
    stops.list.splice(at < 0 ? stops.list.length : at, 0, stop)
    cleanup(() => {
      stops.list.splice(stops.list.indexOf(stop), 1)
      places.delete(stop)
    })
    return (
      <View
        role={checked() === undefined ? 'menuitem' : 'menuitemcheckbox'}
        testID={p.item.testID ?? (props.testID ? `${props.testID}-item-${p.index}` : undefined)}
        ref={(view: ViewRef) => {
          ref = view
          if (untracked(checked) === true) checkedRow ??= view
        }}
        onFocus={() => markMenuStop(stops, stop)}
        onMouseMove={() => focusOnPointer(stops, stop)}
        accessibilityLabel={menuItemLabel(p.item)}
        // 不能打勾的动作不报 checked：报了会被念成「未勾选」
        accessibilityState={{ ...(checked() !== undefined ? { checked: checked() } : {}), disabled: disabled() }}
        disabled={disabled()}
        onPress={() => select(p.item)}
        class={`${menuActionRow(MENU_ROW, p.item.destructive)} mx-1`}
      >
        <MenuRowBody item={{ ...p.item, checked: checked() }} markSlot={markSlot()} checkSlot={checkSlot()} />
      </View>
    )
  }

  return (
    <View
      testID={props.testID}
      role="menu"
      accessibilityLabel={props.accessibilityLabel}
      focusable={registerInitialFocus && bare() ? true : undefined}
      ref={(view: ViewRef) => { menu = view }}
      style={props.width !== undefined ? { width: props.width } : undefined}
    >
      <ScrollArea fade testID={props.testID ? `${props.testID}-scroll` : undefined} style={{ maxHeight: maxHeight() }} contentClass="py-1" onLayout={(e) => reveal(e.bounds.size.height)}>
        <Each of={entries()} key={(_, index) => index}>
          {(item, index) => (
            <If
              when={item().type === 'separator'}
              else={
                <If when={item().type !== 'heading'} else={<Text class={`${MENU_HEADING} mx-1`}>{item().label}</Text>}>
                  <Row item={item()} index={index()} />
                </If>
              }
            >
              <View class="h-px my-1 bg-border" />
            </If>
          )}
        </Each>
      </ScrollArea>
    </View>
  )
}
