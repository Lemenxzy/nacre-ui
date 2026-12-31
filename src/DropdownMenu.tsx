import { Icon } from './Icon'
import { Text, View, cleanup, computed, effect, signal, untracked, windowSize } from 'nsh'
import { Menu, MenuItem, MenuSeparator, Submenu } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { menuRowClass } from './menuReveal'
import { menuActionRow, menuActionText } from './menuRow'
import { dangerIcon } from './dangerAction'
import { MenuExternal, WithMenuReason, withReasonRow } from './menuRow'
import { popupMotion } from './motion'
import { FLOAT_CLASS, FLOAT_INSET, floatStyle } from './surface'
import { menuItemDisabled, menuItemLabel, menuItemReason, trackPopup } from './menu'
import type { MenuEntry } from './menu'
import { ClippedText } from './ClippedText'
import { MENU_LEAD_WIDTH, MenuLeadSlot, createMenuLead } from './menuLead'
import type { MenuLead } from './menuLead'
import { TEXT_SIZE, TOUCH } from './textSize'
import { TouchDropdownMenu } from './touch/Menu'
import { LONG_DETAIL_MIN, conservativeTextWidth, createDropdownFit, longDetail } from './dropdownFit'
import type { DropdownPlacement } from './dropdownFit'
import { estimateTextWidth, textTooltip } from './HelpTip'
import { fullText } from './fullText'
import { withValueAnchor } from './selectAnchor'
import { fillSlot } from './slot'
import { withTriggerBusy } from './triggerBusy'
import { MenuRowDragContext } from './menuRowDrag'

/** 条件项写成 `cond && { … }`，假值跳过（与系统菜单、GrowMenu 一致） */
export type DropdownEntry = MenuEntry | null | undefined | false

/** 下拉菜单的面：浮层玻璃（surface.ts），行区内缩 6，最小宽 128（tokens 菜单最小宽），动效走 menu 档 */
// 行区内缩 6 不写在 popupClass 上：Menu 量面板宽高不算 popupClass 的内边距，内容会被判溢出 12pt、冒出滚动条压住快捷键，宽度也少 12 把文字截断（FINDINGS 65）；改在内层 View 上
export const MENU_POPUP = `${FLOAT_CLASS} min-w-32 max-w-80`

/**
 * 行与 GrowMenu 的行同尺寸：高 32、行区内缩 6（面板 p-1.5）、13pt 文字；Menu 把指针与方向键的焦点都给行，当前行只挂 focus:。
 * 当前行 menu-current 淡底、不加内环（菜单族一致，menuRow.tsx MENU_CURRENT_ROW）；高亮瞬时切换（component-standard.md §7）
 */
// 手机：行至少 44（iOS 菜单行、antd-mobile ActionSheet），菜单弹层在别的窗口里时结构 token 可能取不到，直接写死
const ROW_BOX = `${TOUCH ? 'min-h-11 px-3' : 'h-(--menu-item-h) px-2'} rounded-(--r-menu-item) flex-row items-center gap-2`
const rowClass = (item: MenuEntry) => {
  const row = `${ROW_BOX} ${menuActionRow(menuRowClass(), item.destructive)}`
  return menuItemReason(item) ? withReasonRow(row) : row
}

/**
 * 行首的几何：行左内边距 8，行首那一列到文字 8（行首离浮层左沿 13；有图标时那一列宽 16，文字离浮层左沿 37，和 GrowMenu、MenuContent 一样）。
 * 选项一律从菜单左边排，不为对齐触发器里的值改行首（2026-12-09 定）
 */
const LEAD = { pad: 8, gap: 8 }
/** 行区离浮层左沿：边 1 + 行区内缩 4 */
const ROWS_INSET = 5

/** 长的行尾说明最窄截到多宽，连同前面 16 的间距 */
const DETAIL_MIN = LONG_DETAIL_MIN + 16

/**
 * `trail`：行右内边距（默认 8）。字段式触发器（上下箭头）时按箭头离按钮右沿的距离改，勾对着箭头
 */
type RowProps = { item: MenuEntry; lead: MenuLead; checkSlot: boolean; trail?: number; textRoom?: number; testID?: string }

