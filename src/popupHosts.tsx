import { Overlay, View, effect, signal, untracked } from 'nsh'
import { Menu } from 'nsh/base'
import { useWindowKeymap } from './Activity'
import { ConfirmAtHost } from './ConfirmPopover'
import { MENU_POPUP, MenuEntries } from './DropdownMenu'
import { popupMotion } from './motion'
import { floatStyle } from './surface'
import { trackPopup } from './menu'
import type { MenuEntry, MenuPoint } from './menu'
import { perOverlayWindow, useOverlayWindow } from './overlayWindow'

export type PendingMenu = { id: number; entries: readonly MenuEntry[]; at: MenuPoint; done: () => void }

export const contextMenus = perOverlayWindow(
  () => signal<PendingMenu | null>(null),
  (current) => untracked(current)?.done(),
)

/** 右键菜单与气泡确认（confirmAt、confirmNear）画在这里：页面级的一份由 ContextMenuHost 挂，每个对话框的模态层里还有一份 */
export function PopupHosts(props: { inDialog?: boolean }) {
  const current = contextMenus(useOverlayWindow())
  const open = () => current() !== null
  trackPopup(open)
  if (untracked(() => props.inDialog)) {
    // 对话框自己绑着 Esc，后绑的先收到：菜单开着时这一下只收菜单
    const keys = useWindowKeymap()
    effect(() => {
      if (open()) return keys.bind('escape', () => untracked(current)?.done(), { when: 'always' })
    })
  }
  return (
    <>
      {/* 右键菜单里选了「删除」后的气泡确认（confirmAt）也挂在这里 */}
      <ConfirmAtHost />
      {/* 换位置重弹时按 id 换一份：旧的那份连同它的 Menu 一起卸掉 */}
      <Each of={current() ? [current() as PendingMenu] : []} key={(pending) => pending.id}>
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
