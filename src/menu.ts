import { context, effect, signal, untracked } from 'nsh'
import type { JSX } from 'nsh'
import type { IconName } from './Icon'
import { useActive } from './Activity'
import { mainOverlayWindow, rootWindow, useOverlayWindow } from './overlayWindow'
import type { OverlayWindow } from './overlayWindow'
import { joinText, uiText } from '../text'

/**
 * 菜单项的种类，显式写，不靠字段推断（组件库产品化 P0）：
 * `item`（默认，可省）普通项；`heading` 组标题（小字、次要色、不响应、键盘跳过）；`separator` 分隔线。
 * 原来「没有 onSelect 就是组标题」「禁用且没有 onSelect 就是标题」的推断已去掉：没有 onSelect 的普通项是禁用项
 */
export type MenuEntryType = 'item' | 'heading' | 'separator'

/**
 * 一条菜单项。`icon` 行首 14 图标；`detail` 行尾补充说明（状态、提示，次要色，手机上也画；写长了放不下时先截它，保住项名）；`disabledReason` 不能选的原因，写在项名下面；`external` 行尾画外链图标；`shortcut` 行尾快捷键（muted、tabular，只在桌面画）；`destructive` 危险项红字；`checked` 行尾勾选列打勾（component-standard.md §9）
 */
export type MenuEntry = {
  type?: MenuEntryType
  label?: string
  disabled?: boolean
  /** 不能选的原因：写在项名下面一行，长了折行，不跟着项名变淡；和项名一起进读屏名。能选的时候不画 */
  disabledReason?: string
  checked?: boolean
  destructive?: boolean
  /** 点了会打开应用外的页面：行尾画外链图标（在快捷键右边，自己有勾或子菜单箭头时在它们左边），读屏名末尾加「打开外部页面」。行首的 icon 照常画 */
  external?: boolean
  /** 行尾的补充说明：项的状态或提示，不是快捷键；和项名一起进读屏名。只写一行，写短句：`DropdownMenu` 和右键菜单里放不下或带换行的长说明会被截断，桌面悬停看全文，手机上看不到后半句；`GrowMenu`、`MenuContent` 里不截断，写长了会挤掉项名 */
  detail?: string
  shortcut?: string
  icon?: IconName
  /** 行首自定义内容（在线点、头像），给了就不画 icon；宽度由调用方给 */
  leading?: JSX.Element
  onSelect?: () => void
  /** 这一行的 testID：写了就用它，不写是 `${菜单 testID}-item-${序号}`。按权限、状态增减的菜单写上，别的项增减时它不变 */
  testID?: string
  /** 子菜单：从行旁弹出，→ / Enter 打开、← / Esc 先收子菜单；父行本身不可选，`checked` 表示当前值在子菜单里 */
  submenu?: readonly MenuEntry[]
}

/**
 * 普通项能不能选（DropdownMenu、GrowMenu、触控菜单共用一份判断，component-standard §1）：显式 `disabled`，
 * 或既没有 `onSelect` 也没有子菜单的叶子项都是禁用行——键盘跳过、读屏报 disabled、点了不响应。组标题、分隔线不走这里
 */
export function menuItemDisabled(item: { disabled?: boolean; onSelect?: () => void; submenu?: unknown }): boolean {
  return item.disabled === true || (!item.onSelect && item.submenu === undefined)
}

/** 要画出来的「不能选的原因」：能选的项不画，免得原因和状态对不上 */
export function menuItemReason(item: { disabled?: boolean; onSelect?: () => void; submenu?: unknown; disabledReason?: string }): string | undefined {
  return menuItemDisabled(item) ? item.disabledReason : undefined
}

/** 菜单行的读屏名：项名、不能选的原因、detail、外链说明用当前语言的逗号连起来；快捷键不拼进去（和系统菜单一样） */
export function menuItemLabel(item: { label?: string; detail?: string; disabled?: boolean; onSelect?: () => void; submenu?: unknown; disabledReason?: string; external?: boolean }): string {
  return joinText([item.label, menuItemReason(item), item.detail, item.external === true && uiText('ui.menu.external')])
}

export type MenuPoint = { x: number; y: number }

type OpenPopup = { window: OverlayWindow; /** 所在的页面没有切走 */ shown: () => boolean; /** 第几个打开的，后开的大 */ order: number }
/**
 * 库里开着的浮层（下拉、筛选编辑器、菜单、气泡、对话框），后开的在后。表格这类挂全局方向键 / 回车的组件在有浮层时让出按键，
 * 否则 keymap 先于浮层里的列表收到 ↑↓ ⏎：高亮不动、回车关掉弹层却没选上（keymap 的 when 只分「是否在编辑文字」）
 */
const openPopups = signal<readonly OpenPopup[]>([])
let opened = 0

export const popupOpen = (): boolean => openPopups().length > 0
/** 到现在一共开过几个浮层；两次读到的不同，就是中间又开过 */
export const popupsOpened = (): number => opened
/** 这个窗口里第 `order` 个以后打开的浮层还有没有开着的，所在的页面切走了的不算 */
export const popupAbove = (window: OverlayWindow, order: number): boolean => {
  const root = rootWindow(window)
  return openPopups().some((popup) => popup.window === root && popup.order > order && popup.shown())
}

function hold(popup: OpenPopup): () => void {
  popup.order = ++opened
  openPopups.update((all) => [...all, popup])
  return () => openPopups.update((all) => all.filter((other) => other !== popup))
}

/** 登记一个开着的浮层，返回撤销函数。不在组件体里打开的（命令面板）自己给窗口 */
export const holdPopup = (window: OverlayWindow = mainOverlayWindow): (() => void) => hold({ window: rootWindow(window), shown: () => true, order: 0 })

/**
 * 组件体里调用：跟着 open 登记 / 撤销；组件卸载时一并撤销。
 * 返回的函数告诉它是不是本窗口最上面的一层：它打开之后没有再开别的。同时开着几层时，Esc 和焦点归最上面的
 */
export function trackPopup(open: () => boolean): () => boolean {
  const popup: OpenPopup = { window: rootWindow(useOverlayWindow()), shown: useActive(), order: 0 }
  effect(() => {
    if (!open()) return
    return untracked(() => hold(popup))
  })
  return () => !popupAbove(popup.window, popup.order)
}

/** 内容所在的对话框、气泡是不是本窗口最上面的一层（trackPopup 的返回值），由它们提供；不在里面时是 undefined */
export const PopupOnTop = context<(() => boolean) | undefined>(undefined)

/**
 * 组件体里调用：有没有浮层盖在自己上面，绑方向键、回车的列表和表格据此让出键盘。
 * 不能只看 popupOpen：自己就在对话框、气泡里时它一直是真，键盘再也轮不到自己
 */
export function useCovered(): () => boolean {
  const onTop = PopupOnTop()
  return () => (onTop ? !onTop() : popupOpen())
}
