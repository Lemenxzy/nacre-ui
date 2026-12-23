import { Overlay, View, cleanup, signal, untracked } from 'nsh'
import { Menu } from 'nsh/base'
import { ConfirmAtHost } from './ConfirmPopover'
import { ConfirmDialogHost } from './confirmDialog'
import { MENU_POPUP, MenuEntries } from './DropdownMenu'
import type { DropdownEntry } from './DropdownMenu'
import { popupMotion } from './motion'
import { floatStyle } from './surface'
import { trackPopup } from './menu'
import type { MenuEntry, MenuPoint } from './menu'
import { menuTarget, mountOverlaySlot, perOverlayWindow, useOverlayWindow } from './overlayWindow'
import type { OverlayTarget } from './overlayWindow'

type Pending = { id: number; entries: readonly MenuEntry[]; at: MenuPoint; done: () => void }

const menus = perOverlayWindow(
  () => signal<Pending | null>(null),
  (current) => untracked(current)?.done(),
)
let seq = 0

/**
 * 在窗口里的一点（右键事件的 `pagePosition`）弹右键菜单；菜单收起（选了、Esc、点外面）后 resolve。
 * 已开着一个时先收起它（它的 Promise 跟着 resolve），再在新位置弹。条件项写成 `cond && { … }`，全是假值时不弹。
 * 多窗口时弹在指针所在的窗口；键盘打开的（没有指针位置）传 `window`，从 `useOverlayWindow()` 拿
 */
export function openContextMenu(entries: readonly DropdownEntry[], at: MenuPoint, options: { window?: OverlayTarget } = {}): Promise<void> {
  const real = entries.filter((item): item is MenuEntry => Boolean(item))
  const window = menuTarget(options.window)
  if (!window) return Promise.resolve()
  const current = menus(window)
  untracked(current)?.done()
  if (real.length === 0) return Promise.resolve()
  return new Promise<void>((resolve) => {
    const id = ++seq
    current.set({
      id,
      entries: real,
      at,
      done: () => {
        if (untracked(current)?.id === id) current.set(null)
        resolve()
      },
    })
  })
}

/**
 * 右键菜单（Finder / Linear 的右键位置）：和 DropdownMenu 同一套面、行、快捷键列、危险项与键盘（↑↓、Home / End、首字母、Esc），
 * 锚在指针处，左上角贴着指针往右下展开，放不下时翻到另一侧。由 `openContextMenu` 打开；
 * 宿主在应用根上挂一次（和 ToastHost 一样），只画开着的那一个；多窗口应用在每个窗口的 OverlayScope 里各挂一次。
 * 不用系统菜单（ADR 0033）：系统菜单的字号、行高、投影和应用里的下拉对不上，同一行的右键和「…」按钮会弹两种样子的菜单
 */
export function ContextMenuHost() {
  const window = useOverlayWindow()
  const current = menus(window)
  cleanup(mountOverlaySlot(window, 'menu'))
  const open = () => current() !== null
  trackPopup(open)
  return (
    <>
    {/* 右键菜单里选了「删除」后的气泡确认（confirmAt）也挂在这里，一个窗口只挂一个宿主 */}
    <ConfirmAtHost />
    {/* 没有按钮可挂的确认（confirmDialog）同样挂在这里 */}
    <ConfirmDialogHost />
    {/* 换位置重弹时按 id 换一份：旧的那份连同它的 Menu 一起卸掉 */}
    <Each of={current() ? [current() as Pending] : []} key={(pending) => pending.id}>
      {(pending) => (
        <Overlay style={{ left: pending().at.x, top: pending().at.y, width: 1, height: 1, pointerEvents: 'box-none' }}>
          <Menu
            open
            placement="bottom"
            align="start"
            offset={0}
            margin={8}
            popupClass={`${MENU_POPUP} ${popupMotion('menu').transition}`}
            popupStyle={floatStyle()}
            popupStartingClass={popupMotion('menu').starting}
            popupEndingClass={popupMotion('menu').ending}
            onOpenChange={(e) => {
              if (!e.open) pending().done()
            }}
            trigger={<View testID="context-menu-anchor" class="w-px h-px" focusable={false} />}
          >
            <MenuEntries testID="context-menu" entries={pending().entries} />
          </Menu>
        </Overlay>
      )}
    </Each>
    </>
  )
}
