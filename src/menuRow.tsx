import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { Icon } from './Icon'
import { dangerIcon, hasDangerAction } from './dangerAction'
import { PresenceDot } from './Pill'
import type { GrowMenuMark } from './GrowMenu'
import { menuItemReason } from './menu'
import { TEXT_SIZE, TOUCH } from './textSize'
import { Chevron, POINTER } from './motion'
import { fullText } from './fullText'

/** 行首标识与勾选、危险态：GrowMenu 与 MenuContent 的项都满足 */
type MarkedItem = GrowMenuMark & {
  label?: string
  checked?: boolean
  destructive?: boolean
  detail?: string
  shortcut?: string
  external?: boolean
  disabled?: boolean
  disabledReason?: string
  onSelect?: () => void
  submenu?: unknown
}

/** 不能选的行整行变淡；写了原因的行只让名称那一行变淡，原因照常（WithMenuReason） */
const FADED_ROW = 'disabled:opacity-40'

/** 用指针操作的菜单行（menuReveal.ts）：只画指针停着的那行，焦点可能还在第一行上、不画 */
export const MENU_PLAIN_ROW = `group hover:bg-menu-current active:bg-menu-current ${FADED_ROW} ${POINTER}`

/**
 * 指针与方向键共用一行淡品牌底（menu-current），只有底色、不加描边或内环：复合控件（菜单、列表框、命令面板、级联）里
 * 当前项就是焦点指示，同 macOS 菜单与 shadcn Command 的 `data-selected` 底（component-standard §15 D1）。
 * 只用 focus:，方向键移走后指针停留的旧行不会再亮。
 */
export const MENU_CURRENT_ROW = `group focus:bg-menu-current active:bg-menu-current ${FADED_ROW} ${POINTER}`

/** 在自定义菜单行中使用当前行的正文色。 */
export const MENU_CURRENT_TEXT = 'group-focus:text-menu-current-foreground group-active:text-menu-current-foreground'

/** 只替换已存在的当前行底，不给普通行或触屏另加交互。 */
export function menuActionRow(row: string, destructive?: boolean) {
  return destructive && hasDangerAction() ? row.replaceAll('bg-menu-current', 'bg-danger-action-current') : row
}

// 跟行底使用同一个当前态。方向键移走后，停在旧行上的指针不再把字点亮。
const ACTION_TEXT = 'text-danger-action-text group-hover:text-danger-action-deep group-focus:text-danger-action-deep group-active:text-danger-action-deep'
const POINTER_TEXT = ACTION_TEXT.replace(' group-focus:text-danger-action-deep', '')
const FOCUSED_TEXT = ACTION_TEXT.replace(' group-hover:text-danger-action-deep', '')
export const menuActionText = (row = MENU_CURRENT_ROW) => !hasDangerAction() ? 'text-destructive-text' : row === MENU_PLAIN_ROW ? POINTER_TEXT : FOCUSED_TEXT

/** 把一行的样式换成「写了原因」的：高度随内容，整行不变淡 */
export const withReasonRow = (row: string): string => row.replace('h-(--menu-item-h)', 'min-h-(--menu-item-h) py-1.5').replace('min-h-11', 'min-h-11 py-2').replace(FADED_ROW, '')

/**
 * 自绘菜单（GrowMenu、MenuContent）的行：高 32、13pt 文字；当前行配方见 MENU_CURRENT_ROW。与 DropdownMenu 的行同尺寸
 */
export const MENU_ROW = `${TOUCH ? 'min-h-11 px-3' : 'h-(--menu-item-h) px-2'} rounded-(--r-menu-item) flex-row items-center gap-2 ${MENU_CURRENT_ROW}`

/** 组标题行（状态摘要、「主题色」）：小字、次要色、不响应、键盘跳过 */
export const MENU_HEADING = `h-7 ${TOUCH ? 'px-3' : 'px-2'} leading-7 truncate ${TEXT_SIZE.small} text-muted-foreground`

/** GrowMenu 的组标题：一行时与 MENU_HEADING 同高，放不下折行（出错原因与处理说明） */
export const MENU_NOTE = `min-h-7 px-2 py-1.5 leading-4 ${TEXT_SIZE.small} text-muted-foreground`

/**
 * 一行菜单的内容，不能选又写了原因时在下面多一行原因：和名称左对齐，不变淡，折行不截断（手机上没有悬停，截断了就看不到全文）。
 * `line` 是原来那一行的内容，图标、行尾都跟着名称这一行，不落到几行原因的中间；没有原因就原样画。
 * `lead` 是名称前面那一格的宽（pt），没有就不给；`gap` 和行里各部分的间距一样
 */
export function WithMenuReason(props: { reason?: string; line: () => JSX.Element; lead?: number; gap?: string; inverse?: boolean }) {
  const gap = () => props.gap ?? 'gap-2'
  return (
    <If when={props.reason} else={props.line()}>
      {(reason) => (
        <View class="flex-1 min-w-0">
          <View class={`flex-row items-center opacity-40 ${gap()}`}>{props.line()}</View>
          <View class={`flex-row ${gap()}`}>
            <If when={props.lead}>{(width) => <View class="shrink-0" style={{ width: width() }} />}</If>
            <Text class={`flex-1 min-w-0 ${TEXT_SIZE.small}`} classList={{ 'text-muted-foreground': !props.inverse, 'text-background/70': !!props.inverse }}>{reason()}</Text>
          </View>
        </View>
      )}
    </If>
  )
}