function Row(props: RowProps) {
  const drags = MenuRowDragContext()
  const row = (
    <MenuItem
      testID={props.testID}
      accessibilityLabel={menuItemLabel(props.item)}
      class={rowClass(props.item)}
      style={props.trail !== undefined ? { paddingRight: props.trail } : undefined}
      disabled={menuItemDisabled(props.item)}
      checked={props.item.checked ?? null}
      onSelect={props.item.onSelect}
    >
      <RowBody {...props} />
    </MenuItem>
  )
  if (!drags) return row
  // MenuItem 自己不收拖放的属性，套一层
  const drag = () => drags.of(props.item)
  return <View dragValue={drag()?.value} dragPreview={drag()?.preview()}>{row}</View>
}

// Submenu 自己就是一行：触发器再套 MenuItem 会吃掉悬停，指针移上去不展开，只能点开
function SubmenuRow(props: RowProps) {
  return (
    <View
      testID={props.testID}
      accessibilityLabel={menuItemLabel(props.item)}
      accessibilityState={{ disabled: menuItemDisabled(props.item) }}
      // 这一行是普通的 View，不像 MenuItem 会自己停掉悬停：禁用时把悬停、按下的底一起去掉
      class={!menuItemDisabled(props.item) ? rowClass(props.item) : menuItemReason(props.item) ? withReasonRow(ROW_BOX) : ROW_BOX}
      classList={{ 'opacity-40': menuItemDisabled(props.item) && !menuItemReason(props.item) }}
      style={props.trail !== undefined ? { paddingRight: props.trail } : undefined}
    >
      <RowBody {...props} />
    </View>
  )
}

/** 行尾的勾位。菜单长到要滚动时，打开就把打勾的这一行滚到眼前（组件标准 9.12） */
function CheckSlot(props: { checked: boolean }) {
  let node: ViewRef | undefined
  let shown = false
  return (
    <View
      testID={props.checked ? 'menu-check' : undefined}
      class="w-4 h-4 items-center justify-center"
      ref={(view: ViewRef) => { node = view }}
      onLayout={() => {
        if (shown || !untracked(() => props.checked)) return
        shown = true
        node?.reveal({ vertical: 'center', animated: false })
      }}
    >
      <If when={props.checked}>
        <Icon name="check" size={14} color="selection-indicator" />
      </If>
    </View>
  )
}

function RowBody(props: RowProps) {
  const destructive = () => props.item.destructive === true
  const full = fullText(() => props.item.label)
  const long = () => longDetail(props.item.detail)
  const detail = fullText(() => props.item.detail)
  /** 长说明被截断时悬停看全文。带换行的只画得出第一行，量不出来，一律给 */
  const detailTip = (text: string) => (!long() ? undefined : text.includes('\n') ? textTooltip(text) : detail.tip())
  /** 能打勾的行才留勾位：不能打勾的行，快捷键、外链图标贴到行的右缘，和别的行的勾同一条线（2026-12-17 用户定，同 menuRow.tsx） */
  const checkSlot = () => props.checkSlot && props.item.checked !== undefined
  const crowded = () => props.textRoom !== undefined && conservativeTextWidth(props.item.label ?? '', 13) > props.textRoom - (checkSlot() ? 24 : 0) - (props.item.external === true ? 24 : 0)
  const line = () => (
    <>
      <MenuLeadSlot lead={props.lead} item={props.item} color={destructive() ? dangerIcon() : 'muted-foreground'} />
      {/* 浮层被收窄或封了最宽时，放不下的项悬停看全文（同 SelectMenu） */}
      <Text
        tooltip={crowded() ? textTooltip(props.item.label ?? '') : full.tip()}
        onTextLayout={full.onTextLayout}
        class={`${long() ? 'grow shrink basis-auto min-w-0' : 'flex-1'} truncate ${TEXT_SIZE.body} ${destructive() ? menuActionText(menuRowClass()) : 'text-popover-foreground'}`}>
        {props.item.label}
      </Text>
      <If when={props.item.detail}>{(text) => (
        <Text class={`${long() ? 'truncate' : 'shrink-0'} pl-4 ${TEXT_SIZE.small} text-muted-foreground`} style={long() ? { flexShrink: 1000, minWidth: DETAIL_MIN } : undefined} tooltip={detailTip(text())} onTextLayout={long() ? detail.onTextLayout : undefined}>{text()}</Text>
      )}</If>
      {/* 快捷键只在桌面画：手机没有键盘快捷键 */}
      <If when={!TOUCH && props.item.shortcut}>{(keys) => <Text class={`shrink-0 pl-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{keys()}</Text>}</If>
      <If when={props.item.external === true}><MenuExternal /></If>
      {/* 勾在行尾的固定列（四种菜单统一放右）：能打勾的行没勾时也留位 */}
      <If when={checkSlot()}><CheckSlot checked={props.item.checked === true} /></If>
      <If when={props.item.submenu}>
        <Icon name="chevron-right" size={12} color="muted-foreground" />
      </If>
    </>
  )
  return <WithMenuReason reason={menuItemReason(props.item)} line={line} lead={props.lead.slot() ? props.lead.width() : undefined} />
}

/**
 * nsh/base Menu 里的一列项（行、组标题、分隔线）与行区内缩：DropdownMenu 与右键菜单（ContextMenu）共用，两处的面、行、键盘是一套。
 * 菜单里任一项有图标时，其余行留同宽的位
 */
export function MenuEntries(props: { entries: readonly MenuEntry[]; testID?: string; trail?: number; width?: number }) {
  /** 项文字可用的宽：浮层宽 − 边与行区内缩 − 行左右内边距 − 图标位 − 快捷键列。能打勾的行再减勾位，外链的行再减图标 */
  const textRoom = () => {
    const width = props.width
    if (width === undefined) return undefined
    const keys = Math.max(0, ...props.entries.map((item) => (item.shortcut ? estimateTextWidth(item.shortcut, 12) : 0) + (item.detail ? (longDetail(item.detail) ? DETAIL_MIN : estimateTextWidth(item.detail, 12) + 16) : 0)))
    return width - ROWS_INSET * 2 - LEAD.pad - (props.trail ?? 8) - (lead.slot() ? lead.width() + LEAD.gap : 0) - (keys ? 24 + keys : 0)
  }
  /** 可选的行（不含组标题、分隔线）按顺序编号：`${testID}-item-${n}` */
  // 按位置数，不按对象：DropdownMenu 的 items 每次取值都是新对象
  const rowIndex = (index: number) => props.entries.slice(0, index).filter(selectable).length
  const rowID = (item: MenuEntry, index: number) => item.testID ?? (props.testID ? `${props.testID}-item-${rowIndex(index)}` : undefined)
  const lead = createMenuLead(() => props.entries)
  const checkSlot = () => props.entries.some((item) => item.checked !== undefined)
  return (
    <View testID={props.testID ? `${props.testID}-list` : undefined} class={FLOAT_INSET}>
      <Each of={props.entries} key={(_, index) => index}>
        {(item, index) => (
          // 组标题显式写 type: 'heading'；没有 onSelect 的普通项是禁用行（淡出）
          <If
            when={item().type === 'separator'}
            else={
              <If when={item().type !== 'heading'} else={<ClippedText class={`h-7 ${TOUCH ? 'px-3' : 'px-2'} leading-7 ${TEXT_SIZE.small} text-muted-foreground`} text={item().label ?? ''} />}>
                <If
                  when={item().submenu}
                  else={<Row item={item()} lead={lead} checkSlot={checkSlot()} trail={props.trail} textRoom={textRoom()} testID={rowID(item(), index())} />}
                >
                  {(sub) => (
                    <Submenu
                      disabled={menuItemDisabled(item())}
                      trigger={<SubmenuRow item={item()} lead={lead} checkSlot={checkSlot()} trail={props.trail} textRoom={textRoom()} testID={rowID(item(), index())} />}
                    >
                      <MenuEntries entries={sub()} testID={rowID(item(), index()) && `${rowID(item(), index())}-sub`} />
                    </Submenu>
                  )}
                </If>
              </If>
            }
          >
            <MenuSeparator class="h-px my-1 -mx-1 bg-border" />
          </If>
        )}
      </Each>
    </View>
  )
}

export type DropdownMenuProps = {
  /**
   * 触发器（一般是一枚 IconButton），按下开合。写成函数时拿到「菜单开着吗」：开着时把触发器的悬停提示收起
   * （NSH 不会替你收，提示会压在菜单第一行上，FINDINGS 49）。只调用一次，open 是读值函数，不会因开合重建触发器
   */
  trigger: JSX.Element | ((open: () => boolean) => JSX.Element)
  /** 菜单项，每次打开时取值；`{ type: 'separator' }` 是分隔线，`{ type: 'heading' }` 是组标题；没有 onSelect 的普通项是禁用行 */
  items: () => readonly DropdownEntry[]
  /** 弹层落在触发器哪一侧，默认下 */
  placement?: 'top' | 'bottom' | 'left' | 'right'
  /** 与触发器对齐，默认 end：这类菜单多在窗口右侧，靠右不出界；触发器在左边时给 start */
  align?: 'start' | 'center' | 'end'
  /** 菜单离触发器多远，默认 4（手机 6） */
  offset?: number
  /** 指针停在触发器上 150ms 也展开（表格行尾「更多」）；悬停开着时再点触发器不收起 */
  openOnHover?: boolean
  /**
   * 触发器显示当前值、选中写回这个值（顶栏在线状态）时给，让菜单按钮表现得像选择框：按下拉对齐铁规摆——浮层左沿贴触发器左沿，选项从菜单左边排（不为对齐值加缩进）；
   * 浮层按内容定宽（不窄于触发器），不为贴住触发器把选项收窄截断：右边放不下整宽就改右沿对齐（dropdownFit.ts），这时 align 不再起作用。
   * 触发器写成函数、里面是一枚 Button（它报上自己的位置与宽，并按最长的可选项留宽；字段式按钮的行尾勾对着上下箭头）。纯动作菜单（更多、导出）不给。
   * 只承诺 Button 的 xs–lg 尺寸、非 inline、非 accent；inline / accent 开发期提示并退回 align。
   * 只在桌面生效：触控端是锚在触发器旁的触控菜单，行高 44
   */
  selectLike?: boolean
  /**
   * 触发器里当前值的字号，按它估最长可选项的宽来给触发器留宽（selectLike 时，只在桌面生效）。触发器文字不是 13 号时给（TitleSelect 的 panel 档 16）
   * @default 13
   */
  valueFontSize?: number
  /** 菜单行是 `${testID}-item-${n}`（只数可选的行），行区是 `${testID}-list`；触控端同名 */
  testID?: string
}

const HOVER_OPEN_DELAY = 150

/**
 * 文字估宽，宁宽勿窄（dropdownFit.ts 的保守估宽：中日文、W、M 一字一 em，HelpTip 的 0.55 em 对宽字形估少）。
 * 只用来判断放不放得下、给触发器留宽；浮层放得下时仍按内容定宽，最宽不超过量到的可用宽
 */
const wideTextWidth = conservativeTextWidth

/** 可选的行（不含组标题、分隔线） */
const selectable = (item: MenuEntry) => item.type !== 'separator' && item.type !== 'heading'

/** 浮层的宽：MENU_POPUP 的 min-w-32 / max-w-80 */
const POPUP_MIN = 128
const POPUP_MAX = 320

/**
 * 浮层要多宽（估宽，宁宽勿窄）。组标题（摘要）的宽封顶在 320，再长就截断、悬停看全文；
 * 选项行不封顶：选项标签不截断（2026-12-09 用户定），只受窗口可用宽限制
 */
function estimateMenuWidth(entries: readonly MenuEntry[]): number {
  const lead = entries.some((item) => !!item.icon || !!item.leading) ? MENU_LEAD_WIDTH + LEAD.gap : 0
  const keys = Math.max(0, ...entries.map((item) => (item.shortcut ? wideTextWidth(item.shortcut, 16) : 0) + (item.detail ? wideTextWidth(item.detail, 16) + 16 : 0)))
  let content = 0
  let heading = 0
  for (const item of entries) {
    if (item.type === 'separator') continue
    if (item.type === 'heading') {
      heading = Math.max(heading, LEAD.pad + wideTextWidth(item.label ?? '', 12) + 8)
      continue
    }
    // 行：左内边距 + 行首那一列 + 文字 + 快捷键列（间距 8 + pl-4）+ 外链图标（间距 8 + 16）+ 勾列（间距 8 + 16）+ 子菜单箭头（间距 8 + 12）+ 右内边距 8
    content = Math.max(content, LEAD.pad + lead + wideTextWidth(item.label ?? '', 13) + (keys ? 24 + keys : 0) + (item.external === true ? 24 : 0) + (item.checked !== undefined ? 24 : 0) + (item.submenu ? 20 : 0) + 8)
    // 不能选的原因会折行，不为它把浮层撑过 320
    const reason = menuItemReason(item)
    if (reason) content = Math.max(content, Math.min(POPUP_MAX - ROWS_INSET * 2 - 8, LEAD.pad + lead + wideTextWidth(reason, 12) + 8))
  }
  const chrome = ROWS_INSET * 2 + 8
  return Math.ceil(Math.max(POPUP_MIN, Math.min(POPUP_MAX, heading + chrome), content + chrome))
}

/**
 * 按钮按下弹出的下拉菜单（位置同网页版）：面、行高、字号与账号菜单 GrowMenu 一致，
 * 不再走系统菜单（系统菜单的字号与投影和应用里的弹层对不上）。
 * 自带 ↑↓ / Home / End / 首字母跳转、Esc 与点外关闭、读屏语义；选完收起。
 * 右键菜单用 ContextMenu（同一套面与行，锚在指针处）。
 * 触控端（touch/Menu.tsx）：同一份 items 画成锚在触发器旁的触控菜单（行高 44），不走 nsh/base Menu（它在手机上是底部面板）。
 */
export function DropdownMenu(props: DropdownMenuProps) {
  if (TOUCH) return TouchDropdownMenu(props)
  // 每次打开让快照失效：items 里可能读不是响应式的值（摘要里的时长读 Date.now()），打开时要重新取
  const opening = signal(0)
  /** 条件项（`cond && { … }`）的假值在这里滤掉，Each 里就只剩真项。一次打开（或数据变化）只取一份，行与几何都从这份算（items 里常有 JSX，取一次建一次） */
  const entries = computed(() => {
    opening()
    return props.items().filter((item): item is MenuEntry => Boolean(item))
  })
  const open = signal(false)
  trackPopup(open)
  const drags = MenuRowDragContext()
  if (drags) effect(() => {
    drags.moved()
    untracked(() => open.set(false))
  })
  // selectLike：触发器里的 Button 报上自己（量它在窗口里的左右沿、宽）；没报（不是 Button，或是不支持的 inline / accent 按钮）时退回 align
  const anchored = signal(false)
  // 字段式按钮行尾上下箭头的左缘与宽（离按钮左沿）；没报（不是字段式）时 undefined
  const trailBox = signal<{ x: number; width: number } | undefined>(undefined)
  const anchorWidth = signal(0)
  const edge = createDropdownFit()
  // 触发器按最长的可选项留宽（下拉对齐铁规）：值换成长的、短的，按钮宽与箭头位置都不变，下次打开的边也不动
  const valueFloor = () => Math.ceil(Math.max(0, ...entries().filter(selectable).map((item) => wideTextWidth(item.label ?? '', props.valueFontSize ?? 13))))
  const desired = () => estimateMenuWidth(entries())
  /** 选项行（不含组标题）读全要的宽：浮层再窄就要截断选项标签，这条线不让（组标题是摘要，最后才允许截断） */
  const rowsWidth = () => estimateMenuWidth(entries().filter(selectable))
  // 开着时触发器在父布局里的宽或位置变了（顶栏右段靠右排，断线告警出现 / 消失，状态钮跟着挪）：重新量，浮层跟着触发器走、该翻到右沿对齐时翻。
  // 按钮自己与 Menu 宿主的 onLayout 都接（位置变化报在宿主上，宽度变化报在按钮上）；onLayout 只报在父布局里的变化，
  // 整段祖先一起挪、宿主在父布局里不动时收不到（NSH 没有窗口坐标变化的事件）
  const remeasure = () => {
    if (props.selectLike && untracked(open)) void edge.measure()
  }
  const build = () => fillSlot<() => boolean, JSX.Element>(props.trigger, open)
  const { trigger, busy } = withTriggerBusy(() => props.selectLike
    ? withValueAnchor(
        {
          onTrigger: (node) => {
            edge.ref(node)
            anchored.set(true)
          },
          onWidth: (width) => {
            anchorWidth.set(width)
            remeasure()
          },
          valueMinWidth: valueFloor,
          onTrail: (x, width) => trailBox.set({ x, width }),
          // 字段式按钮至少是菜单要的宽（选项行读全；只有摘要封顶 320）：浮层与它同宽、勾对着箭头
          fieldMinWidth: () => desired(),
        },
        build,
      )
    : build())
  /** 字段式按钮：勾的中线离浮层右沿 = 箭头中线离按钮右沿时，行右内边距取多少（边 1 + 行区内缩 4 + 半个勾位 8 之外的那段） */
  const trail = (): number | undefined => {
    const box = trailBox()
    if (!box || anchorWidth() <= 0) return undefined
    return Math.max(0, anchorWidth() - (box.x + box.width / 2) - ROWS_INSET - 8)
  }
  // 触发器没报自己（不是 Button，或是不支持的 inline / accent 按钮）：退回 align。
  // 不为贴住左沿把内容收窄：右边放不下整宽（选项 + 摘要）就改右沿对齐（dropdownFit.ts）；两边都放不下（窗口太窄）时放宽的一侧、收窄只截摘要，
  // 不窄于选项行读全的宽——宁可被窗口边推着挪一点，也不把选项截成省略号
  const placed = (): DropdownPlacement | undefined => {
    if (!props.selectLike || !anchored()) return undefined
    const place = edge.place(desired(), anchorWidth(), desired())
    return { ...place, width: Math.max(place.width, Math.min(desired(), rowsWidth())) }
  }
  // 字段式按钮：浮层右沿贴着按钮右沿（同宽左沿对齐，或改成右沿对齐）时，行右内边距按箭头的位置给，勾对着箭头
  const rowTrail = (): number | undefined => {
    const place = placed()
    const right = trail()
    return place !== undefined && right !== undefined && (place.align === 'end' || place.width === anchorWidth()) ? right : undefined
  }
  // 两边都放不下、收窄了才写死宽；字段式按钮总写死（与按钮同宽，勾才对得上箭头）
  const fixedWidth = () => {
    const place = placed()
    return place && (place.width < desired() || trail() !== undefined) ? place.width : undefined
  }
  // 放得下时按内容定宽（不窄于触发器），但最宽只到量到的可用宽：估少了也不会被原生菜单推着平移，宁可截断
  const maxWidth = () => {
    const place = placed()
    if (!place) return undefined
    const room = edge.place(Math.max(POPUP_MAX, desired()), anchorWidth(), desired())
    return room.align === place.align ? room.width : place.width
  }
  const popupSize = () => {
    if (!placed()) return undefined
    const width = fixedWidth()
    if (width !== undefined) return { width, minWidth: width }
    // 至少是定下的宽（放得下时 = 内容要的宽）：原生 Menu 量内容时把 truncate 的文字当成可压缩的，只给 minWidth 时会按触发器宽排、把选项截成省略号
    return { minWidth: Math.max(POPUP_MIN, anchorWidth(), placed()!.width), maxWidth: maxWidth() }
  }
  /** 打开前先量触发器在窗口里的位置，浮层第一帧就落在最终位置；菜单项重新取一份 */
  const show = () => {
    opening.update((n) => n + 1)
    if (props.selectLike) void edge.measure().then(() => open.set(true))
    else open.set(true)
  }
  // 开着时窗口变了：重新量触发器、重新放（place 读窗口宽不追踪，靠这里量完换一份边触发），浮层不会被窗口边推着平移
  effect(() => {
    if (!props.selectLike || !open()) return
    windowSize()
    void untracked(() => edge.measure())
  })
  let openedByHover = false
  let overTrigger = false
  let hoverTimer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(hoverTimer))
  const enter = () => {
    overTrigger = true
    clearTimeout(hoverTimer)
    hoverTimer = setTimeout(() => {
      if (!overTrigger || untracked(open) || untracked(busy)) return
      openedByHover = true
      show()
    }, HOVER_OPEN_DELAY)
  }
  const leave = () => {
    overTrigger = false
    clearTimeout(hoverTimer)
  }
  const menu = (
    <Menu
      open={open()}
      placement={props.placement ?? 'bottom'}
      align={placed()?.align ?? props.align ?? 'end'}
      offset={props.offset ?? 4}
      margin={8}
      onLayout={remeasure}
      popupClass={`${MENU_POPUP} ${popupMotion('menu').transition}`}
      popupStyle={[floatStyle(), popupSize()]}
      popupStartingClass={popupMotion('menu').starting}
      popupEndingClass={popupMotion('menu').ending}
      onOpenChange={(e) => {
        if (e.open && untracked(busy)) return
        // 悬停已经展开时，指针还在触发器上的这一下点击是「我要它」，不当成收起
        const keep = !e.open && openedByHover && overTrigger && e.reason !== 'cancel' && e.reason !== 'select'
        openedByHover = false
        if (!keep) {
          if (e.open) {
            show()
            return
          }
          open.set(e.open)
          if (!e.open && e.reason === 'cancel' && trigger && typeof trigger === 'object' && 'focus' in trigger) trigger.focus()
        }
      }}
      trigger={trigger}
    >
      <MenuEntries entries={entries()} trail={rowTrail()} width={fixedWidth() ?? maxWidth()} testID={props.testID} />
    </Menu>
  )
  // 悬停听在包住 Menu 的一层上：包在触发器外，触发器会自己吞掉按下，Menu 收不到 triggerPress
  return props.openOnHover ? (
    <View onMouseEnter={enter} onMouseLeave={leave}>
      {menu}
    </View>
  ) : (
    menu
  )
}