/** 行尾的外链图标，占和勾同宽的位。行尾的顺序是说明、快捷键、外链、勾或子菜单箭头；自己没有勾和箭头的行，它和别的行的勾同一右缘 */
export function MenuExternal() {
  return <View testID="menu-external" class="w-4 h-4 items-center justify-center"><Icon name="external-link" size={14} color="muted-foreground" /></View>
}

/** 菜单行文字前的标识；标题栏外观菜单等自绘菜单与账号菜单共用，两处的图标、色点、勾选色一致 */
export function MenuMark(props: {
  /** 菜单项：按 `presence`、`icon`、`swatch`、`mark` 画标识，`checked`、`destructive` 决定颜色 */
  item: MarkedItem
}) {
  return (
    <View class="w-4 h-4 items-center justify-center">
      <If when={props.item.presence}>{(kind) => <PresenceDot kind={kind()} />}</If>
      <If when={props.item.icon}>
        {(name) => <Icon name={name()} size={14} color={props.item.destructive ? dangerIcon() : props.item.checked ? 'selection-indicator' : 'muted-foreground'} />}
      </If>
      <If when={props.item.swatch}>{(color) => <View class="w-3 h-3 rounded-full border border-foreground/10" style={{ backgroundColor: color() }} />}</If>
      <If when={props.item.mark}>
        {(mark) => (
          // 字块 18×16 里放一两个字（「中」「EN」），11pt 放不下：10pt 是同 Badge 叠角的指示类例外（component-standard.md §2）。
          // 1pt 边同上面的色点：当前行的底和字块的底差不多，没有边就看不出是个块
          <View class="w-4.5 h-4 rounded-xs border border-foreground/10 items-center justify-center" classList={{ 'bg-selection': props.item.checked === true, 'bg-secondary': props.item.checked !== true }}>
            {/* scale-allow: 指示类字号例外：18×16 方块里的两字标记 */}
            <Text class="text-[10px] leading-4 font-medium" classList={{ 'text-foreground': props.item.checked === true, 'text-muted-foreground': props.item.checked !== true }}>{mark()}</Text>
          </View>
        )}
      </If>
    </View>
  )
}

export const hasMenuMark = (item: GrowMenuMark) => item.presence !== undefined || item.icon !== undefined || item.swatch !== undefined || item.mark !== undefined

/**
 * 行的内容：标识、文字、说明、快捷键、外链图标、行尾（勾 / 子菜单箭头）。
 * `markSlot` 留标识位（菜单里任一项有标识时，没标识的行也留同宽的位，文字起始线对齐）；
 * `checkSlot` 留行尾勾选列（任一项可勾选时，可勾选但没勾的行也留位）；不可勾选的行不留，快捷键、箭头贴右缘，与勾同一右缘（2026-12-17 用户：「拨号…」的快捷键没右对齐）；
 * `expanded` 给了就是子菜单行：行尾换成展开 / 收起箭头（GrowMenu），父行 `checked` 时箭头前也画勾
 */
export function MenuRowBody(props: { item: MarkedItem; markSlot: boolean; checkSlot?: boolean; expanded?: () => boolean }) {
  const destructive = () => props.item.destructive === true
  const full = fullText(() => props.item.label)
  const check = (
    <If when={props.checkSlot && props.item.checked !== undefined} else={<If when={props.item.checked}><View testID="menu-check"><Icon name="check" size={14} color="selection-indicator" /></View></If>}>
      <View class="w-4 h-4 items-center justify-center">
        <If when={props.item.checked === true}>
          <View testID="menu-check"><Icon name="check" size={14} color="selection-indicator" /></View>
        </If>
      </View>
    </If>
  )
  const line = () => (
    <>
      <If when={props.markSlot}><MenuMark item={props.item} /></If>
      <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} ${destructive() ? menuActionText() : 'text-popover-foreground'}`} tooltip={full.tip()} onTextLayout={full.onTextLayout}>
        {props.item.label}
      </Text>
      <If when={props.item.detail}>{(text) => <Text class={`shrink-0 pl-4 ${TEXT_SIZE.small} text-muted-foreground`}>{text()}</Text>}</If>
      <If when={!TOUCH && props.item.shortcut}>{(keys) => <Text class={`shrink-0 pl-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{keys()}</Text>}</If>
      <If when={props.item.external === true}><MenuExternal /></If>
      <If when={props.expanded} else={check}>
        {(expanded) => (
          <View class="flex-row items-center gap-2">
            {/* 子菜单里有当前值时父行也打勾 */}
            <If when={props.item.checked}><View testID="menu-check"><Icon name="check" size={14} color="selection-indicator" /></View></If>
            <Chevron expanded={expanded()()} />
          </View>
        )}
      </If>
    </>
  )
  return <WithMenuReason reason={menuItemReason(props.item)} line={line} lead={props.markSlot ? 16 : undefined} />
}
